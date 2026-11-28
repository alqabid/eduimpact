# EduImpact Backend

FastAPI + PostgreSQL + SQLAlchemy + Alembic backend for **EduImpact** — Education Intelligence, Predictive Analytics, and SDG 12 Sustainable Resource Allocation.

## Architecture

- **Framework**: FastAPI (`/api/v1/*`)
- **Database**: PostgreSQL + SQLAlchemy 2.0 + Alembic migrations
- **Analytics**: Pandas, NumPy, and domain services (`app/services/analytics/`)
- **ML Integration**: Scikit-learn + Joblib trusted model registry (`app/ml/`) for Google Colab exported pipelines
- **Frontend Integration**: CORS-enabled REST endpoints returning structured `{ data, meta }` payloads matching `frontend/src/types/api.ts`

## Setup Instructions

### 1. Create Virtual Environment & Install Dependencies

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your PostgreSQL connection string (`DATABASE_URL=postgresql+psycopg2://user:password@localhost:5432/eduimpact`) and allowed `CORS_ORIGINS` (default `http://localhost:5173`).

### 3. Run PostgreSQL Migrations

Ensure the `eduimpact` database exists in PostgreSQL, then run:

```bash
alembic upgrade head
```

### 4. Validate & Import the 4 CSV Datasets

Place the four supplied CSV files in `backend/data/raw/`:

- `basic_edu_share.csv`
- `gender_edu_gap.csv`
- `learning_adjusted_years.csv`
- `out_of_school_children.csv`

Validate schemas, missing values, duplicates, and entity classifications:

```bash
python -m scripts.validate_datasets --data-dir ./data/raw
```

Import into PostgreSQL (idempotent, preserves `NULL` for missing observations):

```bash
python -m scripts.import_datasets --data-dir ./data/raw
```

### 5. Start the FastAPI Server

```bash
uvicorn app.main:app --reload --port 8000
```

Interactive OpenAPI documentation is available at `http://localhost:8000/docs`.

To connect the React frontend, set `VITE_USE_MOCK_API=false` in `frontend/.env` (or click **Demo API** in the frontend top bar to switch to **FastAPI Live**).

### 6. Adding Trained Google Colab Model Artifacts

Export your validated scikit-learn pipeline from Google Colab using `joblib.dump(...)` and place the trusted `.joblib` file inside `backend/artifacts/`:

- `oosc_forecasting_pipeline.joblib`
- `learning_prediction_pipeline.joblib`

If an artifact is not present, `/api/v1/predictions/*` returns a clean `status: "UNAVAILABLE"` response without fabricating predictions.

### 7. Running Tests

```bash
pytest -v
```
