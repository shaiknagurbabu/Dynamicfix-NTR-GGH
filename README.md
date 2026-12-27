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
