@echo off
echo ========================================
echo MoViNet Violence Detection API - Setup
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8-3.11 and try again
    pause
    exit /b 1
)

echo [1/6] Checking Python version...
python --version

REM Step 1: Create virtual environment if it doesn't exist
echo.
echo [2/6] Setting up virtual environment...
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo ERROR: Failed to create virtual environment
        pause
        exit /b 1
    )
) else (
    echo Virtual environment already exists
)

REM Step 2: Activate virtual environment
echo.
echo [3/6] Activating virtual environment...
call venv\Scripts\activate.bat
if errorlevel 1 (
    echo ERROR: Could not activate virtual environment
    pause
    exit /b 1
)

REM Step 3: Upgrade pip
echo.
echo [4/6] Upgrading pip...
python -m pip install --upgrade pip

REM Step 4: Install dependencies
echo.
echo [5/6] Installing dependencies...
echo This may take 10-15 minutes. Please wait...
echo.

REM Install numpy first (CRITICAL - must be 1.x for TensorFlow 2.15.0)
echo Installing numpy...
pip install numpy==1.26.4
if errorlevel 1 (
    echo ERROR: Failed to install numpy
    pause
    exit /b 1
)

REM Install core API dependencies
echo Installing core API dependencies...
pip install fastapi==0.104.1 uvicorn[standard]==0.24.0 python-multipart==0.0.6 requests==2.31.0
if errorlevel 1 (
    echo ERROR: Failed to install core dependencies
    pause
    exit /b 1
)

REM Install TensorFlow with pinned versions
echo Installing TensorFlow...
pip install tensorflow==2.15.0 keras==2.15.0 protobuf==4.25.8 ml-dtypes==0.2.0 tensorboard==2.15.2
REM Ensure numpy stays at 1.x
pip install numpy==1.26.4 --upgrade --force-reinstall
if errorlevel 1 (
    echo ERROR: Failed to install TensorFlow
    pause
    exit /b 1
)

REM Install video processing dependencies
echo Installing video processing dependencies...
pip install Pillow==10.0.1 opencv-python==4.8.1.78 imageio==2.31.6 imageio-ffmpeg==0.4.9
pip install mediapy==1.1.9 moviepy==1.0.3
REM Force numpy back to 1.x
pip install numpy==1.26.4 --upgrade --force-reinstall
if errorlevel 1 (
    echo ERROR: Failed to install video processing dependencies
    pause
    exit /b 1
)

REM Install utilities
echo Installing utilities...
pip install tqdm==4.66.1 remotezip==0.12.3 seaborn==0.13.0 matplotlib==3.8.2
REM Force numpy back to 1.x
pip install numpy==1.26.4 --upgrade --force-reinstall
if errorlevel 1 (
    echo ERROR: Failed to install utilities
    pause
    exit /b 1
)

REM Install tf-models-official without dependencies (Windows workaround)
echo Installing tf-models-official...
pip install tf-models-official==2.15.0 --no-deps
if errorlevel 1 (
    echo ERROR: Failed to install tf-models-official
    pause
    exit /b 1
)

REM Install tf-models-official dependencies
echo Installing tf-models-official dependencies...
pip install gin-config google-api-python-client immutabledict pandas psutil py-cpuinfo scipy==1.11.4 six
pip install Cython opencv-python-headless pycocotools sacrebleu sentencepiece seqeval tf-slim

REM Install tensorflow_datasets (required by tf-models-official import chain)
echo Installing tensorflow_datasets (required for MoViNet imports)...
echo NOTE: This package requires numpy 2.x, but we need numpy 1.x for TensorFlow 2.15.0
echo We'll install it and then force numpy back - this is a workaround...
pip install tensorflow_datasets==4.9.9
REM CRITICAL: Force numpy back to 1.x after tensorflow_datasets installation
echo Forcing numpy back to 1.26.4 for TensorFlow 2.15.0 compatibility...
echo This is a workaround - tensorflow_datasets may show warnings but should still work...
pip install "numpy<2.0.0" --force-reinstall --no-deps
pip install numpy==1.26.4 --force-reinstall
if errorlevel 1 (
    echo WARNING: NumPy downgrade had issues, but continuing...
)

echo.
echo Verifying numpy version...
python -c "import numpy; print(f'NumPy version: {numpy.__version__}')"
python -c "import numpy; assert numpy.__version__.startswith('1.'), 'ERROR: NumPy must be version 1.x'"
if errorlevel 1 (
    echo ERROR: NumPy version is incorrect
    pause
    exit /b 1
)

REM Step 5: Download model
echo.
echo [6/6] Downloading model...
if exist "MoViNet4Violence-Detection" (
    echo Model directory already exists, skipping download...
) else (
    python setup_model.py
    if errorlevel 1 (
        echo ERROR: Model download failed
        echo Please run manually: python setup_model.py
        pause
        exit /b 1
    )
)

echo.
echo ========================================
echo Setup complete!
echo ========================================
echo.
echo Verifying installation...
python -c "from official.projects.movinet.modeling import movinet; print('SUCCESS: Installation verified!')"
if errorlevel 1 (
    echo WARNING: Import test failed. The model may not be available yet.
    echo Please check the error message above.
) else (
    echo Installation is working correctly!
)
echo.
echo Next steps:
echo 1. Start the server: python main.py
echo 2. Or use: start_server.bat
echo 3. Open http://localhost:8000/docs in your browser
echo.
pause


