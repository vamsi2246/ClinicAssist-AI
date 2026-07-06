import traceback
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from src.app.config import settings
from src.app.utils.logger import logger
from src.app.utils.exceptions import ClinicAssistException
from src.app.controllers import (
    webhook_controller,
    analytics_controller,
    health_controller,
    auth_controller,
    appointment_controller
)

# Initialize FastAPI App
app = FastAPI(
    title="ClinicAssist AI Backend",
    description="Production-grade AI Voice Receptionist backend supporting RetellAI, Google Sheets, and SMTP confirmation emails.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Enable CORS for cross-origin developer dashboard integrations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers under /api/v1
app.include_router(webhook_controller.router, prefix="/api/v1")
app.include_router(analytics_controller.router, prefix="/api/v1")
app.include_router(health_controller.router, prefix="/api/v1")
app.include_router(auth_controller.router, prefix="/api/v1")
app.include_router(appointment_controller.router, prefix="/api/v1")


@app.exception_handler(ClinicAssistException)
async def domain_exception_handler(request: Request, exc: ClinicAssistException):
    """
    Handles custom domain exceptions (Validation, PastDate, DuplicateBooking, etc.).
    Smart routing:
    - For Retell Tool calls, returns 200 OK with success=False to let the LLM speak the rejection message.
    - For standard REST requests, returns the actual status code.
    """
    logger.warning(
        f"Domain exception raised on {request.url.path}: {exc.message}",
        extra={"status_code": exc.status_code}
    )
    
    # Check if request is a Retell tool call
    if "/retell/tools/" in request.url.path:
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                "success": False,
                "message": exc.message
            }
        )
        
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.__class__.__name__,
            "message": exc.message
        }
    )


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catches all unhandled exceptions, logs the traceback, and returns a clean 500 error."""
    logger.error(
        f"Unhandled exception on {request.method} {request.url.path}: {exc}",
        extra={"traceback": traceback.format_exc()}
    )
    
    if "/retell/tools/" in request.url.path:
        return JSONResponse(
            status_code=status.HTTP_200_OK,
            content={
                "success": False,
                "message": "An unexpected system error occurred. Please try again or transfer to support."
            }
        )
        
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": "InternalServerError",
            "message": "An unexpected error occurred. Please check developer logs."
        }
    )


from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

# Mount React static frontend in production
DIST_DIR = os.path.join(os.getcwd(), "frontend", "dist")
if os.path.exists(DIST_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(DIST_DIR, "assets")), name="static")

    @app.get("/{catchall:path}")
    async def serve_react_app(catchall: str):
        # Exclude API prefixes and docs from catch-all to prevent overlapping errors
        if catchall.startswith("api/") or catchall.startswith("docs") or catchall.startswith("openapi.json") or catchall.startswith("redoc"):
            return JSONResponse(
                status_code=status.HTTP_404_NOT_FOUND,
                content={"error": "NotFound", "message": "API endpoint not found."}
            )
        return FileResponse(os.path.join(DIST_DIR, "index.html"))
else:
    @app.get("/")
    async def root():
        return {
            "message": "Welcome to ClinicAssist AI API. See /docs for interactive Swagger API documentation.",
            "docs": "/docs",
            "health": "/api/v1/health"
        }
