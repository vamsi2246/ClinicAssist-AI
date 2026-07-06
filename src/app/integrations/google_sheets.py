import time
import os
from typing import List, Optional, Any
from google.oauth2.service_account import Credentials
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

from src.app.config import settings
from src.app.utils.logger import logger
from src.app.utils.exceptions import IntegrationException

class GoogleSheetsIntegration:
    SCOPES = ["https://www.googleapis.com/auth/spreadsheets"]

    def __init__(self):
        self.service_account_file = settings.GOOGLE_SERVICE_ACCOUNT_FILE
        self.spreadsheet_id = settings.GOOGLE_SHEET_ID
        self.sheet_name = settings.GOOGLE_SHEET_NAME
        self.service = None
        self._authenticate()

    def _authenticate(self):
        """Authenticates with Google APIs using the Service Account credentials."""
        # Allow running in mock mode for testing if service account file doesn't exist
        if not os.path.exists(self.service_account_file):
            logger.warning(
                f"Google Service Account file not found at {self.service_account_file}. "
                "Running in Mock Mode. Data will not persist to Google Sheets."
            )
            return

        try:
            credentials = Credentials.from_service_account_file(
                self.service_account_file, scopes=self.SCOPES
            )
            self.service = build("sheets", "v4", credentials=credentials)
            logger.info("Successfully authenticated with Google Sheets API.")
            
            # Ensure headers exist on initialization
            self._ensure_headers()
        except Exception as e:
            logger.error(f"Failed to authenticate with Google Sheets API: {e}")
            # In production, we don't want to crash on startup, but we log the error
            self.service = None

    def _execute_with_retry(self, operation, *args, max_retries: int = 3, **kwargs) -> Any:
        """Helper to run a Sheets API operation with exponential backoff on 429/5xx errors."""
        if not self.service:
            # Mock mode execution
            logger.warning("Mock Mode: Google Sheets service not active. Operation bypassed.")
            if operation.__name__ == "get":
                # Return empty value container for Mock Mode reads
                return {"values": []}
            return {}

        retries = 0
        backoff = 1.0  # start with 1 second backoff
        
        while retries < max_retries:
            try:
                return operation(*args, **kwargs).execute()
            except HttpError as err:
                status_code = err.resp.status
                logger.warning(f"Google Sheets API call failed (Attempt {retries + 1}/{max_retries}): Status {status_code}")
                
                # Retry on rate limiting (429) or server errors (5xx)
                if status_code == 429 or status_code >= 500:
                    retries += 1
                    if retries >= max_retries:
                        raise IntegrationException(f"Google Sheets operation failed after {max_retries} retries: {err}", "Google Sheets")
                    time.sleep(backoff)
                    backoff *= 2.0  # double the backoff time
                else:
                    # Don't retry client errors (400, 403, 404, etc.)
                    raise IntegrationException(f"Google Sheets API client error: {err}", "Google Sheets")
            except Exception as e:
                raise IntegrationException(f"Unexpected Sheets API failure: {e}", "Google Sheets")

    def _ensure_headers(self) -> None:
        """Verifies if the target sheet has headers; if not, writes default headers."""
        headers = [
            "Booking ID", "Timestamp", "Caller Name", "Phone", "Email", 
            "Treatment", "Appointment Date", "Appointment Time", "Status", "Notes"
        ]
        
        try:
            range_name = f"{self.sheet_name}!A1:J1"
            result = self._execute_with_retry(
                self.service.spreadsheets().values().get,
                spreadsheetId=self.spreadsheet_id,
                range=range_name
            )
            
            rows = result.get("values", [])
            if not rows:
                # Sheet is empty, write headers
                logger.info(f"Creating headers in sheet: {self.sheet_name}")
                self._execute_with_retry(
                    self.service.spreadsheets().values().update,
                    spreadsheetId=self.spreadsheet_id,
                    range=range_name,
                    valueInputOption="RAW",
                    body={"values": [headers]}
                )
        except Exception as e:
            logger.error(f"Could not verify or write Google Sheets headers: {e}")

    def append_row(self, row_data: List[Any]) -> None:
        """Appends a new row of data to the spreadsheet."""
        if not self.service:
            logger.info(f"Mock Mode: Would append row to Google Sheets: {row_data}")
            return

        range_name = f"{self.sheet_name}!A:J"
        self._execute_with_retry(
            self.service.spreadsheets().values().append,
            spreadsheetId=self.spreadsheet_id,
            range=range_name,
            valueInputOption="RAW",
            insertDataOption="INSERT_ROWS",
            body={"values": [row_data]}
        )
        logger.info(f"Successfully appended row to Google Sheet for Booking ID: {row_data[0]}")

    def read_all_rows(self) -> List[List[Any]]:
        """Reads all rows from the spreadsheet (including headers)."""
        if not self.service:
            logger.info("Mock Mode: Returning empty list of rows.")
            return []

        range_name = f"{self.sheet_name}!A:J"
        result = self._execute_with_retry(
            self.service.spreadsheets().values().get,
            spreadsheetId=self.spreadsheet_id,
            range=range_name
        )
        return result.get("values", [])

    def update_row_by_booking_id(
        self, 
        booking_id: str, 
        updates: dict
    ) -> bool:
        """
        Locates the row with the given Booking ID and updates its columns.
        `updates` is a dictionary mapping column names (e.g., 'Status', 'Appointment Date')
        to their new values.
        """
        if not self.service:
            logger.info(f"Mock Mode: Would update booking {booking_id} with updates: {updates}")
            return True

        rows = self.read_all_rows()
        if not rows:
            return False

        headers = rows[0]
        # Match columns to indexes
        col_map = {header: idx for idx, header in enumerate(headers)}
        
        # Find the row matching the booking ID (column index 0)
        row_idx = -1
        for idx, row in enumerate(rows):
            if idx == 0:
                continue  # skip header
            if len(row) > 0 and row[0] == booking_id:
                row_idx = idx + 1  # Google Sheets is 1-indexed
                break

        if row_idx == -1:
            logger.warning(f"Booking ID '{booking_id}' not found in Google Sheets for update.")
            return False

        # Apply updates to the specific row
        for col_name, new_val in updates.items():
            if col_name not in col_map:
                logger.error(f"Invalid column '{col_name}' specified for update.")
                continue
                
            col_idx = col_map[col_name]
            # Convert index to A1 notation column letter (A=1, B=2...)
            col_letter = chr(65 + col_idx)
            cell_range = f"{self.sheet_name}!{col_letter}{row_idx}"
            
            self._execute_with_retry(
                self.service.spreadsheets().values().update,
                spreadsheetId=self.spreadsheet_id,
                range=cell_range,
                valueInputOption="RAW",
                body={"values": [[new_val]]}
            )
            
        logger.info(f"Successfully updated Google Sheet row {row_idx} for Booking ID {booking_id}")
        return True
