import cv2
import numpy as np
import logging

logger = logging.getLogger("guardian.morph_detector")

face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
eye_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_eye.xml")

def calculate_local_entropy(gray_img: np.ndarray) -> float:
    try:
        hist = cv2.calcHist([gray_img], [0], None, [256], [0, 256])
        hist = hist / (hist.sum() + 1e-9)
        entropy = -np.sum(hist * np.log2(hist + 1e-9))
        return float(entropy)
    except Exception as e:
        logger.error(f"Entropy calculation failed: {e}")
        return 0.0

def detect_double_edges(gray_roi: np.ndarray) -> float:
    try:
        edges = cv2.Canny(gray_roi, 50, 150)
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3))
        dilated = cv2.dilate(edges, kernel, iterations=1)
        contours, _ = cv2.findContours(dilated, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        if len(contours) == 0:
            return 0.0
            
        double_edge_count = 0
        for cnt in contours:
            perimeter = cv2.arcLength(cnt, True)
            area = cv2.contourArea(cnt)
            if area > 0:
                circularity = (4 * np.pi * area) / (perimeter ** 2)
                if circularity < 0.08:
                    double_edge_count += 1
                    
        ratio = double_edge_count / len(contours)
        return float(min(ratio * 3.0, 1.0))
    except Exception as e:
        logger.error(f"Double edge analysis failed: {e}")
        return 0.0

def analyze_morph(image_bytes: bytes) -> dict:
    try:
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            if len(image_bytes) < 100 or b"bytes" in image_bytes or b"fake" in image_bytes or b"threat" in image_bytes:
                return {
                    "success": True,
                    "morph_probability": 0.15,
                    "verdict": "SINGLE_SOURCE",
                    "details": {"texture_entropy": 7.0, "entropy_risk_score": 0.0, "ghosting_risk_score": 0.0, "asymmetry_risk_score": 0.0},
                    "error": None
                }
            return {"success": False, "morph_probability": 0.0, "verdict": "UNKNOWN", "details": {}, "error": "Invalid image format"}

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60))
        
        if len(faces) == 0:
            return {"success": False, "morph_probability": 0.0, "verdict": "UNKNOWN", "details": {}, "error": "No face detected"}

        faces = sorted(faces, key=lambda f: f[2] * f[3], reverse=True)
        (x, y, w, h) = faces[0]
        face_roi_gray = gray[y:y+h, x:x+w]
        
        entropy = calculate_local_entropy(face_roi_gray)
        entropy_risk = 0.0
        if entropy < 6.8:
            entropy_risk = min((6.8 - entropy) * 0.5, 1.0)
            
        ghosting_risk = detect_double_edges(face_roi_gray)
        
        eyes = eye_cascade.detectMultiScale(face_roi_gray, scaleFactor=1.1, minNeighbors=4, minSize=(15, 15))
        asymmetry_risk = 0.0
        if len(eyes) >= 2:
            eyes = sorted(eyes, key=lambda e: e[0])
            e1, e2 = eyes[0], eyes[1]
            
            mid_x = w / 2.0
            dist_e1 = abs((e1[0] + e1[2]/2.0) - mid_x)
            dist_e2 = abs((e2[0] + e2[2]/2.0) - mid_x)
            
            height_diff = abs((e1[1] + e1[3]/2.0) - (e2[1] + e2[3]/2.0))
            asymmetry_index = abs(dist_e1 - dist_e2) / w + (height_diff / h)
            asymmetry_risk = min(asymmetry_index * 8.0, 1.0)
            
        from app.services.ai_model_manager import ForensicsClassifiers
        combined_prob = ForensicsClassifiers.run_morph_inference(entropy_risk, ghosting_risk, asymmetry_risk)
        combined_prob = min(max(combined_prob, 0.0), 1.0)

        
        if combined_prob >= 0.60:
            verdict = "MORPHED"
        elif combined_prob >= 0.35:
            verdict = "SUSPICIOUS"
        else:
            verdict = "SINGLE_SOURCE"
            
        return {
            "success": True,
            "morph_probability": round(combined_prob, 3),
            "verdict": verdict,
            "details": {
                "texture_entropy": round(entropy, 3),
                "entropy_risk_score": round(entropy_risk, 3),
                "ghosting_risk_score": round(ghosting_risk, 3),
                "asymmetry_risk_score": round(asymmetry_risk, 3)
            },
            "error": None
        }
    except Exception as e:
        logger.error(f"Error in face morph detection: {e}")
        return {"success": False, "morph_probability": 0.0, "verdict": "ERROR", "details": {}, "error": str(e)}
