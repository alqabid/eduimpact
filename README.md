# EduImpact — Global Education Intelligence & SDG 12 Resource Planner

**EduImpact** connects global education analytics (SDG 4) with climate-resilient, low-waste resource allocation (SDG 12). It diagnoses *why* schooling investments underperform in each country—access exclusion, primary-to-secondary retention leaks, learning quality traps, or gender barriers—and matches each country to the intervention that prevents wasted textbooks, infrastructure, and instructional spending.

## Key Capabilities

- **200-Year Global Access & Gap Analysis:** Tracks formal education share (1820–2020), out-of-school children, gender parity (Primary/Secondary NER & Tertiary GER), and Learning-Adjusted Years of Schooling (LAYS).
- **Primary-to-Secondary Retention Proxy:** Surfaces cross-sectional Primary NER minus Secondary NER drop-off where longitudinal cohort completion feeds are unavailable, clearly labeled as a proxy.
- **Matched SDG 12 Interventions & Climate Urgency (`/api/v1/interventions`):** Combines education deficits with **University of Notre Dame ND-GAIN** climate vulnerability & readiness scores to classify each country (`ACCESS_GAP`, `RETENTION_LEAK`, `QUALITY_TRAP`, `GENDER_BARRIER`, `READY_TO_SCALE`) and recommend a tailored SDG 12 action.
- **SDG 12 Resource & Curriculum Planner (`/api/v1/interventions/plan`):** Allocates reusable learning kits and sustainability curriculum grants across prioritized countries with transparent 3-year reuse and paper-saving assumptions.
- **ML Forecasting (`/api/v1/predictions/out-of-school`):** Serves trained out-of-school forecasting and experimental LAYS models with uncertainty intervals.

## Tech Stack

- **Frontend (`frontend/`):** React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, React Leaflet, Axios.
- **Backend (`backend/`):** Python 3.12, FastAPI, SQLAlchemy 2.0, Alembic, PostgreSQL (Supabase), Scikit-learn / Joblib.
- **ML Pipeline (`ml/`):** Feature engineering, evaluation, and `.joblib` artifact export.

## Data Sources

1. `basic_edu_share.csv` — Historical share of population with/without formal education (1820–2020)
2. `gender_edu_gap.csv` — Primary & secondary NER and tertiary GER by sex
3. `learning_adjusted_years.csv` — Learning-Adjusted Years of Schooling (LAYS)
4. `out_of_school_children.csv` — Out-of-school children, adolescents, and youth by sex
5. `ndgain_vulnerability.csv` & `ndgain_readiness.csv` — University of Notre Dame ND-GAIN Country Index (1995–2024)

## Local Verification

```bash
# Backend tests
cd backend
pytest -q

# Frontend build & lint
cd frontend
npm run build
npm run lint
```
