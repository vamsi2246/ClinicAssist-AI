from typing import Optional
from pydantic import BaseModel, EmailStr, Field, field_validator
import re

class AvailabilityCheck(BaseModel):
    date: str = Field(..., description="Target date of appointment (YYYY-MM-DD)")
    time: str = Field(..., description="Target time of appointment (HH:MM)")

    @field_validator("date")
    @classmethod
    def validate_date_format(cls, v: str) -> str:
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", v):
            raise ValueError("Date must be in YYYY-MM-DD format")
        return v

    @field_validator("time")
    @classmethod
    def validate_time_format(cls, v: str) -> str:
        if not re.match(r"^\d{2}:\d{2}$", v):
            raise ValueError("Time must be in HH:MM format")
        return v


class AppointmentCreate(BaseModel):
    caller_name: str = Field(..., min_length=2, max_length=100, description="Full name of patient")
    phone: str = Field(..., description="E.164 phone number, e.g. +1234567890")
    email: EmailStr = Field(..., description="Valid email address")
    treatment: str = Field(..., description="Treatment name, e.g. Dental Cleaning, Teeth Whitening")
    date: str = Field(..., description="Appointment date (YYYY-MM-DD)")
    time: str = Field(..., description="Appointment time (HH:MM)")
    notes: Optional[str] = Field(default=None, max_length=500, description="Optional booking notes")

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        # Match E.164 phone format
        if not re.match(r"^\+?[1-9]\d{1,14}$", v):
            raise ValueError("Phone number must be in valid E.164 format (e.g. +1234567890)")
        return v

    @field_validator("date")
    @classmethod
    def validate_date(cls, v: str) -> str:
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", v):
            raise ValueError("Date must be in YYYY-MM-DD format")
        return v

    @field_validator("time")
    @classmethod
    def validate_time(cls, v: str) -> str:
        if not re.match(r"^\d{2}:\d{2}$", v):
            raise ValueError("Time must be in HH:MM format")
        return v


class AppointmentCancel(BaseModel):
    booking_id: str = Field(..., description="Unique booking ID (e.g. BK-20260710-JD890)")


class AppointmentReschedule(BaseModel):
    booking_id: str = Field(..., description="Unique booking ID (e.g. BK-20260710-JD890)")
    new_date: str = Field(..., description="New appointment date (YYYY-MM-DD)")
    new_time: str = Field(..., description="New appointment time (HH:MM)")

    @field_validator("new_date")
    @classmethod
    def validate_date(cls, v: str) -> str:
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", v):
            raise ValueError("New date must be in YYYY-MM-DD format")
        return v

    @field_validator("new_time")
    @classmethod
    def validate_time(cls, v: str) -> str:
        if not re.match(r"^\d{2}:\d{2}$", v):
            raise ValueError("New time must be in HH:MM format")
        return v


class AppointmentResponse(BaseModel):
    booking_id: str
    status: str
    message: str
    caller_name: str
    treatment: str
    date: str
    time: str


class AppointmentUpdate(BaseModel):
    caller_name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    phone: Optional[str] = Field(default=None)
    email: Optional[EmailStr] = Field(default=None)
    treatment: Optional[str] = Field(default=None)
    appointment_date: Optional[str] = Field(default=None)
    appointment_time: Optional[str] = Field(default=None)
    status: Optional[str] = Field(default=None)
    notes: Optional[str] = Field(default=None)

