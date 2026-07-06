import re
from typing import Dict
from src.app.utils.exceptions import ValidationException, PastDateException, BusinessHourException
from src.app.utils.datetime_helper import is_past_date, is_within_business_hours

class ValidationService:
    # Supported treatments map with normalized lowercase keys for fuzzy matching
    SUPPORTED_TREATMENTS: Dict[str, str] = {
        "dental cleaning": "Dental Cleaning",
        "cleaning": "Dental Cleaning",
        "teeth whitening": "Teeth Whitening",
        "whitening": "Teeth Whitening",
        "root canal": "Root Canal",
        "fillings": "Dental Fillings",
        "dental fillings": "Dental Fillings",
        "filling": "Dental Fillings",
        "consultation": "General Consultation",
        "general consultation": "General Consultation",
        "orthodontic consultation": "Orthodontic Consultation",
        "orthodontics": "Orthodontic Consultation",
    }

    def validate_caller_info(self, name: str, phone: str, email: str) -> None:
        """Validates name, phone, and email formats."""
        if len(name.strip()) < 2:
            raise ValidationException("Patient name must be at least 2 characters long.")
            
        # Basic email check (further validated by Pydantic's EmailStr)
        if not re.match(r"[^@]+@[^@]+\.[^@]+", email):
            raise ValidationException("Invalid email format.")
            
        # Basic phone check (E.164)
        if not re.match(r"^\+?[1-9]\d{1,14}$", phone):
            raise ValidationException("Invalid phone number format. Must be in E.164 format (e.g. +1234567890).")

    def validate_appointment_slot(self, date_str: str, time_str: str) -> None:
        """Validates if the requested slot is in the future and within business hours."""
        if is_past_date(date_str, time_str):
            raise PastDateException("The requested appointment time is in the past. Please choose a future slot.")
            
        if not is_within_business_hours(date_str, time_str):
            raise BusinessHourException(
                "Clinic is closed at the requested time. "
                "Operating hours are Mon-Fri: 9am-5pm, Sat: 10am-2pm, Sun: Closed."
            )

    def normalize_treatment(self, treatment: str) -> str:
        """
        Validates and maps the requested treatment string to our standardized treatment names.
        Raises ValidationException if the treatment is not supported.
        """
        normalized_input = treatment.strip().lower()
        
        # Try to find direct match or substring match
        matched_treatment = self.SUPPORTED_TREATMENTS.get(normalized_input)
        if matched_treatment:
            return matched_treatment
            
        # Fuzzy substring search
        for key, val in self.SUPPORTED_TREATMENTS.items():
            if key in normalized_input or normalized_input in key:
                return val
                
        raise ValidationException(
            f"Treatment '{treatment}' is not recognized. "
            f"Supported treatments: {', '.join(sorted(set(self.SUPPORTED_TREATMENTS.values())))}."
        )
