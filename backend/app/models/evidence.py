from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.core.database import Base

class EvidenceVault(Base):
    __tablename__ = "evidence_vault"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    scan_id = Column(UUID(as_uuid=True), ForeignKey("scan_history.id", ondelete="CASCADE"), nullable=False)
    sha256_hash = Column(String(64), unique=True, nullable=False)
    file_metadata = Column(JSON, nullable=False)
    ai_results = Column(JSON, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    is_sealed = Column(Boolean, default=True)
    audit_trail = Column(JSON, nullable=False)  # List of exports, logs, etc.

    # Relationships
    scan = relationship("ScanHistory", back_populates="evidence")
