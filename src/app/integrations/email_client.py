import smtplib
import time
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional

from src.app.config import settings
from src.app.utils.logger import logger
from src.app.utils.exceptions import IntegrationException

class EmailClient:
    def __init__(self):
        self.host = settings.SMTP_HOST
        self.port = settings.SMTP_PORT
        self.username = settings.SMTP_USERNAME
        self.password = settings.SMTP_PASSWORD
        self.from_email = settings.SMTP_FROM_EMAIL
        self.from_name = settings.SMTP_FROM_NAME

    def _is_mock_mode(self) -> bool:
        """Checks if SMTP credentials are missing, putting the service into Mock Mode."""
        return not self.username or not self.password or self.username == "your_smtp_username_here"

    def send_html_email(
        self, 
        to_email: str, 
        subject: str, 
        html_content: str, 
        max_retries: int = 3
    ) -> None:
        """
        Sends an HTML email using SMTP.
        Retries up to `max_retries` with a brief pause in case of transient network issues.
        """
        if self._is_mock_mode():
            logger.warning(
                f"SMTP Credentials not configured. Running in Mock Mode.\n"
                f"Mock Email Details:\n"
                f"  To: {to_email}\n"
                f"  Subject: {subject}\n"
                f"  Body (Preview): {html_content[:200]}..."
            )
            return

        # Prepare message
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{self.from_name} <{self.from_email}>"
        msg["To"] = to_email
        msg.attach(MIMEText(html_content, "html"))

        retries = 0
        backoff = 1.0
        
        while retries < max_retries:
            server: Optional[smtplib.SMTP] = None
            try:
                # Handle standard SSL vs STARTTLS based on port
                if self.port == 465:
                    server = smtplib.SMTP_SSL(self.host, self.port, timeout=10.0)
                else:
                    server = smtplib.SMTP(self.host, self.port, timeout=10.0)
                    server.starttls()
                
                # Authenticate and send
                server.login(self.username, self.password)
                server.sendmail(self.from_email, to_email, msg.as_string())
                logger.info(f"Successfully sent email to {to_email} with subject: {subject}")
                return  # Success, exit function
                
            except (smtplib.SMTPException, OSError) as e:
                retries += 1
                logger.warning(f"SMTP send failed (Attempt {retries}/{max_retries}): {e}")
                if retries >= max_retries:
                    raise IntegrationException(f"Failed to send email to {to_email} after {max_retries} attempts: {e}", "SMTP Email")
                time.sleep(backoff)
                backoff *= 2.0
            finally:
                if server:
                    try:
                        server.quit()
                    except Exception:
                        pass  # Silently ignore socket closing issues on quit
