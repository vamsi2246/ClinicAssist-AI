from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional

from src.app.schemas.appointment import AppointmentResponse, AppointmentUpdate
from src.app.services.appointment_service import AppointmentService
from src.app.dependencies import get_appointment_service, get_current_admin
from src.app.utils.logger import logger

router = APIRouter(prefix="/appointments", tags=["Appointment Administration"])

@router.get("", response_model=List[AppointmentResponse])
async def list_appointments(
    search: Optional[str] = None,
    status: Optional[str] = None,
    admin_username: str = Depends(get_current_admin),
    appointment_service: AppointmentService = Depends(get_appointment_service)
):
    """
    Retrieves all appointments from Google Sheets, with optional search query
    and status filtering. Protected endpoint (requires valid Admin JWT token).
    """
    logger.info(f"Admin {admin_username} listing appointments (search={search}, status={status})")
    
    appointments = appointment_service.sheets_repo.list_all()
    filtered_appointments = []

    for app in appointments:
        # Filter by status
        if status and app.status.lower() != status.lower():
            continue
            
        # Filter by search term
        if search:
            term = search.lower()
            match_name = term in app.caller_name.lower()
            match_phone = term in app.phone
            match_email = term in app.email.lower()
            match_id = term in app.booking_id.lower()
            
            if not (match_name or match_phone or match_email or match_id):
                continue
                
        filtered_appointments.append(app)

    # Sort by timestamp descending
    filtered_appointments.sort(key=lambda x: x.timestamp, reverse=True)

    return [
        AppointmentResponse(
            booking_id=app.booking_id,
            status=app.status,
            message="Record retrieved",
            caller_name=app.caller_name,
            treatment=app.treatment,
            date=app.appointment_date,
            time=app.appointment_time
        )
        for app in filtered_appointments
    ]


@router.put("/{booking_id}", response_model=AppointmentResponse)
async def update_appointment_details(
    booking_id: str,
    payload: AppointmentUpdate,
    admin_username: str = Depends(get_current_admin),
    appointment_service: AppointmentService = Depends(get_appointment_service)
):
    """
    Updates details of an appointment (e.g. reschedule, change customer details).
    Protected endpoint (requires valid Admin JWT token).
    """
    logger.info(f"Admin {admin_username} updating booking ID {booking_id}")
    
    appointment = appointment_service.update_appointment(booking_id, payload)
    
    return AppointmentResponse(
        booking_id=appointment.booking_id,
        status=appointment.status,
        message="Appointment updated successfully.",
        caller_name=appointment.caller_name,
        treatment=appointment.treatment,
        date=appointment.appointment_date,
        time=appointment.appointment_time
    )


@router.delete("/{booking_id}", response_model=AppointmentResponse)
async def cancel_appointment_by_id(
    booking_id: str,
    admin_username: str = Depends(get_current_admin),
    appointment_service: AppointmentService = Depends(get_appointment_service)
):
    """
    Cancels an appointment (updates status to 'cancelled').
    Protected endpoint (requires valid Admin JWT token).
    """
    logger.info(f"Admin {admin_username} deleting/cancelling booking ID {booking_id}")
    
    appointment = appointment_service.cancel_appointment(booking_id)
    
    return AppointmentResponse(
        booking_id=appointment.booking_id,
        status=appointment.status,
        message="Appointment cancelled successfully.",
        caller_name=appointment.caller_name,
        treatment=appointment.treatment,
        date=appointment.appointment_date,
        time=appointment.appointment_time
    )
