import threading
import time
from typing import Dict, Tuple

class CacheRepository:
    """
    Thread-safe, in-memory cache to handle:
    1. Lock acquisition for preventing double-bookings (race conditions).
    2. Session lock caching with automatic TTL eviction.
    3. Transient call logs for analytical counters.
    """
    def __init__(self):
        self._lock = threading.Lock()
        # Format: {key: (expiration_timestamp, value)}
        self._cache: Dict[str, Tuple[float, str]] = {}
        # Analytics counters
        self._call_count = 0
        self._booking_count = 0
        self._cancellation_count = 0

    def _cleanup_expired(self) -> None:
        """Removes expired items from the cache."""
        now = time.time()
        expired_keys = [k for k, (exp, _) in self._cache.items() if now > exp]
        for k in expired_keys:
            self._cache.pop(k, None)

    def acquire_lock(self, key: str, ttl_seconds: int = 300) -> bool:
        """
        Attempts to acquire a lock for a key (e.g., 'slot:2026-07-10:14:30' or 'caller:+1234567').
        Returns True if lock acquired, False if lock is already held.
        """
        with self._lock:
            self._cleanup_expired()
            now = time.time()
            if key in self._cache:
                exp, _ = self._cache[key]
                if now <= exp:
                    return False  # Lock is active
            
            # Write new lock
            self._cache[key] = (now + ttl_seconds, "locked")
            return True

    def release_lock(self, key: str) -> None:
        """Releases a lock immediately."""
        with self._lock:
            self._cache.pop(key, None)

    def increment_call_counter(self) -> None:
        """Tracks total incoming webhook event calls."""
        with self._lock:
            self._call_count += 1

    def increment_booking_counter(self) -> None:
        """Tracks total booking completions."""
        with self._lock:
            self._booking_count += 1

    def increment_cancellation_counter(self) -> None:
        """Tracks total booking cancellations."""
        with self._lock:
            self._cancellation_count += 1

    def get_stats(self) -> dict:
        """Retrieves in-memory analytics metrics."""
        with self._lock:
            return {
                "total_calls": self._call_count,
                "total_bookings": self._booking_count,
                "cancelled_bookings": self._cancellation_count
            }
