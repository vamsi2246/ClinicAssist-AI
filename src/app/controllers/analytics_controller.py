from fastapi import APIRouter, Depends, Header, HTTPException, status
from src.app.config import settings
from src.app.schemas.analytics import AnalyticsOverview
from src.app.schemas.appointment import AppointmentResponse
from src.app.repositories.sheets_repository import SheetsRepository
from src.app.repositories.cache_repository import CacheRepository
from src.app.dependencies import get_sheets_repository, get_cache_repository

router = APIRouter(prefix="/analytics", tags=["Clinic Analytics"])

def verify_api_key(x_api_key: str = Header(...)) -> str:
    """Protects the analytics route using a static API key header check."""
    if x_api_key != settings.ANALYTICS_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing API key."
        )
    return x_api_key


@router.get("", response_model=AnalyticsOverview)
async def get_analytics_overview(
    api_key: str = Depends(verify_api_key),
    sheets_repo: SheetsRepository = Depends(get_sheets_repository),
    cache_repo: CacheRepository = Depends(get_cache_repository)
):
    """
    Returns an aggregated overview of clinic receptionist metrics:
    - Total calls
    - Booking count
    - Success rate
    - Treatment distributions
    - Top 10 most recent appointments
    """
    appointments = sheets_repo.list_all()
    cache_stats = cache_repo.get_stats()

    # Calculate metrics from Sheet data to ensure absolute accuracy
    total_bookings = 0
    cancelled_bookings = 0
    active_bookings = 0
    bookings_by_treatment = {}
    
    for app in appointments:
        if app.status == "cancelled":
            cancelled_bookings += 1
        else:
            active_bookings += 1
            
        # Count treatments
        bookings_by_treatment[app.treatment] = bookings_by_treatment.get(app.treatment, 0) + 1
        
    total_bookings = len(appointments)

    # Use cache to count total calls (including non-bookings)
    # Default to total bookings if cache is empty or lower than bookings
    total_calls = max(cache_stats.get("total_calls", 0), total_bookings)
    
    success_rate = 0.0
    if total_calls > 0:
        success_rate = round((total_bookings / total_calls) * 100, 2)

    # Fetch 10 most recent appointments
    sorted_appointments = sorted(
        appointments,
        key=lambda x: x.timestamp,
        reverse=True
    )
    
    recent_responses = [
        AppointmentResponse(
            booking_id=app.booking_id,
            status=app.status,
            message="Confirmed record" if app.status != "cancelled" else "Cancelled record",
            caller_name=app.caller_name,
            treatment=app.treatment,
            date=app.appointment_date,
            time=app.appointment_time
        )
        for app in sorted_appointments[:10]
    ]

    return AnalyticsOverview(
        total_calls=total_calls,
        total_bookings=total_bookings,
        booking_success_rate=success_rate,
        bookings_by_treatment=bookings_by_treatment,
        cancelled_bookings=cancelled_bookings,
        active_bookings=active_bookings,
        recent_bookings=recent_responses
    )
