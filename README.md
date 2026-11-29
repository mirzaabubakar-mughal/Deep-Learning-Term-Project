# DriveSafe AI

DriveSafe AI is a deep-learning term project that classifies driver eye crops and raises an alert after sustained drowsy predictions.

## Overview

Drowsiness can make driving unsafe. This project combines trained eye-state classifiers with a browser dashboard: the frontend sends webcam or uploaded-video frames to a FastAPI service, which detects eyes, estimates their closed-eye probabilities, and returns a driver status. The dashboard tracks continuous sleepy status and sounds an alert after five seconds.

## Features

- Webcam and uploaded-video input.
- Three selectable models: CNN, EfficientNet-B0, and ResNet18.
- MediaPipe Face Mesh eye detection and individual eye crops.
- Per-eye boxes: red at probability `>= 0.5`, green below `0.5`.
- A neutral “Face not detected” state when no eye crops are returned.
- A five-second continuous sleepy-status rule with a repeating audio alarm.
- FastAPI backend with interactive API documentation at `/docs`.

## How it works

1. The dashboard attempts to capture a video frame every 500 ms (skipping an interval while a request is in flight) and encodes it as JPEG.
2. The frontend sends the frame and selected model ID to `POST /predict`.
3. MediaPipe Face Mesh detects one face and extracts the available eye crops.
4. The selected PyTorch model predicts a closed-eye probability for each crop.
5. The backend averages probabilities for the detected eyes and returns `sleepy`, `awake`, or `no_face`.
6. The dashboard draws per-eye boxes and tracks consecutive `sleepy` responses.
7. After five seconds of continuous `sleepy` status, the dashboard starts the repeating alarm. An `awake` or `no_face` response resets the timer.

```text
+----------------------+   JPEG frame + model ID   +----------------------+
| React + Vite         | ------------------------> | FastAPI /predict      |
| dashboard            |                           | Face Mesh + PyTorch   |
|                      | <------------------------ | status + eye boxes   |
+----------------------+       JSON response       +----------------------+
```

## Models and training

The classifiers use the MRL Eye Dataset referenced in the notebook by the Kaggle dataset ID `akashshingha850/mrl-eye-dataset`. The notebook expects the dataset under `/kaggle/input/datasets/akashshingha850/mrl-eye-dataset/data` with `train`, `val`, and `test` directories. Images are resized to 54 × 54 pixels, with `awake` and `sleepy` as the two classes.

| Model | Type | Note |
| --- | --- | --- |
| CNN | Custom convolutional neural network | Three convolutional stages and a one-logit binary classifier. |
| EfficientNet-B0 | Torchvision convolutional network | Classifier head replaced for binary eye-state classification. |
| ResNet18 | Torchvision residual network | Final fully connected layer replaced for binary eye-state classification. |

Each model produces one logit; the backend applies sigmoid to obtain `P(sleepy)`. The classification threshold is `0.5`. Weights & Biases Bayesian sweeps maximize validation F2 score. Training and evaluation are carried out in [notebook.ipynb](./notebook.ipynb), an executed Kaggle notebook whose code uses Kaggle-mounted dataset paths and Kaggle secrets for W&B. Re-running it elsewhere requires adjusting dataset paths and configuring W&B credentials.

The trained checkpoints are in [backend/saved_models/](./backend/saved_models/):

- `CNN_Model_l8bctawg.pth`
- `EfficientNetB0_Model_k4a5c6qa.pth`
- `ResNet18_Model_8b1q2we4.pth`

## Results

Final test-set results will be added after evaluation is rerun on the held-out test split. Evaluation screenshots are in [Metrices & Graphs/](<./Metrices & Graphs/>).

## Project structure

```text
.
├── .gitignore
├── README.md
├── notebook.ipynb
├── Metrices & Graphs/            Evaluation screenshots
├── backend/
│   ├── app.py                    FastAPI application
│   ├── demo_webcam.py             Standalone webcam preview
│   ├── eye_detector.py           MediaPipe Face Mesh detector
│   ├── models.py                 Architectures, preprocessing, inference
│   ├── requirements.txt          Python dependencies
│   ├── test_api.py               API request helper
│   ├── verify_models.py          Checkpoint verification script
│   └── saved_models/             Trained .pth checkpoints
└── frontend/
    └── driversafe-ai/
        ├── .env.example           Vite environment template
        ├── package.json           Frontend scripts and dependencies
        └── src/
            ├── components/        Dashboard and shared UI
            ├── config/            Model IDs and frontend settings
            ├── hooks/             Video source and detection flow
            ├── pages/             Home, dashboard, and about pages
            ├── services/          API and mock prediction services
            ├── styles/            Application styles
            └── utils/             Frame capture and formatting
```

## Prerequisites

- Python 3.10; the notebook records Python 3.10.11.
- Node.js and npm. `package.json` does not declare a minimum version.
- A webcam for live input, or a video file for upload.
- A modern browser with webcam access support.

## Setup and run

### Backend (Windows PowerShell)

From the repository root, create and activate a Python 3.10 virtual environment and install the backend dependencies:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
```

From the repository root, in the same or another PowerShell terminal, start the API:

```powershell
Set-Location backend
..\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
```

Open [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) for the interactive API docs and [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health) to check readiness. The requirements keep NumPy below 2 for MediaPipe compatibility and pin MediaPipe to `0.10.21`.

### Frontend (Windows PowerShell)

In a separate terminal:

```powershell
Set-Location frontend\driversafe-ai
npm install
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}
```

For real-backend mode, set `.env` to:

```dotenv
VITE_USE_MOCK=false
VITE_API_URL=http://127.0.0.1:8000
```

With `VITE_USE_MOCK=true`, the dashboard uses local mock predictions instead of calling the backend. Then start Vite:

```powershell
npm run dev
```

Open the local URL printed by Vite. The dashboard requests camera access when Webcam mode is selected (the browser may prompt when the dashboard opens); allow access, choose a model, then select **Start Detection**. For uploaded video, choose a file first. Red eye boxes indicate `P(sleepy) >= 0.5`; green boxes indicate a lower probability. The neutral status means no face/eyes were detected. The status is based on the average probability from detected eyes; the alarm begins after five seconds of continuous `sleepy` status.

On macOS or Linux, use `python3.10 -m venv .venv`, `source .venv/bin/activate`, copy `.env.example` to `.env` without overwriting an existing file, and use `../.venv/bin/python` for the backend command. The npm commands are the same.

## API reference

| Method | Path | Request | Response |
| --- | --- | --- | --- |
| GET | `/health` | None | `status`, `device`, and loaded `models`. |
| POST | `/predict` | Multipart `frame` (JPEG or PNG, up to 5 MB) and `model` (`cnn`, `efficientnet`, or `resnet18`). | `status`, `bbox`, `probability`, per-eye `eyes`, `model`, and `latency_ms`. |
| GET | `/evaluation?model=<id>` | Query parameter `model`. | `eventDetectionRate`, currently `null`. |

Example selected fields from a no-face response (latency varies by request):

```json
{
  "status": "no_face",
  "bbox": null,
  "probability": null,
  "eyes": [],
  "model": "cnn",
  "latency_ms": 9.127999999691383
}
```

For `/predict`, `bbox` is the union of detected eye boxes or `null` when none are found. Each item in `eyes` contains `name`, `probability`, and a normalized `box`. Unknown model IDs and invalid image files return HTTP 400; files larger than 5 MB return HTTP 413.

## Current limitations

- The Event Detection Rate panel stays empty until its evaluation protocol is defined.
- Live webcam performance has not been quantitatively evaluated.
- The models were trained on dataset eye crops; lighting, camera characteristics, and glasses can affect real-world accuracy.
- The backend detects at most one face. It averages probabilities over eyes that were successfully detected, and the dashboard's fixed five-second alarm rule is a simple heuristic.
- The notebook currently builds `test_loader1` and `test_loader2` from `valid_path`, although it defines a separate `test_path`. Rerun evaluation against the held-out `test_path` before publishing final test-set results.

## Tech stack

- PyTorch and torchvision
- FastAPI and Uvicorn
- MediaPipe Face Mesh and OpenCV (the standalone webcam script)
- React and Vite
- Weights & Biases

## Authors

Mirza Abubakar

Arham Ali
