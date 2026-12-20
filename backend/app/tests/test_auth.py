from fastapi import status

def test_user_registration(client):
    response = client.post(
        "/api/v1/auth/register",
        json={"email": "test@guardian.ai", "password": "SecurePassword123!"}
    )
    assert response.status_code == status.HTTP_201_CREATED
    data = response.json()
    assert data["email"] == "test@guardian.ai"
    assert data["role"] == "user"
    assert "id" in data

def test_user_registration_duplicate(client):
    payload = {"email": "test@guardian.ai", "password": "SecurePassword123!"}
    client.post("/api/v1/auth/register", json=payload)
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == status.HTTP_400_BAD_REQUEST

def test_user_login(client):
    payload = {"email": "test@guardian.ai", "password": "SecurePassword123!"}
    client.post("/api/v1/auth/register", json=payload)
    
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == status.HTTP_200_OK
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["user"]["email"] == "test@guardian.ai"
