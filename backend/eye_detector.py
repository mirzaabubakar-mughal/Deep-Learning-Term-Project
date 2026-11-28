"""
Eye detection for DriveSafe AI (MediaPipe Face Mesh).

Takes a full RGB frame and returns one square crop per detected eye,
ready to be fed to the models in models.py (which were trained on
54x54 MRL eye crops).

No OpenCV window code lives here, so the future API can reuse this
file unchanged.
"""
import mediapipe as mp
import numpy as np
from PIL import Image

# Face Mesh landmark indices that outline each eye
LEFT_EYE = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]
RIGHT_EYE = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]

# Crop size relative to the eye's width. MRL crops include a little skin
# around the eye. If your crops look too tight or too loose, tune this.
CROP_SCALE = 1.6


class EyeDetector:
    def __init__(self, crop_scale: float = CROP_SCALE):
        self.crop_scale = crop_scale
        self._mesh = mp.solutions.face_mesh.FaceMesh(
            static_image_mode=False,      # tracking mode: faster on video
            max_num_faces=1,              # one driver
            refine_landmarks=True,        # better eyelid accuracy
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5,
        )

    def detect(self, rgb_frame: np.ndarray):
        """
        rgb_frame: HxWx3 uint8 array in RGB order.
        Returns a list of dicts (empty list = no face found), one per eye:
            name       "left" / "right"   (left/right of the image)
            box_px     (x1, y1, x2, y2)   pixel box of the square crop
            box_frac   (x, y, w, h)       same box as 0..1 fractions of the frame
            crop       PIL.Image (RGB) of the eye
        """
        h, w = rgb_frame.shape[:2]
        result = self._mesh.process(rgb_frame)
        if not result.multi_face_landmarks:
            return []

        landmarks = result.multi_face_landmarks[0].landmark
        eyes = []
        for name, indices in (("left", LEFT_EYE), ("right", RIGHT_EYE)):
            xs = np.array([landmarks[i].x for i in indices]) * w
            ys = np.array([landmarks[i].y for i in indices]) * h

            cx, cy = xs.mean(), ys.mean()
            side = (xs.max() - xs.min()) * self.crop_scale

            x1 = int(max(0, round(cx - side / 2)))
            y1 = int(max(0, round(cy - side / 2)))
            x2 = int(min(w, round(cx + side / 2)))
            y2 = int(min(h, round(cy + side / 2)))
            if x2 - x1 < 8 or y2 - y1 < 8:   # degenerate / out of frame
                continue

            crop = Image.fromarray(rgb_frame[y1:y2, x1:x2])
            eyes.append({
                "name": name,
                "box_px": (x1, y1, x2, y2),
                "box_frac": (x1 / w, y1 / h, (x2 - x1) / w, (y2 - y1) / h),
                "crop": crop,
            })
        return eyes

    def close(self):
        self._mesh.close()
