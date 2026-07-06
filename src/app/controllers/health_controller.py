from fastapi import APIRouter, status, Response
from typing import Dict, Any

from src.app.integrations.google_sheets import GoogleSheetsIntegration
from src.app.integrations.email_client import EmailClient
from src.app.dependencies import get_sheets_client, get_email_client
from src.app.utils.logger import logger

router = APIRouter(prefix="/health", tags=["System Health"])

@router.get("", status_code=status.HTTP_200_OK)
async def liveness() -> Dict[str, str]:
    """Basic liveness probe checking if the web server is running."""
    return {"status": "healthy", "service": "ClinicAssist AI"}

@router.get("/ready")
async def readiness(
    response: Response
) -> Dict[str, Any]:
    """
    Readiness probe that checks connectivity to third-party dependencies:
    - Google Sheets API
    - SMTP Email Client
    """
    health_status = {
        "status": "ready",
        "integrations": {
            "google_sheets": "healthy",
            "smtp_email": "healthy"
        }
    }
    
    # 1. Check Google Sheets
    sheets_client = GoogleSheetsIntegration()
    if not sheets_client.service:
        health_status["integrations"]["google_sheets"] = "mock_mode (degraded)"
        
    # Test reading sheet rows
    try:
        if sheets_client.service:
            sheets_client.read_all_rows()
    except Exception as e:
        logger.error(f"Readiness check failed for Google Sheets: {e}")
        health_status["status"] = "degraded"
        health_status["integrations"]["google_sheets"] = f"unhealthy: {e}"

    # 2. Check SMTP Email Setup
    email_client = EmailClient()
    if email_client._is_mock_mode():
        health_status["integrations"]["smtp_email"] = "mock_mode (degraded)"
    
    # If any core integration is degraded/unhealthy, return 200 but flag status,
    # or return 503 if critical. We'll return 503 Service Unavailable if Google Sheets is completely unhealthy.
    if "unhealthy" in str(health_status["integrations"]["google_sheets"]):
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        health_status["status"] = "unhealthy"
        
    return health_status
