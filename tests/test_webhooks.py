import pytest
from datetime import datetime, timedelta
from src.app.utils.datetime_helper import get_current_time

def test_health_endpoints(client):
    # Liveness check
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

    # Readiness check (mock clients initialized)
    response = client.get("/api/v1/health/ready")
    assert response.status_code == 200
    assert response.json()["status"] == "ready"


def test_check_availability_endpoint(client):
    # Find next Wednesday 2 PM (within business hours)
    future_wednesday = get_current_time() + timedelta(days=(2 - get_current_time().weekday()) % 7 + 7)
    wed_date_str = future_wednesday.strftime("%Y-%m-%d")

    # Available slot
    payload = {"date": wed_date_str, "time": "14:30"}
    response = client.post("/api/v1/retell/tools/check-availability", json=payload)
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["success"] is True
    assert res_json["data"]["available"] is True

    # Unavailable slot (Sunday)
    future_sunday = get_current_time() + timedelta(days=(6 - get_current_time().weekday()) % 7 + 7)
    sun_date_str = future_sunday.strftime("%Y-%m-%d")
    payload = {"date": sun_date_str, "time": "14:30"}
    response = client.post("/api/v1/retell/tools/check-availability", json=payload)
    # Returns 200 with success=False because it's a Retell tool call and threw a BusinessHourException
    assert response.status_code == 200
    assert response.json()["success"] is False
    assert "Operating hours" in response.json()["message"]


def test_book_appointment_endpoint(client, mock_sheets_client):
    # Setup mock date: next wednesday
    future_wednesday = get_current_time() + timedelta(days=(2 - get_current_time().weekday()) % 7 + 7)
    wed_date_str = future_wednesday.strftime("%Y-%m-%d")

    payload = {
        "caller_name": "John Doe",
        "phone": "+15551234567",
        "email": "john@example.com",
        "treatment": "cleaning",  # normalizes to Dental Cleaning
        "date": wed_date_str,
        "time": "11:00",
        "notes": "First time visit"
    }

    # Clear mock returns
    mock_sheets_client.read_all_rows.return_value = [
        ["Booking ID", "Timestamp", "Caller Name", "Phone", "Email", 
         "Treatment", "Appointment Date", "Appointment Time", "Status", "Notes"]
    ]

    response = client.post("/api/v1/retell/tools/book-appointment", json=payload)
    assert response.status_code == 201
    res_json = response.json()
    assert res_json["success"] is True
    assert "BK-" in res_json["data"]["booking_id"]
    assert res_json["data"]["treatment"] == "Dental Cleaning"
    assert res_json["data"]["status"] == "confirmed"


def test_cancel_appointment_endpoint(client, mock_sheets_client):
    # Setup sheet to contain booking BK-20260710-JD4567
    mock_sheets_client.read_all_rows.return_value = [
        ["Booking ID", "Timestamp", "Caller Name", "Phone", "Email", 
         "Treatment", "Appointment Date", "Appointment Time", "Status", "Notes"],
        ["BK-20260710-JD4567", "2026-07-06T00:00:00Z", "John Doe", "+15551234567", 
         "john@example.com", "Dental Cleaning", "2026-07-10", "14:30", "confirmed", ""]
    ]

    payload = {"booking_id": "BK-20260710-JD4567"}
    response = client.post("/api/v1/retell/tools/cancel-appointment", json=payload)
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["success"] is True
    assert res_json["data"]["status"] == "cancelled"


def test_reschedule_appointment_endpoint(client, mock_sheets_client):
    # Setup mock date: next wednesday
    future_wednesday = get_current_time() + timedelta(days=(2 - get_current_time().weekday()) % 7 + 7)
    wed_date_str = future_wednesday.strftime("%Y-%m-%d")

    mock_sheets_client.read_all_rows.return_value = [
        ["Booking ID", "Timestamp", "Caller Name", "Phone", "Email", 
         "Treatment", "Appointment Date", "Appointment Time", "Status", "Notes"],
        ["BK-20260710-JD4567", "2026-07-06T00:00:00Z", "John Doe", "+15551234567", 
         "john@example.com", "Dental Cleaning", "2026-07-10", "14:30", "confirmed", ""]
    ]

    payload = {
        "booking_id": "BK-20260710-JD4567",
        "new_date": wed_date_str,
        "new_time": "15:00"
    }

    response = client.post("/api/v1/retell/tools/reschedule-appointment", json=payload)
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["success"] is True
    assert res_json["data"]["status"] == "rescheduled"
    assert res_json["data"]["date"] == wed_date_str
    assert res_json["data"]["time"] == "15:00"


def test_analytics_protection_and_retrieval(client, mock_sheets_client):
    # Unauthorized request (missing or bad Token)
    response = client.get("/api/v1/analytics")
    assert response.status_code == 401
    assert "token missing" in response.json()["detail"].lower()

    response = client.get("/api/v1/analytics", headers={"Authorization": "Bearer invalid_token"})
    assert response.status_code == 401
    
    # Authorized request
    mock_sheets_client.read_all_rows.return_value = [
        ["Booking ID", "Timestamp", "Caller Name", "Phone", "Email", 
         "Treatment", "Appointment Date", "Appointment Time", "Status", "Notes"],
        ["BK-123", "2026-07-06T00:00:00Z", "Alice Smith", "+15559876543", "alice@example.com", "Teeth Whitening", "2026-07-11", "10:00", "confirmed", ""]
    ]
    
    # Login to get valid token
    login_res = client.post("/api/v1/auth/login", json={"username": "admin", "password": "password123"})
    token = login_res.json()["access_token"]
    
    response = client.get("/api/v1/analytics", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    res_json = response.json()
    assert res_json["total_bookings"] == 1
    assert res_json["bookings_by_treatment"]["Teeth Whitening"] == 1
