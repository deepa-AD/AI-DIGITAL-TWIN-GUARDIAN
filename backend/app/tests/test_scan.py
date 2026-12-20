from fastapi import status
from app.tests.test_face import get_auth_headers

def test_media_scanner_upload(client):
    headers = get_auth_headers(client, email="scanner@guardian.ai")
    
    # Upload scan file
    file_content = b"threat-media-file-raw-bytes"
    files = {"file": ("deepfake_leak.jpg", file_content, "image/jpeg")}
    data = {"source_domain": "leakforum.com"}
    
    response = client.post(
        "/api/v1/scan/upload",
        headers=headers,
        data=data,
        files=files
    )
    
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert "risk_score" in data
    assert "threat_level" in data
    assert "threat_category" in data
    assert "results_json" in data
    assert data["media_name"] == "deepfake_leak.jpg"

def test_scan_history(client):
    headers = get_auth_headers(client, email="history@guardian.ai")
    
    # Upload file to scan
    client.post(
        "/api/v1/scan/upload",
        headers=headers,
        files={"file": ("photo.jpg", b"bytes-content", "image/jpeg")}
    )
    
    response = client.get("/api/v1/scan/history", headers=headers)
    assert response.status_code == status.HTTP_200_OK
    assert len(response.json()) >= 1

def test_public_guardian_api(client):
    file_content = b"incoming-third-party-platform-media-bytes"
    files = {"file": ("bank_verify.jpg", file_content, "image/jpeg")}
    data = {"source_domain": "onlinebanking.com"}
    
    response = client.post(
        "/api/v1/guardian-api/verify",
        data=data,
        files=files
    )
    
    assert response.status_code == status.HTTP_200_OK
    res_data = response.json()
    assert "status" in res_data  # APPROVE, REJECT, NEEDS_VERIFICATION
    assert "risk_score" in res_data
    assert "threat_level" in res_data
    assert "details" in res_data

def test_adaptive_risk_scenarios():
    from app.services.adaptive_risk import AdaptiveRiskEngine

    # Scenario A: Genuine owner selfie (high similarity, clean detectors)
    res_a = AdaptiveRiskEngine.calculate_risk(
        similarity=0.95,
        deepfake=0.10,
        morph=0.08,
        swap=0.05,
        explicit=0.0,
        manipulation=0.15
    )
    assert res_a["threat_level"] == "SAFE"
    assert res_a["overall_risk_score"] == 0.02
    assert "Verified owner image" in res_a["explanation"]

    # Scenario B: Edited owner selfie (mild quality degradation/filters, similarity slightly lower)
    res_b = AdaptiveRiskEngine.calculate_risk(
        similarity=0.78,
        deepfake=0.20,
        morph=0.10,
        swap=0.10,
        explicit=0.0,
        manipulation=0.35
    )
    assert res_b["threat_level"] == "LOW"
    assert "Verified owner image with minor quality alterations" in res_b["explanation"]

    # Scenario C: Suspicious manipulation detected
    res_c = AdaptiveRiskEngine.calculate_risk(
        similarity=0.85,
        deepfake=0.10,
        morph=0.05,
        swap=0.05,
        explicit=0.0,
        manipulation=0.60
    )
    assert res_c["threat_level"] == "MEDIUM"
    assert "Suspicious localized image manipulation" in res_c["explanation"]

    # Scenario D: High confidence deepfake attack
    res_d = AdaptiveRiskEngine.calculate_risk(
        similarity=0.85,
        deepfake=0.75,
        morph=0.05,
        swap=0.05,
        explicit=0.0,
        manipulation=0.20
    )
    assert res_d["threat_level"] == "HIGH"
    assert "AI-synthesized media, deepfake, face swap, or morph" in res_d["explanation"]

    # Scenario E: NCII/Explicit deepfake attack
    res_e = AdaptiveRiskEngine.calculate_risk(
        similarity=0.85,
        deepfake=0.75,
        morph=0.05,
        swap=0.05,
        explicit=0.65,
        manipulation=0.20
    )
    assert res_e["threat_level"] == "CRITICAL"
    assert "Non-Consensual Intimate Image" in res_e["explanation"]
