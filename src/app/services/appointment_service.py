from datetime import datetime, timezone
from typing import Optional
import re

from src.app.models.appointment import Appointment
from src.app.schemas.appointment import AppointmentCreate
from src.app.repositories.sheets_repository import SheetsRepository
from src.app.repositories.cache_repository import CacheRepository
from src.app.services.validation_service import ValidationService
from src.app.utils.logger import logger
from src.app.utils.exceptions import (
    DuplicateBookingException,
    SlotUnavailableException,
    NotFoundException,
    ValidationException
)

class AppointmentService:
    def __init__(
        self,
        sheets_repo: SheetsRepository,
        cache_repo: CacheRepository,
        validation_service: ValidationService
    ):
        self.sheets_repo = sheets_repo
        self.cache_repo = cache_repo
        self.validation = validation_service

    def check_availability(self, date_str: str, time_str: str) -> bool:
        """
        Validates the slot time and checks availability.
        Returns True if available, False otherwise.
        """
        # Validate business rules
        self.validation.validate_appointment_slot(date_str, time_str)
        
        # Check sheet database
        is_taken = self.sheets_repo.check_slot_taken(date_str, time_str)
        return not is_taken

    def book_appointment(self, appointment_in: AppointmentCreate) -> Appointment:
        """
        Orchestrates appointment booking with:
        - Input validation & normalization
        - Concurrency locks (race condition prevention)
        - Slot verification & Duplicate booking detection
        - Unique ID generation
        - Database persistence
        """
        # 1. Validate Caller Info and Slot
        self.validation.validate_caller_info(
            name=appointment_in.caller_name,
            phone=appointment_in.phone,
            email=appointment_in.email
        )
        self.validation.validate_appointment_slot(appointment_in.date, appointment_in.time)
        
        # Normalize treatment name
        normalized_treatment = self.validation.normalize_treatment(appointment_in.treatment)

        # 2. Prevent concurrent bookings for the exact same slot (Race Condition lock)
        lock_key = f"lock:slot:{appointment_in.date}:{appointment_in.time}"
        if not self.cache_repo.acquire_lock(lock_key, ttl_seconds=60):
            raise SlotUnavailableException("This time slot is temporarily locked by another caller. Please try again.")

        try:
            # 3. Check database availability
            if self.sheets_repo.check_slot_taken(appointment_in.date, appointment_in.time):
                raise SlotUnavailableException("This time slot is already booked.")

            # 4. Check for duplicate bookings (same patient already booked at this time)
            if self.sheets_repo.get_duplicate_booking(
                name=appointment_in.caller_name,
                phone=appointment_in.phone,
                date_str=appointment_in.date,
                time_str=appointment_in.time
            ):
                raise DuplicateBookingException("You already have an appointment booked for this date and time.")

            # 5. Generate Booking ID (BK-YYYYMMDD-INITLAST4)
            booking_id = self._generate_booking_id(
                name=appointment_in.caller_name,
                phone=appointment_in.phone,
                date_str=appointment_in.date
            )

            # 6. Persist appointment
            appointment = Appointment(
                booking_id=booking_id,
                timestamp=datetime.now(timezone.utc).isoformat(),
                caller_name=appointment_in.caller_name,
                phone=appointment_in.phone,
                email=appointment_in.email,
                treatment=normalized_treatment,
                appointment_date=appointment_in.date,
                appointment_time=appointment_in.time,
                status="confirmed",
                notes=appointment_in.notes
            )
            
            self.sheets_repo.save(appointment)
            self.cache_repo.increment_booking_counter()
            
            logger.info(f"Booked appointment {booking_id} successfully for {appointment_in.caller_name}")
            return appointment

        finally:
            # Always release the concurrency lock
            self.cache_repo.release_lock(lock_key)

    def cancel_appointment(self, booking_id: str) -> Appointment:
        """Cancels an appointment by ID."""
        appointment = self.sheets_repo.get_by_id(booking_id)
        if not appointment:
            raise NotFoundException(f"Booking with ID '{booking_id}' not found.")

        if appointment.status == "cancelled":
            raise ValidationException(f"Booking '{booking_id}' is already cancelled.")

        # Update Google Sheets status
        success = self.sheets_repo.update_status(booking_id, "cancelled")
        if not success:
            raise NotFoundException(f"Could not update status for Booking ID '{booking_id}'.")

        appointment.status = "cancelled"
        self.cache_repo.increment_cancellation_counter()
        logger.info(f"Cancelled appointment {booking_id} successfully.")
        return appointment

    def reschedule_appointment(
        self, 
        booking_id: str, 
        new_date: str, 
        new_time: str
    ) -> Appointment:
        """Reschedules an existing appointment to a new slot."""
        # 1. Retrieve current booking
        appointment = self.sheets_repo.get_by_id(booking_id)
        if not appointment:
            raise NotFoundException(f"Booking with ID '{booking_id}' not found.")

        if appointment.status == "cancelled":
            raise ValidationException(f"Cannot reschedule a cancelled appointment.")

        # 2. Validate new slot
        self.validation.validate_appointment_slot(new_date, new_time)

        # 3. Check availability for new slot (excluding current booking itself)
        if appointment.appointment_date == new_date and appointment.appointment_time == new_time:
            raise ValidationException("New appointment slot matches the current slot.")

        # Lock new slot
        lock_key = f"lock:slot:{new_date}:{new_time}"
        if not self.cache_repo.acquire_lock(lock_key, ttl_seconds=60):
            raise SlotUnavailableException("The new slot is temporarily locked by another caller.")

        try:
            if self.sheets_repo.check_slot_taken(new_date, new_time):
                raise SlotUnavailableException("The new slot is already booked.")

            # Update Google Sheets
            success = self.sheets_repo.reschedule(booking_id, new_date, new_time)
            if not success:
                raise NotFoundException(f"Could not reschedule booking ID '{booking_id}'.")

            appointment.appointment_date = new_date
            appointment.appointment_time = new_time
            appointment.status = "rescheduled"
            
            logger.info(f"Rescheduled appointment {booking_id} successfully to {new_date} at {new_time}.")
            return appointment

        finally:
            self.cache_repo.release_lock(lock_key)

    def _generate_booking_id(self, name: str, phone: str, date_str: str) -> str:
        """
        Generates a readable booking ID.
        Format: BK-YYYYMMDD-[INITIALS][LAST4_PHONE]
        Example: John Doe, +15551234567, 2026-07-10 -> BK-20260710-JD4567
        """
        # Parse name initials
        words = name.strip().upper().split()
        initials = ""
        if len(words) >= 2:
            initials = words[0][0] + words[-1][0]
        elif len(words) == 1:
            initials = words[0][:2]
        else:
            initials = "XX"
            
        # Clean initials to letters only
        initials = re.sub(r"[^A-Z]", "X", initials)
        if len(initials) < 2:
            initials = initials + "X"

        # Parse last 4 digits of phone
        digits = re.sub(r"\D", "", phone)
        last_4 = digits[-4:] if len(digits) >= 4 else "0000"

        # Format date (remove hyphens)
        clean_date = date_str.replace("-", "")

        return f"BK-{clean_date}-{initials}{last_4}"
