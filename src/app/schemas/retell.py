from typing import Any, Dict, Literal, Optional
from pydantic import BaseModel, Field

class RetellToolResponse(BaseModel):
    """Generic response structure for Retell tool calls."""
    success: bool
    message: str
    data: Optional[Dict[str, Any]] = None


class CallAnalysis(BaseModel):
    transcript: Optional[str] = None
    call_summary: Optional[str] = None
    user_sentiment: Optional[str] = None
    custom_analysis_data: Optional[Dict[str, Any]] = None


class CallDetails(BaseModel):
    call_id: str
    agent_id: str
    call_status: str
    caller_number: Optional[str] = None
    recording_url: Optional[str] = None
    call_analysis: Optional[CallAnalysis] = None
    transcript: Optional[str] = None


class RetellWebhookEvent(BaseModel):
    """Payload sent by RetellAI when webhook events occur."""
    event: Literal["call_started", "call_ended", "call_analyzed"]
    call: CallDetails
