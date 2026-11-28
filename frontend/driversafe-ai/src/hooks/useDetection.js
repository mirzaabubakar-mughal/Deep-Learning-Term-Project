import { useCallback, useEffect, useRef, useState } from "react";
import {
  DETECTION_INTERVAL_MS,
  SLEEPY_LIMIT_MS,
  SOURCE_MODES,
  STATUS,
  TIMER_TICK_MS,
  USE_MOCK,
} from "../config/constants.js";
import { predictFrame } from "../services/detectionService.js";
import { captureFrame } from "../utils/captureFrame.js";

// Runs the detection loop and the 5-second sleepy-eye rule.
export default function useDetection({ videoRef, modelId, sourceMode, ready }) {
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState(STATUS.IDLE);
  const [bbox, setBbox] = useState(null);
  const [eyes, setEyes] = useState([]);
  const [gradcam, setGradcam] = useState(null);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [alarmActive, setAlarmActive] = useState(false);
  const [eventCount, setEventCount] = useState(0);
  const [error, setError] = useState(null);

  const sleepySinceRef = useRef(null);
  const alarmRef = useRef(false);
  const runIdRef = useRef(0);

  const resetTimer = useCallback(() => {
    sleepySinceRef.current = null;
    alarmRef.current = false;
    setElapsedMs(0);
    setAlarmActive(false);
  }, []);

  const start = useCallback(() => {
    if (!ready) return;
    runIdRef.current += 1;
    resetTimer();
    setError(null);
    setEventCount(0);
    setStatus(STATUS.AWAKE);
    if (sourceMode === SOURCE_MODES.UPLOAD) videoRef.current?.play();
    setRunning(true);
  }, [ready, resetTimer, sourceMode, videoRef]);

  const stop = useCallback(() => {
    runIdRef.current += 1;
    setRunning(false);
    setStatus(STATUS.IDLE);
    setBbox(null);
    setEyes([]);
    resetTimer();
    if (sourceMode === SOURCE_MODES.UPLOAD) videoRef.current?.pause();
  }, [resetTimer, sourceMode, videoRef]);

  // Request predictions on an interval.
  useEffect(() => {
    if (!running) return undefined;
    const runId = ++runIdRef.current;
    let active = true;
    let busy = false;

    const id = setInterval(async () => {
      if (busy || !active || runId !== runIdRef.current) return;
      busy = true;
      try {
        const frame = await captureFrame(videoRef.current);
        if (!active || runId !== runIdRef.current) return;
        if (!frame && !USE_MOCK) return;
        const prediction = await predictFrame(frame, modelId);
        if (!active || runId !== runIdRef.current) return;
        setStatus(prediction.status);
        setBbox(prediction.bbox ?? null);
        setEyes(prediction.status === STATUS.NO_FACE ? [] : prediction.eyes ?? []);
        setGradcam(prediction.gradcam ?? null);
        if (prediction.status === STATUS.SLEEPY) {
          if (sleepySinceRef.current === null) sleepySinceRef.current = Date.now();
        } else {
          // Awake and no-face both break a continuous sleepy interval.
          resetTimer();
        }
      } catch (err) {
        if (active && runId === runIdRef.current) setError(err.message);
      } finally {
        busy = false;
      }
    }, DETECTION_INTERVAL_MS);

    return () => {
      active = false;
      if (runId === runIdRef.current) runIdRef.current += 1;
      clearInterval(id);
    };
  }, [running, modelId, videoRef, resetTimer]);

  // Smooth timer and alarm trigger.
  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      if (sleepySinceRef.current === null) return;
      const elapsed = Math.min(Date.now() - sleepySinceRef.current, SLEEPY_LIMIT_MS);
      setElapsedMs(elapsed);
      if (elapsed >= SLEEPY_LIMIT_MS && !alarmRef.current) {
        alarmRef.current = true;
        setAlarmActive(true);
        setEventCount((count) => count + 1);
      }
    }, TIMER_TICK_MS);
    return () => clearInterval(id);
  }, [running]);

  // Uploaded videos stop detection when they finish.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    video.addEventListener("ended", stop);
    return () => video.removeEventListener("ended", stop);
  }, [stop, videoRef]);

  return { running, status, bbox, eyes, gradcam, elapsedMs, alarmActive, eventCount, error, start, stop };
}
