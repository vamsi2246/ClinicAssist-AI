from typing import List, Optional
from src.app.models.appointment import Appointment
from src.app.integrations.google_sheets import GoogleSheetsIntegration
from src.app.utils.logger import logger

class SheetsRepository:
    def __init__(self, sheets_client: GoogleSheetsIntegration):
        self.client = sheets_client

    def save(self, appointment: Appointment) -> None:
        """Saves a new appointment into Google Sheets."""
        self.client.append_row(appointment.to_row())

    def list_all(self) -> List[Appointment]:
        """Retrieves all appointments from Google Sheets, ignoring the header row."""
        rows = self.client.read_all_rows()
        if not rows or len(rows) <= 1:
            return []
            
        appointments = []
        # Index 0 is the header
        for row in rows[1:]:
            if row:  # skip empty rows
                try:
                    appointments.append(Appointment.from_row(row))
                except Exception as e:
                    logger.error(f"Error parsing row {row} into Appointment model: {e}")
                    
        return appointments

    def get_by_id(self, booking_id: str) -> Optional[Appointment]:
        """Retrieves an appointment by its unique Booking ID."""
        appointments = self.list_all()
        for app in appointments:
            if app.booking_id == booking_id:
                return app
        return None

    def check_slot_taken(self, date_str: str, time_str: str) -> bool:
        """Checks if a given date and time is already booked by an active (confirmed) appointment."""
        appointments = self.list_all()
        for app in appointments:
            if (
                app.appointment_date == date_str 
                and app.appointment_time == time_str 
                and app.status == "confirmed"
            ):
                return True
        return False

    def get_duplicate_booking(
        self, 
        name: str, 
        phone: str, 
        date_str: str, 
        time_str: str
    ) -> Optional[Appointment]:
        """
        Detects if a caller is attempting to make a duplicate booking 
        (same person, same slot, or same person already has a confirmed appointment at that time).
        """
        appointments = self.list_all()
        normalized_name = name.strip().lower()
        normalized_phone = phone.replace(" ", "").replace("-", "")

        for app in appointments:
            if app.status == "confirmed":
                app_phone = app.phone.replace(" ", "").replace("-", "")
                if (
                    app.appointment_date == date_str 
                    and app.appointment_time == time_str 
                    and (app.caller_name.strip().lower() == normalized_name or app_phone == normalized_phone)
                ):
                    return app
        return None

    def update_status(self, booking_id: str, status: str) -> bool:
        """Updates the status of a booking (e.g. 'cancelled')."""
        return self.client.update_row_by_booking_id(
            booking_id=booking_id,
            updates={"Status": status}
        )

    def reschedule(self, booking_id: str, new_date: str, new_time: str) -> bool:
        """Updates the date and time of an existing booking, resetting status to 'confirmed' if it was rescheduled."""
        return self.client.update_row_by_booking_id(
            booking_id=booking_id,
            updates={
                "Appointment Date": new_date,
                "Appointment Time": new_time,
                "Status": "rescheduled"
            }
        )
