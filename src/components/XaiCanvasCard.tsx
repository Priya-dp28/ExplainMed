import { useEffect, useRef, useState } from 'react';
import { HelpCircle, Maximize2 } from 'lucide-react';
import type { AttentionRegion, XaiMethodId } from '../types';
import { renderXaiToCanvas, type HeatmapPalette } from '../utils/xaiCanvas';
import { HeatmapSymbolIcon } from './MedicalIcons';

interface XaiCanvasCardProps {
  title: string;
  tooltip: string;
  imageSrc: string;
  regions: AttentionRegion[];
  method: XaiMethodId | 'original';
  opacity: number;
  palette?: HeatmapPalette;
  highlightedRegionIdx?: number | null;
  archOffsetSeed?: number;
  legendText?: string;
  delayMs?: number;
  onCanvasReady?: (dataUrl: string) => void;
  onInspect?: (title: string, dataUrl: string) => void;
}

export function XaiCanvasCard({
  title,
  tooltip,
  imageSrc,
  regions,
  method,
  opacity,
  palette = 'jet',
  highlightedRegionIdx = null,
  archOffsetSeed = 0,
  legendText,
  delayMs = 0,
  onCanvasReady,
  onInspect,
}: XaiCanvasCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showTip, setShowTip] = useState(false);
  const [renderedUrl, setRenderedUrl] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageSrc) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (method === 'original') {
        const size = 320;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, size, size);
          ctx.drawImage(img, 0, 0, size, size);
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
            ctx.restore();
          }
        }
      } else {
        renderXaiToCanvas(
          canvas,
          img,
          regions,
          method,
          opacity,
          archOffsetSeed,
          palette,
          highlightedRegionIdx,
        );
      }
      try {
        const url = canvas.toDataURL('image/png');
        setRenderedUrl(url);
        if (onCanvasReady) onCanvasReady(url);
      } catch {
        // ignore tainted canvas fallback
      }
    };
    img.src = imageSrc;
  }, [imageSrc, regions, method, opacity, palette, highlightedRegionIdx, archOffsetSeed, onCanvasReady]);

  return (
    <div
      style={{ animationDelay: `${delayMs}ms` }}
      className="group animate-fade-up flex flex-col rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden transition-all duration-300 hover:border-[#0D9488] dark:hover:border-teal-500 hover:shadow-md"
    >
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-[#E2E8F0] dark:border-slate-800 bg-[#CCFBF1]/60 dark:bg-slate-900/70">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E293B] dark:text-slate-100 whitespace-nowrap">
          <HeatmapSymbolIcon method={method} className="w-4 h-4 text-[#115E59] dark:text-teal-400 shrink-0" />
          <span>{title}</span>
        </span>
        <div className="flex items-center gap-1 relative">
          {onInspect && renderedUrl && (
            <button
              type="button"
              onClick={() => onInspect(title, renderedUrl)}
              aria-label={`Inspect ${title}`}
              className="text-[#64748B] dark:text-slate-400 hover:text-[#115E59] dark:hover:text-teal-400 transition-colors p-0.5 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowTip((v) => !v)}
            onMouseEnter={() => setShowTip(true)}
            onMouseLeave={() => setShowTip(false)}
            aria-label={`About ${title}`}
            className="text-[#64748B] dark:text-slate-400 hover:text-[#115E59] dark:hover:text-teal-400 transition-colors p-0.5 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>
          {showTip && (
            <div className="animate-fade-in absolute right-0 top-6 z-20 w-60 rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 p-3 text-sm text-[#1E293B] dark:text-slate-200 shadow-lg leading-snug">
              {tooltip}
            </div>
          )}
        </div>
      </div>

      <div
        onClick={() => onInspect && renderedUrl && onInspect(title, renderedUrl)}
        className="relative aspect-square w-full bg-[#091D1B] flex items-center justify-center overflow-hidden cursor-zoom-in"
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>

      {legendText && (
        <div className="px-3 py-2 text-xs font-mono text-[#64748B] dark:text-slate-400 border-t border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/40">
          {legendText}
        </div>
      )}
    </div>
  );
}
