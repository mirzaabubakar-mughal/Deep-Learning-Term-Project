"""
Standalone check: run this BEFORE building the API.

    python verify_models.py

Loads all three checkpoints strictly, runs a dummy 54x54 eye image through
each, and (optionally) a real eye image you pass as an argument:

    python verify_models.py path/to/eye_crop.png
"""
import sys

import torch
from PIL import Image

from models import (CLASS_NAMES, MODEL_SPECS, THRESHOLD, find_checkpoint,
                    load_model, predict_prob, preprocess)


def main():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"torch {torch.__version__} | device: {device}\n")

    real_image = Image.open(sys.argv[1]) if len(sys.argv) > 1 else None
    dummy = Image.new("L", (54, 54), color=128)

    all_ok = True
    for model_id in MODEL_SPECS:
        try:
            ckpt = find_checkpoint(model_id)
            model = load_model(model_id, device)
            n_params = sum(p.numel() for p in model.parameters())

            tensor = preprocess(dummy, model_id)
            assert tensor.shape == (1, 3, 54, 54), tensor.shape
            p_dummy = predict_prob(model, tensor)

            line = (f"[OK]   {model_id:<13} {ckpt.name}  params={n_params:,}  "
                    f"dummy P(sleepy)={p_dummy:.3f}")
            if real_image is not None:
                p = predict_prob(model, preprocess(real_image, model_id))
                label = CLASS_NAMES[int(p >= THRESHOLD)]
                line += f"  | your image: P(sleepy)={p:.3f} -> {label}"
            print(line)
        except Exception as e:  # noqa: BLE001
            all_ok = False
            print(f"[FAIL] {model_id:<13} {type(e).__name__}: {e}")

    print("\nAll three models load and run." if all_ok
          else "\nSomething failed - send me the output above.")
    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    main()
