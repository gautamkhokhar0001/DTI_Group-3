"""
Setup script to download the model from HuggingFace
"""
import os
import subprocess
import sys

def setup_model():
    """Download the model from HuggingFace if not already present"""
    model_dir = "./MoViNet4Violence-Detection"
    
    if os.path.exists(model_dir) and os.listdir(model_dir):
        print(f"Model directory already exists: {model_dir}")
        print("Skipping model download.")
        return
    
    print("Downloading model from HuggingFace...")
    print("This may take a few minutes...")
    
    try:
        # Clone the model repository
        subprocess.run(
            ["git", "clone", "https://huggingface.co/engares/MoViNet4Violence-Detection"],
            check=True
        )
        print("Model downloaded successfully!")
    except subprocess.CalledProcessError as e:
        print(f"Error downloading model: {e}")
        print("Please manually clone the repository:")
        print("git clone https://huggingface.co/engares/MoViNet4Violence-Detection")
        sys.exit(1)
    except FileNotFoundError:
        print("Git is not installed or not in PATH.")
        print("Please install Git and try again, or manually clone the repository:")
        print("git clone https://huggingface.co/engares/MoViNet4Violence-Detection")
        sys.exit(1)

if __name__ == "__main__":
    setup_model()

