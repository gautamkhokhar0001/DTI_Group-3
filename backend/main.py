"""
FastAPI backend for MoViNet Violence Detection
"""
import os
import uuid
import shutil
from pathlib import Path

import numpy as np
import tensorflow as tf
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from model_loader import model_loader
from video_processor import process_video_for_inference
from inference import generate_timeline_plot, streaming_inference
from config import (
    UPLOAD_FOLDER,
    MAX_UPLOAD_SIZE,
    RESOLUTION,
    FRAMES_PER_SECOND,
    CLASSES,
)

# Initialize FastAPI app
app = FastAPI(
    title="MoViNet Violence Detection API",
    description="API for detecting violence in videos using MoViNet",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model at startup
@app.on_event("startup")
async def load_model():
    """Load the model when the application starts"""
    try:
        print("Initializing model...")
        model, resolution, fps = model_loader.load_model()
        print(f"Model initialized successfully! Resolution: {resolution}, FPS: {fps}")
    except Exception as e:
        print(f"Error loading model: {str(e)}")
        print("Please ensure the model files are downloaded from HuggingFace.")
        print("Run: python setup_model.py")
        # Don't raise - allow server to start but predictions will fail
        # This allows health check to work


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "MoViNet Violence Detection API",
        "status": "running",
        "endpoints": {
            "predict": "/predict",
            "health": "/health"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        model, _, _ = model_loader.get_model()
        return {
            "status": "healthy",
            "model_loaded": model is not None
        }
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e)
        }


@app.post("/predict")
async def predict_video(file: UploadFile = File(...)):
    """
    Predict violence in uploaded video file
    
    Args:
        file: Video file to analyze
        
    Returns:
        JSON response with predictions
    """
    # Validate file
    if not file.content_type or not file.content_type.startswith('video/'):
        raise HTTPException(status_code=400, detail="File must be a video")
    
    # Generate unique filename
    file_id = str(uuid.uuid4())
    file_extension = Path(file.filename).suffix if file.filename else '.mp4'
    video_path = os.path.join(UPLOAD_FOLDER, f"{file_id}{file_extension}")
    
    try:
        # Save uploaded file
        with open(video_path, "wb") as buffer:
            # Check file size
            file_size = 0
            while True:
                chunk = await file.read(1024 * 1024)  # Read 1MB chunks
                if not chunk:
                    break
                file_size += len(chunk)
                if file_size > MAX_UPLOAD_SIZE:
                    os.remove(video_path)
                    raise HTTPException(
                        status_code=413,
                        detail=f"File size exceeds maximum allowed size of {MAX_UPLOAD_SIZE / (1024*1024):.0f} MB"
                    )
                buffer.write(chunk)
        
        # Get model
        try:
            model, resolution, fps = model_loader.get_model()
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Model not loaded: {str(e)}. Please check server logs.")
        
        # Process video
        print(f"Processing video: {video_path}")
        video_tensor = process_video_for_inference(video_path, resolution, fps)
        
        # Create initial states
        init_states = model.init_states(video_tensor[tf.newaxis].shape)
        
        # Run inference
        print("Running inference...")
        results = streaming_inference(video_tensor, init_states, model)
        
        # Clean up uploaded file
        if os.path.exists(video_path):
            os.remove(video_path)
        
        return JSONResponse(content={
            "success": True,
            "predictions": results['predictions'],
            "final_prediction": results['final_prediction'],
            "message": "Video processed successfully"
        })
        
    except Exception as e:
        # Clean up on error
        if os.path.exists(video_path):
            os.remove(video_path)
        
        print(f"Error processing video: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing video: {str(e)}")


@app.post("/predict/plot")
async def predict_video_with_plot(file: UploadFile = File(...)):
    """
    Predict violence in uploaded video file and generate a timeline plot.

    Args:
        file: Video file to analyze

    Returns:
        JSON response with predictions, violence percentage, and timeline plot (base64 PNG).
    """
    if not file.content_type or not file.content_type.startswith('video/'):
        raise HTTPException(status_code=400, detail="File must be a video")

    file_id = str(uuid.uuid4())
    file_extension = Path(file.filename).suffix if file.filename else '.mp4'
    video_path = os.path.join(UPLOAD_FOLDER, f"{file_id}{file_extension}")

    try:
        with open(video_path, "wb") as buffer:
            file_size = 0
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                file_size += len(chunk)
                if file_size > MAX_UPLOAD_SIZE:
                    os.remove(video_path)
                    raise HTTPException(
                        status_code=413,
                        detail=f"File size exceeds maximum allowed size of {MAX_UPLOAD_SIZE / (1024*1024):.0f} MB"
                    )
                buffer.write(chunk)

        try:
            model, resolution, fps = model_loader.get_model()
        except Exception as e:
            raise HTTPException(status_code=503, detail=f"Model not loaded: {str(e)}. Please check server logs.")

        video_tensor = process_video_for_inference(video_path, resolution, fps)

        init_states = model.init_states(video_tensor[tf.newaxis].shape)
        results = streaming_inference(video_tensor, init_states, model)

        frame_probs = np.asarray(results.get('all_frame_probabilities', []), dtype=np.float32)
        if frame_probs.size == 0:
            raise ValueError("No frame probabilities generated for the video.")

        try:
            plot_uri, violence_prob = generate_timeline_plot(frame_probs, fps, classes=CLASSES)
        except Exception as plot_error:
            raise HTTPException(status_code=500, detail=f"Error generating timeline plot: {plot_error}")

        if os.path.exists(video_path):
            os.remove(video_path)

        return JSONResponse(content={
            "success": True,
            "predictions": results['predictions'],
            "final_prediction": results['final_prediction'],
            "violence_probability": violence_prob,
            "violence_percentage": violence_prob * 100.0,
            "timeline_plot": plot_uri,
            "message": "Video processed successfully with timeline plot"
        })

    except HTTPException:
        if os.path.exists(video_path):
            os.remove(video_path)
        raise
    except Exception as e:
        if os.path.exists(video_path):
            os.remove(video_path)
        print(f"Error processing video with plot: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing video: {str(e)}")


@app.post("/predict/batch")
async def predict_batch(files: list[UploadFile] = File(...)):
    """
    Predict violence in multiple uploaded video files
    
    Args:
        files: List of video files to analyze
        
    Returns:
        JSON response with predictions for each file
    """
    if len(files) > 10:  # Limit batch size
        raise HTTPException(status_code=400, detail="Maximum 10 files allowed per batch")
    
    results = []
    
    for file in files:
        try:
            # Validate file
            if not file.content_type or not file.content_type.startswith('video/'):
                results.append({
                    "filename": file.filename,
                    "success": False,
                    "error": "File must be a video"
                })
                continue
            
            # Generate unique filename
            file_id = str(uuid.uuid4())
            file_extension = Path(file.filename).suffix if file.filename else '.mp4'
            video_path = os.path.join(UPLOAD_FOLDER, f"{file_id}{file_extension}")
            
            # Save uploaded file
            with open(video_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            # Get model
            try:
                model, resolution, fps = model_loader.get_model()
            except Exception as e:
                results.append({
                    "filename": file.filename,
                    "success": False,
                    "error": f"Model not loaded: {str(e)}"
                })
                continue
            
            # Process video
            video_tensor = process_video_for_inference(video_path, resolution, fps)
            
            # Create initial states
            init_states = model.init_states(video_tensor[tf.newaxis].shape)
            
            # Run inference
            inference_results = streaming_inference(video_tensor, init_states, model)
            
            results.append({
                "filename": file.filename,
                "success": True,
                "predictions": inference_results['predictions'],
                "final_prediction": inference_results['final_prediction']
            })
            
            # Clean up
            if os.path.exists(video_path):
                os.remove(video_path)
                
        except Exception as e:
            results.append({
                "filename": file.filename,
                "success": False,
                "error": str(e)
            })
            # Clean up on error
            if os.path.exists(video_path):
                os.remove(video_path)
    
    return JSONResponse(content={
        "success": True,
        "results": results,
        "total_files": len(files),
        "processed": len([r for r in results if r.get("success", False)])
    })


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

