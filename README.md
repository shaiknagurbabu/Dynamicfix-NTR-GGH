# DynamicFix Payment Dashboard

This project is split into separate React and Python applications.

## Backend

```bash
.venv/bin/python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

API: http://127.0.0.1:8000

## React frontend

```bash
python3 -m http.server 3000 --directory frontend
```

Open: http://127.0.0.1:3000

The React modules are in `frontend/src/pages/`:

- OverviewPage.js
- LedgerPage.js
- CalendarPage.js
- PaymentCentrePage.js
- DailyPage.js
- VendorPage.js

The Python CRUD API and persistent seed data are in `backend/main.py`.

## Deployment

### Vercel single-project deployment

Import `https://github.com/shaiknagurbabu/Dynamicfix-NTR-GGH` into Vercel. Set the project root to the repository root. The included `frontend/vercel.json` serves the React frontend and routes `/api/*` to FastAPI.

### Render backend deployment

1. Deploy `backend/` to Render using `render.yaml`.
2. Set `CORS_ORIGINS` to the frontend URL, not `*`, for production.
3. Deploy `frontend/` to Netlify, Vercel, or GitHub Pages.
4. Set `window.__API_BASE__` in `frontend/config.js` to the deployed FastAPI origin.

Example:

```js
window.__API_BASE__ = "https://dynamicfix-api.onrender.com";
```
