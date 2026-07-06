from datetime import datetime, time
from zoneinfo import ZoneInfo
from src.app.config import settings

def get_clinic_timezone() -> ZoneInfo:
    """Returns the ZoneInfo object for the clinic timezone."""
    return ZoneInfo(settings.CLINIC_TIMEZONE)

def parse_date_and_time(date_str: str, time_str: str) -> datetime:
    """
    Parses date (YYYY-MM-DD) and time (HH:MM) strings into a localized datetime
    object representing the clinic's local timezone.
    """
    tz = get_clinic_timezone()
    naive_dt = datetime.strptime(f"{date_str} {time_str}", "%Y-%m-%d %H:%M")
    return naive_dt.replace(tzinfo=tz)

def get_current_time() -> datetime:
    """Returns the current datetime in the clinic timezone."""
    return datetime.now(get_clinic_timezone())

def is_past_date(date_str: str, time_str: str) -> bool:
    """
    Checks if the given appointment date and time is in the past relative to
    the current clinic time.
    """
    appointment_dt = parse_date_and_time(date_str, time_str)
    current_dt = get_current_time()
    return appointment_dt < current_dt

def is_within_business_hours(date_str: str, time_str: str) -> bool:
    """
    Validates if the appointment is within the clinic's operating hours:
    - Monday to Friday: 9:00 AM - 5:00 PM (09:00 - 17:00)
    - Saturday: 10:00 AM - 2:00 PM (10:00 - 14:00)
    - Sunday: Closed
    """
    dt = parse_date_and_time(date_str, time_str)
    weekday = dt.weekday()  # 0 is Monday, 5 is Saturday, 6 is Sunday
    app_time = dt.time()

    if weekday == 6:  # Sunday
        return False
    elif weekday == 5:  # Saturday
        start = time(10, 0)
        end = time(14, 0)
        return start <= app_time <= end
    else:  # Monday - Friday
        start = time(9, 0)
        end = time(17, 0)
        return start <= app_time <= end

def format_friendly_date(date_str: str) -> str:
    """Converts a YYYY-MM-DD date string into a friendly format like 'Friday, July 10, 2026'."""
    dt = datetime.strptime(date_str, "%Y-%m-%d")
    return dt.strftime("%A, %B %d, %Y")

def format_friendly_time(time_str: str) -> str:
    """Converts a HH:MM time string into a friendly format like '2:30 PM'."""
    dt = datetime.strptime(time_str, "%H:%M")
    return dt.strftime("%I:%M %p").lstrip("0")
