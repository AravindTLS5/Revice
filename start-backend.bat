@echo off
echo Starting Revise Backend Server...
cd apps\backend
call venv\Scripts\activate
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
