# ClinicAssist AI — Production AI Voice Receptionist Backend

ClinicAssist AI is a production-grade, highly reliable, and scalable AI Voice Receptionist backend system designed for medical and dental clinics. Built on top of **FastAPI** (Python 3.12+), it acts as a webhook and tool execution middleware for **RetellAI** voice agents. The backend automatically coordinates slot availability checks, books and validates dental appointments, detects duplicate bookings, manages concurrent scheduling locks, synchronizes data to **Google Sheets** as a ledger database, and sends responsive HTML confirmation emails via **SMTP**.

Designed with **Clean Architecture** principles, this project is fully modular, type-safe, testable, and ready for deployment.

---

## 🌟 Key Features

*   **⚡ RetellAI Tool Integration**: Exposes synchronous webhook tools for checking availability, booking appointments, cancelling bookings, and rescheduling in real-time on live voice calls.
*   **📂 Google Sheets Database Ledger**: Directly integrates with the Google Sheets API using service accounts. Fully validates sheet columns, appends rows, and updates cell ranges dynamically (for cancellations/reschedules).
*   **📧 Premium Responsive HTML Email Service**: Sends rich HTML confirmation emails with inline CSS, showing dynamic appointment cards, support contacts, clinic hours, and cancellation guidelines.
*   **🔒 Concurrency & Duplicate Booking Protection**: Implements thread-safe session locking to block double-bookings and race conditions, plus historical duplicate checking (preventing patients from booking multiple identical slots).
*   **🛡️ Robust Error Handling & Smart Rejections**: Dynamic routing of custom domain exceptions (e.g. `BusinessHourException`, `PastDateException`). For Retell tool calls, it responds with `200 OK` and a structured `{"success": false, "message": "..."}` response, ensuring the AI agent can speak the rejection reason instead of dropping the call.
*   **🚨 Emergency Detection & Transfers**: Recognizes severe symptoms (uncontrolled bleeding, severe facial swelling) and triggers a transfer destination hook to hand off the call to a human receptionist.
*   **📊 Secured Metrics & Health Checks**: Exposes `/api/v1/health` (liveness) and `/api/v1/health/ready` (readiness checking sheets & SMTP connections), and `/api/v1/analytics` (aggregating total calls, bookings, treatments, and cancellation statistics protected by API keys).

---

## 🛠️ System Architecture & Data Flow

```
                      +----------------------------------+
                      |       Caller / Patient           |
                      +----------------------------------+
                                       ^
                                       | (Real-time Audio)
                                       v
                      +----------------------------------+
                      |      RetellAI Voice Agent        |
                      +----------------------------------+
                                       ^
                                       | (Tool Execution / Event Webhooks)
                                       v
+----------------------------------------------------------------------------------+
|                              FastAPI Backend Middleware                          |
|                                                                                  |
|  +---------------------------+       +----------------------------------------+  |
|  |     Presentation Layer    |       |             Domain Layer               |  |
|  |  - Webhook Controller     |       |  - Pydantic Schemas                    |  |
|  |  - Analytics Controller   |       |  - Domain Entities (Appointment)       |  |
|  |  - Health Probe Controller|       |  - Custom Exceptions                   |  |
|  +---------------------------+       +----------------------------------------+  |
|                |                                         ^                       |
|                v (Injected)                              | (Validated by)        |
|  +---------------------------+       +----------------------------------------+  |
|  |       Service Layer       | ----> |            Validation Service          |  |
|  |  - Appointment Service    |       |  - Business Hour Validation            |  |
|  |  - Email Rendering Service|       |  - Date / Phone / Email Verification   |  |
|  +---------------------------+       +----------------------------------------+  |
|                |                                                                 |
|                v (Injected)                                                      |
|  +---------------------------+       +----------------------------------------+  |
|  |     Repository Layer      |       |           Integration Layer            |  |
|  |  - Sheets Repository      | ----> |  - Google Sheets API Wrapper           |  |
|  |  - Cache Repository       |       |  - SMTP Email Client                   |  |
|  +---------------------------+       +----------------------------------------+  |
+----------------------------------------------------------------------------------+
                               |                                |
                               v                                v
               +-------------------------------+       +-----------------+
               |   Google Sheets Database      |       |   SMTP Server   |
               +-------------------------------+       +-----------------+
```

### End-to-End Booking Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Caller
    participant Retell as RetellAI Voice Agent
    participant API as FastAPI Backend
    participant Repo as Sheets Repository
    participant GSheet as Google Sheets
    participant SMTP as SMTP Email Service

    Caller->>Retell: "I'd like to book a dental cleaning for next Wednesday at 2:30 PM."
    Retell->>API: POST /tools/check-availability {date: "2026-07-15", time: "14:30"}
    API->>Repo: Check slot availability in sheet cache
    Repo-->>API: Available
    API-->>Retell: Response {available: true}
    
    Retell->>Caller: "Yes, we have that time open. Can I get your name, email, and phone?"
    Caller->>Retell: "My name is John Doe, email is john@example.com, phone +15551234567."
    
    Retell->>API: POST /tools/book-appointment {caller_name, phone, email, date, time, treatment}
    activate API
    API->>API: Validate Caller Info & Business Hours
    API->>API: Check Duplicate Bookings (same person/time)
    API->>API: Generate Booking ID (BK-20260715-JD4567)
    
    API->>Repo: Save Booking
    activate Repo
    Repo->>GSheet: Append Row (with Retry & Backoff)
    GSheet-->>Repo: Success
    deactivate Repo
    
    API-->>Retell: Response {booking_id, status: "confirmed"}
    deactivate API
    
    Retell->>Caller: "Perfect, John. Your booking is confirmed. Your Booking ID is BK-20260715-JD4567. You will receive an email shortly."
    
    Note over Retell, API: Post-Call Automation Triggered via Call Ended Webhook
    Retell->>API: POST /retell/events (Event: call_analyzed)
    API->>SMTP: Send Modern HTML Email
    SMTP-->>API: Sent Successfully
```

---

## 📂 Project Structure

```
.
├── src/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI entrypoint, exception routing, & middleware
│   │   ├── config.py                  # Pydantic BaseSettings environment loader
│   │   ├── dependencies.py            # Dynamic Dependency Injection container
│   │   ├── controllers/
│   │   │   ├── webhook_controller.py  # RetellAI custom tools and webhook endpoints
│   │   │   ├── analytics_controller.py# Metrics endpoint (protected by API Key)
│   │   │   └── health_controller.py   # Liveness & Readiness checks
│   │   ├── services/
│   │   │   ├── appointment_service.py # Booking, cancellation & rescheduling business logic
│   │   │   ├── email_service.py       # HTML rendering & SMTP email compilation
│   │   │   └── validation_service.py  # Business hour, phone, email, and treatment validation
│   │   ├── schemas/
│   │   │   ├── appointment.py         # Request/Response validation schemas
│   │   │   ├── retell.py              # Webhook structure & tool signature schemas
│   │   │   └── analytics.py           # Dashboard stats schemas
│   │   ├── models/
│   │   │   └── appointment.py         # Google Sheets row mapping domain entity
│   │   ├── repositories/
│   │   │   ├── sheets_repository.py   # Row persistence & lookups in Google Sheets
│   │   │   └── cache_repository.py    # Thread-safe local cache for concurrency locking
│   │   ├── integrations/
│   │   │   ├── google_sheets.py       # Auth & Retry wrapper for Google Sheets API
│   │   │   └── email_client.py        # SMTP client handling TLS/SSL
│   │   └── utils/
│   │       ├── logger.py              # Structured JSON / human console log formatter
│   │       ├── exceptions.py          # Custom semantic exceptions
│   │       └── datetime_helper.py     # Local timezone offset, clinic hours & formatting
│   └── tests/
│       ├── conftest.py                # Pytest mock configurations & dependency overrides
│       ├── test_appointments.py       # Service-level business validation tests
│       └── test_webhooks.py           # Controller-level HTTP API and mock routing tests
├── config/
│   ├── service_account.json.example   # Template credentials layout
│   └── retell_agent_config.json       # Complete RetellAI dashboard configuration JSON
├── requirements.txt                   # Production dependencies
├── .env.example                       # Reference environment variables
└── README.md                          # Interactive developer documentation
```

---

## ⚡ Setup & Installation

### Prerequisites
*   Python 3.12+
*   Google Cloud Console account with Sheets API enabled
*   SMTP Server credentials (e.g. Gmail App Password, Resend, or SendGrid)
*   RetellAI account

### 1. Clone & Initialize Environment
```bash
# Clone the repository
git clone https://github.com/vamsi2246/ClinicAssist-AI.git
cd ClinicAssist-AI

# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```
Key configuration settings in `.env`:
*   `GOOGLE_SERVICE_ACCOUNT_FILE`: Path to your downloaded service account credential file (e.g. `config/service_account.json`).
*   `GOOGLE_SHEET_ID`: The ID of your Google Sheet (extracted from sheet URL).
*   `SMTP_USERNAME` and `SMTP_PASSWORD`: SMTP server username and app password.
*   `RETELL_SIGNATURE_KEY`: Secret string from Retell webhook configuration to verify incoming HMAC-SHA256 headers.
*   `ANALYTICS_API_KEY`: Static authorization header key for securing metrics (`X-API-Key`).

---

## 📊 Integrations Setup

### A. Google Sheets API Integration
1.  Go to the [Google Cloud Console](https://console.cloud.google.com/).
2.  Create a project and enable the **Google Sheets API**.
3.  Go to **IAM & Admin > Service Accounts** and create a service account.
4.  Generate and download a new key in **JSON** format. Save it to `config/service_account.json`.
5.  Open the JSON file, copy the `client_email` value.
6.  Create a new Google Sheet, name it (e.g. `Appointments`), and **Share** it with the copied service account email with **Editor** permissions.
7.  Copy the Spreadsheet ID from the URL (the text between `/d/` and `/edit`):
    `https://docs.google.com/spreadsheets/d/SpreadsheetID/edit`
8.  Add this ID to `GOOGLE_SHEET_ID` in your `.env` file.

### B. SMTP Email Setup
If using **Gmail**:
1.  Enable Multi-Factor Authentication (MFA) on your Google account.
2.  Search for **App Passwords** in your Google Account security settings.
3.  Create an app password for "Mail" and "Other (Custom Name: ClinicAssist)".
4.  Copy the generated 16-character password.
5.  Configure your `.env` file:
    ```env
    SMTP_HOST=smtp.gmail.com
    SMTP_PORT=587
    SMTP_USERNAME=your_email@gmail.com
    SMTP_PASSWORD=your_app_password
    SMTP_FROM_EMAIL=your_email@gmail.com
    ```

---

## 🧪 Running Automated Tests

A comprehensive test suite is included to check validation bounds, slot schedules, and routing.

```bash
# Run pytest with dynamic import settings
PYTHONPATH=. .venv/bin/pytest -v
```

---

## 🚀 Running the App Locally

Start the FastAPI application using `uvicorn`:

```bash
# Start backend
.venv/bin/uvicorn src.app.main:app --host 0.0.0.0 --port 8000 --reload
```

Once started, explore the interactive documentation:
*   **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
*   **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)
*   **Liveness Check**: [http://localhost:8000/api/v1/health](http://localhost:8000/api/v1/health)

---

## 🌐 Production Deployment

### A. Deploy to Google Cloud Run (Recommended)
1.  **Containerize**: Create a simple `Dockerfile` in the root:
    ```dockerfile
    FROM python:3.12-slim
    WORKDIR /app
    COPY requirements.txt .
    RUN pip install --no-cache-dir -r requirements.txt
    COPY . .
    CMD ["uvicorn", "src.app.main:app", "--host", "0.0.0.0", "--port", "8080"]
    ```
2.  **Build & Deploy**:
    ```bash
    gcloud run deploy clinicassist-backend \
      --source . \
      --region us-east1 \
      --allow-unauthenticated \
      --set-env-vars="ENV=production,LOG_LEVEL=info"
    ```

### B. Setup RetellAI Custom LLM/Tools
1.  Log in to the **RetellAI Dashboard**.
2.  Under **Agents**, create a new agent or select your existing one.
3.  Choose **Custom LLM** or **Retell LLM**.
4.  In the tool settings, add the tools defined in `config/retell_agent_config.json` with the production URL of your backend.
5.  Save and publish the agent.
6.  Configure **Webhook Events** to point to `https://<your-backend-domain>/api/v1/retell/events` and add your secret signature verification key.

---

## 🛡️ Security & Failover Strategy

*   **HMAC signature verification** protects endpoints from spoofing requests.
*   **Automatic Retries with Exponential Backoff** prevents operations from failing due to transient 429 Rate Limits from Google.
*   **Degraded State Readiness Probes** notify orchestrators (Kubernetes/Cloud Run) if Google Sheets API access fails, allowing traffic to redirect to healthy instances.
*   **Thread-safe cache locking** handles overlapping API tool requests gracefully, resolving booking concurrency issues.

---

## 💡 Troubleshooting

*   **Google Sheets returns 403 Forbidden**: Make sure you shared the Google Sheet with the service account client email address.
*   **SMTP Authentication Failure**: Verify your App Password. If using Gmail, standard account passwords are not allowed.
*   **Retell Tools fail on calls**: Ensure the backend endpoint is public (accessible by Retell servers). Local developers should use tunnels like `ngrok` or `localtunnel` during testing:
    ```bash
    ngrok http 8000
    ```
    Then update tool URL endpoints in the Retell dashboard to the ngrok domain.

---

## 📄 License

This project is licensed under the Apache 2.0 License - see the LICENSE file for details.
