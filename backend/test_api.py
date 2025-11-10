"""
Simple test client for the MoViNet Violence Detection API
"""
import requests
import sys
import os

def test_health():
    """Test the health endpoint"""
    try:
        response = requests.get("http://localhost:8000/health")
        print("Health Check:")
        print(response.json())
        print()
        return response.status_code == 200
    except Exception as e:
        print(f"Error connecting to API: {e}")
        print("Make sure the server is running on http://localhost:8000")
        return False

def test_predict(video_path):
    """Test the predict endpoint with a video file"""
    if not os.path.exists(video_path):
        print(f"Error: Video file not found: {video_path}")
        return False
    
    print(f"Uploading video: {video_path}")
    try:
        with open(video_path, 'rb') as f:
            files = {'file': (os.path.basename(video_path), f, 'video/mp4')}
            response = requests.post("http://localhost:8000/predict", files=files)
        
        if response.status_code == 200:
            result = response.json()
            print("\nPrediction Results:")
            print(f"Final Prediction: {result['final_prediction']['label']} ({result['final_prediction']['probability']:.3f})")
            print("\nAll Predictions:")
            for pred in result['predictions']:
                print(f"  {pred['label']}: {pred['probability']:.3f}")
            return True
        else:
            print(f"Error: {response.status_code}")
            print(response.json())
            return False
    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == "__main__":
    print("MoViNet Violence Detection API Test Client")
    print("=" * 50)
    print()
    
    # Test health endpoint
    if not test_health():
        sys.exit(1)
    
    # Test predict endpoint if video path provided
    if len(sys.argv) > 1:
        video_path = sys.argv[1]
        test_predict(video_path)
    else:
        print("Usage: python test_api.py <video_path>")
        print("Example: python test_api.py test_video.mp4")

