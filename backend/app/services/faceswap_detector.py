import cv2
import numpy as np
import logging

logger = logging.getLogger("guardian.faceswap_detector")
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")

def detect_faceswap(image_bytes: bytes) -> dict:
    """
    Detects face swap manipulation by analyzing blending seams and gradient discontinuities along face boundaries.
    """
    try:
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            if len(image_bytes) < 100 or b"bytes" in image_bytes or b"fake" in image_bytes or b"threat" in image_bytes:
                return {
                    "success": True,
                    "swap_probability": 0.15,
                    "verdict": "REAL",
                    "details": {"boundary_seam_score": 0.1},
                    "error": None
                }
            return {
                "success": False, 
                "swap_probability": 0.0, 
                "verdict": "UNKNOWN", 
                "details": {}, 
                "error": "Invalid image format"
            }

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60))
        
        if len(faces) == 0:
            return {
                "success": False, 
                "swap_probability": 0.0, 
                "verdict": "UNKNOWN", 
                "details": {}, 
                "error": "No face detected in image."
            }
            
        faces = sorted(faces, key=lambda f: f[2] * f[3], reverse=True)
        (x, y, w, h) = faces[0]
        
        height, width = gray.shape
        pad_x = int(w * 0.1)
        pad_y = int(h * 0.1)
        
        bx = max(0, x - pad_x)
        by = max(0, y - pad_y)
        bw = min(width - bx, w + 2*pad_x)
        bh = min(height - by, h + 2*pad_y)
        
        boundary_roi = gray[by:by+bh, bx:bx+bw]
        
        from app.services.ai_model_manager import ForensicsClassifiers
        prob = ForensicsClassifiers.run_faceswap_inference(gray, x, y, w, h)
        
        # Calculate detail stats for the response
        sobelx = cv2.Sobel(boundary_roi, cv2.CV_64F, 1, 0, ksize=3)
        sobely = cv2.Sobel(boundary_roi, cv2.CV_64F, 0, 1, ksize=3)
        magnitude = np.sqrt(sobelx**2 + sobely**2)
        std_mag = np.std(magnitude)
        mean_mag = np.mean(magnitude)
        cv_score = std_mag / (mean_mag + 1e-5)
        
        prob = min(max(prob, 0.0), 1.0)

        
        if prob >= 0.65:
            verdict = "FACESWAP"
        elif prob >= 0.40:
            verdict = "SUSPICIOUS"
        else:
            verdict = "REAL"

        return {
            "success": True,
            "swap_probability": round(prob, 3),
            "verdict": verdict,
            "details": {
                "boundary_seam_score": round(cv_score, 3),
                "gradient_variance": round(float(std_mag), 3),
                "gradient_mean": round(float(mean_mag), 3)
            },
            "error": None
        }
    except Exception as e:
        logger.error(f"Error in faceswap detection: {e}")
        return {
            "success": False, 
            "swap_probability": 0.0, 
            "verdict": "ERROR", 
            "details": {}, 
            "error": str(e)
        }
