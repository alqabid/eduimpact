import time
from threading import Lock
from typing import Any, Callable, Dict, Tuple, TypeVar

T = TypeVar("T")


class TTLCache:
    """Lightweight thread-safe in-memory TTL cache for read-only analytics responses."""

    def __init__(self, ttl_seconds: int = 600):
        self._ttl = ttl_seconds
        self._store: Dict[Any, Tuple[float, Any]] = {}
        self._lock = Lock()

    def get_or_set(self, key: Any, loader: Callable[[], T]) -> T:
        now = time.monotonic()
        with self._lock:
            entry = self._store.get(key)
            if entry is not None and (now - entry[0]) < self._ttl:
                return entry[1]

        value = loader()
        with self._lock:
            self._store[key] = (time.monotonic(), value)
        return value

    def clear(self) -> None:
        with self._lock:
            self._store.clear()


api_cache = TTLCache(ttl_seconds=600)
