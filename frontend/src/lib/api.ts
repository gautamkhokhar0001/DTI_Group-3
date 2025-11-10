const API_BASE_URL = 'http://localhost:8000';

export interface Prediction {
  label: string;
  probability: number;
}

export interface PredictionResponse {
  success: boolean;
  predictions: Prediction[];
  final_prediction: Prediction;
  message: string;
}

export interface HealthResponse {
  status: 'healthy' | 'unhealthy';
  model_loaded?: boolean;
  error?: string;
}

export interface ApiError {
  detail: string;
}

/**
 * Check API health status
 */
export async function checkHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
    headers: {
      'accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Health check failed: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Upload video file for prediction
 */
export async function predictVideo(file: File): Promise<PredictionResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: 'POST',
    headers: {
      'accept': 'application/json',
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData: ApiError = await response.json().catch(() => ({
      detail: `Request failed with status ${response.status}: ${response.statusText}`,
    }));
    throw new Error(errorData.detail || `Request failed: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get API root information
 */
export async function getApiInfo() {
  const response = await fetch(`${API_BASE_URL}/`, {
    method: 'GET',
    headers: {
      'accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`API info request failed: ${response.statusText}`);
  }

  return response.json();
}
