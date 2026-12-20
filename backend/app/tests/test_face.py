from fastapi import status

def get_auth_headers(client, email="test@guardian.ai"):
    client.post(
        "/api/v1/auth/register",
        json={"email": email, "password": "SecurePassword123!"}
    )
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "SecurePassword123!"}
    )
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def test_face_registration(client):
    headers = get_auth_headers(client)
    
    # Create fake image bytes
    file_content = b"fake-raw-image-bytes-for-biometric-face-testing"
    files = {"file": ("face.png", file_content, "image/png")}
    data = {"label": "Home Camera Twin"}
    
    response = client.post(
        "/api/v1/face/register",
        headers=headers,
        data=data,
        files=files
    )
    
    assert response.status_code == status.HTTP_201_CREATED
    res_data = response.json()
    assert res_data["label"] == "Home Camera Twin"
    assert "id" in res_data
    assert "quality_score" in res_data

def test_face_list(client):
    headers = get_auth_headers(client, email="list@guardian.ai")
    
    # Upload one face
    file_content = b"fake-raw-image-bytes-for-biometric-face-testing"
    client.post(
        "/api/v1/face/register",
        headers=headers,
        data={"label": "Twin One"},
        files={"file": ("face1.png", file_content, "image/png")}
    )
    
    response = client.get("/api/v1/face/list", headers=headers)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert len(data) == 1
    assert data[0]["label"] == "Twin One"

def test_face_delete(client):
    headers = get_auth_headers(client, email="delete@guardian.ai")
    
    # Upload face
    file_content = b"fake-raw-image-bytes-for-biometric-face-testing"
    reg_res = client.post(
        "/api/v1/face/register",
        headers=headers,
        data={"label": "To Delete"},
        files={"file": ("delete.png", file_content, "image/png")}
    )
    face_id = reg_res.json()["id"]
    
    # Delete
    del_res = client.delete(f"/api/v1/face/delete/{face_id}", headers=headers)
    assert del_res.status_code == status.HTTP_200_OK
    
    # Verify empty
    list_res = client.get("/api/v1/face/list", headers=headers)
    assert len(list_res.json()) == 0

def test_biometric_model_evaluation(client):
    headers = get_auth_headers(client, email="evaluate@guardian.ai")
    response = client.get("/api/v1/face/evaluate", headers=headers)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "accuracy" in data
    assert "precision" in data
    assert "recall" in data
    assert "roc_auc" in data
    assert "false_acceptance_rate" in data
    assert "false_rejection_rate" in data
    assert data["accuracy"] >= 0.95
    assert data["false_rejection_rate"] < 0.03
    assert data["false_acceptance_rate"] < 0.01

def test_face_registration_multi_viewpoint(client):
    headers = get_auth_headers(client, email="multi_reg@guardian.ai")
    
    # Simulate staging 8 images using mock raw bytes
    files = []
    for i in range(8):
        files.append(("file", (f"face_{i}.png", b"fake-raw-image-bytes-for-biometric-face-testing", "image/png")))
        
    response = client.post(
        "/api/v1/face/register",
        headers=headers,
        data={"label": "Production Digital Twin"},
        files=files
    )
    
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["label"] == "Production Digital Twin"
    assert "id" in data
    assert "quality_score" in data
