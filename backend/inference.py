"""
Inference module for running predictions on video frames
"""
import base64
import io
from typing import List, Optional, Tuple

import matplotlib

# Use a non-interactive backend for headless environments.
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import tensorflow as tf  # noqa: E402

from config import CLASSES


def get_top_k(probs, k=2, label_map=CLASSES):
    """Outputs the top k model labels and probabilities on the given video."""
    top_predictions = tf.argsort(probs, axis=-1, direction='DESCENDING')[:k]
    # Convert label_map to tensor if it's a list
    if isinstance(label_map, list):
        label_map = tf.constant([label.encode('utf-8') if isinstance(label, str) else label for label in label_map])
    top_labels = tf.gather(label_map, top_predictions, axis=-1)
    # Handle both string and bytes labels
    if isinstance(top_labels, tf.Tensor):
        top_labels = top_labels.numpy()
    top_labels = [label.decode('utf8') if isinstance(label, bytes) else str(label) for label in top_labels]
    top_probs = tf.gather(probs, top_predictions, axis=-1).numpy()
    return list(zip(top_labels, top_probs))


def streaming_inference(video, init_states, inference_model):
    """
    Perform streaming inference on a video using our pre-trained model.

    Args:
        video (tf.Tensor): Video frames to perform inference on.
        init_states (dict): Initial states for the model.
        inference_model: The loaded MoViNet model.

    Returns:
        dict: Dictionary containing probabilities, predictions, and results.
    """
    images = tf.split(video[tf.newaxis], video.shape[0], axis=1)
    all_logits = []

    # To run on a video, pass in one frame at a time
    states = init_states
    for image in images:
        # predictions for each frame
        logits, states = inference_model({**states, 'image': image})
        all_logits.append(logits)

    # concatenating all the logits
    logits = tf.concat(all_logits, 0)
    # estimating probabilities
    probs = tf.nn.softmax(logits, axis=-1)

    # Get final frame prediction
    final_probs = probs[-1]
    top_predictions = get_top_k(final_probs)

    # Prepare results
    results = {
        'predictions': [
            {'label': label, 'probability': float(prob)}
            for label, prob in top_predictions
        ],
        'all_frame_probabilities': probs.numpy().tolist(),
        'final_prediction': {
            'label': top_predictions[0][0],
            'probability': float(top_predictions[0][1])
        }
    }

    return results


def _get_class_index(label: str, classes: List[str]) -> Optional[int]:
    """Helper to get index of a label inside the classes list. Returns None if not present."""
    try:
        return classes.index(label)
    except ValueError:
        return None


def generate_timeline_plot(
    frame_probabilities: np.ndarray,
    fps: int,
    classes: List[str] = CLASSES,
) -> Tuple[str, float]:
    """
    Generate a timeline plot of violence probability across frames.

    Args:
        frame_probabilities: Array of shape (num_frames, num_classes).
        fps: Frames per second used during sampling.
        classes: Class labels corresponding to probabilities.

    Returns:
        Tuple containing:
            - data URI (base64 encoded PNG) of the timeline plot.
            - final violence probability (as float 0-1).
    """
    if not isinstance(frame_probabilities, np.ndarray):
        frame_probabilities = np.asarray(frame_probabilities)

    if frame_probabilities.ndim != 2 or frame_probabilities.shape[0] == 0:
        raise ValueError("frame_probabilities must be a 2D array with at least one frame.")

    fight_idx = _get_class_index('Fight', classes)
    # If 'Fight' class missing, default to first class.
    if fight_idx is None:
        fight_idx = 0

    no_fight_idx = _get_class_index('No_Fight', classes)

    time_axis = np.arange(frame_probabilities.shape[0]) / max(fps, 1)
    fight_probs = frame_probabilities[:, fight_idx]
    no_fight_probs = frame_probabilities[:, no_fight_idx] if no_fight_idx is not None else None

    final_violence_prob = float(fight_probs[-1])

    fig, ax = plt.subplots(figsize=(8, 4))
    ax.plot(time_axis, fight_probs, label='Fight', color='red', linewidth=2)

    if no_fight_probs is not None:
        ax.plot(time_axis, no_fight_probs, label='No_Fight', color='green', linewidth=2)

    ax.set_title('Violence Probability Over Time')
    ax.set_xlabel('Time (s)')
    ax.set_ylabel('Probability')
    ax.set_ylim(0, 1)
    ax.grid(True, linestyle='--', alpha=0.4)
    ax.legend(loc='upper right')

    buffer = io.BytesIO()
    plt.tight_layout()
    fig.savefig(buffer, format='png')
    plt.close(fig)
    buffer.seek(0)

    plot_base64 = base64.b64encode(buffer.read()).decode('utf-8')
    data_uri = f"data:image/png;base64,{plot_base64}"

    return data_uri, final_violence_prob

