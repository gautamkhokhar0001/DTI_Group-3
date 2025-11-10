# MoViNet Violence Detection API

A FastAPI backend service for detecting violence in videos using MoViNet (Mobile Video Networks). The model is loaded once at startup for fast inference on video uploads.

## Features

- 🚀 Fast inference with pre-loaded model
- 📹 Video upload and processing
- 🔄 Batch processing support (up to 10 videos)
- 🪟 Windows compatible
- 📊 Detailed prediction results with probabilities
- 🌐 RESTful API with automatic documentation

## Prerequisites

- **Python 3.8-3.11** (Python 3.11 recommended)
- **FFmpeg** (for video processing)
  - Windows: Download from [ffmpeg.org](https://ffmpeg.org/download.html) or use `choco install ffmpeg`
  - Add FFmpeg to your system PATH
- **Git** (for cloning the model repository)

## Quick Start

### Windows (Recommended)

1. **Run the setup script:**
   ```bash
   setup.bat
   ```
   This will automatically:
   - Create virtual environment (if needed)
   - Install all dependencies
   - Download the model
   - Start the server

2. **Access the API:**
   - API Documentation: http://localhost:8000/docs
   - Health Check: http://localhost:8000/health

### Manual Installation

1. **Create virtual environment:**
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Download the model:**
   ```bash
   python setup_model.py
   ```

4. **Start the server:**
   ```bash
   python main.py
   ```

## Installation Details

### Step 1: Install Dependencies

The `requirements.txt` includes all necessary dependencies. Installation may take 10-15 minutes due to TensorFlow and other large packages.

**Note for Windows:** Some packages may have compatibility issues. The setup script handles these automatically.

### Step 2: Download Model

The pre-trained model (~500MB) will be downloaded from HuggingFace:

```bash
python setup_model.py
```

Or manually:
```bash
git clone https://huggingface.co/engares/MoViNet4Violence-Detection
```

### Step 3: Verify Installation

Test that everything is working:

```bash
python -c "from official.projects.movinet.modeling import movinet; print('Success!')"
```

## Running the Server

### Option 1: Using Python
```bash
python main.py
```

### Option 2: Using uvicorn
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Option 3: Using the batch file (Windows)
```bash
start_server.bat
```

The API will be available at:
- **Main endpoint:** http://localhost:8000
- **API documentation:** http://localhost:8000/docs (Interactive Swagger UI)
- **Alternative docs:** http://localhost:8000/redoc
- **Health check:** http://localhost:8000/health

## API Endpoints

### 1. Root Endpoint
```
GET /
```
Returns API information and available endpoints.

**Response:**
```json
{
  "message": "MoViNet Violence Detection API",
  "status": "running",
  "endpoints": {
    "predict": "/predict",
    "health": "/health"
  }
}
```

### 2. Health Check
```
GET /health
```
Returns the health status of the API and whether the model is loaded.

**Response:**
```json
{
  "status": "healthy",
  "model_loaded": true
}
```

### 3. Single Video Prediction
```
POST /predict
```
Upload a video file to get violence detection predictions.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: video file (max 500MB)

**Response:**
```json
{
  "success": true,
  "predictions": [
    {
      "label": "No_Fight",
      "probability": 0.682
    },
    {
      "label": "Fight",
      "probability": 0.318
    }
  ],
  "final_prediction": {
    "label": "No_Fight",
    "probability": 0.682
  },
  "message": "Video processed successfully"
}
```

### 4. Predict with Timeline Plot
```
POST /predict/plot
```
Upload a video file to get violence predictions and a timeline plot of violence probability.

**Response:**
```json
{
  "success": true,
  "predictions": [
    {"label": "No_Fight", "probability": 0.71},
    {"label": "Fight", "probability": 0.29}
  ],
  "final_prediction": {
    "label": "No_Fight",
    "probability": 0.71
  },
  "violence_probability": 0.29,
  "violence_percentage": 29.0,
  "timeline_plot": "data:image/png;base64,...",
  "message": "Video processed successfully with timeline plot"
}
```
`timeline_plot` is a base64-encoded PNG image showing the per-frame probability of violence.

### 4. Batch Video Prediction
```
POST /predict/batch
```
Upload multiple video files (up to 10) for batch processing.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: multiple video files

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "filename": "video1.mp4",
      "success": true,
      "predictions": [
        {
          "label": "No_Fight",
          "probability": 0.682
        },
        {
          "label": "Fight",
          "probability": 0.318
        }
      ],
      "final_prediction": {
        "label": "No_Fight",
        "probability": 0.682
      }
    }
  ],
  "total_files": 1,
  "processed": 1
}
```

## Usage Examples

### Using cURL

**Single video prediction:**
```bash
curl -X POST "http://localhost:8000/predict" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/your/video.mp4"
```

**Single video prediction with timeline plot:**
```bash
curl -X POST "http://localhost:8000/predict/plot" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/your/video.mp4"
```

**Batch prediction:**
```bash
curl -X POST "http://localhost:8000/predict/batch" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "files=@video1.mp4" \
  -F "files=@video2.mp4"
```

**Health check:**
```bash
curl http://localhost:8000/health
```

### Using Python

```python
import requests

# Single video prediction
url = "http://localhost:8000/predict"
with open("video.mp4", "rb") as f:
    files = {"file": ("video.mp4", f, "video/mp4")}
    response = requests.post(url, files=files)
    result = response.json()
    print(f"Prediction: {result['final_prediction']['label']}")
    print(f"Probability: {result['final_prediction']['probability']:.3f}")
```

### Using the Test Client

A simple test script is included:

```bash
python test_api.py path/to/your/video.mp4
```

### Using the API Documentation

1. Start the server
2. Open http://localhost:8000/docs in your browser
3. Click on an endpoint
4. Click "Try it out"
5. Upload a video file
6. Click "Execute"
7. See the results!

## Configuration

You can modify the model settings in `config.py`:

- `MODEL_ID`: Model variant ('a0' to 'a5', default: 'a3')
- `NUM_FRAMES`: Number of frames to extract (default: 12)
- `RESOLUTION`: Video resolution (default: 256 for a3 model)
- `FRAMES_PER_SECOND`: FPS for frame extraction (default: 12)
- `MAX_UPLOAD_SIZE`: Maximum file size in bytes (default: 500 MB)

## Model Information

- **Model**: MoViNet (Mobile Video Networks)
- **Task**: Binary classification (Fight vs No_Fight)
- **Input**: Video frames (12 frames at 256x256 resolution)
- **Output**: Probabilities for each class
- **Pre-trained weights**: [HuggingFace - engares/MoViNet4Violence-Detection](https://huggingface.co/engares/MoViNet4Violence-Detection)

## Troubleshooting

### Model not found error
- Ensure you've cloned the model repository from HuggingFace
- Run `python setup_model.py` to download the model
- Check that the checkpoint directory exists: `MoViNet4Violence-Detection/trained_models_dropout_autolr_trlayers_NoAug/movinet_a3_12fps_64bs_0.001lr_0.3dr_0tl/`

### FFmpeg not found
- Install FFmpeg and add it to your system PATH
- On Windows, verify installation: `ffmpeg -version`
- Restart your terminal/IDE after adding FFmpeg to PATH

### Dependency installation issues
- Use the `setup.bat` script which handles Windows-specific issues
- Ensure you're using Python 3.8-3.11
- Try upgrading pip: `python -m pip install --upgrade pip`
- If `tensorflow_datasets` is missing, install it and then force NumPy back to 1.26.4:
  ```bash
  pip install tensorflow_datasets==4.9.9
  pip install "numpy<2.0.0" --force-reinstall --no-deps
  pip install numpy==1.26.4 --force-reinstall
  ```

### Memory issues
- Reduce batch size in `config.py` if processing large videos
- Process videos one at a time instead of batch
- Close other applications using GPU/CPU memory
- Consider using a machine with more RAM (16GB+ recommended)

### Video processing errors
- Ensure video file is valid and not corrupted
- Check that video codec is supported (MP4, AVI, MOV, etc.)
- Verify video has sufficient frames (at least 12 frames recommended)
- Try converting the video to MP4 format using FFmpeg:
  ```bash
  ffmpeg -i input_video.avi -c:v libx264 -c:a aac output_video.mp4
  ```

### Port already in use
- Change the port in `main.py` or use: `uvicorn main:app --port 8001`
- Close other applications using port 8000

### Slow inference
- First inference may be slower due to model warm-up
- Subsequent inferences should be faster
- Consider using GPU if available (CUDA-enabled TensorFlow)
- Reduce video resolution or frame count in `config.py` for faster processing

## Performance

- **Model loading**: ~10-30 seconds (only once at startup)
- **Inference time**: ~1-5 seconds per video (depending on video length and hardware)
- **GPU acceleration**: Automatically uses GPU if available (CUDA)

## Project Structure

```
dti/
├── main.py                 # FastAPI application
├── model_loader.py         # Model loading and management
├── video_processor.py      # Video processing utilities
├── inference.py            # Inference logic
├── config.py              # Configuration settings
├── setup_model.py         # Model download script
├── test_api.py            # Test client
├── requirements.txt       # Python dependencies
├── setup.bat              # Windows setup script
├── start_server.bat       # Start server script
├── README.md              # This file
└── MoViNet4Violence-Detection/  # Model files (downloaded)
```

## License

This project uses the MoViNet model from TensorFlow Models. Please refer to the original repository for license information.

## Credits

- MoViNet model: [TensorFlow Models](https://github.com/tensorflow/models)
- Pre-trained weights: [HuggingFace - engares/MoViNet4Violence-Detection](https://huggingface.co/engares/MoViNet4Violence-Detection)

## Support

For issues and questions:
1. Check the Troubleshooting section above
2. Verify all prerequisites are installed
3. Ensure the model files are downloaded correctly
4. Check server logs for detailed error messages
