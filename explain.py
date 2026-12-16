"""
ExplainMed Visual Explainability Module (explain.py)

Implements five complementary post-hoc explainability views for PyTorch CNNs:
  1. Grad-CAM       (pytorch-grad-cam)
  2. Grad-CAM++     (pytorch-grad-cam)
  3. Score-CAM      (pytorch-grad-cam)
  4. LIME           (lime_image superpixel surrogate)
  5. SHAP           (shap.GradientExplainer pixel attribution)

Each method returns an RGB NumPy array or base64-encoded PNG overlay suitable for API responses.
"""

from __future__ import annotations

import base64
import io
from typing import Callable, Dict, List

import cv2
import numpy as np
import shap
import torch
import torch.nn as nn
from lime import lime_image
from PIL import Image
from pytorch_grad_cam import GradCAM, GradCAMPlusPlus, ScoreCAM
from pytorch_grad_cam.utils.image import show_cam_on_image
from pytorch_grad_cam.utils.model_targets import ClassifierOutputTarget
from skimage.segmentation import mark_boundaries


IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
IMAGENET_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)


def get_target_layers(model: nn.Module, arch: str) -> List[nn.Module]:
    """Select the final convolutional stage appropriate for each CNN backbone."""
    if arch == "resnet50":
        return [model.layer4[-1]]
    if arch == "densenet121":
        return [model.features[-1]]
    if arch == "efficientnet_b0":
        return [model.features[-1]]
    raise ValueError(f"Unsupported architecture '{arch}' for CAM target layer lookup.")


def numpy_to_tensor(rgb_float: np.ndarray, device: torch.device) -> torch.Tensor:
    """Convert an HxWx3 [0, 1] RGB array into a normalized 1x3xHxW tensor."""
    normed = (rgb_float - IMAGENET_MEAN) / IMAGENET_STD
    tensor = torch.from_numpy(normed.transpose(2, 0, 1)).unsqueeze(0).float()
    return tensor.to(device)


def encode_png_base64(rgb_uint8: np.ndarray) -> str:
    """Encode an HxWx3 uint8 RGB array into a base64 PNG string."""
    img = Image.fromarray(rgb_uint8)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("ascii")


def generate_cam_overlay(
    model: nn.Module,
    arch: str,
    rgb_float: np.ndarray,
    target_class: int,
    method: str,
    device: torch.device,
    opacity: float = 0.55,
) -> np.ndarray:
    """Compute Grad-CAM, Grad-CAM++, or Score-CAM overlay on a [0, 1] RGB image."""
    target_layers = get_target_layers(model, arch)
    input_tensor = numpy_to_tensor(rgb_float, device)
    targets = [ClassifierOutputTarget(target_class)]

    cam_cls_map = {
        "gradcam": GradCAM,
        "gradcam_pp": GradCAMPlusPlus,
        "scorecam": ScoreCAM,
    }
    if method not in cam_cls_map:
        raise ValueError(f"Unknown CAM method '{method}'.")

    cam_cls = cam_cls_map[method]
    with cam_cls(model=model, target_layers=target_layers) as cam:
        grayscale_cam = cam(input_tensor=input_tensor, targets=targets)[0]

    overlay = show_cam_on_image(
        rgb_float,
        grayscale_cam,
        use_rgb=True,
        image_weight=max(0.05, 1.0 - opacity),
    )
    return overlay


def generate_lime_overlay(
    predict_fn: Callable[[np.ndarray], np.ndarray],
    rgb_uint8: np.ndarray,
    target_class: int,
    num_samples: int = 300,
) -> np.ndarray:
    """Generate a LIME superpixel explanation highlighting top positive image regions."""
    explainer = lime_image.LimeImageExplainer()
    explanation = explainer.explain_instance(
        rgb_uint8,
        classifier_fn=predict_fn,
        top_labels=1,
        hide_color=0,
        num_samples=num_samples,
    )
    temp, mask = explanation.get_image_and_mask(
        target_class,
        positive_only=True,
        num_features=8,
        hide_rest=False,
    )
    bounded = mark_boundaries(temp / 255.0, mask, color=(0.1, 0.85, 0.55))
    return (np.clip(bounded, 0.0, 1.0) * 255).astype(np.uint8)


def generate_shap_overlay(
    model: nn.Module,
    rgb_float: np.ndarray,
    target_class: int,
    device: torch.device,
    opacity: float = 0.55,
) -> np.ndarray:
    """Compute pixel-level SHAP attributions relative to a zero-signal background baseline."""
    input_tensor = numpy_to_tensor(rgb_float, device)
    baseline = torch.zeros_like(input_tensor)

    explainer = shap.GradientExplainer(model, baseline)
    shap_values = explainer.shap_values(input_tensor)

    # Extract attribution map for the predicted class and collapse channel axis
    class_attr = np.array(shap_values[target_class][0])  # shape (3, H, W)
    signed_map = class_attr.sum(axis=0)
    max_abs = max(float(np.abs(signed_map).max()), 1e-6)
    norm = np.clip(signed_map / max_abs, -1.0, 1.0)

    # diverging RGB overlay: positive -> red, negative -> blue
    overlay = (rgb_float * 255.0).copy()
    pos = np.clip(norm, 0.0, 1.0)[..., None]
    neg = np.clip(-norm, 0.0, 1.0)[..., None]
    overlay = overlay * (1.0 - opacity * (pos + neg)) + opacity * (
        pos * np.array([239.0, 68.0, 68.0]) + neg * np.array([37.0, 99.0, 235.0])
    )
    return np.clip(overlay, 0, 255).astype(np.uint8)


def explain_all_methods(
    model: nn.Module,
    arch: str,
    pil_image: Image.Image,
    target_class: int,
    device: torch.device,
    opacity: float = 0.55,
) -> Dict[str, str]:
    """Run all five XAI methods and return base64 PNG strings keyed by method name."""
    resized = pil_image.convert("RGB").resize((224, 224))
    rgb_uint8 = np.array(resized, dtype=np.uint8)
    rgb_float = rgb_uint8.astype(np.float32) / 255.0

    @torch.no_grad()
    def batch_predict(images_uint8: np.ndarray) -> np.ndarray:
        tensors = torch.stack([
            numpy_to_tensor(img.astype(np.float32) / 255.0, device).squeeze(0)
            for img in images_uint8
        ])
        logits = model(tensors)
        return torch.softmax(logits, dim=1).cpu().numpy()

    gradcam_img = generate_cam_overlay(model, arch, rgb_float, target_class, "gradcam", device, opacity)
    gradcam_pp_img = generate_cam_overlay(model, arch, rgb_float, target_class, "gradcam_pp", device, opacity)
    scorecam_img = generate_cam_overlay(model, arch, rgb_float, target_class, "scorecam", device, opacity)
    lime_img = generate_lime_overlay(batch_predict, rgb_uint8, target_class)
    shap_img = generate_shap_overlay(model, rgb_float, target_class, device, opacity)

    return {
        "gradcam": encode_png_base64(gradcam_img),
        "gradcam_pp": encode_png_base64(gradcam_pp_img),
        "scorecam": encode_png_base64(scorecam_img),
        "lime": encode_png_base64(lime_img),
        "shap": encode_png_base64(shap_img),
    }
