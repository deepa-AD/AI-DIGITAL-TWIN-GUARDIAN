from fastapi import APIRouter, Depends, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import get_current_user, check_rate_limit
from app.models.user import User
from app.services.scanner_service import ScannerService
from app.schemas.scan import ScanResponse
import json

router = APIRouter(prefix="/scan", tags=["Media Scanner"], dependencies=[Depends(check_rate_limit)])

@router.post("/upload", response_model=ScanResponse, status_code=status.HTTP_201_CREATED)
async def scan_media(
    file: UploadFile = File(...),
    source_domain: str = Form(None),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Determine type
    content_type = file.content_type or ""
    media_type = "image"
    if "video" in content_type:
        media_type = "video"
        
    try:
        contents = file.file.read()
    finally:
        file.file.close()
        
    try:
        scan = await ScannerService.run_media_scan(
            db=db,
            user_id=user.id,
            media_name=file.filename or "unknown",
            media_type=media_type,
            media_bytes=contents,
            source_domain=source_domain
        )
        return scan
    except Exception as e:
        from app.services.notification_service import NotificationService
        NotificationService.create_notification(
            db=db,
            user_id=user.id,
            title="System Error",
            message=f"Forensic scan failed for '{file.filename or 'unknown'}': {str(e)}",
            type="error"
        )
        raise e

@router.get("/history", response_model=list[ScanResponse])
def scan_history(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    history = ScannerService.get_user_history(db, user.id)
    return history
