# MoViNet Violence Detection API - cURL Commands with Response JSON

Base URL: `http://localhost:8000`

---

## 1. Root Endpoint (GET)

### cURL Command
```bash
curl -X GET "http://localhost:8000/" \
  -H "accept: application/json"
```

### Windows PowerShell
```powershell
curl.exe -X GET "http://localhost:8000/" `
  -H "accept: application/json"
```

### Windows CMD
```cmd
curl -X GET "http://localhost:8000/" ^
  -H "accept: application/json"
```

### Response JSON Structure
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

### Example Response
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

---

## 2. Health Check Endpoint (GET)

### cURL Command
```bash
curl -X GET "http://localhost:8000/health" \
  -H "accept: application/json"
```

### Windows PowerShell
```powershell
curl.exe -X GET "http://localhost:8000/health" `
  -H "accept: application/json"
```

### Windows CMD
```cmd
curl -X GET "http://localhost:8000/health" ^
  -H "accept: application/json"
```

### Response JSON Structure (Healthy)
```json
{
  "status": "healthy",
  "model_loaded": true
}
```

### Example Response (Healthy)
```json
{
  "status": "healthy",
  "model_loaded": true
}
```

### Response JSON Structure (Unhealthy)
```json
{
  "status": "unhealthy",
  "error": "string"
}
```

### Example Response (Unhealthy)
```json
{
  "status": "unhealthy",
  "error": "Model not loaded: FileNotFoundError: Model checkpoint not found"
}
```

---

## 3. Single Video Prediction (POST)

### cURL Command
```bash
curl -X POST "http://localhost:8000/predict" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/your/video.mp4"
```

### Windows PowerShell
```powershell
curl.exe -X POST "http://localhost:8000/predict" `
  -H "accept: application/json" `
  -H "Content-Type: multipart/form-data" `
  -F "file=@C:\path\to\your\video.mp4"
```

### Windows CMD
```cmd
curl -X POST "http://localhost:8000/predict" ^
  -H "accept: application/json" ^
  -H "Content-Type: multipart/form-data" ^
  -F "file=@C:\path\to\your\video.mp4"
```

### Response JSON Structure (Success)
```json
{
  "success": true,
  "predictions": [
    {
      "label": "string",
      "probability": 0.0
    }
  ],
  "final_prediction": {
    "label": "string",
    "probability": 0.0
  },
  "message": "string"
}
```

### Example Response (Success - No Fight)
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

### Example Response (Success - Fight Detected)
```json
{
  "success": true,
  "predictions": [
    {
      "label": "Fight",
      "probability": 0.756
    },
    {
      "label": "No_Fight",
      "probability": 0.244
    }
  ],
  "final_prediction": {
    "label": "Fight",
    "probability": 0.756
  },
  "message": "Video processed successfully"
}
```

### Error Response JSON Structure (400 - Bad Request)
```json
{
  "detail": "string"
}
```

### Example Error Response (400 - Invalid File Type)
```json
{
  "detail": "File must be a video"
}
```

### Example Error Response (413 - File Too Large)
```json
{
  "detail": "File size exceeds maximum allowed size of 500 MB"
}
```

### Example Error Response (500 - Processing Error)
```json
{
  "detail": "Error processing video: Could not open video file: /path/to/video.mp4"
}
```

### Example Error Response (503 - Service Unavailable)
```json
{
  "detail": "Model not loaded: FileNotFoundError: Model checkpoint not found. Please check server logs."
}
```

---

## 4. Batch Video Prediction (POST)

### cURL Command (2 files)
```bash
curl -X POST "http://localhost:8000/predict/batch" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "files=@/path/to/video1.mp4" \
  -F "files=@/path/to/video2.mp4"
```

### Windows PowerShell (2 files)
```powershell
curl.exe -X POST "http://localhost:8000/predict/batch" `
  -H "accept: application/json" `
  -H "Content-Type: multipart/form-data" `
  -F "files=@C:\path\to\video1.mp4" `
  -F "files=@C:\path\to\video2.mp4"
```

### Windows CMD (2 files)
```cmd
curl -X POST "http://localhost:8000/predict/batch" ^
  -H "accept: application/json" ^
  -H "Content-Type: multipart/form-data" ^
  -F "files=@C:\path\to\video1.mp4" ^
  -F "files=@C:\path\to\video2.mp4"
```

### cURL Command (Multiple files - up to 10)
```bash
curl -X POST "http://localhost:8000/predict/batch" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "files=@video1.mp4" \
  -F "files=@video2.mp4" \
  -F "files=@video3.mp4"
```

### Response JSON Structure (Success)
```json
{
  "success": true,
  "results": [
    {
      "filename": "string",
      "success": true,
      "predictions": [
        {
          "label": "string",
          "probability": 0.0
        }
      ],
      "final_prediction": {
        "label": "string",
        "probability": 0.0
      }
    }
  ],
  "total_files": 0,
  "processed": 0
}
```

### Example Response (Success - 2 files)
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
    },
    {
      "filename": "video2.mp4",
      "success": true,
      "predictions": [
        {
          "label": "Fight",
          "probability": 0.756
        },
        {
          "label": "No_Fight",
          "probability": 0.244
        }
      ],
      "final_prediction": {
        "label": "Fight",
        "probability": 0.756
      }
    }
  ],
  "total_files": 2,
  "processed": 2
}
```

### Example Response (Partial Success - Some files failed)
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
    },
    {
      "filename": "video2.mp4",
      "success": false,
      "error": "File must be a video"
    },
    {
      "filename": "video3.mp4",
      "success": false,
      "error": "Could not open video file: video3.mp4"
    }
  ],
  "total_files": 3,
  "processed": 1
}
```

### Error Response JSON Structure (400 - Too Many Files)
```json
{
  "detail": "Maximum 10 files allowed per batch"
}
```

### Example Error Response (400 - Too Many Files)
```json
{
  "detail": "Maximum 10 files allowed per batch"
}
```

---

## Complete Response Field Descriptions

### Root Endpoint Response Fields
- `message` (string): API name/description
- `status` (string): API status ("running")
- `endpoints` (object): Available endpoints
  - `predict` (string): Single prediction endpoint path
  - `health` (string): Health check endpoint path

### Health Check Response Fields
- `status` (string): Health status ("healthy" or "unhealthy")
- `model_loaded` (boolean): Whether the model is loaded (only present if healthy)
- `error` (string): Error message (only present if unhealthy)

### Single Prediction Response Fields
- `success` (boolean): Whether the request was successful
- `predictions` (array): Top predictions with probabilities
  - `label` (string): Class label ("Fight" or "No_Fight")
  - `probability` (float): Probability score (0.0 to 1.0)
- `final_prediction` (object): Final prediction from last frame
  - `label` (string): Predicted class ("Fight" or "No_Fight")
  - `probability` (float): Probability score (0.0 to 1.0)
- `message` (string): Status message

### Batch Prediction Response Fields
- `success` (boolean): Overall request success
- `results` (array): Results for each file
  - `filename` (string): Original filename
  - `success` (boolean): Whether this file was processed successfully
  - `predictions` (array): Top predictions (only if success=true)
    - `label` (string): Class label
    - `probability` (float): Probability score
  - `final_prediction` (object): Final prediction (only if success=true)
    - `label` (string): Predicted class
    - `probability` (float): Probability score
  - `error` (string): Error message (only if success=false)
- `total_files` (integer): Total number of files in request
- `processed` (integer): Number of files successfully processed

---

## HTTP Status Codes

| Code | Meaning | When It Occurs |
|------|---------|----------------|
| 200 | OK | Successful request |
| 400 | Bad Request | Invalid file type, too many files in batch |
| 413 | Payload Too Large | File exceeds 500MB limit |
| 500 | Internal Server Error | Video processing error |
| 503 | Service Unavailable | Model not loaded |

---

## Quick Test Commands

### Test Health
```bash
curl http://localhost:8000/health
```

### Test Root
```bash
curl http://localhost:8000/
```

### Test Single Video (Simple)
```bash
curl -X POST "http://localhost:8000/predict" -F "file=@test_video.mp4"
```

### Test Batch (Simple)
```bash
curl -X POST "http://localhost:8000/predict/batch" \
  -F "files=@video1.mp4" \
  -F "files=@video2.mp4"
```

---

## Notes

- All probability values are between 0.0 and 1.0
- Labels are always either "Fight" or "No_Fight"
- Predictions array is sorted by probability (highest first)
- Final prediction uses the last frame of the video
- Maximum file size: 500 MB
- Maximum batch size: 10 files
- Supported video formats: MP4, AVI, MOV, MKV, etc. (any format supported by OpenCV)

