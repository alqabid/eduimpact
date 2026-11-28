# EduImpact Machine Learning Project (Local Execution)

Standalone local Python machine learning pipeline for **EduImpact**—covering data exploration, preprocessing, feature engineering, model training, chronological/country-grouped evaluation, `.joblib` artifact export, and FastAPI integration.

> **Important**: All exploration, training, and evaluation were executed **locally** on the supplied `dataset_h.zip` CSVs without Google Colab.

## 1. Datasets Used (`backend/data/raw/`)

| Dataset | Rows | Scope | Key Indicators |
| --- | ---: | --- | --- |
| `basic_edu_share.csv` | 468 | 164 countries, 11 aggregates | Formal vs. no formal education attainment shares |
| `gender_edu_gap.csv` | 9,228 | 204 countries, 14 regions, 9 aggregates | Primary NER (F/M), Secondary NER (F/M), Tertiary GER (F/M) |
| `learning_adjusted_years.csv` | 637 | 171 countries, 8 regions, 6 aggregates | Learning-Adjusted Years of Schooling (LAYS) |
| `out_of_school_children.csv` | 2,580 | 179 countries, 9 regions, 4 aggregates | Male & Female out-of-school headcounts (3 missing values preserved as `NaN`) |

- **Cross-Dataset Coverage**: `468` common `(Code, Year)` observations between LAYS and Gender (`465` sovereign-country rows), and `96` complete country-year observations across all 6 gender features (`116` across the 4 primary/secondary NER features).

## 2. Preprocessing & Feature Engineering (`src/preprocess.py`)

- **Entity Classification**: Distinguishes sovereign countries (`entity_type == "country"`) from regional/global aggregates (`OWID_WRL`, income groups).
- **Missing Value Preservation**: Missing observations remain `NaN` (never coerced to `0`).
- **Engineered Features**:
  - `gap_primary`, `gap_secondary`, `gap_tertiary` (`Female - Male`, percentage points)
  - `gpi_primary`, `gpi_secondary`, `gpi_tertiary` (`Female / Male`, zero-denominator safe)
  - `oosc_total` (`oosc_male + oosc_female`, computed only when both are non-null)
  - `oosc_lag_1` and `oosc_yoy_growth` (strictly consecutive-year lags)

## 3. Model Evaluation Results (Observed Local Runs)

### Model A: Out-of-School Population Forecasting (`src/train_oosc_model.py`)
- **Split**: Chronological holdout (`Year <= 2009` train: `815` rows; `2010–2019` test: `766` rows).
- **Results**:
  - Persistence Baseline (`lag_1`): MAE = `32,443.83`, RMSE = `103,534.21`, R² = `0.9893`
  - **Linear Regression** (Selected ML): MAE = `35,979.28`, RMSE = `105,934.04`, R² = `0.9888`
  - Random Forest: MAE = `43,514.84`, RMSE = `149,725.70`, R² = `0.9776`
  - Gradient Boosting: MAE = `41,993.99`, RMSE = `149,989.54`, R² = `0.9775`
- **Limitation**: Year-to-year headcounts exhibit high autocorrelation, so a 1-step persistence baseline is slightly tighter than linear regression; multi-year forecasts carry widening uncertainty.

### Model B: Learning Outcome Prediction — Experimental (`src/train_learning_model.py`)
- **Split**: `GroupShuffleSplit` grouped by country `Code` (`86` train / `30` test across `116` complete 4-NER-feature rows), preventing same-country leakage across years.
- **Results**:
  - Mean Baseline: MAE = `2.558`, RMSE = `2.871`, R² = `-0.0930`
  - **Linear Regression** (Selected): MAE = `0.751`, RMSE = `0.871`, R² = `0.8993`
  - Random Forest: MAE = `0.817`, RMSE = `1.016`, R² = `0.8631`
  - Gradient Boosting: MAE = `0.875`, RMSE = `1.026`, R² = `0.8605`
- **Limitation**: Trained on `116` complete country-year rows; marked `EXPERIMENTAL` and must not replace standardized national learning assessments.

### Model C: Education Vulnerability Analysis (`src/vulnerability_index.py`)
- Transparent weighted statistical index (Access `40%`, Gender `30%`, Learning Quality `30%`), scoring `160` countries with `>= 2` of 3 available components.

## 4. Exported Artifacts & FastAPI Integration

Running `python -m src.export_models` exports trusted `.joblib` bundles to both `ml/exports/` and `backend/artifacts/`:

- `oosc_forecasting_pipeline.joblib`
- `learning_prediction_pipeline.joblib`

The FastAPI backend (`backend/app/ml/model_loader.py`) automatically detects and loads these artifacts for `/api/v1/predictions/out-of-school` and `/api/v1/predictions/learning`.

## 5. Reproducing Locally

```bash
cd ml
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m src.export_models
```
