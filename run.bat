@echo off
echo ========================================
echo  MultiPlayer Game Platform Launcher
echo ========================================
echo.

REM Check if Maven is installed
where mvn >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Maven is not installed or not in PATH!
    echo.
    echo Please install Maven first:
    echo 1. Download from: https://maven.apache.org/download.cgi
    echo 2. Extract to C:\Program Files\Apache\Maven
    echo 3. Add to System PATH: C:\Program Files\Apache\Maven\bin
    echo.
    echo OR use an IDE like IntelliJ IDEA, Eclipse, or VS Code
    echo See SETUP.md for detailed instructions.
    echo.
    pause
    exit /b 1
)

echo [OK] Maven found!
echo.

REM Check if JavaScript libraries exist
if not exist "src\main\resources\static\js\sockjs.min.js" (
    echo [WARNING] JavaScript libraries not found!
    echo Downloading libraries...
    call download-libs.bat
)

echo [OK] JavaScript libraries present!
echo.

echo Building and running the application...
echo This may take a few moments on first run...
echo.

REM Run Maven Spring Boot
mvn spring-boot:run

pause

