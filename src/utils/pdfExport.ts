import { jsPDF } from 'jspdf';
import type { AnalysisResult, XaiMethodId } from '../types';

const METHOD_NAMES: Record<XaiMethodId, string> = {
  gradcam: 'Grad-CAM',
  gradcam_pp: 'Grad-CAM++',
  scorecam: 'Score-CAM',
  lime: 'LIME Superpixels',
  shap: 'SHAP Overlay',
};

function renderMultilingualParagraphAsPng(text: string, rtl = false): { dataUrl: string; heightMm: number } | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const widthPx = 1040;
  const padding = 24;
  const lineHeight = 34;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.font = '22px "Plus Jakarta Sans", sans-serif';
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > widthPx - padding * 2) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const heightPx = Math.max(80, padding * 2 + lines.length * lineHeight);
  canvas.width = widthPx;
  canvas.height = heightPx;

  const drawCtx = canvas.getContext('2d');
  if (!drawCtx) return null;
  drawCtx.fillStyle = '#f8fafc';
  drawCtx.fillRect(0, 0, widthPx, heightPx);
  drawCtx.fillStyle = '#1e293b';
  drawCtx.font = '22px "Plus Jakarta Sans", sans-serif';
  drawCtx.textBaseline = 'top';
  if (rtl) {
    drawCtx.direction = 'rtl';
    drawCtx.textAlign = 'right';
  }

  lines.forEach((line, idx) => {
    const x = rtl ? widthPx - padding : padding;
    drawCtx.fillText(line, x, padding + idx * lineHeight);
  });

  const widthMm = 178;
  const heightMm = (heightPx / widthPx) * widthMm;
  return { dataUrl: canvas.toDataURL('image/png'), heightMm };
}

export function exportExplainMedPdf(
  result: AnalysisResult,
  originalDataUrl: string,
  overlayDataUrl: string,
  activeMethod: XaiMethodId,
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text('ExplainMed — Explainable AI Medical Image Report', 15, 18);

  doc.setFontSize(9.5);
  doc.setTextColor(180, 83, 9);
  doc.text(
    `Mode: ${result.simulationSource} (Simulated educational inference — not clinical ground truth)`,
    15,
    25,
  );

  doc.setDrawColor(226, 232, 240);
  doc.line(15, 28, 195, 28);

  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`Modality: ${result.modalityLabel}`, 15, 36);
  doc.text(`Predicted Class: ${result.predictedClass}`, 15, 43);
  doc.text(`Confidence: ${(result.confidence * 100).toFixed(1)}%`, 15, 50);
  doc.text(`Explainability View: ${METHOD_NAMES[activeMethod]}`, 15, 57);
  doc.text(`Generated: ${new Date().toISOString()}`, 15, 64);

  try {
    doc.setFontSize(10);
    doc.text('Original Scan', 15, 74);
    doc.addImage(originalDataUrl, 'PNG', 15, 77, 78, 78);

    doc.text(`${METHOD_NAMES[activeMethod]} Overlay`, 105, 74);
    doc.addImage(overlayDataUrl, 'PNG', 105, 77, 78, 78);
  } catch {
    doc.addImage(originalDataUrl, 'JPEG', 15, 77, 78, 78);
    doc.addImage(overlayDataUrl, 'PNG', 105, 77, 78, 78);
  }

  let y = 166;
  doc.setFontSize(12);
  doc.setTextColor(37, 99, 235);
  doc.text('Class Probabilities', 15, y);
  y += 7;
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  for (const item of result.probabilities) {
    doc.text(`- ${item.label}: ${(item.probability * 100).toFixed(1)}%`, 18, y);
    y += 6;
  }

  y += 4;
  doc.setFontSize(12);
  doc.setTextColor(37, 99, 235);
  doc.text(`Explanation (${(result.explanationLanguage || 'en').toUpperCase()})`, 15, y);
  y += 5;

  const hasNonLatin = /[^\u0000-\u00ff]/.test(result.naturalLanguageExplanation);
  if (hasNonLatin) {
    const rendered = renderMultilingualParagraphAsPng(
      result.naturalLanguageExplanation,
      result.explanationLanguage === 'ar',
    );
    if (rendered) {
      doc.addImage(rendered.dataUrl, 'PNG', 15, y, 178, Math.min(72, rendered.heightMm));
      y += Math.min(72, rendered.heightMm) + 6;
    }
  } else {
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    const wrapped = doc.splitTextToSize(result.naturalLanguageExplanation, 178);
    doc.text(wrapped, 15, y + 2);
    y += wrapped.length * 5 + 8;
  }

  doc.setFontSize(9.5);
  doc.setTextColor(185, 28, 28);
  doc.text(`DISCLAIMER: ${result.disclaimer}`, 15, Math.min(282, y));

  doc.save(`explainmed_${result.modality}_report.pdf`);
}
