from fastapi import APIRouter, Depends, UploadFile, File, Form, status, HTTPException
from sqlalchemy.orm import Session
import uuid
import numpy as np
import hashlib
from datetime import datetime

from app.core.database import get_db
from app.api.deps import check_rate_limit
from app.models.face import RegisteredFace
from app.models.scan_history import ScanHistory
from app.models.evidence import EvidenceVault
from app.models.alert import Alert
from app.models.audit_log import AuditLog
from app.core.security import decrypt_embedding
from app.services.face_recognition import extract_face_biometrics, compute_similarity, verify_face_similarity
from app.services.deepfake_detector import detect_deepfake
from app.services.faceswap_detector import detect_faceswap
from app.services.morph_detector import analyze_morph
from app.services.explicit_detector import detect_explicit_content
from app.services.manipulation_detector import detect_manipulation
from app.services.adaptive_risk import AdaptiveRiskEngine
from app.services.notification_service import NotificationService
from app.schemas.scan import PartnerVerifyResponse

router = APIRouter(prefix="/guardian-api", tags=["Guardian Face Protection API"], dependencies=[Depends(check_rate_limit)])

@router.post("/verify", response_model=PartnerVerifyResponse, status_code=status.HTTP_200_OK)
async def verify_partner_media(
    file: UploadFile = File(...),
    source_domain: str = Form(None),
    platform_name: str = Form(None),
    upload_time: str = Form(None),
    country: str = Form(None),
    device_type: str = Form(None),
    browser: str = Form(None),
    upload_account_id: str = Form(None),
    db: Session = Depends(get_db)
):
    """
    Voluntary Face Protection API for social media, banks, and cloud networks.
    Submits a photo to scan against all registered platform digital twins.
    """
    try:
        contents = file.file.read()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read file: {e}"
        )
    finally:
        file.file.close()

    # 1. Run real AI biometric face embedding extraction
    biometric_res = extract_face_biometrics(contents)
    incoming_embedding = None
    if biometric_res["success"]:
        incoming_embedding = biometric_res["embedding"]

    # 2. Query ALL registered faces to see if it matches any protected user
    all_faces = db.query(RegisteredFace).all()
    best_similarity = 0.0
    matched_twin_id = None
    matched_user_id = None

    if incoming_embedding is not None:
        for face in all_faces:
            try:
                # Optimized: Cache decrypted embeddings to prevent repeating Fernet AES-256 decryption
                import json
                from app.core.redis_cache import cache_get, cache_set
                cache_key = f"face_emb_decrypted:{face.id}"
                cached = cache_get(cache_key)
                if cached:
                    decrypted_emb = json.loads(cached)
                else:
                    decrypted_emb = decrypt_embedding(face.encrypted_embedding)
                    cache_set(cache_key, json.dumps(decrypted_emb), expire_seconds=86400)
                
                similarity_score = compute_similarity(incoming_embedding, decrypted_emb)
                if similarity_score > best_similarity:
                    best_similarity = similarity_score
                    matched_twin_id = face.id
                    matched_user_id = face.user_id
            except Exception as e:
                continue

    # 3. Execute Real AI detectors concurrently in parallel thread pool
    import asyncio
    loop = asyncio.get_running_loop()
    tasks = [
        loop.run_in_executor(None, detect_deepfake, contents),
        loop.run_in_executor(None, detect_faceswap, contents),
        loop.run_in_executor(None, analyze_morph, contents),
        loop.run_in_executor(None, detect_explicit_content, contents),
        loop.run_in_executor(None, detect_manipulation, contents)
    ]
    deepfake_res, faceswap_res, morph_res, nsfw_res, manipulation_res = await asyncio.gather(*tasks)

    deepfake_score = deepfake_res.get("deepfake_probability", 0.0)
    swap_score = faceswap_res.get("swap_probability", 0.0)
    morph_score = morph_res.get("morph_probability", 0.0)
    nsfw_score = nsfw_res.get("explicit_probability", 0.0)
    manipulation_score = max(manipulation_res.get("manipulation_probability", 0.0), swap_score)

    # 4. Calculate Risk
    face_detected = biometric_res["success"]
    has_registered_faces = (len(all_faces) > 0)
    
    risk_result = AdaptiveRiskEngine.calculate_risk(
        similarity=best_similarity,
        deepfake=deepfake_score,
        morph=morph_score,
        swap=swap_score,
        explicit=nsfw_score,
        manipulation=manipulation_score,
        face_detected=face_detected,
        has_registered_faces=has_registered_faces
    )


    overall_score = risk_result["overall_risk_score"]
    threat_level = risk_result["threat_level"]
    is_protected_match = best_similarity > 0.82  # Confirmed registered identity match

    # 5. Determine Verdict recommendation
    if threat_level == "CRITICAL" or (is_protected_match and threat_level in ["HIGH", "CRITICAL"]):
        status_verdict = "REJECT"
        explanation = f"REJECTED: Unauthorized facial likeness misuse detected. Matches registered protected digital twin (Similarity: {best_similarity*100:.1f}%)."
    elif is_protected_match or threat_level in ["HIGH", "MEDIUM"]:
        status_verdict = "NEEDS_VERIFICATION"
        explanation = f"NEEDS VERIFICATION: High similarity with registered digital twin. Review flag triggered for the owner."
    else:
        status_verdict = "APPROVE"
        explanation = "APPROVED: No unauthorized identity matches or severe deepfake anomalies detected."

    # Compile explanation AI anomalies
    anomalies = []
    if deepfake_score >= 0.55:
        anomalies.append("FFT high frequency periodic noise artifacts (Deepfake pattern)")
    if swap_score >= 0.55:
        anomalies.append("Blending boundary discontinuities or localized sharpness shifts")
    if morph_score >= 0.55:
        anomalies.append("Biometric asymmetry or landmark misalignment edges")
    if manipulation_score >= 0.50:
        anomalies.append("Compression grid discrepancies via JPEG Error Level Analysis (ELA)")
    if nsfw_score >= 0.55:
        anomalies.append("High continuous body skin patch concentration ratio")

    alert_id_str = None
    if is_protected_match:
        # Save forensic ScanHistory, EvidenceVault and Alert records in local database
        sha256 = hashlib.sha256(contents).hexdigest()

        scan = ScanHistory(
            user_id=matched_user_id,
            media_name=file.filename or "partner_upload.jpg",
            media_type="image" if "video" not in (file.content_type or "") else "video",
            risk_score=overall_score,
            threat_level=threat_level,
            threat_category="Protected Twin Match",
            results_json={
                "face_match": {
                    "match_percentage": best_similarity * 100.0,
                    "matched_twin_label": "Protected Digital Twin"
                },
                "detectors_breakdown": {
                    "deepfake": deepfake_score * 100.0,
                    "face_swap": swap_score * 100.0,
                    "morph": morph_score * 100.0,
                    "nsfw_explicit": nsfw_score * 100.0,
                    "ela_manipulation": manipulation_score * 100.0
                },
                "explainable_ai": {
                    "anomalies": anomalies
                },
                "metadata_integrity": 100.0
            },
            explanation=risk_result["explanation"]
        )
        db.add(scan)
        db.commit()
        db.refresh(scan)

        # Seal in EvidenceVault
        existing_evidence = db.query(EvidenceVault).filter(EvidenceVault.sha256_hash == sha256).first()
        if existing_evidence:
            trail = list(existing_evidence.audit_trail)
            trail.append({
                "event": "EVIDENCE_RE_SCANNED_PARTNER",
                "timestamp": datetime.utcnow().isoformat(),
                "details": f"File verified by partner: {platform_name or source_domain or 'N/A'}. New Scan ID: {scan.id} linked."
            })
            existing_evidence.audit_trail = trail
            existing_evidence.scan_id = scan.id
            existing_evidence.ai_results = scan.results_json
            db.commit()
            evidence = existing_evidence
        else:
            evidence = EvidenceVault(
                scan_id=scan.id,
                sha256_hash=sha256,
                file_metadata={
                    "media_name": file.filename or "partner_upload.jpg",
                    "media_type": "image" if "video" not in (file.content_type or "") else "video",
                    "file_hash_sha256": sha256,
                    "scan_time": datetime.utcnow().isoformat(),
                    "file_size_bytes": len(contents)
                },
                ai_results=scan.results_json,
                is_sealed=True,
                audit_trail=[
                    {
                        "event": "EVIDENCE_SEALED_PARTNER",
                        "timestamp": datetime.utcnow().isoformat(),
                        "details": f"Registered face matched on partner verification: {platform_name or source_domain or 'N/A'}."
                    }
                ]
            )
            db.add(evidence)
            db.commit()

        parsed_upload_time = None
        if upload_time:
            try:
                parsed_upload_time = datetime.fromisoformat(upload_time)
            except Exception:
                pass
        if not parsed_upload_time:
            parsed_upload_time = datetime.utcnow()

        # Create Alert
        profile_name = db.query(RegisteredFace.label).filter(RegisteredFace.id == matched_twin_id).scalar()
        alert = Alert(
            user_id=matched_user_id,
            scan_id=scan.id,
            registered_profile_name=profile_name or "Protected Twin",
            detection_source="Partner Upload",
            status="REJECTED" if status_verdict == "REJECT" else "UNRESOLVED",
            partner_platform=platform_name or source_domain or "Integrated Partner",
            partner_upload_time=parsed_upload_time,
            partner_country=country,
            partner_device=device_type,
            partner_browser=browser,
            partner_account_id=upload_account_id
        )
        db.add(alert)
        db.commit()
        db.refresh(alert)
        alert_id_str = str(alert.id)

        # Notify the registered owner in-app
        NotificationService.create_notification(
            db=db,
            user_id=matched_user_id,
            title="Potential Unauthorized Face Misuse Detected",
            message=f"Critical alert: External upload matched on '{platform_name or source_domain or 'Partner platform'}'. Authorize or Block immediately.",
            type="error"
        )
        
        # Log audit trail if auto-rejected
        if status_verdict == "REJECT":
            audit = AuditLog(
                user_id=matched_user_id,
                action="ALERT_PARTNER_AUTO_REJECTED",
                details=f"Partner upload automatically rejected by Guardian block filter. Platform: '{alert.partner_platform}'. File hash: {sha256}"
            )
            db.add(audit)
            db.commit()

    details_dict = {
        "is_matched_to_protected_identity": is_protected_match,
        "match_confidence_score": best_similarity * 100.0,
        "deepfake_probability": deepfake_score * 100.0,
        "face_swap_probability": swap_score * 100.0,
        "morph_probability": morph_score * 100.0,
        "manipulation_probability": manipulation_score * 100.0,
        "explicit_probability": nsfw_score * 100.0,
        "anomalies": anomalies
    }
    
    if alert_id_str:
        details_dict["alert_id"] = alert_id_str

    return {
        "status": status_verdict,
        "risk_score": overall_score,
        "threat_level": threat_level,
        "threat_category": "Protected Twin Match" if is_protected_match else "Unregistered Scanner File",
        "explanation": explanation,
        "details": details_dict
    }

@router.get("/verify/{alert_id}/status")
def check_verification_status(
    alert_id: str,
    db: Session = Depends(get_db)
):
    """
    Status polling endpoint for partners.
    Returns whether the owner has approved, rejected, or is still reviewing the upload.
    """
    try:
        alert_uuid = uuid.UUID(alert_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid alert UUID format")
        
    alert = db.query(Alert).filter(Alert.id == alert_uuid).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert / Verification ID not found")
        
    return {
        "alert_id": str(alert.id),
        "status": alert.status,  # APPROVED, REJECTED, UNRESOLVED, HUMAN_REVIEW
        "decision_time": datetime.utcnow().isoformat() if alert.status in ["APPROVED", "REJECTED"] else None
    }
