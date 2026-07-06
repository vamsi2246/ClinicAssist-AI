import hmac
import hashlib
from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from typing import Any, Dict

from src.app.config import settings
from src.app.schemas.appointment import (
    AvailabilityCheck,
    AppointmentCreate,
    AppointmentCancel,
    AppointmentReschedule,
    AppointmentResponse
)
from src.app.schemas.retell import RetellWebhookEvent, RetellToolResponse
from src.app.services.appointment_service import AppointmentService
from src.app.services.email_service import EmailService
from src.app.repositories.cache_repository import CacheRepository
from src.app.dependencies import get_appointment_service, get_cache_repository, get_email_service
from src.app.utils.logger import logger
from src.app.utils.exceptions import SecurityException

router = APIRouter(prefix="/retell", tags=["Retell Webhooks & Tools"])

def verify_retell_signature(payload: bytes, signature: str, secret: str) -> bool:
    """Verifies the HMAC-SHA256 signature from RetellAI to protect webhook endpoints."""
    if not secret or secret == "your_retell_signature_key_here":
        # Signature verification bypassed if no signature key configured (e.g. testing)
        logger.warning("Retell signature validation bypassed: Signature key not set.")
        return True
        
    expected_signature = hmac.new(
        key=secret.encode("utf-8"),
        msg=payload,
        digestmod=hashlib.sha256
    ).hexdigest()
    
    return hmac.compare_digest(expected_signature, signature)


@router.post("/tools/check-availability", response_model=RetellToolResponse)
async def check_availability(
    payload: AvailabilityCheck,
    appointment_service: AppointmentService = Depends(get_appointment_service)
):
    """
    Retell Tool: Checked by voice agent to see if a date and time is open.
    Returns JSON describing availability.
    """
    logger.info(f"Checking availability for: {payload.date} at {payload.time}")
    is_available = appointment_service.check_availability(payload.date, payload.time)
    
    return RetellToolResponse(
        success=True,
        message="Availability check complete.",
        data={"available": is_available, "slot": f"{payload.date} {payload.time}"}
    )


@router.post("/tools/book-appointment", response_model=RetellToolResponse, status_code=status.HTTP_201_CREATED)
async def book_appointment(
    payload: AppointmentCreate,
    appointment_service: AppointmentService = Depends(get_appointment_service),
    email_service: EmailService = Depends(get_email_service)
):
    """
    Retell Tool: Invoked by voice agent to book a new appointment.
    Performs duplicate checks, generates booking ID, saves to sheet, and triggers confirmation email.
    """
    logger.info(f"Booking appointment request received: {payload.caller_name} ({payload.phone}) for {payload.date} at {payload.time}")
    
    appointment = appointment_service.book_appointment(payload)
    
    # Send email asynchronously or synchronously (we send synchronously here with failure protection inside the service)
    email_service.send_confirmation_email(appointment)
    
    response_data = AppointmentResponse(
        booking_id=appointment.booking_id,
        status=appointment.status,
        message="Your appointment is confirmed.",
        caller_name=appointment.caller_name,
        treatment=appointment.treatment,
        date=appointment.appointment_date,
        time=appointment.appointment_time
    )

    return RetellToolResponse(
        success=True,
        message="Appointment booked successfully.",
        data=response_data.model_dump()
    )


@router.post("/tools/cancel-appointment", response_model=RetellToolResponse)
async def cancel_appointment(
    payload: AppointmentCancel,
    appointment_service: AppointmentService = Depends(get_appointment_service)
):
    """
    Retell Tool: Invoked by voice agent to cancel an existing appointment by Booking ID.
    """
    logger.info(f"Cancellation request received for Booking ID: {payload.booking_id}")
    appointment = appointment_service.cancel_appointment(payload.booking_id)
    
    return RetellToolResponse(
        success=True,
        message=f"Appointment {payload.booking_id} has been successfully cancelled.",
        data={
            "booking_id": appointment.booking_id,
            "status": appointment.status
        }
    )


@router.post("/tools/reschedule-appointment", response_model=RetellToolResponse)
async def reschedule_appointment(
    payload: AppointmentReschedule,
    appointment_service: AppointmentService = Depends(get_appointment_service)
):
    """
    Retell Tool: Invoked by voice agent to reschedule an existing appointment to a new slot.
    """
    logger.info(f"Reschedule request for Booking ID: {payload.booking_id} to {payload.new_date} at {payload.new_time}")
    appointment = appointment_service.reschedule_appointment(
        booking_id=payload.booking_id,
        new_date=payload.new_date,
        new_time=payload.new_time
    )
    
    return RetellToolResponse(
        success=True,
        message=f"Appointment {payload.booking_id} rescheduled successfully to {payload.new_date} at {payload.new_time}.",
        data={
            "booking_id": appointment.booking_id,
            "date": appointment.appointment_date,
            "time": appointment.appointment_time,
            "status": appointment.status
        }
    )


@router.post("/events")
async def handle_retell_event(
    request: Request,
    x_retell_signature: str = Header(None),
    cache_repo: CacheRepository = Depends(get_cache_repository)
):
    """
    Retell Event Webhook: Receives calls updates (started, ended, analyzed).
    Protects endpoint with HMAC-SHA256 signature validation.
    """
    body = await request.body()
    
    # Verify signature to protect against spoofing
    if x_retell_signature:
        if not verify_retell_signature(body, x_retell_signature, settings.RETELL_SIGNATURE_KEY):
            logger.error("Signature verification failed for webhook event.")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Signature validation failed."
            )
    else:
        # Require signature in production
        if settings.ENV.lower() in ("production", "staging"):
            logger.error("Missing X-Retell-Signature header in production environment.")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Missing authentication signature."
            )

    try:
        event_payload = RetellWebhookEvent.model_validate_json(body.decode("utf-8"))
    except Exception as e:
        logger.error(f"Failed to parse Retell webhook event payload: {e}")
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Malformed webhook payload."
        )

    logger.info(f"Received Retell webhook event: {event_payload.event} for Call ID: {event_payload.call.call_id}")

    # Track metrics
    cache_repo.increment_call_counter()

    if event_payload.event == "call_analyzed":
        # Extract post-call analysis data for logging / auditing
        analysis = event_payload.call.call_analysis
        summary = analysis.call_summary if analysis else "No summary available"
        sentiment = analysis.user_sentiment if analysis else "Unknown"
        
        logger.info(
            f"Call {event_payload.call.call_id} analysis complete.\n"
            f"  Summary: {summary}\n"
            f"  Caller Sentiment: {sentiment}"
        )

    return {"status": "success", "event_processed": event_payload.event}
