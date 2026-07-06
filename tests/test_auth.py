import pytest

def test_admin_login_success(client):
    payload = {
        "username": "admin",
        "password": "password123"
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 200
    res_json = response.json()
    assert "access_token" in res_json
    assert res_json["username"] == "admin"
    assert res_json["token_type"] == "bearer"


def test_admin_login_failure(client):
    payload = {
        "username": "admin",
        "password": "wrong_password"
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect username or password"


def test_protected_appointments_no_token(client):
    response = client.get("/api/v1/appointments")
    # Missing access token header returns 401
    assert response.status_code == 401
    assert "token missing" in response.json()["detail"].lower()


def test_protected_appointments_invalid_token(client):
    headers = {"Authorization": "Bearer invalid_token_value_here"}
    response = client.get("/api/v1/appointments", headers=headers)
    assert response.status_code == 401
    assert "invalid credentials" in response.json()["detail"].lower()


def test_protected_appointments_valid_token(client):
    # 1. Login to get token
    login_payload = {
        "username": "admin",
        "password": "password123"
    }
    login_res = client.post("/api/v1/auth/login", json=login_payload)
    token = login_res.json()["access_token"]
    
    # 2. Query endpoint using bearer token
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/api/v1/appointments", headers=headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)
