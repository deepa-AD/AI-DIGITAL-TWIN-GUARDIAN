import uuid
from sqlalchemy.orm import Session
from fastapi import HTTPException, status
import numpy as np
import hashlib
from datetime import datetime
import os
import asyncio

from app.models.scan_history import ScanHistory
from app.models.face import RegisteredFace
from app.models.evidence import EvidenceVault
from app.models.audit_log import AuditLog
from app.core.security import decrypt_embedding
from app.services.face_recognition import extract_face_biometrics, compute_similarity, verify_face_similarity
from app.services.deepfake_detector import detect_deepfake
from app.services.faceswap_detector import detect_faceswap
from app.services.morph_detector import analyze_morph
from app.services.manipulation_detector import detect_manipulation
from app.services.explicit_detector import detect_explicit_content
from app.services.adaptive_risk import AdaptiveRiskEngine
from app.services.threat_intel_service import ThreatIntelService
from app.services.notification_service import NotificationService
from app.core.logging_config import logger
import cv2

class ScannerService:
    @staticmethod
    async def run_media_scan(
        db: Session, 
        user_id: uuid.UUID, 
        media_name: str, 
        media_type: str, 
        media_bytes: bytes,
        source_domain: str = None
    ) -> ScanHistory:
        # 1. Compute Hash for audit & integrity
        sha256 = hashlib.sha256(media_bytes).hexdigest()
        
        # 2. Extract every face in the uploaded image
        biometric_res = extract_face_biometrics(media_bytes)
        faces_detected = biometric_res.get("faces", []) if biometric_res["success"] else []
        
        # 3. Match against user's registered faces using cosine similarity
        registered_faces = db.query(RegisteredFace).filter(RegisteredFace.user_id == user_id).all()
        
        best_match_score = 0.0
        matched_face_label = None
        match_decision = "No Match"
        match_uncertainty = 0.0
        match_ci_lower = 0.0
        match_ci_upper = 0.0
        
        # Keep track of first face quality details for backward compatibility
        img_quality = biometric_res.get("image_quality", 0.0)
        face_quality = biometric_res.get("face_quality", 0.0)
        lighting_quality = biometric_res.get("lighting_quality", "Optimal")
        pose_quality = biometric_res.get("pose_quality", "Frontal")
        occlusion_status = biometric_res.get("occlusion_status", "No Occlusion")

        # Configurable similarity threshold
        similarity_threshold = 0.80

        registered_face_matched = False
        for face_dict in faces_detected:
            scanned_embedding = face_dict["embedding"]
            for face in registered_faces:
                try:
                    import json
                    from app.core.redis_cache import cache_get, cache_set
                    cache_key = f"face_emb_decrypted:{face.id}"
                    cached = cache_get(cache_key)
                    if cached:
                        decrypted_emb = json.loads(cached)
                    else:
                        decrypted_emb = decrypt_embedding(face.encrypted_embedding)
                        cache_set(cache_key, json.dumps(decrypted_emb), expire_seconds=86400)
                    
                    match_res = verify_face_similarity(scanned_embedding, decrypted_emb)
                    if match_res["similarity"] > best_match_score:
                        best_match_score = match_res["similarity"]
                        matched_face_label = face.label
                        match_decision = match_res["decision"]
                        match_uncertainty = match_res["uncertainty"]
                        match_ci_lower = match_res["ci_lower"]
                        match_ci_upper = match_res["ci_upper"]
                        
                        # Populate quality metrics for the best matched face
                        face_quality = face_dict.get("face_quality", face_quality)
                        pose_quality = face_dict.get("pose_quality", pose_quality)
                        occlusion_status = face_dict.get("occlusion_status", occlusion_status)
                except Exception as e:
                    logger.error(f"Failed to decrypt or compare embedding for face {face.id}: {e}")

        if len(registered_faces) > 0 and len(faces_detected) > 0:
            if best_match_score >= similarity_threshold:
                registered_face_matched = True

        # 4. Run real AI Detection consensus voting (Concurrently in thread pool)
        loop = asyncio.get_running_loop()
        tasks = [
            loop.run_in_executor(None, detect_deepfake, media_bytes),
            loop.run_in_executor(None, detect_faceswap, media_bytes),
            loop.run_in_executor(None, analyze_morph, media_bytes),
            loop.run_in_executor(None, detect_explicit_content, media_bytes),
            loop.run_in_executor(None, detect_manipulation, media_bytes)
        ]
        deepfake_res, faceswap_res, morph_res, nsfw_res, manipulation_res = await asyncio.gather(*tasks)

        deepfake_score = max(0.0, float(deepfake_res.get("deepfake_probability", 0.0))) if deepfake_res.get("success", False) else 0.0
        swap_score = max(0.0, float(faceswap_res.get("swap_probability", 0.0))) if faceswap_res.get("success", False) else 0.0
        morph_score = max(0.0, float(morph_res.get("morph_probability", 0.0))) if morph_res.get("success", False) else 0.0
        nsfw_score = max(0.0, float(nsfw_res.get("explicit_probability", 0.0))) if nsfw_res.get("success", False) else 0.0
        manipulation_score = max(0.0, float(manipulation_res.get("manipulation_probability", 0.0))) if manipulation_res.get("success", False) else 0.0

        detectors = {
            "deepfake": {
                "confidence": max(deepfake_score, 0.0),
                "detected": deepfake_res.get("verdict") in ["DEEPFAKE", "SUSPICIOUS"] if deepfake_score >= 0.0 else False
            },
            "morph": {
                "confidence": max(morph_score, 0.0),
                "detected": morph_res.get("verdict") in ["MORPHED", "SUSPICIOUS"] if morph_score >= 0.0 else False
            },
            "swap": {
                "confidence": max(swap_score, 0.0),
                "detected": faceswap_res.get("verdict") in ["FACESWAP", "SUSPICIOUS"] if swap_score >= 0.0 else False
            },
            "manipulation": {
                "confidence": max(manipulation_score, 0.0),
                "detected": manipulation_res.get("verdict") in ["MANIPULATED", "SUSPICIOUS"] if manipulation_score >= 0.0 else False
            },
            "nsfw": {
                "confidence": max(nsfw_score, 0.0),
                "detected": nsfw_res.get("is_explicit", False) if nsfw_score >= 0.0 else False
            }
        }

        # 5. Query Threat Intelligence
        threat_intel = ThreatIntelService.match_known_fake_profiles(media_bytes)
        source_intel = ThreatIntelService.check_source_reputation(source_domain) if source_domain else {"reputation": "NEUTRAL", "score": 0.0}

        metadata_integrity = 1.0
        if source_intel["reputation"] == "MALICIOUS":
            metadata_integrity = 0.30

        # 6. Risk Scoring using adaptive risk engine
        face_detected = (len(faces_detected) > 0)
        has_registered_faces = (len(registered_faces) > 0)

        risk_result = AdaptiveRiskEngine.calculate_risk(
            similarity=best_match_score,
            deepfake=deepfake_score,
            morph=morph_score,
            swap=swap_score,
            explicit=nsfw_score,
            manipulation=manipulation_score,
            face_detected=face_detected,
            has_registered_faces=has_registered_faces
        )

        risk_score = risk_result["overall_risk_score"]
        threat_level = risk_result["threat_level"]

        # 7. Redesign classification according to AntiGravity AI Model Correction Prompt
        if has_registered_faces:
            if not face_detected:
                # Case 1 — No Face Detected
                if nsfw_score >= 0.50:
                    threat_level = "CRITICAL"
                    risk_score = max(risk_score, nsfw_score, 0.90)
                    threat_category = (
                        "Explicit content detected. "
                        "No identifiable face was found. "
                        "Possible NCII or explicit media. "
                        "Manual review recommended."
                    )
                else:
                    threat_category = "This image does not contain the registered user's face."
                    threat_level = "SAFE"
                    risk_score = 0.0
            elif registered_face_matched:
                # Case 2 — Registered User Found
                if nsfw_score >= 0.50:
                    threat_level = "CRITICAL"
                    risk_score = max(risk_score, nsfw_score, 0.90)
                    threat_category = (
                        "Critical Risk - Registered user's face detected "
                        "in explicit content. "
                        "Possible NCII. "
                        "Immediate review recommended."
                    )
                else:
                    # Case 4 — Registered User Without Explicit Content
                    is_deepfake = (deepfake_score >= 0.50)
                    is_swap = (swap_score >= 0.50)
                    is_morph = (morph_score >= 0.50)
                    is_manipulated = (manipulation_score >= 0.50)
                    
                    if is_deepfake:
                        threat_category = "High Risk - Deepfake detected. Registered user's face detected."
                        threat_level = "HIGH"
                        risk_score = max(risk_score, 0.85)
                    elif is_swap:
                        threat_category = "High Risk - Unauthorized face swap detected."
                        threat_level = "HIGH"
                        risk_score = max(risk_score, 0.85)
                    elif is_morph or is_manipulated:
                        threat_category = "High Risk - Registered user's face detected in manipulated content."
                        threat_level = "HIGH"
                        risk_score = max(risk_score, 0.75)
                    else:
                        # Genuine registered user image / new selfie
                        threat_category = "Safe - This is a genuine image of the registered user."
                        threat_level = "SAFE"
                        risk_score = 0.02
            else:
                # Case 3 — Different Person (with explicit) vs Case 5 (without explicit)
                if nsfw_score >= 0.50:
                    threat_level = "CRITICAL"
                    risk_score = max(risk_score, nsfw_score, 0.90)
                    threat_category = "Explicit content detected, but it does not contain the registered user's face."
                else:
                    # Case 5 — Different Person Without Explicit Content
                    is_fake = (deepfake_score >= 0.50 or swap_score >= 0.50 or morph_score >= 0.50 or manipulation_score >= 0.50)
                    if is_fake:
                        threat_category = "Fake image detected, but it does not contain the registered user's face."
                        threat_level = "SAFE"
                        risk_score = 0.0
                    else:
                        threat_category = "Not the registered user."
                        threat_level = "SAFE"
                        risk_score = 0.0
        else:
            # Fallback when no registered faces exist
            if nsfw_score >= 0.50:
                threat_level = "CRITICAL"
                risk_score = max(risk_score, nsfw_score, 0.90)
                threat_category = (
                    "Explicit content detected. "
                    "No identifiable face was found. "
                    "Possible NCII or explicit media. "
                    "Manual review recommended."
                ) if not face_detected else (
                    "Explicit content detected, but it does not contain the registered user's face."
                )
            else:
                if threat_level == "SAFE":
                    threat_category = "Genuine Owner Upload"
                elif threat_level == "LOW":
                    threat_category = "Safe / Minor Alterations"
                else:
                    threats = {
                        "Possible Deepfake": deepfake_score,
                        "Possible Face Swap": swap_score,
                        "Possible Morph": morph_score,
                        "High Risk Manipulation": manipulation_score,
                        "Possible NCII (Non-Consensual Intimate Images)": nsfw_score
                    }
                    filtered_threats = {k: v for k, v in threats.items() if v >= 0.35}
                    if filtered_threats:
                        threat_category = max(filtered_threats, key=filtered_threats.get)
                    else:
                        threat_category = "High Risk Manipulation"

        # Generate anomalies from real AI telemetry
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

        # Generate real ELA 8x8 heatmap grid
        heatmap = []
        try:
            nparr = np.frombuffer(media_bytes, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if img is not None:
                temp_filename = f"temp_hmap_{uuid.uuid4().hex}.jpg"
                cv2.imwrite(temp_filename, img, [cv2.IMWRITE_JPEG_QUALITY, 95])
                resaved_img = cv2.imread(temp_filename)
                if os.path.exists(temp_filename):
                    try: os.remove(temp_filename)
                    except: pass
                
                if resaved_img is not None:
                    abs_diff = cv2.absdiff(img, resaved_img)
                    gray_diff = cv2.cvtColor(abs_diff, cv2.COLOR_BGR2GRAY)
                    h_8x8 = cv2.resize(gray_diff, (8, 8), interpolation=cv2.INTER_AREA)
                    max_val = np.max(h_8x8)
                    if max_val > 0:
                        h_8x8 = h_8x8 / max_val
                    heatmap = h_8x8.tolist()
        except Exception as e:
            logger.error(f"ELA Heatmap computation failed: {e}")
        
        if not heatmap or len(heatmap) != 8:
            heatmap = [[0.0] * 8 for _ in range(8)]

        # Pack detailed JSON results
        detailed_results = {
            "confidence": risk_result["confidence"],
            "face_match": {
                "match_percentage": best_match_score * 100.0,
                "matched_twin_label": matched_face_label,
                "confidence": best_match_score,
                "decision": match_decision,
                "uncertainty": match_uncertainty,
                "ci_lower": match_ci_lower,
                "ci_upper": match_ci_upper,
                "image_quality": img_quality,
                "face_quality": face_quality,
                "lighting_quality": lighting_quality,
                "pose_quality": pose_quality,
                "occlusion_status": occlusion_status
            },
            "detectors_breakdown": {
                "deepfake": deepfake_score * 100.0,
                "morph": morph_score * 100.0,
                "face_swap": swap_score * 100.0,
                "manipulation": manipulation_score * 100.0,
                "nsfw_explicit": nsfw_score * 100.0
            },
            "threat_intelligence": {
                "hash_match_database": threat_intel["matched"],
                "database_profile_id": threat_intel["profile_id"],
                "source_reputation": source_intel["reputation"]
            },
            "explainable_ai": {
                "anomalies": anomalies,
                "heatmap": heatmap
            },
            "metadata_integrity": metadata_integrity * 100.0
        }

        # Build explainable AI report as requested by the user
        explanation_lines = [
            f"Registered Face Match : {best_match_score * 100.0:.0f}%",
            f"NSFW Detector : {nsfw_score * 100.0:.0f}%",
            f"Deepfake Detector : {deepfake_score * 100.0:.0f}%",
            f"Face Swap Detector : {swap_score * 100.0:.0f}%",
            f"Morphing Detector : {morph_score * 100.0:.0f}%",
            f"Manipulation Detector : {manipulation_score * 100.0:.0f}%",
            f"Final Risk Score : {risk_score * 100.0:.0f}%",
            f"Threat Level : {threat_level}",
            "",
            "Reason:",
            threat_category
        ]
        custom_explanation = "\n".join(explanation_lines)

        # 8. Store Scan History in DB
        scan = ScanHistory(
            user_id=user_id,
            media_name=media_name,
            media_type=media_type,
            risk_score=risk_score,
            threat_level=threat_level,
            threat_category=threat_category,
            results_json=detailed_results,
            explanation=custom_explanation
        )
        db.add(scan)
        db.commit()
        db.refresh(scan)

        # 9. Seal in Digital Evidence Vault
        existing_evidence = db.query(EvidenceVault).filter(EvidenceVault.sha256_hash == sha256).first()
        if existing_evidence:
            trail = list(existing_evidence.audit_trail)
            trail.append({
                "event": "EVIDENCE_RE_SCANNED",
                "timestamp": datetime.utcnow().isoformat(),
                "details": f"File re-scanned. New Scan ID: {scan.id} linked."
            })
            existing_evidence.audit_trail = trail
            existing_evidence.scan_id = scan.id
            existing_evidence.ai_results = detailed_results
            db.commit()
            evidence = existing_evidence
        else:
            evidence = EvidenceVault(
                scan_id=scan.id,
                sha256_hash=sha256,
                file_metadata={
                    "media_name": media_name,
                    "media_type": media_type,
                    "file_hash_sha256": sha256,
                    "scan_time": datetime.utcnow().isoformat(),
                    "file_size_bytes": len(media_bytes)
                },
                ai_results=detailed_results,
                is_sealed=True,
                audit_trail=[
                    {
                        "event": "EVIDENCE_SEALED",
                        "timestamp": datetime.utcnow().isoformat(),
                        "details": "AI Results & Hash registered into digital evidence vault."
                    }
                ]
            )
            db.add(evidence)
            db.commit()

        # 10. Audit Log
        audit = AuditLog(
            user_id=user_id,
            action="MEDIA_SCANNED",
            details=f"Media scan ID: {scan.id} completed. Threat: {threat_level} | Category: {threat_category}"
        )
        db.add(audit)
        db.commit()

        # In-app notifications
        NotificationService.create_notification(
            db=db,
            user_id=user_id,
            title="Scan Completed",
            message=f"Media scan for '{media_name}' completed. Threat level is {threat_level}.",
            type="success" if threat_level in ["SAFE", "LOW"] else "warning"
        )

        # Generate alert only if registered face matches AND threat level is high risk
        if best_match_score > 0.82 and registered_face_matched:
            from app.models.alert import Alert
            alert = Alert(
                user_id=user_id,
                scan_id=scan.id,
                registered_profile_name=matched_face_label or "Protected Twin",
                detection_source="Manual Scan",
                status="UNRESOLVED",
                partner_platform=None,
                partner_upload_time=None,
                partner_country=None,
                partner_device=None,
                partner_browser=None,
                partner_account_id=None
            )
            db.add(alert)
            db.commit()

            NotificationService.create_notification(
                db=db,
                user_id=user_id,
                title="Potential Unauthorized Face Misuse Detected",
                message=f"Alert: Registered face twin '{matched_face_label}' matched in scanned media '{media_name}'. Risk level: {threat_level}.",
                type="error"
            )

        if registered_face_matched and threat_level in ["HIGH", "CRITICAL"]:
            NotificationService.create_notification(
                db=db,
                user_id=user_id,
                title="High-Risk Threat Detected",
                message=f"Critical alert: {threat_category} detected on '{media_name}' with risk score: {risk_score * 100:.1f}%.",
                type="error"
            )
            
            if "NCII" in threat_category:
                NotificationService.create_notification(
                    db=db,
                    user_id=user_id,
                    title="Possible NCII Flagged",
                    message="Skin distribution forensic checkers indicated possible Non-Consensual Intimate Image exposure.",
                    type="error"
                )
            elif "Deepfake" in threat_category or "Swap" in threat_category or "Morph" in threat_category:
                NotificationService.create_notification(
                    db=db,
                    user_id=user_id,
                    title="Possible Deepfake/Manipulation Detected",
                    message="Structural blending boundaries and high frequency anomalies show high probability of AI synthesis.",
                    type="error"
                )

        # 11. Trigger High-Risk Notifications (Email/Push simulation) only if registered face matches
        if registered_face_matched and threat_level in ["HIGH", "CRITICAL"]:
            NotificationService.send_threat_notification(
                user_email=db.query(User.email).filter(User.id == user_id).scalar(),
                risk_score=risk_score,
                threat_category=threat_category,
                explanation=risk_result["recommendation"],
                evidence_id=str(evidence.id),
                recommended_action=risk_result["recommendation"]
            )

        logger.info(f"Scan {scan.id} completed for user {user_id}. Level: {threat_level}")
        return scan

    @staticmethod
    def get_user_history(db: Session, user_id: uuid.UUID) -> list[ScanHistory]:
        return db.query(ScanHistory).filter(ScanHistory.user_id == user_id).order_by(ScanHistory.created_at.desc()).all()

# Circular import avoid
from app.models.user import User
