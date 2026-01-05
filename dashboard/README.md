
# UIDAI Analytics Dashboard

This project is a full-stack dashboard to analyze Aadhaar enrolment and update patterns.

## 1. Prerequisites
- Python 3.x
- Node.js (Latest)

## 2. Setup & Run

### Backend (Python/Flask)
The backend processes the CSV data and serves APIs.
```bash
cd dashboard/backend
pip install -r requirements.txt
python app.py
```
*Runs on: http://localhost:5000*

### Frontend (Next.js)
The frontend visualizes the data.
```bash
cd dashboard/frontend
npm install
npm run dev
```
*Runs on: http://localhost:3000*

## 3. Features
- **Anomaly Detection:** Identifies districts with suspicious adult enrolment (Meghalaya Anomaly).
- **Saturation Map:** Visualizes New vs Update ratio.
- **Real-time Stats:** Total counts and critical alerts.
