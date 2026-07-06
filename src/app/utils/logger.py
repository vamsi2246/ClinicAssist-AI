import json
import logging
import sys
from datetime import datetime, timezone
from typing import Any, Dict

from src.app.config import settings

class JSONFormatter(logging.Formatter):
    """
    Custom formatter that outputs log records as a single-line JSON object.
    Ideal for structured logging in production/staging environments.
    """
    def format(self, record: logging.LogRecord) -> str:
        log_record: Dict[str, Any] = {
            "timestamp": datetime.fromtimestamp(record.created, tz=timezone.utc).isoformat(),
            "level": record.levelname,
            "message": record.getMessage(),
            "logger": record.name,
            "module": record.module,
            "function": record.funcName,
            "line": record.lineno,
        }
        
        # Include exception information if available
        if record.exc_info:
            log_record["exception"] = self.formatException(record.exc_info)
            
        # Include extra attributes passed to the logger
        if hasattr(record, "extra") and isinstance(record.extra, dict): # type: ignore
            log_record.update(record.extra) # type: ignore
            
        return json.dumps(log_record)

def setup_logger(name: str = "clinicassist") -> logging.Logger:
    """
    Configures and returns a logger instance with appropriate formatters based on ENV.
    """
    logger = logging.getLogger(name)
    
    # Avoid duplicating log handlers if already configured
    if logger.handlers:
        return logger
        
    logger.setLevel(settings.LOG_LEVEL.upper())
    
    handler = logging.StreamHandler(sys.stdout)
    
    if settings.ENV.lower() in ("production", "staging"):
        handler.setFormatter(JSONFormatter())
    else:
        # Development clean terminal logging
        formatter = logging.Formatter(
            fmt="%(asctime)s [%(levelname)s] %(name)s (%(filename)s:%(lineno)d) - %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S"
        )
        handler.setFormatter(formatter)
        
    logger.addHandler(handler)
    # Prevent propagation to the root logger to avoid double logging
    logger.propagate = False
    
    return logger

# Primary logger instance
logger = setup_logger()
