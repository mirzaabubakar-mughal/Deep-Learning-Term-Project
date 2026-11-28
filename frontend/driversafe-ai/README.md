# DriveSafe AI – Frontend

Driver Drowsiness Detection dashboard built with React and Vite.
It runs on placeholder data until the Python backend is connected.

## Run

```bash
npm install
npm run dev
```

Build for production with `npm run build`.

## Folder structure

```
src/
  config/constants.js          5-second limit, model list, API settings
  services/
    detectionService.js        BACKEND INTEGRATION POINTS (predict, evaluation)
    mockDetector.js            placeholder detector used in mock mode
  hooks/
    useVideoSource.js          webcam / uploaded video
    useDetection.js            detection loop + 5-second sleepy-eye rule
    useAlarm.js                alarm sound (Web Audio)
    useEvaluation.js           loads evaluation results from backend
  utils/                       captureFrame, format
  components/
    layout/                    Navbar, Layout
    common/                    Card, StatusPill, EyeIcon
    dashboard/                 one component per dashboard section
  pages/                       Home, Dashboard, About
  styles/                      global, dashboard, pages
```

## Connecting the Python backend

1. Copy `.env.example` to `.env` and set `VITE_USE_MOCK=false` and `VITE_API_URL`.
2. Implement two endpoints (contracts are documented in `src/services/detectionService.js`):
   - `POST /predict` – multipart `frame` (JPEG) and `model` (`cnn` or `efficientnet`).
     Returns `{ status: "awake" | "sleepy", bbox: { x, y, w, h }, gradcam: { original, overlay } | null }`.
     `bbox` values are fractions (0..1) of the frame.
   - `GET /evaluation?model=cnn` – returns `{ eventDetectionRate: number | null }`.

No evaluation numbers are generated in the frontend: Event Detection Rate stays empty until the backend supplies it.

## Placeholder mode

With `VITE_USE_MOCK=true` the detector always reports Awake. Tick
"Simulate sleepy eyes" on the dashboard to test the timer, the alarm and the warning message.
