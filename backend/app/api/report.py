from fastapi import APIRouter, Depends, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
import uuid
import os

from app.core.database import get_db
from app.api.deps import get_current_user, check_rate_limit
from app.models.user import User
from app.services.report_generator import ReportGenerator

router = APIRouter(prefix="/report", tags=["Cybercrime Assistant"], dependencies=[Depends(check_rate_limit)])

@router.get("/download/{scan_id}")
async def download_report(
    scan_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    scan_uuid = uuid.UUID(scan_id)
    
    import asyncio
    loop = asyncio.get_running_loop()
    pdf_path = await loop.run_in_executor(None, ReportGenerator.compile_pdf_report, db, scan_uuid)
    
    # Log notification
    from app.services.notification_service import NotificationService
    NotificationService.create_notification(
        db,
        user.id,
        "Report Generated",
        f"Incident PDF report has been compiled for scan reference ID: {scan_id}.",
        "info"
    )
    
    filename = os.path.basename(pdf_path)
    return FileResponse(
        path=pdf_path,
        media_type="application/pdf",
        filename=filename
    )
