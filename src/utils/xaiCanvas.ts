import type { AttentionRegion, XaiMethodId } from '../types';

export type HeatmapPalette = 'jet' | 'viridis' | 'hot';

function mapColorPalette(v: number, palette: HeatmapPalette): [number, number, number] {
  const x = Math.max(0, Math.min(1, v));

  if (palette === 'viridis') {
    // Clinical Viridis-inspired ramp (deep indigo -> teal -> emerald -> bright yellow)
    const r = Math.round(255 * Math.max(0, Math.min(1, -0.3 + 1.4 * x * x)));
    const g = Math.round(255 * Math.max(0, Math.min(1, 0.1 + 0.9 * x)));
    const b = Math.round(255 * Math.max(0, Math.min(1, 0.55 + 0.45 * Math.sin(x * Math.PI) - 0.65 * x * x)));
    return [r, g, b];
  }

  if (palette === 'hot') {
    // Radiology Hot-Iron ramp (crimson -> orange -> amber -> white-gold)
    const r = Math.round(255 * Math.min(1, x * 2.2));
    const g = Math.round(255 * Math.max(0, Math.min(1, (x - 0.35) * 1.8)));
    const b = Math.round(255 * Math.max(0, Math.min(1, (x - 0.72) * 3.5)));
    return [r, g, b];
  }

  // Default Jet thermal ramp
  const r = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * x - 3)));
  const g = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * x - 2)));
  const b = Math.max(0, Math.min(1, 1.5 - Math.abs(4 * x - 1)));
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

/**
 * Compute continuous spatial salience field [0..1] for each pixel using
 * Gemini's detected anatomical attention regions combined with local image contrast.
 */
function computeAttentionField(
  width: number,
  height: number,
  imgPixels: Uint8ClampedArray,
  regions: AttentionRegion[],
  method: XaiMethodId,
  archOffsetSeed = 0,
): Float32Array {
  const field = new Float32Array(width * height);
  const effectiveRegions =
    regions.length > 0
      ? regions
      : [{ xNorm: 0.5, yNorm: 0.5, radiusNorm: 0.2, weight: 0.85, regionLabel: 'Central region' }];

  for (let y = 0; y < height; y++) {
    const ny = y / height;
    for (let x = 0; x < width; x++) {
      const nx = x / width;
      let val = 0;

      for (let i = 0; i < effectiveRegions.length; i++) {
        const r = effectiveRegions[i];
        const rx = r.xNorm + archOffsetSeed * 0.025 * (i % 2 === 0 ? 1 : -1);
        const ry = r.yNorm + archOffsetSeed * 0.02 * (i % 2 === 0 ? -1 : 1);
        const dx = nx - rx;
        const dy = ny - ry;
        const dist2 = dx * dx + dy * dy;

        let sigma = Math.max(0.06, r.radiusNorm);
        if (method === 'gradcam_pp') {
          sigma *= 0.72;
        } else if (method === 'scorecam') {
          sigma *= 1.15;
        }

        const gauss = Math.exp(-dist2 / (2 * sigma * sigma)) * r.weight;
        val = Math.max(val, gauss);
      }

      if (method === 'scorecam' || method === 'shap') {
        const idx = (y * width + x) * 4;
        const lum = (0.299 * imgPixels[idx] + 0.587 * imgPixels[idx + 1] + 0.114 * imgPixels[idx + 2]) / 255;
        const nextIdx = (y * width + Math.min(width - 1, x + 2)) * 4;
        const lumNext = (0.299 * imgPixels[nextIdx] + 0.587 * imgPixels[nextIdx + 1] + 0.114 * imgPixels[nextIdx + 2]) / 255;
        const edge = Math.min(1, Math.abs(lum - lumNext) * 4.5);
        val = val * (0.65 + 0.35 * (0.5 * lum + 0.5 * edge));
      }

      field[y * width + x] = Math.max(0, Math.min(1, val));
    }
  }
  return field;
}

export function renderXaiToCanvas(
  canvas: HTMLCanvasElement,
  sourceImg: HTMLImageElement,
  regions: AttentionRegion[],
  method: XaiMethodId,
  opacity: number,
  archOffsetSeed = 0,
  palette: HeatmapPalette = 'jet',
  highlightedRegionIdx: number | null = null,
): void {
  const size = 320;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(sourceImg, 0, 0, size, size);

  const baseData = ctx.getImageData(0, 0, size, size);
  const pixels = baseData.data;
  const field = computeAttentionField(size, size, pixels, regions, method, archOffsetSeed);
  const alpha = Math.max(0, Math.min(1, opacity));

  if (method === 'gradcam' || method === 'gradcam_pp' || method === 'scorecam') {
    for (let i = 0; i < size * size; i++) {
      const a = field[i];
      if (a < 0.08) continue;
      const [jr, jg, jb] = mapColorPalette(a, palette);
      const localAlpha = alpha * Math.min(1, (a - 0.08) / 0.65);
      const p = i * 4;
      pixels[p] = Math.round(pixels[p] * (1 - localAlpha) + jr * localAlpha);
      pixels[p + 1] = Math.round(pixels[p + 1] * (1 - localAlpha) + jg * localAlpha);
      pixels[p + 2] = Math.round(pixels[p + 2] * (1 - localAlpha) + jb * localAlpha);
    }
    ctx.putImageData(baseData, 0, 0);
  } else if (method === 'lime') {
    const grid = 12;
    const cellW = size / grid;
    const cellScores: Array<{ gx: number; gy: number; score: number }> = [];

    for (let gy = 0; gy < grid; gy++) {
      for (let gx = 0; gx < grid; gx++) {
        let sum = 0;
        let count = 0;
        const y0 = Math.floor(gy * cellW);
        const y1 = Math.floor((gy + 1) * cellW);
        const x0 = Math.floor(gx * cellW);
        const x1 = Math.floor((gx + 1) * cellW);
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            sum += field[y * size + x];
            count++;
          }
        }
        cellScores.push({ gx, gy, score: count > 0 ? sum / count : 0 });
      }
    }

    const sorted = [...cellScores].sort((a, b) => b.score - a.score);
    const topThreshold = Math.max(0.28, sorted[Math.min(14, sorted.length - 1)]?.score ?? 0.35);

    ctx.putImageData(baseData, 0, 0);
    for (const cell of cellScores) {
      const x0 = cell.gx * cellW;
      const y0 = cell.gy * cellW;
      if (cell.score >= topThreshold) {
        ctx.fillStyle = `rgba(16, 185, 129, ${(alpha * 0.45).toFixed(2)})`;
        ctx.fillRect(x0, y0, cellW, cellW);
        ctx.strokeStyle = `rgba(250, 204, 21, ${Math.min(1, alpha + 0.25).toFixed(2)})`;
        ctx.lineWidth = 1.8;
        ctx.strokeRect(x0 + 1, y0 + 1, cellW - 2, cellW - 2);
      } else {
        ctx.fillStyle = `rgba(15, 23, 42, ${(alpha * 0.42).toFixed(2)})`;
        ctx.fillRect(x0, y0, cellW, cellW);
      }
    }
  } else if (method === 'shap') {
    for (let i = 0; i < size * size; i++) {
      const val = field[i];
      const p = i * 4;
      const signed = (val - 0.35) * 1.54;
      if (Math.abs(signed) < 0.08) continue;
      const intensity = Math.min(1, Math.abs(signed)) * alpha;
      const [sr, sg, sb] = signed > 0 ? [239, 68, 68] : [13, 148, 136];
      pixels[p] = Math.round(pixels[p] * (1 - intensity) + sr * intensity);
      pixels[p + 1] = Math.round(pixels[p + 1] * (1 - intensity) + sg * intensity);
      pixels[p + 2] = Math.round(pixels[p + 2] * (1 - intensity) + sb * intensity);
    }
    ctx.putImageData(baseData, 0, 0);
  }

  // Optional interactive region targeting reticle when hovering/selecting an attention region
  if (highlightedRegionIdx !== null && regions[highlightedRegionIdx]) {
    const target = regions[highlightedRegionIdx];
    const cx = target.xNorm * size;
    const cy = target.yNorm * size;
    const rad = Math.max(22, target.radiusNorm * size);

    ctx.save();
    ctx.strokeStyle = '#2DD4BF';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy);
    ctx.lineTo(cx + 10, cy);
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx, cy + 10);
    ctx.stroke();
    ctx.restore();
  }
}
