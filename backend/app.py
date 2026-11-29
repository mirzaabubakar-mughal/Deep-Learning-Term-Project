"""FastAPI application for DriveSafe AI."""

import logging
import threading
import time
from contextlib import asynccontextmanager
from io import BytesIO
from typing import Any

import numpy as np
import torch
from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError

from eye_detector import EyeDetector
from models import MODEL_SPECS, THRESHOLD, load_model, predict_prob, preprocess

LOGGER = logging.getLogger(__name__)
MODEL_IDS = ("cnn", "efficientnet", "resnet18")
MAX_FILE_SIZE = 5 * 1024 * 1024
ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG"}
ALLOWED_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]


def decode_image(image_bytes: bytes) -> np.ndarray:
    """Decode a JPEG or PNG into an RGB uint8 array."""
    try:
        with Image.open(BytesIO(image_bytes)) as image:
            if image.format not in ALLOWED_IMAGE_FORMATS:
                raise ValueError("frame must be a JPEG or PNG image.")
            if Image.MAX_IMAGE_PIXELS and image.width * image.height > Image.MAX_IMAGE_PIXELS:
                raise ValueError("image dimensions are too large.")
            image.load()
            return np.asarray(image.convert("RGB"))
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as exc:
        raise ValueError("frame must be a valid JPEG or PNG image.") from exc


def union_box(boxes: list[tuple[float, float, float, float]]) -> dict[str, float] | None:
    """Return the smallest normalized rectangle containing all boxes."""
    if not boxes:
        return None

    left = min(box[0] for box in boxes)
    top = min(box[1] for box in boxes)
    right = max(box[0] + box[2] for box in boxes)
    bottom = max(box[1] + box[3] for box in boxes)
    return {"x": left, "y": top, "w": right - left, "h": bottom - top}


def _no_face_response(model_id: str, latency_ms: float) -> dict[str, Any]:
    return {
        "status": "no_face",
        "bbox": None,
        "gradcam": None,
        "probability": None,
        "eyes": [],
        "model": model_id,
        "latency_ms": latency_ms,
    }


@asynccontextmanager
async def lifespan(application: FastAPI):
    """Load models and the detector once for the lifetime of the app."""
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    loaded_models = {}
    for model_id in MODEL_IDS:
        try:
            loaded_models[model_id] = load_model(model_id, device)
        except Exception as exc:
            raise RuntimeError(
                f"Failed to load the '{model_id}' model checkpoint at startup: {exc}"
            ) from exc

    try:
        detector = EyeDetector()
    except Exception as exc:
        raise RuntimeError(f"Failed to initialize the eye detector at startup: {exc}") from exc

    application.state.device = device
    application.state.models = loaded_models
    application.state.detector = detector
    application.state.detector_lock = threading.Lock()
    try:
        yield
    finally:
        detector.close()


app = FastAPI(title="DriveSafe AI API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, Any]:
    """Report server readiness and loaded model ids."""
    return {
        "status": "ok",
        "device": str(app.state.device),
        "models": list(MODEL_IDS),
    }


@app.post("/predict")
def predict(
    frame: UploadFile | None = File(default=None),
    model: str | None = Form(default=None),
) -> dict[str, Any]:
    """Detect eyes in a frame and classify their state."""
    started_at = time.perf_counter()
    if frame is None:
        raise HTTPException(status_code=400, detail="Missing required image file field 'frame'.")

    try:
        if model not in MODEL_SPECS:
            raise HTTPException(
                status_code=400,
                detail="Unknown model id. Use cnn, efficientnet, or resnet18.",
            )
        image_bytes = frame.file.read(MAX_FILE_SIZE + 1)
        if len(image_bytes) > MAX_FILE_SIZE:
            raise HTTPException(status_code=413, detail="Image file exceeds the 5 MB limit.")
        if not image_bytes:
            raise HTTPException(status_code=400, detail="Image file is empty.")
        try:
            rgb_frame = decode_image(image_bytes)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        with app.state.detector_lock:
            detected_eyes = app.state.detector.detect(rgb_frame)

        latency_ms = (time.perf_counter() - started_at) * 1000
        if not detected_eyes:
            return _no_face_response(model, latency_ms)

        eye_results = []
        boxes = []
        probabilities = []
        selected_model = app.state.models[model]
        for eye in detected_eyes:
            probability = predict_prob(selected_model, preprocess(eye["crop"], model))
            x, y, width, height = eye["box_frac"]
            box = {"x": float(x), "y": float(y), "w": float(width), "h": float(height)}
            boxes.append((box["x"], box["y"], box["w"], box["h"]))
            probabilities.append(probability)
            eye_results.append({
                "name": eye["name"],
                "probability": probability,
                "box": box,
            })

        average_probability = sum(probabilities) / len(probabilities)
        # TODO: Add Grad-CAM output when its implementation is in scope.
        return {
            "status": "sleepy" if average_probability >= THRESHOLD else "awake",
            "bbox": union_box(boxes),
            "gradcam": None,
            "probability": average_probability,
            "eyes": eye_results,
            "model": model,
            "latency_ms": (time.perf_counter() - started_at) * 1000,
        }
    except HTTPException:
        raise
    except Exception as exc:
        LOGGER.exception("Prediction failed.")
        raise HTTPException(status_code=500, detail="Prediction failed due to an internal server error.") from exc
    finally:
        frame.file.close()


@app.get("/evaluation")
def evaluation(model: str | None = Query(default=None)) -> dict[str, None]:
    """Return evaluation data when the event-rate protocol is defined."""
    if model not in MODEL_SPECS:
        raise HTTPException(status_code=400, detail="Unknown model id. Use cnn, efficientnet, or resnet18.")
    # Fill this in after the Event Detection Rate protocol is decided.
    return {"eventDetectionRate": None}
