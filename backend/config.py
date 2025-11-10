"""
Configuration file for MoViNet Violence Detection API
"""
import os

# Model configuration
MODEL_ID = 'a3'
NUM_FRAMES = 12
BATCH_SIZE = 64
LEARNING_RATE = 0.001
DROPOUT_RATE = 0.3
TRAINABLE_LAYERS = 0
DATASET = '_NoAug'

# Model paths
MODELS_DIR = './MoViNet4Violence-Detection/trained_models_dropout_autolr_trlayers_NoAug/'
CHECKPOINT_DIR = f'{MODELS_DIR}/movinet_{MODEL_ID}_{NUM_FRAMES}fps_{BATCH_SIZE}bs_{LEARNING_RATE}lr_{DROPOUT_RATE}dr_{TRAINABLE_LAYERS}tl/'

# Video processing settings
RESOLUTION = 256  # For a3 model
FRAMES_PER_SECOND = 12  # For a3 model
FRAME_STEP = 15

# Classification labels (must match the model's output classes)
CLASSES = ['Fight', 'No_Fight']

# API settings
MAX_UPLOAD_SIZE = 500 * 1024 * 1024  # 500 MB
UPLOAD_FOLDER = './uploads'
RESULTS_FOLDER = './results'

# Create necessary directories
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(RESULTS_FOLDER, exist_ok=True)

# Set FFmpeg logging level
os.environ['FFMPEG_LOG_LEVEL'] = 'error'

