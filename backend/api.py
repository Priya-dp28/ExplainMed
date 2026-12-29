"""
ExplainMed Python FastAPI Inference & XAI Server (backend/api.py)

Serves PyTorch checkpoints trained via train.py alongside explain.py overlays
(Grad-CAM, Grad-CAM++, Score-CAM, LIME, SHAP) and optional Gemini API summaries.
Processes all uploaded JPG/PNG/DICOM files strictly in-memory without storage.
"""

from __future__ import annotations

import io
import os
from pathlib import Path
from typing import Dict, List

import numpy as np
import pydicom
import torch
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image

from explain import explain_all_methods, numpy_to_tensor
from train import MODALITY_CLASSES, build_backbone


CHECKPOINT_DIR = Path(os.getenv("EXPLAINMED_CHECKPOINT_DIR", "checkpoints"))
ARCHITECTURES = ("resnet50", "densenet121", "efficientnet_b0")
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

app = FastAPI(title="ExplainMed FastAPI Backend", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def decode_uploaded_scan(raw_bytes: bytes, filename: str) -> Image.Image:
    """Decode JPG, PNG, or DICOM bytes in-memory into an RGB PIL Image."""
    if filename.lower().endswith(".dcm") or raw_bytes[128:132] == b"DICM":
        ds = pydicom.dcmread(io.BytesIO(raw_bytes), force=True)
        arr = ds.pixel_array.astype(np.float32)
        arr = (arr - arr.min()) / max(1e-5, (arr.max() - arr.min()))
        if getattr(ds, "PhotometricInterpretation", "") == "MONOCHROME1":
            arr = 1.0 - arr
        uint8_arr = (arr * 255.0).clip(0, 255).astype(np.uint8)
        return Image.fromarray(uint8_arr).convert("RGB")

    return Image.open(io.BytesIO(raw_bytes)).convert("RGB")


def load_checkpoint_model(modality: str, arch: str) -> tuple[torch.nn.Module, List[str]]:
    """Load trained PyTorch weights; fails explicitly if checkpoints are missing."""
    ckpt_path = CHECKPOINT_DIR / f"{modality}_{arch}.pt"
    if not ckpt_path.exists():
        raise FileNotFoundError(
            f"Trained checkpoint not found at '{ckpt_path}'. "
            f"Run: python train.py --modality {modality} --arch {arch} --data-dir <DATASET_DIR>"
        )

    payload = torch.load(ckpt_path, map_location=DEVICE)
    classes = payload.get("classes", MODALITY_CLASSES[modality])
    model = build_backbone(arch=arch, num_classes=len(classes), pretrained=False).to(DEVICE)
    model.load_state_dict(payload["state_dict"])
    model.eval()
    return model, classes


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok", "service": "ExplainMed FastAPI", "device": str(DEVICE)}


@app.post("/analyze")
async def analyze(
    file: UploadFile = File(...),
    modality: str = Form("xray"),
    arch: str = Form("densenet121"),
    opacity: float = Form(0.55),
) -> Dict:
    if modality not in MODALITY_CLASSES:
        raise HTTPException(status_code=400, detail=f"Unsupported modality '{modality}'.")
    if arch not in ARCHITECTURES:
        raise HTTPException(status_code=400, detail=f"Unsupported architecture '{arch}'.")

    raw_bytes = await file.read()
    try:
        pil_img = decode_uploaded_scan(raw_bytes, file.filename or "scan.png")
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to decode scan: {exc}") from exc

    try:
        model, classes = load_checkpoint_model(modality, arch)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc

    resized = pil_img.resize((224, 224))
    rgb_float = np.array(resized, dtype=np.float32) / 255.0
    tensor = numpy_to_tensor(rgb_float, DEVICE)

    with torch.no_grad():
        logits = model(tensor)
        probs = torch.softmax(logits, dim=1)[0].cpu().numpy()

    top_idx = int(np.argmax(probs))
    xai_overlays = explain_all_methods(model, arch, pil_img, top_idx, DEVICE, opacity=opacity)

    return {
        "simulated": False,
        "modality": modality,
        "architecture": arch,
        "predictedClass": classes[top_idx],
        "confidence": float(probs[top_idx]),
        "probabilities": [{"label": c, "probability": float(p)} for c, p in zip(classes, probs)],
        "overlaysBase64Png": xai_overlays,
        "disclaimer": "For research and education only. Not for clinical use.",
    }
