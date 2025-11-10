"""
Video processing utilities for extracting and formatting frames
"""
import cv2
import numpy as np
import tensorflow as tf
import random
import os
from config import RESOLUTION, FRAMES_PER_SECOND, FRAME_STEP


def format_frames(frame, output_size):
    """
    Pad and resize an image from a video.

    Args:
      frame: Image that needs to resized and padded.
      output_size: Pixel size of the output frame image.

    Return:
      Formatted frame with padding of specified output size.
    """
    frame = tf.image.convert_image_dtype(frame, tf.float32)
    frame = tf.image.resize_with_pad(frame, *output_size)
    return frame


def frames_from_video_file(video_path, n_frames, output_size=(224, 224), frame_step=15):
    """
    Creates frames from each video file present for each category.

    Args:
      video_path: File path to the video.
      n_frames: Number of frames to be created per video file.
      output_size: Pixel size of the output frame image.
      frame_step: Step between frames.

    Return:
      An NumPy array of frames in the shape of (n_frames, height, width, channels).
    """
    # Read each video frame by frame
    result = []
    src = cv2.VideoCapture(str(video_path))

    if not src.isOpened():
        raise ValueError(f"Could not open video file: {video_path}")

    video_length = src.get(cv2.CAP_PROP_FRAME_COUNT)

    if video_length == 0:
        src.release()
        raise ValueError(f"Video file appears to be empty: {video_path}")

    need_length = 1 + (n_frames - 1) * frame_step

    if need_length > video_length:
        start = 0
    else:
        max_start = int(video_length - need_length)
        start = random.randint(0, max_start + 1)

    src.set(cv2.CAP_PROP_POS_FRAMES, start)
    # ret is a boolean indicating whether read was successful, frame is the image itself
    ret, frame = src.read()
    
    if not ret:
        src.release()
        raise ValueError(f"Could not read frame from video: {video_path}")
    
    result.append(format_frames(frame, output_size))

    for _ in range(n_frames - 1):
        for _ in range(frame_step):
            ret, frame = src.read()
        if ret:
            frame = format_frames(frame, output_size)
            result.append(frame)
        else:
            result.append(np.zeros_like(result[0]))
    
    src.release()
    result = np.array(result)[..., [2, 1, 0]]  # Convert BGR to RGB

    return result


def process_video_for_inference(video_path, resolution, fps):
    """
    Process video file for inference by extracting and formatting frames.

    Args:
      video_path: Path to the video file.
      resolution: Target resolution (height, width).
      fps: Number of frames to extract.

    Returns:
      A TensorFlow tensor representing the processed video frames.
    """
    # Extract frames from video
    frames = frames_from_video_file(
        video_path, 
        n_frames=fps,
        output_size=(resolution, resolution),
        frame_step=FRAME_STEP
    )
    
    # Convert to tensor and normalize
    video_tensor = tf.constant(frames, dtype=tf.float32)
    
    return video_tensor

