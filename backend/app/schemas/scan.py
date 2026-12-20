from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime

class FaceMatchDetail(BaseModel):
    match_percentage: float
    matched_twin_label: Optional[str] = None

class DetectorDetail(BaseModel):
    confidence: float
    detected: bool
    anomalies: List[str]

class DetectorsBreakdown(BaseModel):
    deepfake: float
    morph: float
    face_swap: float
    manipulation: float
    nsfw_explicit: float

class ThreatIntelDetail(BaseModel):
    hash_match_database: bool
    database_profile_id: Optional[str] = None
    source_reputation: str

class ExplainableAiDetail(BaseModel):
    anomalies: List[str]
    heatmap: List[List[float]]

class ScanResultsJson(BaseModel):
    face_match: FaceMatchDetail
    detectors_breakdown: DetectorsBreakdown
    threat_intelligence: ThreatIntelDetail
    explainable_ai: ExplainableAiDetail
    metadata_integrity: float

class ScanResponse(BaseModel):
    id: Any
    media_name: str
    media_type: str
    risk_score: float
    threat_level: str
    threat_category: str
    results_json: Dict[str, Any]  # Matches JSON field
    explanation: str
    confidence: float
    created_at: datetime

    class Config:
        from_attributes = True

class PartnerVerifyRequest(BaseModel):
    callback_url: Optional[str] = None
    source_domain: Optional[str] = None

class PartnerVerifyResponse(BaseModel):
    status: str  # APPROVE, REJECT, NEEDS_VERIFICATION
    risk_score: float
    threat_level: str
    threat_category: str
    explanation: str
    details: Dict[str, Any]
