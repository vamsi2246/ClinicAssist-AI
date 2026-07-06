import os
import pytest
from fastapi.testclient import TestClient
from unittest.mock import MagicMock

# Set mock environment variables BEFORE importing config or app
os.environ["ENV"] = "development"
os.environ["RETELL_API_KEY"] = "mock_retell_key"
os.environ["RETELL_SIGNATURE_KEY"] = "mock_retell_sig"
os.environ["GOOGLE_SERVICE_ACCOUNT_FILE"] = "config/service_account.json"
os.environ["GOOGLE_SHEET_ID"] = "mock_sheet_id"
os.environ["SMTP_HOST"] = "smtp.mock.com"
os.environ["SMTP_PORT"] = "587"
os.environ["SMTP_USERNAME"] = "mock_smtp_user"
os.environ["SMTP_PASSWORD"] = "mock_smtp_password"
os.environ["SMTP_FROM_EMAIL"] = "support@clinicassist.ai"
os.environ["ANALYTICS_API_KEY"] = "mock_analytics_key"

from src.app.main import app
from src.app.dependencies import (
    get_sheets_client,
    get_email_client,
    get_sheets_repository
)
from src.app.integrations.google_sheets import GoogleSheetsIntegration
from src.app.integrations.email_client import EmailClient
from src.app.repositories.sheets_repository import SheetsRepository

@pytest.fixture(scope="session", autouse=True)
def mock_sheets_client():
    """Session-wide mock of the Google Sheets Client integration."""
    client = MagicMock(spec=GoogleSheetsIntegration)
    client.service = MagicMock()
    # Mock default reading (only contains headers)
    client.read_all_rows.return_value = [
        ["Booking ID", "Timestamp", "Caller Name", "Phone", "Email", 
         "Treatment", "Appointment Date", "Appointment Time", "Status", "Notes"]
    ]
    client.append_row.return_value = None
    client.update_row_by_booking_id.return_value = True
    return client


@pytest.fixture(scope="session", autouse=True)
def mock_email_client():
    """Session-wide mock of the SMTP Email Client integration."""
    client = MagicMock(spec=EmailClient)
    client.send_html_email.return_value = None
    client._is_mock_mode.return_value = False
    return client


@pytest.fixture(scope="function", autouse=True)
def apply_dependency_overrides(mock_sheets_client, mock_email_client):
    """
    Applies overrides to FastAPI dependencies to inject mock clients.
    Clears overrides after each test.
    """
    # Create a fresh SheetsRepository with the mock sheets client
    mock_repo = SheetsRepository(sheets_client=mock_sheets_client)
    
    app.dependency_overrides[get_sheets_client] = lambda: mock_sheets_client
    app.dependency_overrides[get_email_client] = lambda: mock_email_client
    app.dependency_overrides[get_sheets_repository] = lambda: mock_repo
    
    yield
    
    app.dependency_overrides.clear()


@pytest.fixture
def client():
    """Returns a TestClient instance for testing HTTP endpoints."""
    with TestClient(app) as test_client:
        yield test_client
