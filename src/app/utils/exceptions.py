class ClinicAssistException(Exception):
    """Base exception for ClinicAssist AI"""
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class ValidationException(ClinicAssistException):
    """Exception raised for invalid format (phone, email, etc.)"""
    def __init__(self, message: str):
        super().__init__(message, status_code=422)


class PastDateException(ClinicAssistException):
    """Exception raised when trying to book in the past"""
    def __init__(self, message: str = "Cannot book appointments in the past."):
        super().__init__(message, status_code=400)


class BusinessHourException(ClinicAssistException):
    """Exception raised when booking falls outside operating hours"""
    def __init__(self, message: str = "Appointment time falls outside business hours."):
        super().__init__(message, status_code=400)


class DuplicateBookingException(ClinicAssistException):
    """Exception raised when duplicate booking is detected"""
    def __init__(self, message: str = "Duplicate appointment detected."):
        super().__init__(message, status_code=409)


class SlotUnavailableException(ClinicAssistException):
    """Exception raised when an appointment slot is already taken"""
    def __init__(self, message: str = "The selected appointment slot is already booked."):
        super().__init__(message, status_code=409)


class IntegrationException(ClinicAssistException):
    """Exception raised when external systems (Google Sheets, SMTP) fail"""
    def __init__(self, message: str, service: str):
        super().__init__(f"Integration error with {service}: {message}", status_code=502)
        self.service = service


class SecurityException(ClinicAssistException):
    """Exception raised for signature or authentication failures"""
    def __init__(self, message: str = "Authentication failed or invalid signature."):
        super().__init__(message, status_code=401)


class NotFoundException(ClinicAssistException):
    """Exception raised when a requested resource is not found"""
    def __init__(self, message: str):
        super().__init__(message, status_code=404)
