import uuid
from sqlalchemy.orm import Session
from app.core.logging_config import logger
from app.models.notification import Notification

class NotificationService:
    """
    Service to dispatch security notifications across multiple channels
    (email, push notifications, and in-app logs) when threats are detected.
    """

    @staticmethod
    def send_threat_notification(
        user_email: str,
        risk_score: float,
        threat_category: str,
        explanation: str,
        evidence_id: str,
        recommended_action: str
    ) -> bool:
        # Simulate SMTP/SendGrid dispatching
        logger.warning(
            f" [CRITICAL DISPATCH] Email alert sent to {user_email}!\n"
            f"Subject: [ALERT] High Threat Detected - AI Digital Twin Guardian\n"
            f"Details: Threat Category: {threat_category} | Score: {risk_score * 100:.1f}%\n"
            f"Explanation: {explanation}\n"
            f"Evidence Vault ID: {evidence_id}\n"
            f"Recommended Next Step: {recommended_action}\n"
        )
        
        # Simulate Push Notifications (e.g. Firebase Cloud Messaging)
        logger.info(
            f" [PUSH DISPATCH] Send to device linked to {user_email}: "
            f"High Threat Alert! {threat_category} detected. Open Guardian app immediately."
        )

        return True

    @staticmethod
    def create_notification(
        db: Session,
        user_id: uuid.UUID,
        title: str,
        message: str,
        type: str = "info"
    ) -> Notification:
        """Create a persistent notification in the database for the user."""
        try:
            notification = Notification(
                user_id=user_id,
                title=title,
                message=message,
                type=type
            )
            db.add(notification)
            db.commit()
            db.refresh(notification)
            return notification
        except Exception as e:
            logger.error(f"Failed to create database notification: {e}")
            db.rollback()
            return None
