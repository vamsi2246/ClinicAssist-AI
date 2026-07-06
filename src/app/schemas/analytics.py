from typing import Dict, List, Optional
from pydantic import BaseModel, Field
from src.app.schemas.appointment import AppointmentResponse

class AnalyticsOverview(BaseModel):
    total_calls: int = Field(..., description="Total number of calls processed")
    total_bookings: int = Field(..., description="Total number of appointments confirmed")
    booking_success_rate: float = Field(..., description="Percentage of calls resulting in bookings")
    bookings_by_treatment: Dict[str, int] = Field(..., description="Counts of bookings grouped by treatment type")
    cancelled_bookings: int = Field(..., description="Number of cancelled appointments")
    active_bookings: int = Field(..., description="Number of active bookings (confirmed and not cancelled)")
    recent_bookings: List[AppointmentResponse] = Field(default=[], description="List of the 10 most recent appointments booked")
