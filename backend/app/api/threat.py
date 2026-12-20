from fastapi import APIRouter, Depends
from app.api.deps import get_current_user, check_rate_limit

router = APIRouter(prefix="/threat", tags=["Threat Intelligence"], dependencies=[Depends(check_rate_limit)])

@router.get("/alerts")
def get_intel_alerts(user=Depends(get_current_user)):
    """Return active global intelligence indicators and platform threat feeds."""
    return {
        "global_status": "ELEVATED",
        "recent_leaks_count": 14032,
        "monitored_domains_count": 829,
        "feed": [
            {
                "id": "INTEL-2026-92",
                "severity": "CRITICAL",
                "title": "Romance Scam Syndicate Avatar Catalog Leak",
                "description": "A darknet database containing 4,500+ facial avatars matching registered profiles on major dating applications was cataloged.",
                "timestamp": "2026-07-18T05:30:00Z"
            },
            {
                "id": "INTEL-2026-91",
                "severity": "HIGH",
                "title": "Morphing Toolkit Update detected on Github",
                "description": "An open-source repo updated its morph blending algorithms, improving edge feathering to bypass standard texture analyzers.",
                "timestamp": "2026-07-17T18:15:00Z"
            },
            {
                "id": "INTEL-2026-90",
                "severity": "MEDIUM",
                "title": "NCII Trading Forums Domain Migration",
                "description": "A prominent NCII trading platform migrated backend operations to secure domains hosted under neutral country clouds.",
                "timestamp": "2026-07-16T11:00:00Z"
            }
        ]
    }
