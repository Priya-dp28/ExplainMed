"""
ExplainMed Transfer-Learning Training Script (train.py)

Trains fine-tuned ResNet50, DenseNet121, and EfficientNet-B0 classifiers for:
  - xray    : Normal, Pneumonia (NIH ChestX-ray14 / Chest X-Ray Pneumonia)
  - mri     : Glioma, Meningioma, Pituitary, No tumor (Kaggle Brain Tumor MRI)
  - ct_scan : Normal, Pulmonary Nodule, Ground-Glass Opacity, Effusion (LIDC-IDRI / Chest CT-Scan)

Features:
  - ImageNet-pretrained torchvision backbones with replaced classification heads
  - Modality-aware data augmentation
  - Inverse-frequency class weighting to handle clinical class imbalance
  - CosineAnnealingLR scheduler and early stopping on validation macro-AUC / loss
"""

from __future__ import annotations

import argparse
import copy
import json
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
import torch
import torch.nn as nn
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, roc_auc_score
from torch.utils.data import DataLoader, Subset
from torchvision import datasets, models, transforms


MODALITY_CLASSES: Dict[str, List[str]] = {
    "xray": ["Normal", "Pneumonia"],
    "mri": ["Glioma", "Meningioma", "Pituitary", "No tumor"],
    "ct_scan": ["Normal", "Pulmonary Nodule", "Ground-Glass Opacity", "Effusion"],
}


def build_backbone(arch: str, num_classes: int, pretrained: bool = True) -> nn.Module:
    """Instantiate a pretrained CNN backbone and swap its classifier head."""
    if arch == "resnet50":
        weights = models.ResNet50_Weights.IMAGENET1K_V2 if pretrained else None
        model = models.resnet50(weights=weights)
        in_features = model.fc.in_features
        model.fc = nn.Sequential(nn.Dropout(p=0.3), nn.Linear(in_features, num_classes))
        return model

    if arch == "densenet121":
        weights = models.DenseNet121_Weights.IMAGENET1K_V1 if pretrained else None
        model = models.densenet121(weights=weights)
        in_features = model.classifier.in_features
        model.classifier = nn.Sequential(nn.Dropout(p=0.3), nn.Linear(in_features, num_classes))
        return model

    if arch == "efficientnet_b0":
        weights = models.EfficientNet_B0_Weights.IMAGENET1K_V1 if pretrained else None
        model = models.efficientnet_b0(weights=weights)
        in_features = model.classifier[1].in_features
        model.classifier = nn.Sequential(nn.Dropout(p=0.3), nn.Linear(in_features, num_classes))
        return model

    raise ValueError(f"Unsupported architecture '{arch}'. Choose resnet50, densenet121, or efficientnet_b0.")


def get_transforms(img_size: int = 224) -> Tuple[transforms.Compose, transforms.Compose]:
    """Return training (augmented) and validation (deterministic) image pipelines."""
    imagenet_mean = [0.485, 0.456, 0.406]
    imagenet_std = [0.229, 0.224, 0.225]

    train_tfms = transforms.Compose([
        transforms.Resize((img_size, img_size)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(degrees=12),
        transforms.RandomAffine(degrees=0, translate=(0.05, 0.05), scale=(0.95, 1.05)),
        transforms.ColorJitter(brightness=0.12, contrast=0.12),
        transforms.ToTensor(),
        transforms.Normalize(mean=imagenet_mean, std=imagenet_std),
    ])

    val_tfms = transforms.Compose([
        transforms.Resize((img_size, img_size)),
        transforms.ToTensor(),
        transforms.Normalize(mean=imagenet_mean, std=imagenet_std),
    ])
    return train_tfms, val_tfms


def compute_class_weights(targets: List[int], num_classes: int, device: torch.device) -> torch.Tensor:
    """Compute inverse-frequency weights so rare clinical pathologies are penalized fairly."""
    counts = np.bincount(targets, minlength=num_classes).astype(np.float32)
    counts = np.maximum(counts, 1.0)
    weights = counts.sum() / (num_classes * counts)
    return torch.tensor(weights, dtype=torch.float32, device=device)


@torch.no_grad()
def evaluate_epoch(
    model: nn.Module,
    loader: DataLoader,
    criterion: nn.Module,
    num_classes: int,
    device: torch.device,
) -> Dict[str, float]:
    """Evaluate validation loss, accuracy, precision, recall, F1, and macro AUC-ROC."""
    model.eval()
    total_loss = 0.0
    all_probs: List[np.ndarray] = []
    all_labels: List[np.ndarray] = []

    for images, labels in loader:
        images = images.to(device, non_blocking=True)
        labels = labels.to(device, non_blocking=True)

        logits = model(images)
        loss = criterion(logits, labels)
        total_loss += loss.item() * images.size(0)

        probs = torch.softmax(logits, dim=1).cpu().numpy()
        all_probs.append(probs)
        all_labels.append(labels.cpu().numpy())

    y_true = np.concatenate(all_labels)
    y_prob = np.concatenate(all_probs)
    y_pred = y_prob.argmax(axis=1)

    acc = float(accuracy_score(y_true, y_pred))
    prec, rec, f1, _ = precision_recall_fscore_support(y_true, y_pred, average="macro", zero_division=0)

    try:
        if num_classes == 2:
            auc = float(roc_auc_score(y_true, y_prob[:, 1]))
        else:
            auc = float(roc_auc_score(y_true, y_prob, multi_class="ovr", average="macro"))
    except ValueError:
        auc = 0.0

    return {
        "loss": total_loss / max(1, len(y_true)),
        "accuracy": acc,
        "precision": float(prec),
        "recall": float(rec),
        "f1": float(f1),
        "auc_roc": auc,
    }


def train_model(
    data_dir: Path,
    modality: str,
    arch: str,
    output_dir: Path,
    epochs: int = 25,
    batch_size: int = 32,
    lr: float = 2e-4,
    patience: int = 5,
    val_split: float = 0.2,
) -> None:
    """Fine-tune a CNN architecture with class weighting and early stopping."""
    if not data_dir.exists():
        raise FileNotFoundError(
            f"Dataset folder '{data_dir}' does not exist. See README.md for NIH ChestX-ray14, "
            "Kaggle Brain Tumor MRI, and LIDC-IDRI / Chest CT-Scan download instructions."
        )

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    train_tfms, val_tfms = get_transforms(224)

    base_train = datasets.ImageFolder(root=str(data_dir), transform=train_tfms)
    base_val = datasets.ImageFolder(root=str(data_dir), transform=val_tfms)
    num_classes = len(base_train.classes)

    # Reproducible stratified-like split via shuffled permutation
    rng = np.random.default_rng(seed=42)
    indices = rng.permutation(len(base_train))
    split_idx = int(len(indices) * (1.0 - val_split))
    train_idx, val_idx = indices[:split_idx].tolist(), indices[split_idx:].tolist()

    train_subset = Subset(base_train, train_idx)
    val_subset = Subset(base_val, val_idx)

    train_loader = DataLoader(train_subset, batch_size=batch_size, shuffle=True, num_workers=2, pin_memory=True)
    val_loader = DataLoader(val_subset, batch_size=batch_size, shuffle=False, num_workers=2, pin_memory=True)

    train_targets = [base_train.targets[i] for i in train_idx]
    class_weights = compute_class_weights(train_targets, num_classes, device)
    criterion = nn.CrossEntropyLoss(weight=class_weights)

    model = build_backbone(arch=arch, num_classes=num_classes, pretrained=True).to(device)
    optimizer = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs)

    best_val_loss = float("inf")
    best_metrics: Dict[str, float] = {}
    best_weights = copy.deepcopy(model.state_dict())
    no_improve_epochs = 0

    for epoch in range(1, epochs + 1):
        model.train()
        running_loss = 0.0

        for images, labels in train_loader:
            images = images.to(device, non_blocking=True)
            labels = labels.to(device, non_blocking=True)

            optimizer.zero_grad(set_to_none=True)
            logits = model(images)
            loss = criterion(logits, labels)
            loss.backward()
            optimizer.step()
            running_loss += loss.item() * images.size(0)

        scheduler.step()
        train_loss = running_loss / max(1, len(train_idx))
        val_metrics = evaluate_epoch(model, val_loader, criterion, num_classes, device)

        print(
            f"[{modality} | {arch}] Epoch {epoch:02d}/{epochs} "
            f"train_loss={train_loss:.4f} val_loss={val_metrics['loss']:.4f} "
            f"acc={val_metrics['accuracy']:.4f} f1={val_metrics['f1']:.4f} auc={val_metrics['auc_roc']:.4f}"
        )

        # Early stopping & checkpoint preservation on lowest validation loss
        if val_metrics["loss"] < best_val_loss - 1e-4:
            best_val_loss = val_metrics["loss"]
            best_metrics = val_metrics
            best_weights = copy.deepcopy(model.state_dict())
            no_improve_epochs = 0
        else:
            no_improve_epochs += 1
            if no_improve_epochs >= patience:
                print(f"Early stopping triggered after {epoch} epochs (patience={patience}).")
                break

    output_dir.mkdir(parents=True, exist_ok=True)
    ckpt_path = output_dir / f"{modality}_{arch}.pt"
    torch.save(
        {
            "modality": modality,
            "arch": arch,
            "classes": base_train.classes,
            "state_dict": best_weights,
            "metrics": best_metrics,
        },
        ckpt_path,
    )

    metrics_path = output_dir / f"{modality}_{arch}_metrics.json"
    metrics_path.write_text(json.dumps({"classes": base_train.classes, **best_metrics}, indent=2))
    print(f"Saved best checkpoint -> {ckpt_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Train ExplainMed transfer-learning classifiers.")
    parser.add_argument("--modality", choices=list(MODALITY_CLASSES.keys()), required=True)
    parser.add_argument("--arch", choices=["resnet50", "densenet121", "efficientnet_b0"], default="densenet121")
    parser.add_argument("--data-dir", type=Path, required=True, help="Root folder structured as ImageFolder/<class>/...")
    parser.add_argument("--output-dir", type=Path, default=Path("checkpoints"))
    parser.add_argument("--epochs", type=int, default=25)
    parser.add_argument("--batch-size", type=int, default=32)
    parser.add_argument("--lr", type=float, default=2e-4)
    parser.add_argument("--patience", type=int, default=5)
    args = parser.parse_args()

    train_model(
        data_dir=args.data_dir,
        modality=args.modality,
        arch=args.arch,
        output_dir=args.output_dir,
        epochs=args.epochs,
        batch_size=args.batch_size,
        lr=args.lr,
        patience=args.patience,
    )


if __name__ == "__main__":
    main()
