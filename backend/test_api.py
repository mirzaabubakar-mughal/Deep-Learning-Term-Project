"""Post an image file to the running DriveSafe AI API."""

import argparse
import json
import mimetypes
from pathlib import Path

import requests

DEFAULT_API_URL = "http://127.0.0.1:8000"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image_path", type=Path, help="Path to a JPEG or PNG image")
    parser.add_argument("model_id", help="Model id: cnn, efficientnet, or resnet18")
    args = parser.parse_args()

    content_type = mimetypes.guess_type(args.image_path.name)[0] or "application/octet-stream"
    with args.image_path.open("rb") as image_file:
        response = requests.post(
            f"{DEFAULT_API_URL}/predict",
            data={"model": args.model_id},
            files={"frame": (args.image_path.name, image_file, content_type)},
            timeout=120,
        )

    print(f"HTTP {response.status_code}")
    try:
        print(json.dumps(response.json(), indent=2))
    except requests.exceptions.JSONDecodeError:
        print(response.text)


if __name__ == "__main__":
    main()
