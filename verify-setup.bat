@echo off
REM Tableau Embedding Demo - Setup Verification Script (Windows)
REM This script helps verify your local setup is correct

echo Verifying Tableau Embedding Demo Setup...
echo ==============================================

REM Check if we're in the right directory
if not exist "README.md" (
    echo ERROR: Please run this script from the project root directory
    exit /b 1
)
if not exist "frontend\index.html" (
    echo ERROR: Please run this script from the project root directory
    exit /b 1
)

echo [OK] Project root directory confirmed

REM Check for required files
echo.
echo Checking required files...

set missing_files=0

if exist "frontend\index.html" (echo [OK] frontend\index.html) else (echo [MISSING] frontend\index.html & set missing_files=1)
if exist "frontend\styles.css" (echo [OK] frontend\styles.css) else (echo [MISSING] frontend\styles.css & set missing_files=1)
if exist "frontend\app.js" (echo [OK] frontend\app.js) else (echo [MISSING] frontend\app.js & set missing_files=1)
if exist "frontend\config.example.js" (echo [OK] frontend\config.example.js) else (echo [MISSING] frontend\config.example.js & set missing_files=1)
if exist "auth-server\package.json" (echo [OK] auth-server\package.json) else (echo [MISSING] auth-server\package.json & set missing_files=1)
if exist "auth-server\server.js" (echo [OK] auth-server\server.js) else (echo [MISSING] auth-server\server.js & set missing_files=1)
if exist "auth-server\.env.example" (echo [OK] auth-server\.env.example) else (echo [MISSING] auth-server\.env.example & set missing_files=1)
if exist "docker\docker-compose.yml" (echo [OK] docker\docker-compose.yml) else (echo [MISSING] docker\docker-compose.yml & set missing_files=1)
if exist "docker\nginx.conf" (echo [OK] docker\nginx.conf) else (echo [MISSING] docker\nginx.conf & set missing_files=1)

if %missing_files%==1 (
    echo.
    echo ERROR: Missing required files. Please check your repository.
    exit /b 1
)

REM Check if .env file exists
echo.
echo Checking configuration...

if exist "auth-server\.env" (
    echo [OK] auth-server\.env file exists
    findstr /C:"your_connected_app_client_id" "auth-server\.env" >nul
    if %errorlevel%==0 (
        echo WARNING: .env file contains placeholder values. Please update with your actual Connected App credentials.
    ) else (
        echo [OK] .env file appears to be configured
    )
) else (
    echo [MISSING] auth-server\.env file missing
    echo    Run: copy auth-server\.env.example auth-server\.env
    echo    Then edit the .env file with your Connected App credentials
)

REM Check Docker
echo.
echo Checking Docker...

docker --version >nul 2>&1
if %errorlevel%==0 (
    echo [OK] Docker is installed
    docker info >nul 2>&1
    if %errorlevel%==0 (
        echo [OK] Docker daemon is running
    ) else (
        echo ERROR: Docker daemon is not running. Please start Docker Desktop.
    )
) else (
    echo ERROR: Docker is not installed. Please install Docker Desktop.
)

docker-compose --version >nul 2>&1
if %errorlevel%==0 (
    echo [OK] Docker Compose is installed
) else (
    echo ERROR: Docker Compose is not installed
)

REM Check config.js
echo.
echo Checking frontend configuration...

if exist "frontend\config.js" (
    findstr /C:"YOUR_TABLEAU_SITE" "frontend\config.js" >nul
    if %errorlevel%==0 (
        echo WARNING: frontend\config.js contains placeholder values. Please replace:
        echo     - YOUR_TABLEAU_SITE with your Tableau Cloud site name
        echo     - YOUR_SITE_NAME, YOUR_WORKBOOK, YOUR_VIEW with your dashboard details
    ) else (
        findstr /C:"#/site/" "frontend\config.js" >nul
        if %errorlevel%==0 (
            echo WARNING: VIZ_SRC uses browser format URL. For embedding, change:
            echo     - From: https://site.online.tableau.com/#/site/mysite/views/...
            echo     - To:   https://site.online.tableau.com/t/mysite/views/...
            echo     - Replace '#/site/' with '/t/' in your dashboard URL
        ) else (
            echo [OK] frontend\config.js appears to be configured
        )
    )
) else (
    echo [MISSING] frontend\config.js file missing
    echo    Run: copy frontend\config.example.js frontend\config.js
    echo    Then edit the config.js file with your Tableau site details
)

echo.
echo Summary:
echo ===========

if %missing_files%==0 (echo [OK] All required files present) else (echo ERROR: Missing files detected)

if exist "auth-server\.env" (echo [OK] Environment file exists) else (echo [MISSING] Environment file missing)

if exist "frontend\config.js" (echo [OK] Frontend config file exists) else (echo [MISSING] Frontend config file missing)

docker info >nul 2>&1
if %errorlevel%==0 (echo [OK] Docker ready) else (echo ERROR: Docker not ready)

echo.
echo Next steps:
echo 1. Ensure .env file is configured with your Connected App credentials
echo 2. Create and configure frontend\config.js from config.example.js
echo 3. Run: cd docker ^&^& docker-compose up
echo 4. Open: http://localhost:8088
echo.
echo For detailed instructions, see: INSTALLATION.md

pause