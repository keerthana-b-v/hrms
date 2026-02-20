
@echo off
echo ===================================================
echo      HRMS DATABASE PERMISSION FIX & RESET TOOL
echo ===================================================
echo.
echo The database user 'hrms_user' creates tables but lacks permission to drop existing ones.
echo We need to grant full ownership of the 'hrms' database to 'hrms_user'.
echo.
echo You will be asked for the 'postgres' superuser password twice.
echo (This is usually 'root', 'admin', '12345', or your install password)
echo.

REM Try to find psql in common locations
set "PSQL_PATH="
REM Check PATH first
where psql >nul 2>nul
if %errorlevel% equ 0 set "PSQL_PATH=psql"

REM Check standard install paths if not in PATH
if "%PSQL_PATH%"=="" if exist "C:\Program Files\PostgreSQL\17\bin\psql.exe" set "PSQL_PATH=C:\Program Files\PostgreSQL\17\bin\psql.exe"
if "%PSQL_PATH%"=="" if exist "C:\Program Files\PostgreSQL\16\bin\psql.exe" set "PSQL_PATH=C:\Program Files\PostgreSQL\16\bin\psql.exe"
if "%PSQL_PATH%"=="" if exist "C:\Program Files\PostgreSQL\15\bin\psql.exe" set "PSQL_PATH=C:\Program Files\PostgreSQL\15\bin\psql.exe"
if "%PSQL_PATH%"=="" if exist "C:\Program Files\PostgreSQL\14\bin\psql.exe" set "PSQL_PATH=C:\Program Files\PostgreSQL\14\bin\psql.exe"
if "%PSQL_PATH%"=="" if exist "C:\Program Files\PostgreSQL\13\bin\psql.exe" set "PSQL_PATH=C:\Program Files\PostgreSQL\13\bin\psql.exe"
if "%PSQL_PATH%"=="" if exist "C:\Program Files\PostgreSQL\12\bin\psql.exe" set "PSQL_PATH=C:\Program Files\PostgreSQL\12\bin\psql.exe"

if "%PSQL_PATH%"=="" (
    echo ❌ Could not find psql.exe automatically.
    echo Please manually run the following SQL as superuser:
    echo.
    echo   GRANT ALL PRIVILEGES ON DATABASE hrms TO hrms_user;
    echo   GRANT ALL ON SCHEMA public TO hrms_user;
    echo   ALTER SCHEMA public OWNER TO hrms_user; 
    echo.
    pause
    exit /b
)

echo Found psql at: "%PSQL_PATH%"
echo.

echo 1. Creating 'hrms_user' if not exists...
"%PSQL_PATH%" -U postgres -c "DO $$ BEGIN IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'hrms_user') THEN CREATE ROLE hrms_user LOGIN PASSWORD '12345'; END IF; END $$;"

echo.
echo 2. Granting permissions on database 'hrms'...
"%PSQL_PATH%" -U postgres -d hrms -c "GRANT ALL PRIVILEGES ON DATABASE hrms TO hrms_user; GRANT ALL ON SCHEMA public TO hrms_user; ALTER SCHEMA public OWNER TO hrms_user; GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO hrms_user; GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO hrms_user;"

if %errorlevel% neq 0 (
    echo ❌ Failed to update permissions. Please check the password and try again.
    pause
    exit /b
)

echo.
echo ✅ Permissions updated successfully!
echo.
echo 3. Running DB Reset and Seed script...
"C:\Users\acer\Desktop\work\hrms\apps\backend\venv\Scripts\python.exe" "C:\Users\acer\Desktop\work\hrms\apps\backend\reset_and_seed_db.py"

echo.
if %errorlevel% equ 0 (
    echo 🚀 SUCCESS! Database is ready.
) else (
    echo ❌ Python script failed.
)
pause
