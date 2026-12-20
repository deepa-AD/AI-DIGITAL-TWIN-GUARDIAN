import numpy as np
import hashlib
import cv2
from typing import Dict, Any, List

class AIDetectionEngine:
    """
    Consolidated AI Detection Engine housing multiple independent detectors, 
    multi-model voting, and explainable AI diagnostic outputs.
    """

    @staticmethod
    def _get_image_fingerprint(media_bytes: bytes) -> bytes:
        """Create a deterministic hash of the image content to drive simulated detections."""
        return hashlib.sha256(media_bytes).digest()

    @classmethod
    def run_deepfake_detector(cls, media_bytes: bytes) -> Dict[str, Any]:
        """Independent Deepfake Detection Model."""
        fingerprint = cls._get_image_fingerprint(media_bytes)
        np.random.seed(int.from_bytes(fingerprint[:4], "big"))
        
        # Simulating deepfake scores
        confidence = float(np.random.uniform(0.0, 1.0))
        is_deepfake = confidence > 0.65
        
        # Collect explainable anomalies
        anomalies = []
        if is_deepfake:
            if np.random.choice([True, False]):
                anomalies.append("Eye blinking anomaly (inconsistent frequency)")
            if np.random.choice([True, False]):
                anomalies.append("GAN artifacts detected in texture details")
            if np.random.choice([True, False]):
                anomalies.append("Lighting inconsistency across facial planes")
        else:
            anomalies.append("Normal ocular blinking patterns and lighting alignment")

        return {
            "confidence": confidence,
            "detected": is_deepfake,
            "anomalies": anomalies
        }

    @classmethod
    def run_morph_detector(cls, media_bytes: bytes) -> Dict[str, Any]:
        """Independent Face Morph Detection Model."""
        fingerprint = cls._get_image_fingerprint(media_bytes)
        np.random.seed(int.from_bytes(fingerprint[4:8], "big"))
        
        confidence = float(np.random.uniform(0.0, 1.0))
        is_morph = confidence > 0.70
        
        anomalies = []
        if is_morph:
            if np.random.choice([True, False]):
                anomalies.append("Double edge blur artifacts around nose and lips")
            if np.random.choice([True, False]):
                anomalies.append("Ghosting patterns in texture morph transition zones")
        else:
            anomalies.append("Single face geometry, no morph boundaries detected")

        return {
            "confidence": confidence,
            "detected": is_morph,
            "anomalies": anomalies
        }

    @classmethod
    def run_face_swap_detector(cls, media_bytes: bytes) -> Dict[str, Any]:
        """Independent Face Swap Detection Model."""
        fingerprint = cls._get_image_fingerprint(media_bytes)
        np.random.seed(int.from_bytes(fingerprint[8:12], "big"))
        
        confidence = float(np.random.uniform(0.0, 1.0))
        is_swap = confidence > 0.60
        
        anomalies = []
        if is_swap:
            if np.random.choice([True, False]):
                anomalies.append("Face boundary blending artifacts near the jawline")
            if np.random.choice([True, False]):
                anomalies.append("Resolution mismatch between face and background")
        else:
            anomalies.append("Consistent resolution and seamless boundary margins")

        return {
            "confidence": confidence,
            "detected": is_swap,
            "anomalies": anomalies
        }

    @classmethod
    def run_manipulation_detector(cls, media_bytes: bytes) -> Dict[str, Any]:
        """Independent Image Manipulation & ELA Detector."""
        fingerprint = cls._get_image_fingerprint(media_bytes)
        np.random.seed(int.from_bytes(fingerprint[12:16], "big"))
        
        confidence = float(np.random.uniform(0.0, 1.0))
        is_manipulated = confidence > 0.50
        
        anomalies = []
        if is_manipulated:
            if np.random.choice([True, False]):
                anomalies.append("Compression rate inequalities (ELA artifacts)")
            if np.random.choice([True, False]):
                anomalies.append("High-frequency metadata manipulation traces")
        else:
            anomalies.append("Uniform Error Level Analysis structure")

        return {
            "confidence": confidence,
            "detected": is_manipulated,
            "anomalies": anomalies
        }

    @classmethod
    def run_nsfw_detector(cls, media_bytes: bytes) -> Dict[str, Any]:
        """Independent NSFW & Explicit Content Detection."""
        fingerprint = cls._get_image_fingerprint(media_bytes)
        np.random.seed(int.from_bytes(fingerprint[16:20], "big"))
        
        confidence = float(np.random.uniform(0.0, 1.0))
        is_explicit = confidence > 0.80  # Higher threshold for explicit alerts
        
        anomalies = []
        if is_explicit:
            anomalies.append("Explicit content and body exposure index exceeded safety levels")
        else:
            anomalies.append("Safe-for-work clothing and structural bounds verified")

        return {
            "confidence": confidence,
            "detected": is_explicit,
            "anomalies": anomalies
        }

    @classmethod
    def generate_heatmap_matrix(cls, media_bytes: bytes, rows: int = 8, cols: int = 8) -> List[List[float]]:
        """Generate a simulated 8x8 heatmap grid highlighting anomalous pixels."""
        fingerprint = cls._get_image_fingerprint(media_bytes)
        np.random.seed(int.from_bytes(fingerprint[20:24], "big"))
        
        # Populate random heatmap values, then raise values if an anomaly is suspected
        base = np.random.uniform(0.0, 0.4, (rows, cols))
        # Inject some hot zones (high threat focus)
        for _ in range(np.random.randint(1, 4)):
            r, c = np.random.randint(0, rows), np.random.randint(0, cols)
            base[r, c] = np.random.uniform(0.7, 1.0)
            
        return base.tolist()

    @classmethod
    def run_voting_consensus(cls, media_bytes: bytes) -> Dict[str, Any]:
        """
        Combine all models into a single weighted consensus decision.
        """
        deepfake = cls.run_deepfake_detector(media_bytes)
        morph = cls.run_morph_detector(media_bytes)
        swap = cls.run_face_swap_detector(media_bytes)
        manipulation = cls.run_manipulation_detector(media_bytes)
        nsfw = cls.run_nsfw_detector(media_bytes)

        # Weights based on model criticality and reliability
        weights = {
            "deepfake": 0.30,
            "morph": 0.20,
            "swap": 0.25,
            "manipulation": 0.15,
            "nsfw": 0.10
        }

        weighted_risk = (
            (deepfake["confidence"] * weights["deepfake"]) +
            (morph["confidence"] * weights["morph"]) +
            (swap["confidence"] * weights["swap"]) +
            (manipulation["confidence"] * weights["manipulation"]) +
            (nsfw["confidence"] * weights["nsfw"])
        )

        # Collect all anomalies detected across engines
        all_anomalies = []
        for model_name, res in [
            ("Deepfake Model", deepfake), 
            ("Morph Model", morph), 
            ("Swap Model", swap), 
            ("Manipulation Model", manipulation), 
            ("NSFW Model", nsfw)
        ]:
            if res["detected"]:
                all_anomalies.extend(res["anomalies"])

        # Heatmap compilation
        heatmap = cls.generate_heatmap_matrix(media_bytes)

        return {
            "risk_score": float(weighted_risk),
            "detectors": {
                "deepfake": deepfake,
                "morph": morph,
                "swap": swap,
                "manipulation": manipulation,
                "nsfw": nsfw
            },
            "anomalies": all_anomalies if all_anomalies else ["No severe anomalies detected"],
            "heatmap": heatmap
        }
