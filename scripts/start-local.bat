@echo off
cd /d "%~dp0\.."
echo === HospitAI: backend + IA ===
start "HospitAI-AI" cmd /k "cd /d ai-service && python -m uvicorn app.main:app --host 127.0.0.1 --port 5800"
start "HospitAI-API" cmd /k "cd /d backend && npm install && npm start"
timeout /t 4 >nul
start "HospitAI-WEB" cmd /k "cd /d frontend && npm install && npx ng serve --port 4700 --host 127.0.0.1"
echo Ouvre http://127.0.0.1:4700
echo API http://127.0.0.1:5700/health
echo IA  http://127.0.0.1:5800/health
