@echo off
setlocal

:: Check if running as Administrator
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo Requesting Administrator Privileges...
    powershell -Command "Start-Process cmd -ArgumentList '/c \"%~fnx0\"' -Verb RunAs"
    exit /b
)

:: Set project paths
set BACKEND_DIR=backend
set FRONTEND_DIR=frontend

:: Check if Python is installed
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Python is not installed.
    pause
    exit /b
)

:: Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed.
    pause
    exit /b
)

:: Ngrok setup
echo Checking for ngrok in system PATH...

where ngrok >nul 2>nul
if %errorlevel% neq 0 (
    echo Error: ngrok is not installed or not in system PATH.
    echo Please install ngrok from https://ngrok.com/download
    echo Or add its folder to your PATH environment variable.
    pause
    exit /b
)

echo Starting ngrok tunnel on port 8000...
start "NGROK TUNNEL" cmd /k "ngrok http 8000"

:: Backend setup
echo Setting up backend...
cd /d %~dp0%BACKEND_DIR%

:: Create and activate virtual environment if not exists
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

:: Activate virtual environment
call venv\Scripts\activate

:: Install backend dependencies
if exist requirements.txt (
    echo Installing backend dependencies...
    pip install -r requirements.txt
)

:: Ensure we're inside the correct directory before starting the backend
if exist main.py (
    start "FASTAPI BACKEND" cmd /k "cd /d %CD% && call venv\Scripts\activate && uvicorn main:app --host 0.0.0.0 --port 8000 --lifespan=on"
) else (
    echo Error: main.py not found in %CD%
    pause
    exit /b
)

:: Return to root directory
cd /d %~dp0

:: Frontend setup
echo Setting up frontend...
cd /d %~dp0%FRONTEND_DIR%

:: Install npm dependencies if node_modules is missing
if not exist node_modules (
    echo Installing frontend dependencies...
    npm install
)

:: Start frontend using npm run dev in a new terminal
start "FRONTEND" cmd /k "cd /d %CD% && npm start"

echo Both backend and frontend are running.
exit
