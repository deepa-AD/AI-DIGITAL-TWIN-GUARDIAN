from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.api.deps import get_current_user, check_rate_limit
from app.models.user import User
from app.models.scan_history import ScanHistory
from app.models.face import RegisteredFace

router = APIRouter(prefix="/dashboard", tags=["Dashboard Service"], dependencies=[Depends(check_rate_limit)])

@router.get("/analytics")
def get_dashboard_analytics(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Total Scans
    total_scans = db.query(ScanHistory).filter(ScanHistory.user_id == user.id).count()
    
    # Registered Faces
    registered_twins = db.query(RegisteredFace).filter(RegisteredFace.user_id == user.id).count()
    
    # Threat Breakdown
    critical_count = db.query(ScanHistory).filter(ScanHistory.user_id == user.id, ScanHistory.threat_level == "CRITICAL").count()
    high_count = db.query(ScanHistory).filter(ScanHistory.user_id == user.id, ScanHistory.threat_level == "HIGH").count()
    medium_count = db.query(ScanHistory).filter(ScanHistory.user_id == user.id, ScanHistory.threat_level == "MEDIUM").count()
    safe_count = db.query(ScanHistory).filter(ScanHistory.user_id == user.id, ScanHistory.threat_level == "SAFE").count()

    # Dynamic overall security score calculation
    # Starts at 50 baseline for an unconfigured account
    base_score = 50
    
    # Add weightings for enabled security controls
    mfa_bonus = 20 if user.is_mfa_enabled else 0
    twin_bonus = 30 if registered_twins > 0 else 0
    
    # Deduct points for unresolved threats
    threat_deduction = (critical_count * 15) + (high_count * 8) + (medium_count * 3)
    
    # Deduct minor points if running in degraded/standalone mode (SQLite fallback)
    from app.core.database import db_url
    infrastructure_deduction = 5 if "sqlite" in db_url else 0
    
    # Calculate and clamp score between [10, 100]
    security_score = base_score + mfa_bonus + twin_bonus - threat_deduction - infrastructure_deduction
    security_score = max(10, min(100, security_score))

    # Simulated historical chart data
    threat_trends = [
        {"name": "Mon", "scans": 4, "threats": 0},
        {"name": "Tue", "scans": 6, "threats": 1},
        {"name": "Wed", "scans": 5, "threats": 0},
        {"name": "Thu", "scans": 8, "threats": 2},
        {"name": "Fri", "scans": 12, "threats": 4},
        {"name": "Sat", "scans": 7, "threats": 1},
        {"name": "Sun", "scans": total_scans % 10 + 2, "threats": critical_count + high_count}
    ]

    category_distribution = [
        {"name": "Deepfakes", "value": db.query(ScanHistory).filter(ScanHistory.user_id == user.id, ScanHistory.threat_category.like("%Deepfake%")).count()},
        {"name": "Face Swaps", "value": db.query(ScanHistory).filter(ScanHistory.user_id == user.id, ScanHistory.threat_category.like("%Swap%")).count()},
        {"name": "Morphing", "value": db.query(ScanHistory).filter(ScanHistory.user_id == user.id, ScanHistory.threat_category.like("%Morph%")).count()},
        {"name": "NCII", "value": db.query(ScanHistory).filter(ScanHistory.user_id == user.id, ScanHistory.threat_category.like("%NCII%")).count()},
        {"name": "Identity Misuse", "value": db.query(ScanHistory).filter(ScanHistory.user_id == user.id, ScanHistory.threat_category.like("%Misuse%")).count()}
    ]

    return {
        "security_score": security_score,
        "total_scans": total_scans,
        "registered_twins": registered_twins,
        "unresolved_alerts": critical_count + high_count,
        "level_distribution": {
            "safe": safe_count,
            "medium": medium_count,
            "high": high_count,
            "critical": critical_count
        },
        "category_distribution": category_distribution,
        "threat_trends": threat_trends
    }
