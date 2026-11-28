from pathlib import Path

ML_ROOT = Path(__file__).resolve().parent.parent
PROJECT_ROOT = ML_ROOT.parent

RAW_DATA_DIR = PROJECT_ROOT / "backend" / "data" / "raw"
BACKEND_ARTIFACTS_DIR = PROJECT_ROOT / "backend" / "artifacts"

OUTPUTS_DIR = ML_ROOT / "outputs"
FIGURES_DIR = OUTPUTS_DIR / "figures"
REPORTS_DIR = OUTPUTS_DIR / "reports"
EXPORTS_DIR = ML_ROOT / "exports"

for d in (FIGURES_DIR, REPORTS_DIR, EXPORTS_DIR, BACKEND_ARTIFACTS_DIR):
    d.mkdir(parents=True, exist_ok=True)
