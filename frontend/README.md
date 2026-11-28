# EduImpact Frontend

AI-Powered Education Intelligence and Sustainable Resource Allocation Platform (SDG 4 & SDG 12).

## Technology Stack

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **React Router**
- **Recharts** (analytical charts)
- **React Leaflet** + `world-atlas` / `topojson-client` (interactive global education map)
- **Lucide React** (icons)
- **Axios** (centralized FastAPI integration)

## Getting Started

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000/api/v1` | Base URL for the Python FastAPI backend |
| `VITE_USE_MOCK_API` | `true` | Set to `false` when connecting to the live FastAPI backend |

You can also toggle between **Demo API Mode** and **FastAPI Live** directly from the top navigation bar.

## Build & Type-Check

```bash
npm run build
```

## Project Structure

```text
src/
  components/
    common/        # PageHeader, StatCard, ChartContainer, DataTable, StateViews
    maps/          # GlobalEducationMap (React Leaflet + GeoJSON thresholds)
  context/         # FilterContext (global country, year, API mode)
  hooks/           # useApiQuery
  layouts/         # AppLayout (sidebar, top bar, breadcrumbs, filters)
  pages/           # 13 functional pages across Overview, Education, Intelligence, Sustainability, Info
  services/        # apiClient, eduImpactApi, mockApiService, mockData
  types/           # TypeScript interfaces for all education, ML, and SDG 12 contracts
  utils/           # Formatters and documented map color thresholds
```

## Backend API Endpoints Expected

- `GET /api/v1/overview`
- `GET /api/v1/countries`
- `GET /api/v1/education/access`
- `GET /api/v1/education/gender`
- `GET /api/v1/education/learning`
- `GET /api/v1/education/retention`
- `POST /api/v1/predictions/out-of-school`
- `GET /api/v1/recommendations`
- `GET /api/v1/resources`
- `POST /api/v1/resources/allocation`
- `GET /api/v1/sustainability`
