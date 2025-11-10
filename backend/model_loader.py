"""
Model loader module - loads the MoViNet model once at startup
"""
import tensorflow as tf
import os

from official.projects.movinet.modeling import movinet
from official.projects.movinet.modeling import movinet_model
from config import (
    MODEL_ID, NUM_FRAMES, BATCH_SIZE, LEARNING_RATE, 
    DROPOUT_RATE, TRAINABLE_LAYERS, DATASET, 
    RESOLUTION, FRAMES_PER_SECOND, CHECKPOINT_DIR
)


class ModelLoader:
    """Singleton class to load and manage the MoViNet model"""
    
    _instance = None
    _model = None
    _resolution = None
    _fps = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(ModelLoader, cls).__new__(cls)
        return cls._instance
    
    def load_model(self):
        """Load the MoViNet model if not already loaded"""
        if self._model is not None:
            return self._model, self._resolution, self._fps
        
        print("Loading MoViNet model...")
        
        use_positional_encoding = MODEL_ID in {'a3', 'a4', 'a5'}
        
        # Create backbone and model
        backbone = movinet.Movinet(
            model_id=MODEL_ID,
            causal=True,
            conv_type='2plus1d',
            se_type='2plus3d',
            activation='hard_swish',
            gating_activation='hard_sigmoid',
            use_positional_encoding=use_positional_encoding,
            use_external_states=True,
        )
        
        model = movinet_model.MovinetClassifier(
            backbone,
            num_classes=2,
            output_states=True
        )
        
        # Create example input and build model
        inputs = tf.ones([1, 1, 224, 224, 3])
        model.build(inputs.shape)
        
        # Load weights from checkpoint
        if not os.path.exists(CHECKPOINT_DIR):
            raise FileNotFoundError(
                f"Model checkpoint not found at {CHECKPOINT_DIR}. "
                f"Please download the model from HuggingFace first."
            )
        
        latest_checkpoint = tf.train.latest_checkpoint(CHECKPOINT_DIR)
        if latest_checkpoint is None:
            raise FileNotFoundError(
                f"No checkpoint found in {CHECKPOINT_DIR}"
            )
        
        print(f"Loading weights from: {latest_checkpoint}")
        model.load_weights(latest_checkpoint).expect_partial()
        
        self._model = model
        self._resolution = RESOLUTION
        self._fps = FRAMES_PER_SECOND
        
        print("Model loaded successfully!")
        return self._model, self._resolution, self._fps
    
    def get_model(self):
        """Get the loaded model"""
        if self._model is None:
            return self.load_model()
        return self._model, self._resolution, self._fps


# Global model loader instance
model_loader = ModelLoader()

