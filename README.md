# ExplainMed: Explainable AI for Medical Images

An interactive clinical research & education platform for classifying **X-ray**, **MRI**, and **CT Scan** images with Firebase Authentication, visual explainability (**Grad-CAM**, **Grad-CAM++**, **Score-CAM**, **LIME**, **SHAP**), architecture comparison (**ResNet50**, **DenseNet121**, **EfficientNet-B0**), evaluation metrics dashboards, Gemini multimodal plain-English explanations, and PDF report export.

> **Disclaimer:** *For research and education only. Not for clinical use. Uploaded scans are processed in-session only and never stored.*

---

## Folder Structure

```text
├── backend/
│   └── api.py                # FastAPI server loading trained PyTorch checkpoints + explain.py
├── src/
│   ├── assets/images/        # Sample X-ray, MRI, and CT Scan images
│   ├── components/
│   │   ├── ErrorBoundary.tsx
│   │   ├── LoginPage.tsx     # Animated Firebase Auth sign-in gate
│   │   ├── MetricsDashboard.tsx
│   │   └── XaiCanvasCard.tsx
│   ├── data/
│   │   └── explainMedData.ts
│   ├── utils/
│   │   ├── dicomParser.ts    # Client-side uncompressed DICOM Part-10 pixel decoder
│   │   ├── pdfExport.ts      # Clinical PDF summary exporter (jsPDF)
│   │   └── xaiCanvas.ts      # Interactive CAM / LIME / SHAP overlay renderer
│   ├── App.tsx
│   ├── firebase.ts           # Firebase Auth & Firestore helpers
│   └── types.ts
├── server.ts                 # Node/Express + Vite server with Firebase JWT verification & Gemini API
├── train.py                  # PyTorch transfer learning (ResNet50, DenseNet121, EfficientNet-B0)
├── explain.py                # Standalone pytorch-grad-cam, LIME, and SHAP generator
├── requirements.txt          # Python backend & training dependencies
└── package.json              # Frontend + Express dependencies
```

---

## Quick Start (Web App — Simulated Mode via Gemini Multimodal API)

The hosted preview runs on Node/Express (`server.ts`) + React (`src/`). Because heavy PyTorch CUDA models are not bundled inside the web preview container, classifications and spatial focus regions are **simulated via the Gemini multimodal API** and clearly labeled as simulated outputs in the UI and exported PDF reports.

1. Set `GEMINI_API_KEY` in `.env` (or in AI Studio **Settings > Secrets**).
2. Install Node dependencies and start the app:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:3000` and sign in via the Login page.

---

## Optional Python FastAPI + PyTorch Backend (`train.py`, `explain.py`, `backend/api.py`)

To run real PyTorch transfer-learning training and native `pytorch-grad-cam` / `lime` / `shap` attribution locally:

1. Create a Python 3.10+ virtual environment and install dependencies:
   ```bash
   python -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   ```

2. Train checkpoints on public datasets organized in `ImageFolder` class directories (`<data_dir>/<ClassName>/*.png`):
   ```bash
   python train.py --modality xray --arch densenet121 --data-dir ./datasets/xray --epochs 25
   python train.py --modality mri --arch resnet50 --data-dir ./datasets/mri --epochs 25
   python train.py --modality ct_scan --arch efficientnet_b0 --data-dir ./datasets/ct_scan --epochs 25
   ```

3. Start the FastAPI server:
   ```bash
   uvicorn backend.api:app --host 0.0.0.0 --port 8000
   ```

---

## Public Datasets Documented

1. **X-ray (`Normal`, `Pneumonia`)**
   - **NIH ChestX-ray14**: Over 112,000 frontal-view X-ray images across thoracic pathology labels (`nihcc/chest-xrays` / NIH Clinical Center).
   - **Chest X-Ray Images (Pneumonia)**: Curated thoracic radiograph dataset separating Normal and Pneumonia findings (Kaggle: `paultimothymooney/chest-xray-pneumonia`).

2. **MRI (`Glioma`, `Meningioma`, `Pituitary`, `No tumor`)**
   - **Kaggle Brain Tumor MRI Dataset**: Combined Figshare + SARTAJ + Br35H cranial MRI slices organized into the 4 target tumor/control classes (Kaggle: `masoudnickparvar/brain-tumor-mri-dataset`).

3. **CT Scan (`Normal`, `Pulmonary Nodule`, `Ground-Glass Opacity`, `Effusion`)**
   - **LIDC-IDRI & Chest CT-Scan Images**: Diagnostic thoracic CT slices for pulmonary nodule, ground-glass opacity, and effusion classification (TCIA LIDC-IDRI / Kaggle Chest CT-Scan).
