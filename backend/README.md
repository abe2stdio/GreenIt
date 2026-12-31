# Canopy Backend — Python Engine, Simulation & Flask API

Complete Python implementation of the 20-neighbourhood Green Infrastructure Access dataset, accessibility calculation engine, demand-gap scenario simulator, Flask REST API (with CORS), and automated tests.

## Structure

- `data/neighbourhoods.csv` — 20 synthetic urban neighbourhoods across 4 districts (including underserved areas)
- `engine.py` — Modular accessibility calculation engine (capacity gaps, utilization, composite access scores, underserved detection, KPIs)
- `simulation.py` — Demand-gap-driven allocation of new drop-off hubs & shaded plazas + extended evening/weekend operating hours simulation (returns both `baseline` and `proposed` results + `deltas`)
- `app.py` — Flask REST API with CORS enabled for the React frontend
- `tests/test_engine.py` — Unit tests verifying calculations and monotonic simulation behavior

## Quickstart

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### Run tests

```bash
pytest tests -v
# or without pytest installed:
python3 -m unittest discover -s tests -v
```

### Run Flask API

```bash
python3 app.py
# Default: http://localhost:5000
```

To point the React frontend at your local Flask server, copy `.env.example` to `.env` and set:

```bash
VITE_API_URL="http://localhost:5000"
```

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check and dataset summary |
| `GET` | `/api/kpis?district=All&threshold=68` | Baseline dashboard KPIs |
| `GET` | `/api/neighbourhoods?district=All&status=All&search=` | Evaluated neighbourhood list |
| `GET` | `/api/neighbourhoods/<id>?threshold=68` | Single neighbourhood breakdown |
| `GET` / `POST` | `/api/simulate` | Runs scenario simulation and returns `baseline`, `proposed`, and `deltas` |

### Example `POST /api/simulate` payload

```json
{
  "added_drop_offs": 12,
  "extended_hours_boost": 3.5,
  "added_shaded_plazas": 6,
  "park_capacity_upgrade_pct": 15,
  "allocation_strategy": "equity-first",
  "equity_threshold": 68,
  "district": "All"
}
```
