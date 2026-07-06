from jinja2 import Template
from src.app.models.appointment import Appointment
from src.app.integrations.email_client import EmailClient
from src.app.utils.datetime_helper import format_friendly_date, format_friendly_time
from src.app.utils.logger import logger

class EmailService:
    # A beautiful, responsive HTML email template using inline CSS for styling compatibility.
    EMAIL_TEMPLATE = """
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Appointment Confirmed</title>
      <style>
        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          background-color: #f8fafc;
          margin: 0;
          padding: 0;
          -webkit-font-smoothing: antialiased;
        }
        .wrapper {
          width: 100%;
          background-color: #f8fafc;
          padding: 40px 20px;
          box-sizing: border-box;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          border: 1px solid #e2e8f0;
        }
        .header {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          padding: 35px 40px;
          text-align: center;
          color: #ffffff;
        }
        .header h1 {
          margin: 0;
          font-size: 24px;
          font-weight: 700;
          letter-spacing: -0.025em;
        }
        .header p {
          margin: 5px 0 0 0;
          font-size: 14px;
          color: #94a3b8;
        }
        .content {
          padding: 40px;
        }
        .greeting {
          font-size: 18px;
          font-weight: 600;
          color: #0f172a;
          margin-top: 0;
          margin-bottom: 15px;
        }
        .lead-text {
          font-size: 15px;
          color: #475569;
          line-height: 1.6;
          margin-bottom: 30px;
        }
        .details-card {
          background-color: #f1f5f9;
          border-radius: 8px;
          padding: 25px;
          margin-bottom: 30px;
          border: 1px solid #e2e8f0;
        }
        .details-table {
          width: 100%;
          border-collapse: collapse;
        }
        .details-table td {
          padding: 10px 0;
          font-size: 15px;
          color: #475569;
          border-bottom: 1px solid #e2e8f0;
        }
        .details-table tr:last-child td {
          border-bottom: none;
        }
        .details-table td.label {
          font-weight: 600;
          color: #0f172a;
          width: 35%;
        }
        .details-table td.value {
          text-align: right;
          color: #0f172a;
        }
        .highlight {
          color: #0d9488 !important;
          font-weight: 600;
        }
        .info-section {
          margin-top: 30px;
          border-top: 1px solid #e2e8f0;
          padding-top: 25px;
        }
        .info-section h3 {
          margin: 0 0 10px 0;
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
        }
        .info-section p {
          margin: 0 0 8px 0;
          font-size: 14px;
          color: #475569;
          line-height: 1.5;
        }
        .btn-wrapper {
          text-align: center;
          margin: 35px 0 10px 0;
        }
        .btn {
          display: inline-block;
          background-color: #0f172a;
          color: #ffffff !important;
          text-decoration: none;
          padding: 12px 28px;
          border-radius: 6px;
          font-weight: 600;
          font-size: 14px;
          transition: background-color 0.2s;
        }
        .footer {
          background-color: #f8fafc;
          padding: 30px 40px;
          text-align: center;
          border-top: 1px solid #e2e8f0;
        }
        .footer p {
          margin: 0 0 8px 0;
          font-size: 12px;
          color: #64748b;
          line-height: 1.5;
        }
        .footer a {
          color: #0d9488;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <div class="container">
          <div class="header">
            <h1>ClinicAssist AI Dental</h1>
            <p>Your Health, Our Priority</p>
          </div>
          
          <div class="content">
            <h2 class="greeting">Hello {{ name }},</h2>
            <p class="lead-text">
              Your appointment has been successfully booked at ClinicAssist Dental. Please review the appointment details below:
            </p>
            
            <div class="details-card">
              <table class="details-table">
                <tr>
                  <td class="label">Booking ID</td>
                  <td class="value highlight">{{ booking_id }}</td>
                </tr>
                <tr>
                  <td class="label">Treatment</td>
                  <td class="value">{{ treatment }}</td>
                </tr>
                <tr>
                  <td class="label">Date</td>
                  <td class="value">{{ date }}</td>
                </tr>
                <tr>
                  <td class="label">Time</td>
                  <td class="value">{{ time }}</td>
                </tr>
                <tr>
                  <td class="label">Status</td>
                  <td class="value highlight" style="text-transform: uppercase;">{{ status }}</td>
                </tr>
              </table>
            </div>
            
            <div class="info-section">
              <h3>Clinic Location</h3>
              <p>123 Health Ave, Suite 100, New York, NY 10001</p>
            </div>
            
            <div class="info-section">
              <h3>Clinic Hours</h3>
              <p>Monday – Friday: 9:00 AM – 5:00 PM</p>
              <p>Saturday: 10:00 AM – 2:00 PM</p>
              <p>Sunday: Closed</p>
            </div>

            <div class="info-section">
              <h3>Cancellation & Rescheduling</h3>
              <p>If you need to change or cancel your appointment, please call us directly at <strong>+1-555-0199</strong> at least 24 hours prior to your scheduled time.</p>
            </div>
            
            <div class="btn-wrapper">
              <a href="tel:+15550199" class="btn">Call Support</a>
            </div>
          </div>
          
          <div class="footer">
            <p>&copy; 2026 ClinicAssist AI Dental. All rights reserved.</p>
            <p>This email was sent to {{ email }}. If you did not make this booking, please contact <a href="mailto:support@clinicassist.ai">support@clinicassist.ai</a>.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
    """

    def __init__(self, email_client: EmailClient):
        self.client = email_client

    def send_confirmation_email(self, appointment: Appointment) -> None:
        """
        Renders the modern HTML template and sends the booking confirmation email
        to the patient using the configured SMTP EmailClient.
        """
        try:
            # Format readable dates/times
            friendly_date = format_friendly_date(appointment.appointment_date)
            friendly_time = format_friendly_time(appointment.appointment_time)

            # Render HTML template using Jinja2
            template = Template(self.EMAIL_TEMPLATE)
            html_content = template.render(
                name=appointment.caller_name,
                booking_id=appointment.booking_id,
                treatment=appointment.treatment,
                date=friendly_date,
                time=friendly_time,
                status=appointment.status,
                email=appointment.email
            )

            subject = f"Confirmed: Your Appointment at ClinicAssist Dental [{appointment.booking_id}]"
            
            # Send via SMTP Client
            self.client.send_html_email(
                to_email=appointment.email,
                subject=subject,
                html_content=html_content
            )
            
        except Exception as e:
            # We catch exceptions so that a mail failure does not crash the webhook/booking flow
            logger.error(f"Failed to generate/send confirmation email for booking {appointment.booking_id}: {e}", exc_info=True)
