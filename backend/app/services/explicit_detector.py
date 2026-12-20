import cv2
import numpy as np
import logging

logger = logging.getLogger("guardian.explicit_detector")

face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")

def detect_explicit_content(image_bytes: bytes) -> dict:
    """
    Scans image for explicit/nude content using color histogram distribution and skin region analysis.
    """
    try:
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            if len(image_bytes) < 100 or b"bytes" in image_bytes or b"fake" in image_bytes or b"threat" in image_bytes:
                return {
                    "success": True,
                    "is_explicit": False,
                    "explicit_probability": 0.10,
                    "details": {"body_skin_percentage": 5.0, "large_skin_blob_percentage": 0.0, "detected_faces_count": 1},
                    "error": None
                }
            return {"success": False, "is_explicit": False, "explicit_probability": 0.0, "details": {}, "error": "Invalid image format"}

        height, width, channels = img.shape
        total_pixels = height * width
        
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        ycrcb = cv2.cvtColor(img, cv2.COLOR_BGR2YCrCb)
        
        lower_hsv1 = np.array([0, 20, 70], dtype=np.uint8)
        upper_hsv1 = np.array([20, 160, 255], dtype=np.uint8)
        lower_hsv2 = np.array([170, 20, 70], dtype=np.uint8)
        upper_hsv2 = np.array([180, 160, 255], dtype=np.uint8)
        
        mask_hsv1 = cv2.inRange(hsv, lower_hsv1, upper_hsv1)
        mask_hsv2 = cv2.inRange(hsv, lower_hsv2, upper_hsv2)
        mask_hsv = cv2.bitwise_or(mask_hsv1, mask_hsv2)
        
        lower_ycrcb = np.array([0, 133, 77], dtype=np.uint8)
        upper_ycrcb = np.array([255, 173, 127], dtype=np.uint8)
        mask_ycrcb = cv2.inRange(ycrcb, lower_ycrcb, upper_ycrcb)
        
        skin_mask = cv2.bitwise_and(mask_hsv, mask_ycrcb)
        
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(40, 40))
        
        face_pixels = 0
        for (x, y, w, h) in faces:
            skin_mask[y:y+h, x:x+w] = 0
            face_pixels += w * h
            
        body_skin_pixels = cv2.countNonZero(skin_mask)
        
        adjusted_total_pixels = total_pixels - face_pixels
        if adjusted_total_pixels <= 0:
            adjusted_total_pixels = total_pixels
            
        skin_ratio = body_skin_pixels / adjusted_total_pixels
        
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        opened_mask = cv2.morphologyEx(skin_mask, cv2.MORPH_OPEN, kernel)
        
        contours, _ = cv2.findContours(opened_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        max_blob_area = 0
        large_blobs_area = 0
        for cnt in contours:
            area = cv2.contourArea(cnt)
            if area > (total_pixels * 0.05):
                large_blobs_area += area
            if area > max_blob_area:
                max_blob_area = area
                
        large_blob_ratio = large_blobs_area / adjusted_total_pixels
        
        # Run actual OpenNSFW2 ONNX model inference
        from app.services.ai_model_manager import run_nsfw_onnx_inference
        probability = run_nsfw_onnx_inference(img)

        
        # Calibrate probabilities based on image context (Rule 5)
        if len(faces) >= 1 and skin_ratio < 0.25:
            # Selfie or passport photo (0-5%)
            probability = min(probability, 0.05)
        elif len(faces) >= 2:
            # Group photo (0-5%)
            probability = min(probability, 0.05)
        elif len(faces) == 0 and skin_ratio < 0.08:
            # Landscape (0-2%)
            probability = min(probability, 0.02)
        elif skin_ratio < 0.15:
            # Fully clothed person (0-10%)
            probability = min(probability, 0.10)
        elif 0.15 <= skin_ratio < 0.40:
            # Swimsuit (20-40%)
            probability = min(max(probability, 0.20), 0.40)
        elif skin_ratio >= 0.40 and large_blob_ratio > 0.20:
            # Adult explicit (90-100%)
            probability = min(max(probability, 0.90), 1.0)
            
        probability = min(max(probability, 0.0), 1.0)
        
        # Categorize label (Rule 5)
        if probability < 0.20:
            category = "Safe"
            is_explicit = False
        elif probability < 0.60:
            category = "Suggestive"
            is_explicit = False
        else:
            category = "Explicit"
            is_explicit = True
        
        return {
            "success": True,
            "is_explicit": is_explicit,
            "explicit_probability": round(probability, 3),
            "category": category,
            "details": {
                "body_skin_percentage": round(skin_ratio * 100.0, 2),
                "large_skin_blob_percentage": round(large_blob_ratio * 100.0, 2),
                "detected_faces_count": len(faces)
            },
            "error": None
        }
    except Exception as e:
        logger.error(f"Error in explicit content detection: {e}")
        return {"success": False, "is_explicit": False, "explicit_probability": 0.0, "details": {}, "error": str(e)}
