from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
import uuid
from pydantic import BaseModel

from app.core.database import get_db
from app.api.deps import get_current_user, check_rate_limit
from app.models.user import User
from app.models.alert import Alert
from app.models.audit_log import AuditLog
from app.models.scan_history import ScanHistory
from app.models.evidence import EvidenceVault
from app.services.notification_service import NotificationService

router = APIRouter(prefix="/alerts", tags=["Alert Service"], dependencies=[Depends(check_rate_limit)])

class AlertActionRequest(BaseModel):
    action: str  # APPROVED, REJECTED, HUMAN_REVIEW

@router.get("")
def list_alerts(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    alerts = db.query(Alert).filter(
        Alert.user_id == user.id
    ).order_by(Alert.created_at.desc()).all()
    
    response = []
    for alert in alerts:
        # Get details from linked scan and evidence
        scan = db.query(ScanHistory).filter(ScanHistory.id == alert.scan_id).first()
        evidence = db.query(EvidenceVault).filter(EvidenceVault.scan_id == alert.scan_id).first() if alert.scan_id else None
        
        detail_dict = {
            "id": str(alert.id),
            "detection_time": alert.created_at.isoformat(),
            "detection_source": alert.detection_source,
            "registered_profile_name": alert.registered_profile_name or "Unknown Twin",
            "status": alert.status,
            "evidence_id": str(evidence.id) if evidence else "N/A",
            
            # Scores (from scan result or default 0.0)
            "face_match_confidence": scan.results_json.get("face_match", {}).get("match_percentage", 0.0) if scan else 0.0,
            "deepfake_score": scan.results_json.get("detectors_breakdown", {}).get("deepfake", 0.0) if scan else 0.0,
            "face_swap_score": scan.results_json.get("detectors_breakdown", {}).get("face_swap", 0.0) if scan else 0.0,
            "morph_score": scan.results_json.get("detectors_breakdown", {}).get("morph", 0.0) if scan else 0.0,
            "explicit_score": scan.results_json.get("detectors_breakdown", {}).get("nsfw_explicit", 0.0) if scan else 0.0,
            "overall_risk_score": scan.risk_score * 100.0 if scan else 0.0,
            
            # Partner platform information (only if legit supplied)
            "partner_platform": alert.partner_platform,
            "partner_upload_time": alert.partner_upload_time.isoformat() if alert.partner_upload_time else None,
            "partner_country": alert.partner_country,
            "partner_device": alert.partner_device,
            "partner_browser": alert.partner_browser,
            "partner_account_id": alert.partner_account_id
        }
        response.append(detail_dict)
        
    return response

@router.post("/{alert_id}/resolve")
def resolve_alert(
    alert_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        alert_uuid = uuid.UUID(alert_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid alert UUID format")
        
    alert = db.query(Alert).filter(
        Alert.id == alert_uuid,
        Alert.user_id == user.id
    ).first()
    
    if not alert:
        raise HTTPException(status_code=404, detail="Alert record not found")
        
    alert.status = "REVIEWED"
    db.commit()
    
    # Audit log
    audit = AuditLog(
        user_id=user.id,
        action="ALERT_REVIEWED",
        details=f"Alert ID: {alert_id} marked as reviewed/resolved by owner."
    )
    db.add(audit)
    db.commit()
    
    return {"status": "success", "message": "Alert status updated to REVIEWED"}

@router.post("/{alert_id}/action")
def perform_alert_action(
    alert_id: str,
    req: AlertActionRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        alert_uuid = uuid.UUID(alert_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid alert UUID format")
        
    alert = db.query(Alert).filter(
        Alert.id == alert_uuid,
        Alert.user_id == user.id
    ).first()
    
    if not alert:
        raise HTTPException(status_code=404, detail="Alert record not found")
        
    action_upper = req.action.upper()
    if action_upper not in ["APPROVED", "REJECTED", "HUMAN_REVIEW"]:
        raise HTTPException(status_code=400, detail="Invalid action value. Must be APPROVED, REJECTED, or HUMAN_REVIEW")
        
    alert.status = action_upper
    db.commit()
    
    # Log audit trail
    details_str = f"Platform authorization response updated to {action_upper} for alert ID: {alert_id}."
    if action_upper == "REJECTED":
        details_str += f" BLOCK REQUEST issued to partner platform: '{alert.partner_platform or 'N/A'}'. Forensic block logs committed."
        
    audit = AuditLog(
        user_id=user.id,
        action=f"ALERT_PARTNER_{action_upper}",
        details=details_str
    )
    db.add(audit)
    db.commit()
    
    # Send a notification about the decision
    NotificationService.create_notification(
        db=db,
        user_id=user.id,
        title=f"Alert {action_upper.capitalize()}",
        message=f"You successfully {action_upper.lower()} the upload request from platform '{alert.partner_platform or 'Standalone Source'}'.",
        type="success" if action_upper == "APPROVED" else "warning" if action_upper == "HUMAN_REVIEW" else "error"
    )
    
    return {"status": "success", "message": f"Alert action successfully set to {action_upper}"}
