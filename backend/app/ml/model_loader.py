from pathlib import Path
from typing import Any, Dict, Optional

import joblib

from app.core.config import logger, settings

_MODEL_CACHE: Dict[str, Any] = {}


def load_trusted_model(artifact_filename: str) -> Optional[Any]:
    """
    Load a trusted .joblib artifact from the configured ARTIFACTS_DIR.
    Prevents path traversal and never loads arbitrary user-supplied paths.
    """
    safe_name = Path(artifact_filename).name
    artifacts_root = settings.ARTIFACTS_DIR.resolve()
    target_path = (artifacts_root / safe_name).resolve()

    if not str(target_path).startswith(str(artifacts_root)):
        logger.warning("Blocked untrusted model path traversal attempt: %s", artifact_filename)
        return None

    if not target_path.is_file():
        return None

    cache_key = str(target_path)
    if cache_key in _MODEL_CACHE:
        return _MODEL_CACHE[cache_key]

    try:
        loaded = joblib.load(target_path)
        _MODEL_CACHE[cache_key] = loaded
        logger.info("Loaded trusted model artifact: %s", safe_name)
        return loaded
    except Exception as exc:
        logger.error("Failed to load model artifact %s: %s", safe_name, exc)
        return None


def clear_model_cache() -> None:
    _MODEL_CACHE.clear()
