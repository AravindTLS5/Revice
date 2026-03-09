@echo off
echo =========================================
echo   Starting Revise Application (Phase 1)
echo =========================================
echo.

echo [1/2] Starting Backend Server...
start "Revise Backend" cmd /k "cd apps\backend && venv\Scripts\activate && python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8001"

timeout /t 3 /nobreak > nul

echo [2/2] Starting Frontend Server...
echo Note: Requires Node.js v16+
start "Revise Frontend" cmd /k "cd apps\web && npm run dev"

timeout /t 2 /nobreak > nul

echo.
echo =========================================
echo   Both servers are starting!
echo =========================================
echo.
echo Backend:  http://localhost:8001
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:8001/docs
echo.
echo Press any key to exit this window...
pause > nul
