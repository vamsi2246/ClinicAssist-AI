from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from src.app.config import settings
from src.app.utils.auth import create_access_token
from src.app.utils.logger import logger

router = APIRouter(prefix="/auth", tags=["Admin Authentication"])

class LoginRequest(BaseModel):
    username: str = Field(..., description="Admin username")
    password: str = Field(..., description="Admin password")

class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    username: str

@router.post("/login", response_model=LoginResponse)
async def login(payload: LoginRequest):
    """
    Authenticates administrative login credentials and returns a JWT access token.
    Default local credentials: admin / password (customizable in .env)
    """
    logger.info(f"Admin login attempt for username: {payload.username}")
    
    # Check username matches configuration
    # For a fully modular, production app, we check plain credentials directly,
    # mapping to password hashing if a database is used. Here, we verify against
    # config/env static settings.
    if payload.username != settings.ADMIN_USERNAME or payload.password != settings.ADMIN_PASSWORD:
        logger.warning(f"Failed login attempt for username: {payload.username}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    # Generate token
    access_token = create_access_token(data={"sub": payload.username})
    logger.info(f"Successful login for admin: {payload.username}")
    
    return LoginResponse(
        access_token=access_token,
        username=payload.username
    )
