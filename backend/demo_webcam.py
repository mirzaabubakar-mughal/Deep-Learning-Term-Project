"""
Standalone webcam preview: eye detection + model prediction + 5-second rule.
Nothing here talks to the frontend; it is only for verifying the pipeline.

    python demo_webcam.py                    # starts with EfficientNet
    python demo_webcam.py --model resnet18

Keys (click the video window first):
    m  cycle model (cnn -> efficientnet -> resnet18)
    s  save the current eye crops into ./debug_crops (to inspect them)
    q  quit
"""
import argparse
import time
from pathlib import Path

import cv2
import torch

from eye_detector import EyeDetector
from models import MODEL_SPECS, THRESHOLD, load_model, predict_prob, preprocess

SLEEPY_LIMIT_S = 5.0
MODEL_IDS = list(MODEL_SPECS)


def put(img, text, y, color=(255, 255, 255)):
    cv2.putText(img, text, (10, y), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 4)
    cv2.putText(img, text, (10, y), cv2.FONT_HERSHEY_SIMPLEX, 0.7, color, 2)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default="efficientnet", choices=MODEL_IDS)
    parser.add_argument("--camera", type=int, default=0)
    args = parser.parse_args()

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print("Loading models...")
    models = {mid: load_model(mid, device) for mid in MODEL_IDS}
    current = args.model

    detector = EyeDetector()
    cap = cv2.VideoCapture(args.camera)
    if not cap.isOpened():
        raise SystemExit("Could not open the webcam (try --camera 1).")

    sleepy_since = None
    save_dir = Path("debug_crops")
    print("Running. Keys: m = next model, s = save crops, q = quit")

    while True:
        ok, frame_bgr = cap.read()
        if not ok:
            break
        t0 = time.perf_counter()
        rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        eyes = detector.detect(rgb)

        probs = []
        for eye in eyes:
            p = predict_prob(models[current], preprocess(eye["crop"], current))
            probs.append(p)
            x1, y1, x2, y2 = eye["box_px"]
            color = (0, 0, 255) if p >= THRESHOLD else (0, 200, 0)
            cv2.rectangle(frame_bgr, (x1, y1), (x2, y2), color, 2)
            cv2.putText(frame_bgr, f"{p:.2f}", (x1, max(15, y1 - 6)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

        # Decision: average closed-probability over the detected eyes
        if not probs:
            status, color = "NO FACE", (0, 165, 255)
            sleepy_since = None
        elif sum(probs) / len(probs) >= THRESHOLD:
            status, color = "SLEEPY", (0, 0, 255)
            sleepy_since = sleepy_since or time.time()
        else:
            status, color = "AWAKE", (0, 200, 0)
            sleepy_since = None

        elapsed = min(time.time() - sleepy_since, SLEEPY_LIMIT_S) if sleepy_since else 0.0
        fps = 1.0 / max(time.perf_counter() - t0, 1e-6)
        put(frame_bgr, f"Model: {current}   {fps:.0f} FPS", 28)
        put(frame_bgr, f"Status: {status}", 58, color)
        put(frame_bgr, f"Eyes closed: {elapsed:.1f}s / {SLEEPY_LIMIT_S:.0f}s", 88)
        if elapsed >= SLEEPY_LIMIT_S:
            put(frame_bgr, "!!! ALARM !!!", 122, (0, 0, 255))

        cv2.imshow("DriveSafe AI - preview", frame_bgr)
        key = cv2.waitKey(1) & 0xFF
        if key == ord("q"):
            break
        if key == ord("m"):
            current = MODEL_IDS[(MODEL_IDS.index(current) + 1) % len(MODEL_IDS)]
            sleepy_since = None
        if key == ord("s") and eyes:
            save_dir.mkdir(exist_ok=True)
            stamp = int(time.time())
            for eye in eyes:
                eye["crop"].save(save_dir / f"{stamp}_{eye['name']}.png")
            print(f"Saved {len(eyes)} crop(s) to {save_dir.resolve()}")

    cap.release()
    detector.close()
    cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
