import pytest
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from src.app.services.validation_service import ValidationService
from src.app.utils.exceptions import ValidationException, PastDateException, BusinessHourException
from src.app.utils.datetime_helper import get_current_time, format_friendly_date, format_friendly_time

def test_treatment_normalization():
    service = ValidationService()
    
    # Exact matches
    assert service.normalize_treatment("Dental Cleaning") == "Dental Cleaning"
    
    # Fuzzy/lowercase matches
    assert service.normalize_treatment("cleaning") == "Dental Cleaning"
    assert service.normalize_treatment("teeth whitening") == "Teeth Whitening"
    assert service.normalize_treatment("whitening") == "Teeth Whitening"
    assert service.normalize_treatment("fillings") == "Dental Fillings"
    assert service.normalize_treatment("consultation") == "General Consultation"
    assert service.normalize_treatment("orthodontics") == "Orthodontic Consultation"

    # Unsupported treatment raises ValidationException
    with pytest.raises(ValidationException):
        service.normalize_treatment("brain surgery")


def test_caller_info_validation():
    service = ValidationService()
    
    # Valid
    service.validate_caller_info("John Doe", "+15551234567", "john@example.com")
    
    # Invalid email
    with pytest.raises(ValidationException):
        service.validate_caller_info("John Doe", "+15551234567", "john_at_example_dot_com")
        
    # Invalid phone
    with pytest.raises(ValidationException):
        service.validate_caller_info("John Doe", "123-abc-456", "john@example.com")
        
    # Name too short
    with pytest.raises(ValidationException):
        service.validate_caller_info("J", "+15551234567", "john@example.com")


def test_business_hours_validation():
    service = ValidationService()
    
    # Typical Wednesday 2:30 PM (14:30) is inside business hours
    # Let's pick a future date to avoid past date exception: e.g. next Wednesday
    future_wednesday = get_current_time() + timedelta(days=(2 - get_current_time().weekday()) % 7 + 7)
    wed_date_str = future_wednesday.strftime("%Y-%m-%d")
    
    service.validate_appointment_slot(wed_date_str, "14:30")
    
    # Sunday booking is closed
    future_sunday = get_current_time() + timedelta(days=(6 - get_current_time().weekday()) % 7 + 7)
    sun_date_str = future_sunday.strftime("%Y-%m-%d")
    with pytest.raises(BusinessHourException):
        service.validate_appointment_slot(sun_date_str, "14:30")
        
    # Wednesday 8:00 AM (too early, open at 9am)
    with pytest.raises(BusinessHourException):
        service.validate_appointment_slot(wed_date_str, "08:00")
        
    # Wednesday 6:00 PM (too late, close at 5pm)
    with pytest.raises(BusinessHourException):
        service.validate_appointment_slot(wed_date_str, "18:00")


def test_past_date_validation():
    service = ValidationService()
    
    # Try booking in the past
    past_date = get_current_time() - timedelta(days=2)
    past_date_str = past_date.strftime("%Y-%m-%d")
    
    with pytest.raises(PastDateException):
        service.validate_appointment_slot(past_date_str, "10:00")


def test_friendly_formatting():
    # Verify date formatter YYYY-MM-DD
    assert format_friendly_date("2026-07-10") == "Friday, July 10, 2026"
    
    # Verify time formatter HH:MM
    assert format_friendly_time("14:30") == "2:30 PM"
    assert format_friendly_time("09:05") == "9:05 AM"
