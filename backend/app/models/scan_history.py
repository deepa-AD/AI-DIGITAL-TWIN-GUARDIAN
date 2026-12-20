from sqlalchemy import Column, String, Float, DateTime, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.core.database import Base

class ScanHistory(Base):
    __tablename__ = "scan_history"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    media_name = Column(String(255), nullable=False)
    media_type = Column(String(50), nullable=False)  # image, video, stream
    risk_score = Column(Float, nullable=False)
    threat_level = Column(String(50), nullable=False)  # SAFE, MEDIUM, HIGH, CRITICAL
    threat_category = Column(String(100), nullable=False)  # NCII, Deepfake, Face Swap, Morph, Identity Misuse, Safe
    results_json = Column(JSON, nullable=False)  # Breakdown from individual detectors
    explanation = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    @property
    def confidence(self) -> float:
        import json
        if isinstance(self.results_json, str):
            try:
                data = json.loads(self.results_json)
                return float(data.get("confidence", 0.0))
            except:
                pass
        elif isinstance(self.results_json, dict):
            return float(self.results_json.get("confidence", 0.0))
        return 0.0

    # Relationships
    user = relationship("User", back_populates="scans")
    evidence = relationship("EvidenceVault", uselist=False, back_populates="scan", cascade="all, delete-orphan")
