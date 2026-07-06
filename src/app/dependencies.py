from fastapi import Depends
from src.app.integrations.google_sheets import GoogleSheetsIntegration
from src.app.integrations.email_client import EmailClient
from src.app.repositories.sheets_repository import SheetsRepository
from src.app.repositories.cache_repository import CacheRepository
from src.app.services.validation_service import ValidationService
from src.app.services.appointment_service import AppointmentService
from src.app.services.email_service import EmailService

# Global singletons for base resource clients/states
_sheets_client = GoogleSheetsIntegration()
_email_client = EmailClient()
_cache_repo = CacheRepository()
_validation_service = ValidationService()

def get_sheets_client() -> GoogleSheetsIntegration:
    """Returns the Google Sheets client integration."""
    return _sheets_client

def get_email_client() -> EmailClient:
    """Returns the SMTP email client integration."""
    return _email_client

def get_cache_repository() -> CacheRepository:
    """Returns the cache repository instance."""
    return _cache_repo

def get_validation_service() -> ValidationService:
    """Returns the business rule validation service."""
    return _validation_service

def get_sheets_repository(
    sheets_client: GoogleSheetsIntegration = Depends(get_sheets_client)
) -> SheetsRepository:
    """Resolves and returns the Sheets Repository instance."""
    return SheetsRepository(sheets_client=sheets_client)

def get_appointment_service(
    sheets_repo: SheetsRepository = Depends(get_sheets_repository),
    cache_repo: CacheRepository = Depends(get_cache_repository),
    validation_service: ValidationService = Depends(get_validation_service)
) -> AppointmentService:
    """Resolves and returns the core Appointment Service instance."""
    return AppointmentService(
        sheets_repo=sheets_repo,
        cache_repo=cache_repo,
        validation_service=validation_service
    )

def get_email_service(
    email_client: EmailClient = Depends(get_email_client)
) -> EmailService:
    """Resolves and returns the Email Service instance."""
    return EmailService(email_client=email_client)


from typing import Optional
from fastapi import HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from src.app.config import settings
from src.app.utils.auth import verify_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)

def get_current_admin(
    token: Optional[str] = Depends(oauth2_scheme)
) -> str:
    """
    Validates the incoming JWT access token.
    Raises HTTP 401 if missing, expired, or invalid.
    """
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated. Access token missing.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    payload = verify_token(token)
    if not payload or payload.get("sub") != settings.ADMIN_USERNAME:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials or session expired.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return payload.get("sub")

