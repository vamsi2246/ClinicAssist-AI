# ClinicAssist AI — Full-Stack AI Voice Receptionist & Dashboard

ClinicAssist AI is a production-grade, highly reliable, and scalable full-stack SaaS application designed for dental and medical clinics. The system is split into two components:
1.  **FastAPI Backend Middleware (Python 3.12+)**: Coordinates real-time tool calls (availability, booking, cancellations, rescheduling) from **RetellAI** voice agents, persists records to **Google Sheets** via Service Accounts, and delivers HTML confirmation emails. All administrative endpoints are secured using **JWT Bearer Authentication**.
2.  **React Frontend Dashboard (Vite + Tailwind CSS + Framer Motion)**: A premium staff administration interface modeled after modern platforms like Stripe. Enables clinic directors to log in securely, view call stats and treatment distributions (via Recharts), search the schedule, and manually book, reschedule, or cancel appointments.

---

## 🌟 Key Features

*   **⚡ RetellAI Tool Integration**: Exposes synchronous webhook tools for checking availability, booking appointments, cancelling bookings, and rescheduling in real-time on live voice calls.
*   **🖥️ Premium React Admin Panel**: Fully responsive SPA featuring dark mode, stats grids, charts, mobile drawers, skeleton loaders, and modals.
*   **🔑 Secure JWT Authentication**: Admin route validation with password hashing (`bcrypt`) and JWT token lifecycle verification.
*   **📂 Google Sheets Database Ledger**: Directly integrates with the Google Sheets API using service accounts. Fully validates sheet columns, appends rows, and updates cell ranges dynamically (for cancellations/reschedules).
*   **📧 Premium Responsive HTML Email Service**: Sends rich HTML confirmation emails with inline CSS, showing dynamic appointment cards, support contacts, clinic hours, and cancellation guidelines.
*   **🔒 Concurrency & Duplicate Booking Protection**: Implements thread-safe session locking to block double-bookings and race conditions, plus historical duplicate checking.
*   **🛡️ Robust Error Handling & Smart Rejections**: Dynamic routing of custom domain exceptions. Retell tool calls respond with `200 OK` and a structured `{"success": false, "message": "..."}` response, ensuring the AI agent can speak the rejection reason instead of dropping the call, while standard administrative routes return conventional RESTful HTTP status codes (e.g. 401, 404, 422).
*   **🚨 Emergency Detection & Transfers**: Recognizes severe symptoms (uncontrolled bleeding, severe facial swelling) and triggers a transfer destination hook to hand off the call to a human receptionist.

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
|                            Full-Stack ClinicAssist App                           |
|                                                                                  |
|  +---------------------------+       +----------------------------------------+  |
|  |     Presentation Layer    |       |             Domain Layer               |  |
|  |  - Webhook Controller     |       |  - Pydantic Schemas                    |  |
|  |  - Appointment Controller |       |  - Domain Entities (Appointment)       |  |
|  |  - Auth Controller        |       |  - Custom Exceptions                   |  |
|  |  - Health Probe Controller|       |                                        |  |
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
         ^                              |                                |
         | (JWT Auth APIs)              v                                v
+----------------------+        +-------------------------------+       +-----------------+
|   React Dashboard    |        |   Google Sheets Database      |       |   SMTP Server   |
+----------------------+        +-------------------------------+       +-----------------+
```

---

## 📂 Project Structure

```
.
├── src/                               # Backend Application Root
│   ├── app/
│   │   ├── main.py                    # FastAPI entrypoint, exception routing, & middleware
│   │   ├── config.py                  # Pydantic BaseSettings environment loader
│   │   ├── dependencies.py            # Dynamic Dependency Injection container
│   │   ├── controllers/
│   │   │   ├── webhook_controller.py  # RetellAI custom tools and webhook endpoints
│   │   │   ├── auth_controller.py     # Admin authentication JWT login endpoint
│   │   │   ├── appointment_controller.py # Protected schedule CRUD APIs
│   │   │   ├── analytics_controller.py# Metrics endpoint (protected by JWT)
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
│   │       ├── auth.py                # BCrypt hashing & JWT token generators
│   │       ├── logger.py              # Structured JSON / human console log formatter
│   │       ├── exceptions.py          # Custom semantic exceptions
│   │       └── datetime_helper.py     # Local timezone offset, clinic hours & formatting
│   └── tests/
│       ├── conftest.py                # Pytest mock configurations & dependency overrides
│       ├── test_appointments.py       # Service-level business validation tests
│       ├── test_auth.py               # JWT authentication & route security tests
│       └── test_webhooks.py           # Webhook signature & tool response tests
│
├── frontend/                          # Frontend React Application Root
│   ├── package.json                   # React, Vite, Tailwind CSS, Recharts configuration
│   ├── tailwind.config.js             # Styling paths & brand color palettes
│   ├── postcss.config.js              # PostCSS plugins
│   ├── vite.config.js                 # Dev server proxying and bundles config
│   ├── index.html                     # Entry template
│   └── src/
│       ├── main.jsx                   # React bootstrapper
│       ├── index.css                  # Global style sheet
│       ├── App.jsx                    # Routing mapping (Login, Dashboard, Admin pages)
│       ├── components/                # Shared layout elements
│       │   ├── Sidebar.jsx            # Dynamic dark sidebar
│       │   ├── Navbar.jsx             # Top bar + light/dark toggles + responsive menu drawer
│       │   └── StatsCard.jsx          # KPI visual cards
│       └── pages/                     # Primary views
│           ├── Login.jsx              # Secured admin login panel
│           ├── Dashboard.jsx          # Counters, charts, and recent activity feed
│           ├── Appointments.jsx       # Schedule lists with reschedule & cancellation popups
│           ├── BookAppointment.jsx    # Manual scheduling form
│           ├── Analytics.jsx          # Call timelines and intent distributions
│           ├── FAQ.jsx                # Knowledge base guidelines
│           ├── Settings.jsx           # Connections status checks
│           ├── About.jsx              # Tech stack specifications
│           └── NotFound.jsx           # 404 page
│
├── config/
│   ├── service_account.json.example   # Template credentials layout
│   └── retell_agent_config.json       # Complete RetellAI dashboard configuration JSON
├── requirements.txt                   # Production backend dependencies
└── .env.example                       # Reference environment variables
```

---

## ⚡ Setup & Installation

### 1. Backend Setup
```bash
# Create and activate virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment variables and set config
cp .env.example .env
```
Key configuration settings in `.env`:
*   `JWT_SECRET`: Hex string to sign administrative tokens.
*   `ADMIN_USERNAME` / `ADMIN_PASSWORD`: Default login values (defaults to `admin` / `password123`).
*   `GOOGLE_SHEET_ID`: Spreadsheet reference ID.

```bash
# Start FastAPI backend server
.venv/bin/uvicorn src.app.main:app --reload
```

---

### 2. Frontend Setup
Open a new terminal window, navigate to the `frontend` folder, and configure dependencies:
```bash
cd frontend
npm install
```

```bash
# Start Vite development server
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser to access the dashboard!

---

## 🧪 Testing

A comprehensive test suite is included to check validation bounds, slot schedules, and routing.

```bash
# Run pytest with dynamic import settings
PYTHONPATH=. .venv/bin/pytest -v
```

---

## 🚀 Production Deployment

### A. Deploy to Google Cloud Run (Backend)
1.  **Containerize**: Create a `Dockerfile` in the root:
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
      --allow-unauthenticated
    ```

### B. Deploy Frontend to Vercel
1.  Change your API base URL or proxy configurations in production to point to the deployed Cloud Run domain.
2.  Import the repository into **Vercel**, select the `frontend` directory, configure build scripts as `npm run build` and output as `dist`, then hit Deploy.

---

## 🛡️ Security & Concurrency

*   **JWT Bearer Tokens**: Secures all dashboard communications.
*   **HMAC webhook signature validation** protects endpoints from spoofing requests.
*   **Thread-safe cache locking** handles overlapping API tool requests gracefully, resolving booking concurrency issues.
