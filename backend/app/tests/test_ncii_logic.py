from unittest.mock import patch
from fastapi import status
from app.tests.test_face import get_auth_headers
from app.services.adaptive_risk import AdaptiveRiskEngine

def test_adaptive_risk_ncii_90_percent_threshold():
    # Exactly 90% explicit should trigger override to Critical/85%
    res = AdaptiveRiskEngine.calculate_risk(
        similarity=0.0,
        deepfake=0.0,
        morph=0.0,
        swap=0.0,
        explicit=0.90,  # 90%
        manipulation=0.15
    )
    assert res["threat_level"] == "Critical"
    assert res["overall_risk_score"] == 0.85
    assert "Explicit content score exceeds critical threshold of 90%" in res["explanation"]

def test_ncii_no_face_explicit(client):
    """Test 1: No face, Explicit image"""
    headers = get_auth_headers(client, email="ncii_noface@guardian.ai")
    
    # Register a face so user has registered faces in DB
    client.post(
        "/api/v1/face/register",
        headers=headers,
        data={"label": "Owner Profile"},
        files={"file": ("owner.png", b"owner-face-bytes", "image/png")}
    )
    
    with patch("app.services.scanner_service.extract_face_biometrics") as mock_extract, \
         patch("app.services.scanner_service.detect_explicit_content") as mock_explicit:
        
        mock_extract.return_value = {
            "success": True,
            "faces": [],
            "image_quality": 0.90,
            "face_quality": 0.0,
            "lighting_quality": "Optimal",
            "pose_quality": "Unknown",
            "occlusion_status": "Unknown"
        }
        mock_explicit.return_value = {
            "success": True,
            "is_explicit": True,
            "explicit_probability": 0.90,
            "category": "Explicit",
            "details": {"body_skin_percentage": 50.0, "large_skin_blob_percentage": 30.0, "detected_faces_count": 0},
            "error": None
        }
        
        response = client.post(
            "/api/v1/scan/upload",
            headers=headers,
            files={"file": ("ncii_test.jpg", b"image-bytes", "image/jpeg")}
        )
        
        assert response.status_code == status.HTTP_201_CREATED
        res_data = response.json()
        assert res_data["threat_level"] == "CRITICAL"
        assert "Explicit content detected." in res_data["threat_category"]
        assert "No identifiable face was found." in res_data["threat_category"]

def test_ncii_registered_user_explicit(client):
    """Test 2: Registered user, Explicit image"""
    headers = get_auth_headers(client, email="ncii_reg_explicit@guardian.ai")
    
    # Register a face
    client.post(
        "/api/v1/face/register",
        headers=headers,
        data={"label": "Owner Profile"},
        files={"file": ("owner.png", b"owner-face-bytes", "image/png")}
    )
    
    with patch("app.services.scanner_service.extract_face_biometrics") as mock_extract, \
         patch("app.services.scanner_service.verify_face_similarity") as mock_verify, \
         patch("app.services.scanner_service.detect_explicit_content") as mock_explicit:
        
        mock_extract.return_value = {
            "success": True,
            "faces": [{"embedding": [0.1] * 128}],
            "image_quality": 0.90,
            "face_quality": 0.95,
            "lighting_quality": "Optimal",
            "pose_quality": "Frontal",
            "occlusion_status": "No Occlusion"
        }
        mock_verify.return_value = {
            "decision": "Match",
            "similarity": 0.85,
            "uncertainty": 0.01,
            "ci_lower": 0.84,
            "ci_upper": 0.86
        }
        mock_explicit.return_value = {
            "success": True,
            "is_explicit": True,
            "explicit_probability": 0.90,
            "category": "Explicit",
            "details": {"body_skin_percentage": 50.0, "large_skin_blob_percentage": 30.0, "detected_faces_count": 1},
            "error": None
        }
        
        response = client.post(
            "/api/v1/scan/upload",
            headers=headers,
            files={"file": ("ncii_test.jpg", b"image-bytes", "image/jpeg")}
        )
        
        assert response.status_code == status.HTTP_201_CREATED
        res_data = response.json()
        assert res_data["threat_level"] == "CRITICAL"
        assert "Registered user's face detected in explicit content" in res_data["threat_category"]
        assert "Possible NCII" in res_data["threat_category"]

def test_ncii_different_person_explicit(client):
    """Test 3: Different person, Explicit image"""
    headers = get_auth_headers(client, email="ncii_diff_explicit@guardian.ai")
    
    # Register a face
    client.post(
        "/api/v1/face/register",
        headers=headers,
        data={"label": "Owner Profile"},
        files={"file": ("owner.png", b"owner-face-bytes", "image/png")}
    )
    
    with patch("app.services.scanner_service.extract_face_biometrics") as mock_extract, \
         patch("app.services.scanner_service.verify_face_similarity") as mock_verify, \
         patch("app.services.scanner_service.detect_explicit_content") as mock_explicit:
        
        mock_extract.return_value = {
            "success": True,
            "faces": [{"embedding": [0.9] * 128}],
            "image_quality": 0.90,
            "face_quality": 0.95,
            "lighting_quality": "Optimal",
            "pose_quality": "Frontal",
            "occlusion_status": "No Occlusion"
        }
        mock_verify.return_value = {
            "decision": "No Match",
            "similarity": 0.10,
            "uncertainty": 0.01,
            "ci_lower": 0.09,
            "ci_upper": 0.11
        }
        mock_explicit.return_value = {
            "success": True,
            "is_explicit": True,
            "explicit_probability": 0.90,
            "category": "Explicit",
            "details": {"body_skin_percentage": 50.0, "large_skin_blob_percentage": 30.0, "detected_faces_count": 1},
            "error": None
        }
        
        response = client.post(
            "/api/v1/scan/upload",
            headers=headers,
            files={"file": ("ncii_test.jpg", b"image-bytes", "image/jpeg")}
        )
        
        assert response.status_code == status.HTTP_201_CREATED
        res_data = response.json()
        assert res_data["threat_level"] == "CRITICAL"
        assert "Explicit content detected" in res_data["threat_category"]
        assert "does not contain the registered user's face" in res_data["threat_category"]

def test_registered_user_normal_image(client):
    """Test 4: Registered user, Normal image"""
    headers = get_auth_headers(client, email="reg_normal@guardian.ai")
    
    # Register a face
    client.post(
        "/api/v1/face/register",
        headers=headers,
        data={"label": "Owner Profile"},
        files={"file": ("owner.png", b"owner-face-bytes", "image/png")}
    )
    
    with patch("app.services.scanner_service.extract_face_biometrics") as mock_extract, \
         patch("app.services.scanner_service.verify_face_similarity") as mock_verify, \
         patch("app.services.scanner_service.detect_explicit_content") as mock_explicit:
        
        mock_extract.return_value = {
            "success": True,
            "faces": [{"embedding": [0.1] * 128}],
            "image_quality": 0.90,
            "face_quality": 0.95,
            "lighting_quality": "Optimal",
            "pose_quality": "Frontal",
            "occlusion_status": "No Occlusion"
        }
        mock_verify.return_value = {
            "decision": "Match",
            "similarity": 0.85,
            "uncertainty": 0.01,
            "ci_lower": 0.84,
            "ci_upper": 0.86
        }
        mock_explicit.return_value = {
            "success": True,
            "is_explicit": False,
            "explicit_probability": 0.05,
            "category": "Safe",
            "details": {"body_skin_percentage": 5.0, "large_skin_blob_percentage": 0.0, "detected_faces_count": 1},
            "error": None
        }
        
        response = client.post(
            "/api/v1/scan/upload",
            headers=headers,
            files={"file": ("ncii_test.jpg", b"image-bytes", "image/jpeg")}
        )
        
        assert response.status_code == status.HTTP_201_CREATED
        res_data = response.json()
        assert res_data["threat_level"] == "SAFE"

def test_different_person_normal_image(client):
    """Test 5: Different person, Normal image"""
    headers = get_auth_headers(client, email="diff_normal@guardian.ai")
    
    # Register a face
    client.post(
        "/api/v1/face/register",
        headers=headers,
        data={"label": "Owner Profile"},
        files={"file": ("owner.png", b"owner-face-bytes", "image/png")}
    )
    
    with patch("app.services.scanner_service.extract_face_biometrics") as mock_extract, \
         patch("app.services.scanner_service.verify_face_similarity") as mock_verify, \
         patch("app.services.scanner_service.detect_explicit_content") as mock_explicit:
        
        mock_extract.return_value = {
            "success": True,
            "faces": [{"embedding": [0.9] * 128}],
            "image_quality": 0.90,
            "face_quality": 0.95,
            "lighting_quality": "Optimal",
            "pose_quality": "Frontal",
            "occlusion_status": "No Occlusion"
        }
        mock_verify.return_value = {
            "decision": "No Match",
            "similarity": 0.10,
            "uncertainty": 0.01,
            "ci_lower": 0.09,
            "ci_upper": 0.11
        }
        mock_explicit.return_value = {
            "success": True,
            "is_explicit": False,
            "explicit_probability": 0.05,
            "category": "Safe",
            "details": {"body_skin_percentage": 5.0, "large_skin_blob_percentage": 0.0, "detected_faces_count": 1},
            "error": None
        }
        
        response = client.post(
            "/api/v1/scan/upload",
            headers=headers,
            files={"file": ("ncii_test.jpg", b"image-bytes", "image/jpeg")}
        )
        
        assert response.status_code == status.HTTP_201_CREATED
        res_data = response.json()
        assert res_data["threat_level"] == "SAFE"
        assert res_data["threat_category"] == "Not the registered user."

def test_registered_user_deepfake(client):
    """Test 6: Registered user's deepfake"""
    headers = get_auth_headers(client, email="reg_deepfake@guardian.ai")
    
    # Register a face
    client.post(
        "/api/v1/face/register",
        headers=headers,
        data={"label": "Owner Profile"},
        files={"file": ("owner.png", b"owner-face-bytes", "image/png")}
    )
    
    with patch("app.services.scanner_service.extract_face_biometrics") as mock_extract, \
         patch("app.services.scanner_service.verify_face_similarity") as mock_verify, \
         patch("app.services.scanner_service.detect_deepfake") as mock_deepfake:
        
        mock_extract.return_value = {
            "success": True,
            "faces": [{"embedding": [0.1] * 128}],
            "image_quality": 0.90,
            "face_quality": 0.95,
            "lighting_quality": "Optimal",
            "pose_quality": "Frontal",
            "occlusion_status": "No Occlusion"
        }
        mock_verify.return_value = {
            "decision": "Match",
            "similarity": 0.85,
            "uncertainty": 0.01,
            "ci_lower": 0.84,
            "ci_upper": 0.86
        }
        mock_deepfake.return_value = {
            "success": True,
            "deepfake_probability": 0.80,
            "verdict": "DEEPFAKE"
        }
        
        response = client.post(
            "/api/v1/scan/upload",
            headers=headers,
            files={"file": ("ncii_test.jpg", b"image-bytes", "image/jpeg")}
        )
        
        assert response.status_code == status.HTTP_201_CREATED
        res_data = response.json()
        assert res_data["threat_level"] == "HIGH"
        assert "deepfake" in res_data["threat_category"].lower()
        assert "registered user" in res_data["threat_category"].lower()

def test_registered_user_face_swap(client):
    """Test 7: Registered user's face swap"""
    headers = get_auth_headers(client, email="reg_faceswap@guardian.ai")
    
    # Register a face
    client.post(
        "/api/v1/face/register",
        headers=headers,
        data={"label": "Owner Profile"},
        files={"file": ("owner.png", b"owner-face-bytes", "image/png")}
    )
    
    with patch("app.services.scanner_service.extract_face_biometrics") as mock_extract, \
         patch("app.services.scanner_service.verify_face_similarity") as mock_verify, \
         patch("app.services.scanner_service.detect_faceswap") as mock_swap:
        
        mock_extract.return_value = {
            "success": True,
            "faces": [{"embedding": [0.1] * 128}],
            "image_quality": 0.90,
            "face_quality": 0.95,
            "lighting_quality": "Optimal",
            "pose_quality": "Frontal",
            "occlusion_status": "No Occlusion"
        }
        mock_verify.return_value = {
            "decision": "Match",
            "similarity": 0.85,
            "uncertainty": 0.01,
            "ci_lower": 0.84,
            "ci_upper": 0.86
        }
        mock_swap.return_value = {
            "success": True,
            "swap_probability": 0.80,
            "verdict": "FACESWAP"
        }
        
        response = client.post(
            "/api/v1/scan/upload",
            headers=headers,
            files={"file": ("ncii_test.jpg", b"image-bytes", "image/jpeg")}
        )
        
        assert response.status_code == status.HTTP_201_CREATED
        res_data = response.json()
        assert res_data["threat_level"] == "HIGH"
        assert "face swap" in res_data["threat_category"].lower()
