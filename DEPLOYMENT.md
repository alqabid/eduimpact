# Hosting Guide: EduImpact (Vercel + Render + PostgreSQL)

## Architecture Overview

- **Frontend (`frontend/`)** → **Vercel** (React + TypeScript + Vite)
- **Backend (`backend/`) & PostgreSQL** → **Render** (FastAPI + SQLAlchemy + Alembic + Joblib ML artifacts)

---

## Step 1: Deploy Backend & PostgreSQL on Render

1. Go to [Render Dashboard](https://dashboard.render.com/) → **New +** → **Blueprint**.
2. Connect your GitHub repository `https://github.com/alqabid/eduimpact`.
3. Render automatically detects [`render.yaml`](./render.yaml) and provisions:
   - `eduimpact-db` (PostgreSQL)
   - `eduimpact-api` (FastAPI web service, automatically running `alembic upgrade head` on deploy)
4. Once `eduimpact-api` is live, open its **Shell** tab in Render and import the 4 CSV datasets into PostgreSQL:
   ```bash
   python -m scripts.import_datasets --data-dir ./data/raw
   ```
5. Verify the API is healthy by visiting:
   `https://<your-render-service>.onrender.com/api/v1/health`

---

## Step 2: Deploy Frontend on Vercel

1. Go to [Vercel Dashboard](https://vercel.com/new) and import `https://github.com/alqabid/eduimpact`.
2. Set **Root Directory** to `frontend`.
3. Vercel auto-detects **Vite** (`npm run build`, output `dist`). [`frontend/vercel.json`](./frontend/vercel.json) is already configured to handle React Router SPA routes.
4. Add **Environment Variables** in Vercel:
   - `VITE_API_BASE_URL` = `https://<your-render-service>.onrender.com/api/v1`
   - `VITE_USE_MOCK_API` = `false`
5. Click **Deploy**.

---

## Step 3: Enable CORS Between Vercel & Render

1. Copy your deployed Vercel URL (e.g. `https://eduimpact.vercel.app`).
2. In Render → `eduimpact-api` → **Environment**, update:
   - `CORS_ORIGINS` = `https://eduimpact.vercel.app,http://localhost:5173`
3. Save changes (Render will automatically restart the API).

Your live React frontend will now communicate directly with your hosted FastAPI + PostgreSQL + ML backend!
