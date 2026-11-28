# EduImpact

EduImpact is a decision-support platform built for education planners, NGOs, and sustainability teams working at the intersection of **SDG 4 (Quality Education)** and **SDG 12 (Responsible Consumption and Production)**.

## Why we built this

Over the last two centuries, global access to formal schooling has grown from under 20% to more than 80%. On paper, that looks like a solved problem—but the reality inside classrooms tells a different story:

- Hundreds of millions of children are still out of school, especially at the secondary level.
- Millions who *do* attend school still leave without basic literacy or numeracy (low Learning-Adjusted Years of Schooling, or LAYS).
- When students drop out between primary and secondary school—or sit in classrooms without learning—textbooks, facilities, and instructional budgets are wasted.
- Meanwhile, the regions most exposed to climate shocks often lack the sustainability literacy needed to adapt.

Sending the same intervention everywhere (like shipping generic textbooks to districts where children aren't enrolled, or building classrooms where the real issue is teaching quality) wastes money and materials. EduImpact solves this by diagnosing **why** each country is losing learning or students first, then matching it to the right SDG 12 action.

## How it works

1. **Explore the baseline (`/overview`)**
   Interactive global atlas and longitudinal charts covering `204` countries and `73,321` observations across basic access (1820–2020), out-of-school counts, gender parity, and Learning-Adjusted Years of Schooling.

2. **Spot retention leaks (`/education/retention`)**
   Where longitudinal cohort dropout feeds aren't available, EduImpact computes a cross-sectional **Primary-to-Secondary Net Enrolment Drop-off** (`Primary NER − Secondary NER`) and labels it transparently as a proxy.

3. **Match each country to its bottleneck (`/intelligence/priorities`)**
   Combines education deficits with **University of Notre Dame ND-GAIN** climate vulnerability and readiness scores (`186` countries) to classify each country into its primary bottleneck:
   - **Access Gap** → targeted bridge classrooms and outreach
   - **Retention Leak** → primary-to-secondary transition support and portable reusable kits
   - **Quality Trap** → structured pedagogy and shared classroom kits
   - **Gender Barrier** → girls' secondary retention and safe-access support
   - **Ready to Scale** → immediate SDG 12 circular-economy and climate curricula rollout

4. **Forecast future risk (`/intelligence/predictions`)**
   Serves trained out-of-school forecasting models with uncertainty intervals, always visually separated from historical reported data.

5. **Plan reusable kit & curriculum allocations (`/sustainability/resources`)**
   Lets planners input a fixed pool of durable reusable learning kits and sustainability curriculum grants, then calculates country-by-country allocations, students reached, single-use textbook sets avoided, and estimated paper saved under stated 3-year reuse assumptions.

## Datasets used

- `basic_edu_share.csv` — Share of population with/without formal education (1820–2020)
- `gender_edu_gap.csv` — Primary & secondary Net Enrolment Rates (NER) and tertiary Gross Enrolment Ratio (GER) by sex
- `learning_adjusted_years.csv` — Learning-Adjusted Years of Schooling (LAYS)
- `out_of_school_children.csv` — Out-of-school children, adolescents, and youth by sex
- `ndgain_vulnerability.csv` & `ndgain_readiness.csv` — University of Notre Dame ND-GAIN Country Index (1995–2024)

## Repository structure

```text
frontend/   React 19 + TypeScript + Vite + Tailwind CSS + Recharts + React Leaflet
backend/    FastAPI + SQLAlchemy 2.0 + Alembic + PostgreSQL (Supabase) + Scikit-learn
ml/         Feature engineering, model training, evaluation, and .joblib export scripts
```

## Running locally

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # or source .venv/bin/activate on macOS/Linux
pip install -r requirements.txt
alembic upgrade head
python -m scripts.import_datasets --data-dir ./data/raw --skip-loaded
uvicorn app.main:app --reload
```

Run backend tests:

```bash
cd backend
pytest -q
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Build and lint:

```bash
cd frontend
npm run build
npm run lint
```

## Data honesty & assumptions

- Reported statistics, cross-sectional proxies (`Primary NER − Secondary NER`), ML forecasts, and scenario estimates are always labeled separately.
- Missing observations remain `null` (`Unavailable`) rather than being silently filled with zeros.
- Kit reuse estimates assume 1 durable kit serves 3 student cohorts over 3 years (avoiding 2 single-use textbook sets, ~1.4 kg of paper and binding per set).
