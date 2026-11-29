"""
Model definitions + preprocessing for DriveSafe AI.
Architectures are copied exactly from notebook.ipynb so the saved
state_dicts load without key mismatches.
"""
from pathlib import Path

import torch
from torch import nn
from torchvision.models import efficientnet_b0, resnet18
import torchvision.transforms as T

# ---------------------------------------------------------------- config
SAVED_MODELS_DIR = Path(__file__).parent / "saved_models"
THRESHOLD = 0.5            # sigmoid(logit) >= 0.5  ->  "sleepy"
CLASS_NAMES = ["awake", "sleepy"]  # ImageFolder order: awake=0, sleepy=1

# Normalization stats from the notebook
CNN_MEAN, CNN_STD = [0.3468] * 3, [0.1329] * 3
IMAGENET_MEAN, IMAGENET_STD = [0.485, 0.456, 0.406], [0.229, 0.224, 0.225]

# model id -> checkpoint filename prefix, normalization stats
MODEL_SPECS = {
    "cnn":          {"file_prefix": "CNN_Model_",             "mean": CNN_MEAN,      "std": CNN_STD},
    "efficientnet": {"file_prefix": "EfficientNetB0_Model_",  "mean": IMAGENET_MEAN, "std": IMAGENET_STD},
    "resnet18":     {"file_prefix": "ResNet18_Model_",        "mean": IMAGENET_MEAN, "std": IMAGENET_STD},
}


# ---------------------------------------------------------------- architectures
class CNN(nn.Module):
    def __init__(self, num_classes=1, filters=(32, 64, 128), kernel_size=3,
                 dropout=0.3, fc_units=128):
        super().__init__()
        padding = kernel_size // 2
        self.features = nn.Sequential(
            nn.Conv2d(3, filters[0], kernel_size, padding=padding, bias=False),
            nn.BatchNorm2d(filters[0]),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2, 2),

            nn.Conv2d(filters[0], filters[1], kernel_size, padding=padding, bias=False),
            nn.BatchNorm2d(filters[1]),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2, 2),

            nn.Conv2d(filters[1], filters[2], kernel_size, padding=padding, bias=False),
            nn.BatchNorm2d(filters[2]),
            nn.ReLU(inplace=True),
            nn.MaxPool2d(2, 2),

            nn.AdaptiveAvgPool2d((1, 1)),
        )
        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Dropout(dropout),
            nn.Linear(filters[2], fc_units),
            nn.ReLU(inplace=True),
            nn.Dropout(dropout),
            nn.Linear(fc_units, num_classes),
        )

    def forward(self, x):
        return self.classifier(self.features(x))


class EfficientNetB0(nn.Module):
    def __init__(self, num_classes=1, dropout=0.3):
        super().__init__()
        # weights=None: the checkpoint supplies all weights, no download needed
        self.model = efficientnet_b0(weights=None)
        in_features = self.model.classifier[1].in_features
        self.model.classifier = nn.Sequential(
            nn.Dropout(dropout),
            nn.Linear(in_features, num_classes),
        )

    def forward(self, x):
        return self.model(x)


class ResNet18(nn.Module):
    def __init__(self, num_classes=1, dropout=0.3):
        super().__init__()
        self.model = resnet18(weights=None)
        in_features = self.model.fc.in_features
        self.model.fc = nn.Sequential(
            nn.Dropout(dropout),
            nn.Linear(in_features, num_classes),
        )

    def forward(self, x):
        return self.model(x)


# Best sweep hyperparameters (taken from the notebook's test cell)
def build_model(model_id: str) -> nn.Module:
    if model_id == "cnn":
        return CNN(num_classes=1, filters=(32, 64, 128), kernel_size=3,
                   dropout=0.2, fc_units=128)
    if model_id == "efficientnet":
        return EfficientNetB0(num_classes=1, dropout=0.3)
    if model_id == "resnet18":
        return ResNet18(num_classes=1, dropout=0.2)
    raise ValueError(f"Unknown model id: {model_id}")


def find_checkpoint(model_id: str) -> Path:
    prefix = MODEL_SPECS[model_id]["file_prefix"]
    matches = sorted(SAVED_MODELS_DIR.glob(f"{prefix}*.pth"))
    if not matches:
        raise FileNotFoundError(
            f"No checkpoint starting with '{prefix}' in {SAVED_MODELS_DIR}"
        )
    return matches[0]


def load_model(model_id: str, device) -> nn.Module:
    model = build_model(model_id)
    path = find_checkpoint(model_id)
    try:
        state = torch.load(path, map_location=device, weights_only=True)
    except TypeError:  # very old torch without weights_only
        state = torch.load(path, map_location=device)
    model.load_state_dict(state)  # strict: raises if anything mismatches
    return model.to(device).eval()


# ---------------------------------------------------------------- preprocessing
def get_transform(model_id: str):
    spec = MODEL_SPECS[model_id]
    return T.Compose([
        T.Resize((54, 54)),
        T.ToTensor(),
        T.Normalize(spec["mean"], spec["std"]),
    ])


def preprocess(pil_image, model_id: str) -> torch.Tensor:
    """
    PIL eye crop -> tensor of shape (1, 3, 54, 54).
    Training used ImageFolder, which loads images as RGB. MRL eyes are
    grayscale, so we convert to grayscale first and then copy to 3 channels
    so webcam crops look like the training data.
    """
    img = pil_image.convert("L").convert("RGB")
    return get_transform(model_id)(img).unsqueeze(0)


@torch.inference_mode()
def predict_prob(model: nn.Module, tensor: torch.Tensor) -> float:
    """Returns probability that the eye is closed/sleepy."""
    logit = model(tensor.to(next(model.parameters()).device)).view(-1)
    return torch.sigmoid(logit).item()
