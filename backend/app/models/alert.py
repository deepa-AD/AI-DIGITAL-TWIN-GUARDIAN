from sqlalchemy import Column, String, DateTime, ForeignKey, Float
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
from datetime import datetime
from app.core.database import Base

class Alert(Base):
    __tablename__ = "alerts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    scan_id = Column(UUID(as_uuid=True), ForeignKey("scan_history.id", ondelete="SET NULL"), nullable=True)
    
    # Core alert details
    registered_profile_name = Column(String(255), nullable=True)
    detection_source = Column(String(100), default="Manual Scan")  # Manual Scan, Monitored Source, Partner Upload
    status = Column(String(50), default="UNRESOLVED")  # UNRESOLVED, REVIEWED, APPROVED, REJECTED, HUMAN_REVIEW
    
    # Partner platform details (legitimately supplied metadata only)
    partner_platform = Column(String(255), nullable=True)
    partner_upload_time = Column(DateTime, nullable=True)
    partner_country = Column(String(100), nullable=True)
    partner_device = Column(String(100), nullable=True)
    partner_browser = Column(String(100), nullable=True)
    partner_account_id = Column(String(100), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="alerts")
    scan = relationship("ScanHistory")
