import { API_URL, USE_MOCK } from "../config/constants.js";
import { mockPredict } from "./mockDetector.js";

/**
 * INTEGRATION POINT: model inference.
 * POST {API_URL}/predict  (multipart: frame = JPEG, model = "cnn" | "efficientnet")
 * Expected JSON response:
 * {
 *   status: "awake" | "sleepy",
 *   bbox: { x, y, w, h },                       // eye region, values 0..1 of the frame
 *   gradcam: { original: "<img url>", overlay: "<img url>" } | null
 * }
 */
export async function predictFrame(frameBlob, modelId) {
  if (USE_MOCK) return mockPredict();

  const body = new FormData();
  body.append("frame", frameBlob, "frame.jpg");
  body.append("model", modelId);

  const response = await fetch(`${API_URL}/predict`, { method: "POST", body });
  if (!response.ok) throw new Error(`Prediction failed (${response.status})`);
  return response.json();
}

/**
 * INTEGRATION POINT: evaluation results.
 * GET {API_URL}/evaluation?model=cnn
 * Expected JSON response: { eventDetectionRate: number (0..100) | null }
 * No fake values are produced here: null renders as an empty state.
 */
export async function fetchEvaluation(modelId) {
  if (USE_MOCK) return { eventDetectionRate: null };

  const response = await fetch(`${API_URL}/evaluation?model=${encodeURIComponent(modelId)}`);
  if (!response.ok) throw new Error(`Evaluation request failed (${response.status})`);
  return response.json();
}
