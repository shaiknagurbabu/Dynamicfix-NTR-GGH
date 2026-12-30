from pathlib import Path
from copy import deepcopy
from datetime import datetime, timezone
from typing import Dict, Any, Literal
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
import os
import csv
import io

BASE_DIR = Path(__file__).resolve().parent
runtime_dir = Path("/tmp") if os.getenv("VERCEL") else BASE_DIR
DATA_FILE = runtime_dir / "dashboard.json"
ACTIVITY_FILE = runtime_dir / "activity.json"


def uid(prefix: str = "") -> str:
    return f"{prefix}{uuid4().hex[:12]}"


def seed_data() -> Dict[str, Any]:
    ntr_history = [
        ["2026-12-26", "Subbarao", "Worker wages", "UPI", "", 2500],
        ["2026-12-26", "Ajay", "Other expenses", "", "", 3085],
        ["2026-12-25", "Subbarao", "Worker wages", "UPI", "", 1900],
        ["2026-12-25", "Ajay", "Other expenses", "UPI", "", 5000],
        ["2026-12-25", "Ajay", "Purchases", "UPI", "", 6600],
        ["2026-12-24", "Subbarao", "Worker wages", "Cash", "", 3600],
        ["2026-12-24", "Ajay", "Purchases", "", "", 1000],
        ["2026-12-23", "Subbarao", "Worker wages", "UPI", "", 3600],
        ["2026-12-23", "Ajay", "Purchases", "Cash", "", 2300],
        ["2026-12-23", "Ajay", "Purchases", "", "", 19500],
        ["2026-12-22", "Subbarao", "Worker wages", "Cash", "", 500],
        ["2026-12-22", "Subbarao", "Worker wages", "Cash", "", 3600],
        ["2026-12-22", "Shiva", "Rentals", "", "", 6000],
        ["2026-12-22", "Ajay", "Purchases", "UPI", "", 4600],
        ["2026-12-22", "Ajay", "Purchases", "UPI", "", 930],
        ["2026-12-20", "Subbarao", "Worker wages", "Cash", "", 1800],
        ["2026-12-20", "subbarao", "Purchases", "", "", 1500],
        ["2026-12-19", "Subbarao", "Worker wages", "Cash", "", 2800],
        ["2026-12-19", "Ajay", "Purchases", "", "", 500],
        ["2026-12-18", "Subbarao", "Worker wages", "Cash", "", 3000],
        ["2026-12-17", "Subbarao", "Worker wages", "Cash", "", 2800],
        ["2026-12-16", "Subbarao", "Worker wages", "Cash", "", 2000],
    ]
    ntr_history_rows = [
        {"id": uid("hist_"), "date": r[0], "payee": r[1], "category": r[2], "method": r[3], "reference": r[4], "amount": r[5], "status": "Recorded"}
        for r in ntr_history
    ]

    ntr_daily = [
        ["2026-12-29", "slab", 1, 13000], ["2026-12-29", "Venkat", 2, 2400],
        ["2026-12-26", "Kartik", 1, 1000], ["2026-12-26", "Subbarao", 3, 2500],
        ["2026-12-25", "Subbarao", 2, 1900], ["2026-12-24", "Subbarao", 4, 3600],
        ["2026-12-23", "Subbarao", 4, 3600], ["2026-12-22", "Subbarao", 4, 3600],
        ["2026-12-20", "Subbarao", 3, 2300], ["2026-12-19", "Subbarao", 3, 2800],
        ["2026-12-18", "Subbarao", 3, 3000], ["2026-12-17", "Subbarao", 3, 2800],
        ["2026-12-16", "Subbarao", 2, 2000],
    ]
    ntr_daily_rows = [
        {"id": uid("daily_"), "date": r[0], "sender": r[1], "workers": r[2], "wages": r[3], "workerDays": r[2], "senderPayment": 0, "totalPayable": r[3]}
        for r in ntr_daily
    ]

    ntr_vendor = [
        ["2026-12-29", "Ajay", "rumm", 500, "[Method: UPI]"],
        ["2026-12-29", "Ajay", "food,cooldrinks,tea", 1790, "[Method: UPI]"],
        ["2026-12-28", "Ajay", "tad", 160, "[Method: Cash]"],
        ["2026-12-28", "Ajay", "water proof", 1200, "[Method: UPI]"],
        ["2026-12-28", "Ajay", "Rent 750,  Ashok Leyland 800, other 200, mestri 500", 2250, "[Method: UPI]"],
        ["2026-12-28", "Ajay", "sand", 5600, "[Method: UPI]"],
        ["2026-12-28", "Ajay", "Babe chipes", 7000, "[Method: UPI]"],
        ["2026-12-27", "Ajay", "Cement (Maha PPC)", 25500, ""],
        ["2026-12-26", "Ajay", "Iron workers", 3085, ""],
        ["2026-12-25", "Ajay", "Iron workers", 5000, "[Method: UPI]"],
        ["2026-12-25", "Ajay", "iron", 6600, "[Method: UPI]"],
        ["2026-12-24", "Ajay", "hammer,sannam,bresh,rent items, travelling charges", 1000, ""],
        ["2026-12-23", "Ajay", "water proof", 2300, "[Method: Cash]"],
        ["2026-12-23", "Ajay", "IRON", 19500, ""],
        ["2026-12-22", "Shiva", "Drilling machine", 6000, ""],
        ["2026-12-22", "Ajay", "water proof RFX", 4600, "[Method: UPI]"],
        ["2026-12-22", "Ajay", "Plastic pipe", 930, "[Method: UPI]"],
        ["2026-12-20", "subbarao", "plambing", 1500, ""],
        ["2026-12-19", "Ajay", "hammer, pipe fixing", 500, ""],
    ]
    ntr_vendor_rows = [{"id": uid("vendor_"), "date": r[0], "vendor": r[1], "item": r[2], "amount": r[3], "reference": r[4]} for r in ntr_vendor]

    ggh_history = [
        ["2026-12-22", "Kartik", "Worker wages", "", "", 13500],
        ["2026-12-19", "Ajay", "Purchases", "", "", 1500],
        ["2026-12-15", "Kartik", "Worker wages", "", "", 15000],
        ["2026-12-07", "Kartik", "Worker wages", "", "", 15000],
        ["2026-12-07", "Ajay", "Other expenses", "", "", 300],
        ["2026-12-07", "Ajay", "Other expenses", "", "", 4100],
        ["2026-12-07", "ravi", "Rentals", "", "", 1600],
    ]
    ggh_history_rows = [{"id": uid("hist_"), "date": r[0], "payee": r[1], "category": r[2], "method": r[3], "reference": r[4], "amount": r[5], "status": "Recorded"} for r in ggh_history]

    ggh_daily = [
        ["2026-12-19", 3, 3000], ["2026-12-18", 2, 2000], ["2026-12-16", 2, 2000],
        ["2026-12-15", 4, 4000], ["2026-12-12", 2, 2000], ["2026-12-11", 2, 2000],
        ["2026-12-10", 4, 4000], ["2026-12-08", 3, 3000], ["2026-12-07", 3, 1500],
        ["2026-12-05", 3, 3000], ["2026-12-03", 3, 3000], ["2026-12-02", 2, 2000],
        ["2026-11-28", 3, 3000], ["2026-11-27", 2, 2000], ["2026-11-26", 2, 2000],
        ["2026-11-25", 3, 3000], ["2026-11-24", 2, 2000],
    ]
    ggh_daily_rows = []
    for r in ggh_daily:
        sender_payment = (r[1] // 4) * 1000
        ggh_daily_rows.append({"id": uid("daily_"), "date": r[0], "sender": "Kartik", "workers": r[1], "wages": r[2], "workerDays": r[1], "senderPayment": sender_payment, "totalPayable": r[2] + sender_payment})

    ntr_slab = [
        ["2026-12-29", "Slab contract labour", 13000, "", "Slab Labour"],
        ["2026-12-29", "Steel / Iron material", 26100, "6 MM: 175 bars; 8 MM: 280 bars", "Steel"],
        ["2026-12-29", "Steel cutting and bending charges", 8040, "", "Steel Work"],
        ["2026-12-29", "Cement (50 bags)", 11750, "Maha PPC", "Cement"],
        ["2026-12-29", "Bay chips", 7000, "", "Purchases"],
        ["2026-12-29", "Sand", 5600, "", "Purchases"],
        ["2026-12-29", "Food expenses", 1500, "", "Other Expenses"],
        ["2026-12-29", "Rent charges", 500, "", "Rentals"],
        ["2026-12-29", "Tea and cool drinks", 290, "", "Other Expenses"],
        ["2026-12-29", "Waterproofing charges", 1200, "", "Purchases"],
        ["2026-12-29", "Mason (Mesthri) labour", 2400, "", "Labour"],
    ]
    ntr_slab_rows = [{"id": uid("slab_"), "date": r[0], "item": r[1], "amount": r[2], "reference": r[3], "category": r[4]} for r in ntr_slab]

    ggh_vendor = [
        ["2026-12-19", "Ajay", "tags", 1500, ""], ["2026-12-07", "Ajay", "Key's", 300, ""],
        ["2026-12-07", "Ajay", "New stand", 4100, ""], ["2026-12-07", "ravi", "stand", 1600, ""],
    ]
    ggh_vendor_rows = [{"id": uid("vendor_"), "date": r[0], "vendor": r[1], "item": r[2], "amount": r[3], "reference": r[4]} for r in ggh_vendor]

    return {
        "ntr": {"outstanding": [{"id": uid("out_"), "payee": "Kartik", "category": "Worker wages", "item": "", "cost": 1000, "paid": 0, "pending": 1000}], "history": ntr_history_rows, "daily": ntr_daily_rows, "vendor": ntr_vendor_rows, "slab": ntr_slab_rows},
        "ggh": {"outstanding": [{"id": uid("out_"), "payee": "Kartik", "category": "Sender commission", "item": "", "cost": 10000, "paid": 0, "pending": 10000}], "history": ggh_history_rows, "daily": ggh_daily_rows, "vendor": ggh_vendor_rows},
    }


def load_data() -> Dict[str, Any]:
    if not DATA_FILE.exists():
        data = seed_data()
        save_data(data)
        return data
    data = __import__("json").loads(DATA_FILE.read_text(encoding="utf-8"))
    if "slab" not in data.get("ntr", {}):
        data["ntr"]["slab"] = seed_data()["ntr"]["slab"]
        save_data(data)
    return data


def save_data(data: Dict[str, Any]) -> None:
    __import__("json").dump(data, DATA_FILE.open("w", encoding="utf-8"), ensure_ascii=False, indent=2)


def log_activity(action: str, project: str, section: str, record_id: str = "") -> None:
    import json
    activities = json.loads(ACTIVITY_FILE.read_text(encoding="utf-8")) if ACTIVITY_FILE.exists() else []
    activities.insert(0, {"id": uid("activity_"), "timestamp": datetime.now(timezone.utc).isoformat(), "action": action, "project": project, "section": section, "recordId": record_id})
    ACTIVITY_FILE.write_text(json.dumps(activities[:200], ensure_ascii=False, indent=2), encoding="utf-8")


app = FastAPI(title="DynamicFix Payment Dashboard")
allowed_origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "*").split(",") if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=allowed_origins, allow_credentials=False, allow_methods=["*"], allow_headers=["*"])


@app.get("/api/data")
def get_data():
    return load_data()


@app.post("/api/reset")
def reset_data():
    data = seed_data()
    save_data(data)
    log_activity("reset", "all", "dashboard")
    return data


@app.get("/api/reports/summary")
def report_summary():
    data = load_data()
    summary = {}
    for project in ("ntr", "ggh"):
        paid = sum(float(r.get("amount") or 0) for r in data[project]["history"])
        daily = sum(float(r.get("totalPayable") or 0) for r in data[project]["daily"])
        vendor = sum(float(r.get("amount") or 0) for r in data[project]["vendor"])
        pending = sum(float(r.get("pending") or 0) for r in data[project]["outstanding"])
        worker_days = sum(int(r.get("workerDays") or r.get("workers") or 0) for r in data[project]["daily"])
        summary[project] = {"paid": paid, "daily": daily, "vendor": vendor, "pending": pending, "workerDays": worker_days, "expected": daily + vendor, "variance": paid - daily - vendor}
    return summary


@app.get("/api/activity")
def get_activity():
    import json
    return json.loads(ACTIVITY_FILE.read_text(encoding="utf-8")) if ACTIVITY_FILE.exists() else []


@app.delete("/api/activity")
def clear_activity():
    ACTIVITY_FILE.write_text("[]", encoding="utf-8")
    return {"cleared": True}


@app.get("/api/backup")
def backup_data():
    return load_data()


@app.get("/api/reports/csv")
def report_csv():
    data = load_data()
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["Type", "Date", "Project", "Name", "Category / Item", "Amount", "Status"])
    for project in ("ntr", "ggh"):
        for row in data[project]["outstanding"]:
            writer.writerow(["Outstanding", "", project, row.get("payee", ""), row.get("category", ""), row.get("pending", 0), "Pending"])
        for row in data[project]["history"]:
            writer.writerow(["History", row.get("date", ""), project, row.get("payee", ""), row.get("category", ""), row.get("amount", 0), row.get("status", "Recorded")])
        for row in data[project]["daily"]:
            writer.writerow(["Daily", row.get("date", ""), project, row.get("sender", ""), f"Workers: {row.get('workers', 0)}", row.get("totalPayable", 0), "Recorded"])
        for row in data[project]["vendor"]:
            writer.writerow(["Vendor", row.get("date", ""), project, row.get("vendor", ""), row.get("item", ""), row.get("amount", 0), "Recorded"])
        for row in data[project].get("slab", []):
            writer.writerow(["Slab", row.get("date", ""), project, "", row.get("item", ""), row.get("amount", 0), row.get("category", "Slab")])
    content = "\ufeff" + buffer.getvalue()
    return Response(content=content, media_type="text/csv; charset=utf-8", headers={"Content-Disposition": "attachment; filename=dynamicfix-report.csv"})


@app.get("/api/reports/xls")
def report_xls():
    data = load_data()
    rows = [["Project", "Type", "Date", "Name", "Category / Item", "Amount", "Status"]]
    for project in ("ntr", "ggh"):
        for row in data[project]["outstanding"]:
            rows.append([project, "Outstanding", "", row.get("payee", ""), row.get("category", ""), row.get("pending", 0), "Pending"])
        for row in data[project]["history"]:
            rows.append([project, "History", row.get("date", ""), row.get("payee", ""), row.get("category", ""), row.get("amount", 0), row.get("status", "Recorded")])
        for row in data[project]["daily"]:
            rows.append([project, "Daily", row.get("date", ""), row.get("sender", ""), f"Workers: {row.get('workers', 0)}", row.get("totalPayable", 0), "Recorded"])
        for row in data[project]["vendor"]:
            rows.append([project, "Vendor", row.get("date", ""), row.get("vendor", ""), row.get("item", ""), row.get("amount", 0), "Recorded"])
        for row in data[project].get("slab", []):
            rows.append([project, "Slab", row.get("date", ""), "", row.get("item", ""), row.get("amount", 0), row.get("category", "Slab")])
    buffer = io.StringIO()
    buffer.write("<table>")
    for row in rows:
        buffer.write("<tr>")
        for cell in row:
            buffer.write(f"<td>{cell}</td>")
        buffer.write("</tr>")
    buffer.write("</table>")
    return Response(content=buffer.getvalue(), media_type="application/vnd.ms-excel", headers={"Content-Disposition": "attachment; filename=dynamicfix-report.xls"})


@app.get("/api/reports/json")
def report_json():
    import json
    content = json.dumps(load_data(), ensure_ascii=False, indent=2)
    return Response(content=content, media_type="application/json", headers={"Content-Disposition": "attachment; filename=dynamicfix-backup.json"})


@app.post("/api/restore")
def restore_data(payload: Dict[str, Any]):
    if "ntr" not in payload or "ggh" not in payload:
        raise HTTPException(status_code=400, detail="Invalid dashboard backup")
    save_data(payload)
    log_activity("restore", "all", "dashboard")
    return payload


@app.post("/api/{project}/{section}")
def create_record(project: Literal["ntr", "ggh"], section: Literal["history", "daily", "vendor", "outstanding", "slab"], payload: Dict[str, Any]):
    data = load_data()
    record = deepcopy(payload)
    record["id"] = uid(f"{section}_")
    normalize(project, section, record)
    data[project][section].append(record)
    save_data(data)
    log_activity("create", project, section, record["id"])
    return record


@app.put("/api/{project}/{section}/{record_id}")
def update_record(project: Literal["ntr", "ggh"], section: Literal["history", "daily", "vendor", "outstanding", "slab"], record_id: str, payload: Dict[str, Any]):
    data = load_data()
    rows = data[project][section]
    for index, record in enumerate(rows):
        if record.get("id") == record_id:
            updated = deepcopy(payload)
            updated["id"] = record_id
            normalize(project, section, updated)
            rows[index] = updated
            save_data(data)
            log_activity("update", project, section, record_id)
            return updated
    raise HTTPException(status_code=404, detail="Record not found")


@app.delete("/api/{project}/{section}/{record_id}")
def delete_record(project: Literal["ntr", "ggh"], section: Literal["history", "daily", "vendor", "outstanding", "slab"], record_id: str):
    data = load_data()
    rows = data[project][section]
    filtered = [record for record in rows if record.get("id") != record_id]
    if len(filtered) == len(rows):
        raise HTTPException(status_code=404, detail="Record not found")
    data[project][section] = filtered
    save_data(data)
    log_activity("delete", project, section, record_id)
    return {"deleted": record_id}


def normalize(project: str, section: str, record: Dict[str, Any]) -> None:
    if section == "daily":
        workers = int(record.get("workers") or 0)
        wages = float(record.get("wages") or 0)
        sender_payment = (workers // 4) * 1000 if project == "ggh" else int(record.get("senderPayment") or 0)
        record.update({"workers": workers, "workerDays": workers, "wages": wages, "senderPayment": sender_payment, "totalPayable": wages + sender_payment})
    elif section == "history":
        record.update({"amount": float(record.get("amount") or 0), "status": record.get("status") or "Recorded"})
    elif section in ("vendor", "slab"):
        record["amount"] = float(record.get("amount") or 0)
    elif section == "outstanding":
        cost = float(record.get("cost") or 0)
        paid = float(record.get("paid") or 0)
        record.update({"cost": cost, "paid": paid, "pending": cost - paid, "dueDate": str(record.get("dueDate") or "")})
