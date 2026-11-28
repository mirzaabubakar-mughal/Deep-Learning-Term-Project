import { useEffect, useState } from "react";
import { fetchEvaluation } from "../services/detectionService.js";

// Loads evaluation results from the backend whenever detection is not running.
export default function useEvaluation(modelId, running) {
  const [eventDetectionRate, setRate] = useState(null);

  useEffect(() => {
    if (running) return undefined;
    let cancelled = false;
    fetchEvaluation(modelId)
      .then((result) => !cancelled && setRate(result.eventDetectionRate ?? null))
      .catch(() => !cancelled && setRate(null));
    return () => {
      cancelled = true;
    };
  }, [modelId, running]);

  return { eventDetectionRate };
}
