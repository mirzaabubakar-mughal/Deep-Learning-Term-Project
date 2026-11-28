export const SLEEPY_LIMIT_MS = 5000;
export const DETECTION_INTERVAL_MS = 500;
export const TIMER_TICK_MS = 100;
export const EYE_CLOSED_THRESHOLD = 0.5;

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

export const MODELS = [
  { id: "cnn", label: "CNN" },
  { id: "efficientnet", label: "EfficientNet" },
  { id: "resnet18", label: "ResNet18" },
];

export const SOURCE_MODES = {
  WEBCAM: "webcam",
  UPLOAD: "upload",
};

export const STATUS = {
  IDLE: "idle",
  AWAKE: "awake",
  SLEEPY: "sleepy",
  NO_FACE: "no_face",
};
