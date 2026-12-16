import type { SVGProps } from 'react';

/**
 * Custom Medical AI Shield emblem combining a clinical shield,
 * stylized bronchial lungs, and an inspecting magnifying glass.
 */
export function MedicalAiShieldIcon({ className = 'w-7 h-7', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true" {...props}>
      {/* Protective Shield */}
      <path
        d="M24 4L8 10.5V22.5C8 33.1 14.8 41.9 24 44.5C33.2 41.9 40 33.1 40 22.5V10.5L24 4Z"
        fill="currentColor"
        fillOpacity="0.14"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Trachea & Bronchial Tree */}
      <path
        d="M23 12V19M23 19L18.5 22.5M23 19L27.5 22.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Left Lung Lobe */}
      <path
        d="M20.2 19.5C16.2 19.8 14 23.2 14 27.5C14 30.8 15.8 33 18.8 33C20.3 33 21 31.8 21 30V21.5"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right Lung Lobe (partially behind magnifying glass) */}
      <path
        d="M25.8 19.5C29.4 19.8 31.5 22.5 31.8 26"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {/* AI Inspection Magnifying Glass */}
      <circle
        cx="31.5"
        cy="31"
        r="5.5"
        fill="#0D9488"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="2.1"
      />
      <path
        d="M35.6 35.1L40.5 40"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* Inner AI Crosshair */}
      <path
        d="M31.5 28.8V33.2M29.3 31H33.7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** X-ray thoracic lungs & rib frame icon */
export function XrayLungsIcon({ className = 'w-4 h-4', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 6.5V10.5M12 10.5L9.5 12.2M12 10.5L14.5 12.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d="M10.2 11.2C7.8 11.4 6.5 13.2 6.5 15.5C6.5 17 7.4 17.8 9 17.8C10 17.8 10.4 17.2 10.4 16.2V11.2ZM13.8 11.2C16.2 11.4 17.5 13.2 17.5 15.5C17.5 17 16.6 17.8 15 17.8C14 17.8 13.6 17.2 13.6 16.2V11.2Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** MRI axial brain cross-section icon */
export function MriBrainIcon({ className = 'w-4 h-4', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <ellipse cx="12" cy="12" rx="7.5" ry="9" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 4.5V19.5" stroke="currentColor" strokeWidth="1.3" strokeDasharray="2 1.5" />
      <path
        d="M8.5 8.5C9.8 8.5 10.2 10 9 11C8 11.8 8.2 14.5 9.8 15.2M15.5 8.5C14.2 8.5 13.8 10 15 11C16 11.8 15.8 14.5 14.2 15.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** CT Scan gantry ring + axial slice icon */
export function CtScanSliceIcon({ className = 'w-4 h-4', ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true" {...props}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <path d="M12 3V5.5M12 18.5V21M3 12H5.5M18.5 12H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Heatmap Recognition Symbols for each XAI view */
export function HeatmapSymbolIcon({
  method,
  className = 'w-4 h-4',
}: {
  method: 'original' | 'gradcam' | 'gradcam_pp' | 'scorecam' | 'lime' | 'shap';
  className?: string;
}) {
  if (method === 'original') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <rect x="7.5" y="7.5" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      </svg>
    );
  }
  if (method === 'gradcam') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="12" r="5.5" fill="#EF4444" fillOpacity="0.22" stroke="#EF4444" strokeWidth="1.4" />
        <circle cx="12" cy="12" r="2.6" fill="#F59E0B" stroke="#EF4444" strokeWidth="1.2" />
      </svg>
    );
  }
  if (method === 'gradcam_pp') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="9.5" cy="10" r="2.6" fill="#EF4444" fillOpacity="0.75" />
        <circle cx="15" cy="14" r="2.3" fill="#F59E0B" fillOpacity="0.85" />
        <path d="M9.5 6.5V13.5M6 10H13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (method === 'scorecam') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="1.6" />
        <path d="M6.5 14.5L9.5 11L12.5 13L17.5 8" stroke="#0D9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="17.5" cy="8" r="1.6" fill="#EF4444" />
      </svg>
    );
  }
  if (method === 'lime') {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="1.6" />
        <path d="M9.5 3.5V20.5M14.5 3.5V20.5M3.5 9.5H20.5M3.5 14.5H20.5" stroke="currentColor" strokeWidth="1.3" />
        <rect x="9.5" y="9.5" width="5" height="5" fill="#10B981" fillOpacity="0.55" />
      </svg>
    );
  }
  // SHAP
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="1.6" />
      <rect x="6.5" y="7" width="4.5" height="10" rx="1" fill="#EF4444" fillOpacity="0.8" />
      <rect x="13" y="9" width="4.5" height="8" rx="1" fill="#0D9488" fillOpacity="0.8" />
    </svg>
  );
}
