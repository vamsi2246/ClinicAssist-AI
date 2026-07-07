import os
from typing import Optional
from pydantic import EmailStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # Application Configuration
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    ENV: str = "development"  # production, staging, development
    LOG_LEVEL: str = "info"   # debug, info, warning, error

    # RetellAI Credentials
    RETELL_API_KEY: str = "mock_retell_api_key_default"
    RETELL_SIGNATURE_KEY: str = "mock_retell_signature_key_default"

    # Google Sheets Configuration
    GOOGLE_SERVICE_ACCOUNT_FILE: str = "config/service_account.json"
    GOOGLE_SHEET_ID: str = "mock_google_sheet_id_default"
    GOOGLE_SHEET_NAME: str = "Appointments"

    # SMTP Email Configuration
    SMTP_HOST: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = "mock_smtp_username_default"
    SMTP_PASSWORD: str = "mock_smtp_password_default"
    SMTP_FROM_EMAIL: EmailStr = "noreply@clinicassist.ai"
    SMTP_FROM_NAME: str = "ClinicAssist Dental"

    # Clinic Business Hours & Rules
    CLINIC_PHONE_NUMBER: str = "+15550199"
    CLINIC_TIMEZONE: str = "America/New_York"

    # Analytics API Protection
    ANALYTICS_API_KEY: str = "mock_analytics_key_default"

    # Admin Authentication Settings
    JWT_SECRET: str = "super_secret_jwt_key_default"
    ADMIN_USERNAME: str = "admin"
    ADMIN_PASSWORD: str = "password"

    # Pydantic Settings configuration
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @field_validator("ENV")
    @classmethod
    def validate_env(cls, v: str) -> str:
        valid_envs = {"production", "staging", "development"}
        if v.lower() not in valid_envs:
            raise ValueError(f"ENV must be one of {valid_envs}")
        return v.lower()

    @field_validator("LOG_LEVEL")
    @classmethod
    def validate_log_level(cls, v: str) -> str:
        valid_levels = {"debug", "info", "warning", "error", "critical"}
        if v.lower() not in valid_levels:
            raise ValueError(f"LOG_LEVEL must be one of {valid_levels}")
        return v.lower()

# Global settings instance
settings = Settings()
