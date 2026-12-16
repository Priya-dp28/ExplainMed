import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Contrast,
  Crosshair,
  Download,
  FileImage,
  GitCompare,
  Globe,
  Layers,
  LogOut,
  Menu,
  Moon,
  Palette,
  RefreshCw,
  RotateCcw,
  ScanSearch,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LoginPage } from './components/LoginPage';
import {
  CtScanSliceIcon,
  HeatmapSymbolIcon,
  MedicalAiShieldIcon,
  MriBrainIcon,
  XrayLungsIcon,
} from './components/MedicalIcons';
import { MetricsDashboard } from './components/MetricsDashboard';
import { XaiCanvasCard } from './components/XaiCanvasCard';
import { MODALITY_OPTIONS, SAMPLE_GALLERY, XAI_TOOLTIPS } from './data/explainMedData';
import {
  auth,
  fetchUserAnalysisLogs,
  recordAnalysisLog,
  signOutUser,
  syncUserProfile,
  type SessionLogItem,
} from './firebase';
import { LANGUAGE_OPTIONS, UI_TRANSLATIONS, type LanguageCode } from './i18n/translations';
import type { AnalysisResult, ModalityId, XaiMethodId } from './types';
import { isDicomBuffer, parseDicomToDataUrl } from './utils/dicomParser';
import { exportExplainMedPdf } from './utils/pdfExport';
import type { HeatmapPalette } from './utils/xaiCanvas';

type ActiveTab = 'analyze' | 'compare' | 'metrics' | 'how';

async function imageUrlToBase64(url: string): Promise<{ base64: string; mimeType: string; dataUrl: string }> {
  if (url.startsWith('data:')) {
    const [header, b64] = url.split(',');
    const mimeMatch = header.match(/data:([^;]+);/);
    return {
      base64: b64 || '',
      mimeType: mimeMatch?.[1] || 'image/png',
      dataUrl: url,
    };
  }
  const resp = await fetch(url);
  const blob = await resp.blob();
  const dataUrl: string = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
  const [, b64] = dataUrl.split(',');
  return {
    base64: b64 || '',
    mimeType: blob.type || 'image/jpeg',
    dataUrl,
  };
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = window.localStorage.getItem('explainmed_lang') as LanguageCode | null;
      return saved && saved in UI_TRANSLATIONS ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [sessionLogs, setSessionLogs] = useState<SessionLogItem[]>([]);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>('analyze');
  const [modality, setModality] = useState<ModalityId>('xray');
  const [selectedImageUrl, setSelectedImageUrl] = useState<string>(SAMPLE_GALLERY[0].imageUrl);
  const [selectedImageName, setSelectedImageName] = useState<string>(SAMPLE_GALLERY[0].title);
  const [isDragging, setIsDragging] = useState(false);

  // Interactive radiology preview controls
  const [previewContrast, setPreviewContrast] = useState<number>(100);
  const [previewBrightness, setPreviewBrightness] = useState<number>(100);
  const [previewZoom, setPreviewZoom] = useState<number>(1);
  const [invertPolarity, setInvertPolarity] = useState<boolean>(false);
  const [crosshair, setCrosshair] = useState<{ x: string; y: string } | null>(null);

  // Interactive XAI controls
  const [camToggle, setCamToggle] = useState<'gradcam_pp' | 'scorecam'>('gradcam_pp');
  const [opacity, setOpacity] = useState<number>(0.55);
  const [heatmapPalette, setHeatmapPalette] = useState<HeatmapPalette>('jet');
  const [highlightedRegionIdx, setHighlightedRegionIdx] = useState<number | null>(null);
  const [pdfMethod, setPdfMethod] = useState<XaiMethodId>('gradcam');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const [origCanvasUrl, setOrigCanvasUrl] = useState<string>('');
  const [gradcamCanvasUrl, setGradcamCanvasUrl] = useState<string>('');
  const [inspectedCard, setInspectedCard] = useState<{ title: string; url: string } | null>(null);
  const [swipeSplit, setSwipeSplit] = useState<number>(55);

  const t = UI_TRANSLATIONS[language];
  const activeLangSpec = LANGUAGE_OPTIONS.find((l) => l.code === language) || LANGUAGE_OPTIONS[0];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem('explainmed_lang', language);
    } catch {
      // ignore storage availability errors
    }
  }, [language]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          await syncUserProfile(nextUser);
          const logs = await fetchUserAnalysisLogs(nextUser.uid);
          setSessionLogs(logs);
        } catch (err) {
          console.error('Session profile sync warning:', err);
        }
      } else {
        setSessionLogs([]);
        setResult(null);
      }
    });
    return unsub;
  }, []);

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    setResult(null);
    setHighlightedRegionIdx(null);

    if (file.size > 12 * 1024 * 1024) {
      setError('File exceeds 12 MB limit. Please upload a smaller medical image.');
      return;
    }

    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.dcm') || file.type === 'application/dicom') {
        const buffer = await file.arrayBuffer();
        if (!isDicomBuffer(buffer)) {
          setError('Invalid DICOM file (missing DICM Part-10 header).');
          return;
        }
        const decoded = parseDicomToDataUrl(buffer);
        setSelectedImageUrl(decoded.dataUrl);
        setSelectedImageName(`${file.name} (${decoded.width}x${decoded.height} DICOM)`);
        if (decoded.modalityHint?.includes('MR')) setModality('mri');
        else if (decoded.modalityHint?.includes('CT')) setModality('ct_scan');
        else if (decoded.modalityHint?.includes('CR') || decoded.modalityHint?.includes('DX')) setModality('xray');
        return;
      }

      if (!file.type.startsWith('image/')) {
        setError('Unsupported file format. Upload a JPG, PNG, or DICOM (.dcm) scan.');
        return;
      }

      const dataUrl: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      setSelectedImageUrl(dataUrl);
      setSelectedImageName(file.name);
    } catch (err: any) {
      setError(err?.message || 'Unable to decode uploaded medical file.');
    }
  }, []);

  const runAnalysis = async () => {
    if (!selectedImageUrl || !user) return;
    setLoading(true);
    setError(null);
    setHighlightedRegionIdx(null);

    try {
      const idToken = await user.getIdToken();
      const { base64, mimeType } = await imageUrlToBase64(selectedImageUrl);
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          modality,
          language,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Analysis request failed.');
      }
      const parsed = data as AnalysisResult;
      setResult(parsed);

      try {
        await recordAnalysisLog(
          user.uid,
          modality,
          parsed.predictedClass,
          parsed.confidence,
          parsed.simulated,
        );
        const logs = await fetchUserAnalysisLogs(user.uid);
        setSessionLogs(logs);
      } catch (logErr) {
        console.warn('Could not save session metadata log:', logErr);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to run analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPdf = () => {
    if (!result) return;
    const orig = origCanvasUrl || selectedImageUrl;
    const overlay = gradcamCanvasUrl || orig;
    exportExplainMedPdf(result, orig, overlay, pdfMethod);
  };

  const handlePreviewMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setCrosshair({ x: nx.toFixed(2), y: ny.toFixed(2) });
  };

  const renderModalityIcon = (id: ModalityId, cls = 'w-4 h-4 shrink-0') => {
    if (id === 'xray') return <XrayLungsIcon className={cls} />;
    if (id === 'mri') return <MriBrainIcon className={cls} />;
    return <CtScanSliceIcon className={cls} />;
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#07090E] clinical-grid-bg text-[#1E293B] dark:text-slate-300">
        <div className="text-center space-y-3 animate-fade-in">
          <div className="w-12 h-12 mx-auto rounded-lg bg-[#CCFBF1] border border-[#99F6E4] flex items-center justify-center text-[#115E59]">
            <MedicalAiShieldIcon className="w-8 h-8 animate-pulse" />
          </div>
          <p className="text-sm font-mono">Initializing ExplainMed Workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginPage
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        language={language}
        onChangeLanguage={setLanguage}
      />
    );
  }

  const activeModalitySpec = MODALITY_OPTIONS.find((m) => m.id === modality)!;
  const workflowStep = result ? 5 : loading ? 3 : selectedImageUrl ? 2 : 1;
  const progressPct = Math.round(((workflowStep - 1) / 4) * 100);
  const previewFilter = `contrast(${previewContrast}%) brightness(${previewBrightness}%) ${invertPolarity ? 'invert(1)' : ''}`;

  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof ScanSearch }> = [
    { id: 'analyze', label: t.navAnalyze, icon: ScanSearch },
    { id: 'compare', label: t.navCompare, icon: GitCompare },
    { id: 'metrics', label: t.navMetrics, icon: BarChart3 },
    { id: 'how', label: t.navHow, icon: BookOpen },
  ];

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#07090E] text-[#1E293B] dark:text-slate-100 transition-colors">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#115E59]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Primary Deep Teal Sidebar (#115E59) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen bg-[#115E59] text-white border-r border-[#0F524E] flex flex-col justify-between transition-all duration-300 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${sidebarCollapsed ? 'lg:w-20' : 'w-64'}`}
      >
        <div className="p-4 space-y-6 overflow-y-auto">
          {/* Brand Lockup with Custom Medical AI Shield (Lungs + Magnifying Glass) */}
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#1E756F]">
            <button
              type="button"
              onClick={() => {
                setActiveTab('analyze');
                setSidebarOpen(false);
              }}
              className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
            >
              <div className="w-10 h-10 rounded-lg bg-[#0D9488] border border-[#5EEAD4]/40 flex items-center justify-center text-[#CCFBF1] shrink-0 shadow-sm">
                <MedicalAiShieldIcon className="w-7 h-7" />
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <span className="block text-lg font-bold tracking-tight text-white leading-tight truncate">
                    ExplainMed
                  </span>
                  <span className="block text-xs font-mono text-[#CCFBF1] truncate">
                    Medical XAI Shield
                  </span>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:inline-flex p-1.5 rounded-md text-[#CCFBF1] hover:bg-[#0D9488] hover:text-white transition-colors cursor-pointer"
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation drawer"
              className="lg:hidden p-1.5 rounded-md text-[#CCFBF1] hover:bg-[#0D9488] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Primary Navigation */}
          <div className="space-y-1.5">
            {!sidebarCollapsed && (
              <div className="px-2 text-xs font-mono uppercase tracking-wider text-[#CCFBF1]/85">
                Workspace
              </div>
            )}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                    title={item.label}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer ${
                      active
                        ? 'bg-[#0D9488] text-white shadow-sm'
                        : 'text-slate-100 hover:bg-[#0F524E] hover:text-white'
                    } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Quick Modality Switcher */}
          <div className="space-y-1.5 pt-2 border-t border-[#1E756F]">
            {!sidebarCollapsed && (
              <div className="px-2 text-xs font-mono uppercase tracking-wider text-[#CCFBF1]/85">
                {t.imagingModality}
              </div>
            )}
            <div className="space-y-1">
              {MODALITY_OPTIONS.map((opt) => {
                const active = modality === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setModality(opt.id);
                      setResult(null);
                      setHighlightedRegionIdx(null);
                      setActiveTab('analyze');
                      setSidebarOpen(false);
                    }}
                    title={opt.label}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0D9488]/40 text-[#CCFBF1] border border-[#5EEAD4]/50 font-semibold'
                        : 'text-slate-100/85 hover:bg-[#0F524E] hover:text-white border border-transparent'
                    } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
                  >
                    {renderModalityIcon(opt.id, 'w-4 h-4 text-[#CCFBF1] shrink-0')}
                    {!sidebarCollapsed && <span className="truncate">{opt.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Language & Display Preferences */}
          {!sidebarCollapsed && (
            <div className="space-y-2.5 pt-2 border-t border-[#1E756F]">
              <div className="px-2 text-xs font-mono uppercase tracking-wider text-[#CCFBF1]/85">
                {t.understandIn}
              </div>
              <label className="flex items-center gap-2 rounded-lg border border-[#1E756F] bg-[#0D4F4B] px-2.5 py-2 text-sm text-white">
                <Globe className="w-4 h-4 text-[#CCFBF1] shrink-0" />
                <select
                  aria-label="Language for interface and explanation"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="w-full bg-transparent text-sm font-medium text-white outline-none cursor-pointer"
                >
                  {LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code} className="bg-[#115E59] text-white">
                      {opt.nativeLabel} ({opt.label})
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-[#1E756F] bg-[#0D4F4B] text-sm text-slate-100 hover:bg-[#0D9488] transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  {darkMode ? <Sun className="w-4 h-4 text-[#CCFBF1]" /> : <Moon className="w-4 h-4 text-[#CCFBF1]" />}
                  {darkMode ? 'Light Clinical Mode' : 'Dark Radiology Mode'}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Bottom User Profile & Sign Out */}
        <div className="p-4 border-t border-[#1E756F] space-y-2.5 bg-[#0C4542]">
          {!sidebarCollapsed && (
            <div className="text-xs text-[#CCFBF1] truncate">
              {user.displayName || user.email}
            </div>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            title="Sign Out"
            className={`w-full inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-[#1E756F] bg-[#115E59] text-sm text-white hover:bg-red-600/85 hover:border-red-500 transition-colors cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-2' : 'justify-center'
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Background (#F8FAFC) */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#F8FAFC] dark:bg-[#07090E] clinical-grid-bg">
        {/* Top Clinical Header (White #FFFFFF) */}
        <header className="sticky top-0 z-30 border-b border-[#E2E8F0] dark:border-slate-800 bg-white/95 dark:bg-[#0B0E17]/95 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation sidebar"
                className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] bg-[#CCFBF1] text-[#115E59] cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2.5 min-w-0">
                {renderModalityIcon(modality, 'w-5 h-5 text-[#0D9488] dark:text-teal-400 shrink-0')}
                <div className="min-w-0">
                  <div className="text-base font-bold text-[#1E293B] dark:text-white truncate">
                    {navItems.find((n) => n.id === activeTab)?.label} · {activeModalitySpec.label}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-slate-400 truncate">
                    {t.disclaimer} · {t.inSessionNotice}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                aria-label="Toggle dark mode"
                className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-2 text-sm rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-[#CCFBF1] dark:bg-slate-800 text-[#115E59] dark:text-slate-200 cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleExportPdf}
                disabled={!result}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#115E59] hover:bg-[#0D9488] active:scale-[0.98] disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                <Download className="w-4 h-4" />
                {t.exportPdf}
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Light Teal (#CCFBF1) 5-Step Clinical Workflow Stepper */}
          {activeTab === 'analyze' && (
            <div className="animate-fade-up rounded-lg border border-[#99F6E4] dark:border-slate-800 bg-[#CCFBF1] dark:bg-slate-900 px-5 py-3.5 space-y-2.5">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {t.steps.map((label, idx) => {
                  const stepNum = idx + 1;
                  const completed = workflowStep >= stepNum;
                  const active = workflowStep === stepNum;
                  return (
                    <div key={label} className="flex items-center gap-2.5">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-semibold shrink-0 transition-all duration-300 ${
                          completed
                            ? 'bg-[#115E59] dark:bg-teal-500 text-white shadow-xs'
                            : 'bg-white dark:bg-slate-800 text-[#64748B] dark:text-slate-400 border border-[#99F6E4] dark:border-slate-700'
                        } ${active && loading ? 'animate-pulse' : ''}`}
                      >
                        {completed && stepNum < workflowStep ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          stepNum
                        )}
                      </div>
                      <span
                        className={`text-sm font-medium truncate transition-colors ${
                          completed
                            ? 'text-[#1E293B] dark:text-white'
                            : 'text-[#64748B] dark:text-slate-500'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/85 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-[#0D9488] dark:bg-teal-400 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {activeTab === 'analyze' && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Calibration & Input Card (White #FFFFFF) */}
                <section className="animate-fade-up lg:col-span-5 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5 shadow-xs">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[#CCFBF1] dark:bg-teal-950/50 border border-[#99F6E4] dark:border-teal-800/60 flex items-center justify-center text-[#115E59] dark:text-teal-400 shrink-0">
                      <MedicalAiShieldIcon className="w-6 h-6" />
                    </div>
                    <div>
                      <h1 className="text-xl font-bold text-[#1E293B] dark:text-white [text-wrap:balance]">
                        {t.workspaceTitle}
                      </h1>
                      <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1 leading-relaxed">
                        {t.workspaceSubtitle}
                      </p>
                    </div>
                  </div>

                  {/* Modality Selector: X-ray, MRI, CT Scan with Medical Icons */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-[#1E293B] dark:text-slate-300">
                      {t.imagingModality}
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#CCFBF1] dark:bg-slate-800 border border-[#99F6E4] dark:border-slate-700">
                      {MODALITY_OPTIONS.map((opt) => {
                        const active = modality === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setModality(opt.id);
                              setResult(null);
                              setHighlightedRegionIdx(null);
                            }}
                            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-sm font-medium rounded-md transition-all duration-200 whitespace-nowrap cursor-pointer ${
                              active
                                ? 'bg-[#115E59] text-white shadow-sm'
                                : 'text-[#1E293B] dark:text-slate-300 hover:bg-white/75 dark:hover:bg-slate-700'
                            }`}
                          >
                            {renderModalityIcon(opt.id, 'w-4 h-4 shrink-0')}
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="text-xs font-mono text-[#0D9488] dark:text-teal-400">
                      {activeModalitySpec.classes.join(' · ')}
                    </div>
                  </div>

                  {/* Drag & Drop Uploader */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleFile(file);
                    }}
                    className={`rounded-lg border-2 border-dashed p-5 text-center transition-all duration-200 ${
                      isDragging
                        ? 'border-[#0D9488] bg-[#CCFBF1]/70 dark:bg-teal-950/30 scale-[1.01]'
                        : 'border-[#CBD5E1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-950/40 hover:border-[#0D9488]'
                    }`}
                  >
                    <Upload className="w-6 h-6 mx-auto text-[#0D9488] dark:text-teal-400 mb-2" />
                    <p className="text-sm font-medium text-[#1E293B] dark:text-slate-200">
                      {t.uploadPrompt}
                    </p>
                    <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1 truncate">
                      {selectedImageName}
                    </p>
                    <label className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 hover:bg-[#CCFBF1]/60 dark:hover:bg-slate-700 cursor-pointer transition-colors">
                      <FileImage className="w-4 h-4 text-[#0D9488] dark:text-teal-400" />
                      {t.browseFile}
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.dcm,image/jpeg,image/png,application/dicom"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFile(file);
                        }}
                      />
                    </label>
                  </div>

                  {/* Sample Image Gallery */}
                  <div className="space-y-2">
                    <div className="text-sm font-semibold text-[#1E293B] dark:text-slate-300">
                      {t.sampleGallery}
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      {SAMPLE_GALLERY.map((sample) => {
                        const active = selectedImageUrl === sample.imageUrl;
                        return (
                          <button
                            key={sample.id}
                            type="button"
                            onClick={() => {
                              setSelectedImageUrl(sample.imageUrl);
                              setSelectedImageName(sample.title);
                              setModality(sample.modality);
                              setResult(null);
                              setHighlightedRegionIdx(null);
                              setError(null);
                            }}
                            className={`group text-left rounded-lg border overflow-hidden transition-all duration-200 cursor-pointer ${
                              active
                                ? 'border-[#0D9488] dark:border-teal-400 ring-2 ring-[#0D9488]/25 -translate-y-0.5'
                                : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#0D9488]/60 hover:-translate-y-0.5'
                            }`}
                          >
                            <div className="aspect-square w-full bg-[#091D1B] overflow-hidden">
                              <img
                                src={sample.imageUrl}
                                alt={sample.title}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                            <div className={`p-2.5 ${active ? 'bg-[#CCFBF1]/70 dark:bg-slate-800' : 'bg-white dark:bg-slate-900'}`}>
                              <div className="text-xs font-semibold text-[#1E293B] dark:text-slate-100 truncate inline-flex items-center gap-1">
                                {renderModalityIcon(sample.modality, 'w-3.5 h-3.5 text-[#0D9488] dark:text-teal-400 shrink-0')}
                                <span>{sample.modalityLabel}</span>
                              </div>
                              <div className="text-xs text-[#64748B] dark:text-slate-400 truncate mt-0.5">
                                {sample.title}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Language Selector for Understanding (16 Languages) */}
                  <div className="space-y-2.5 rounded-lg border border-[#99F6E4] dark:border-slate-800 bg-[#CCFBF1]/55 dark:bg-slate-950/50 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#1E293B] dark:text-slate-300 inline-flex items-center gap-1.5">
                        <Globe className="w-4 h-4 text-[#0D9488] dark:text-teal-400" />
                        {t.understandIn} ({LANGUAGE_OPTIONS.length})
                      </span>
                      <span className="text-xs font-mono text-[#115E59] dark:text-teal-400 font-semibold">
                        {activeLangSpec.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {LANGUAGE_OPTIONS.map((opt) => {
                        const active = language === opt.code;
                        return (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() => setLanguage(opt.code)}
                            title={`${opt.nativeLabel} (${opt.label})`}
                            className={`px-2 py-2 text-xs rounded-md border transition-all duration-150 cursor-pointer truncate ${
                              active
                                ? 'border-[#115E59] dark:border-teal-400 bg-[#115E59] dark:bg-teal-500 text-white font-semibold shadow-xs'
                                : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#1E293B] dark:text-slate-200 hover:border-[#0D9488]'
                            }`}
                          >
                            {opt.nativeLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={runAnalysis}
                    disabled={loading || !selectedImageUrl}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#115E59] hover:bg-[#0D9488] active:scale-[0.99] disabled:bg-slate-400 text-white text-base font-semibold transition-all duration-200 cursor-pointer shadow-sm"
                  >
                    <ScanSearch className="w-4 h-4" />
                    {loading ? t.analyzing : t.runAnalysis}
                  </button>

                  {error && (
                    <div className="animate-fade-in rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 text-sm text-red-700 dark:text-red-300 space-y-2">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                      <button
                        type="button"
                        onClick={runAnalysis}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Retry Analysis
                      </button>
                    </div>
                  )}

                  {sessionLogs.length > 0 && (
                    <div className="pt-3 border-t border-[#E2E8F0] dark:border-slate-800 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#64748B] dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5 text-[#0D9488] dark:text-teal-400" />
                        <span>Recent Session Logs (Metadata Only)</span>
                      </div>
                      <div className="space-y-1.5">
                        {sessionLogs.slice(0, 3).map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between text-xs px-2.5 py-2 rounded bg-[#F8FAFC] dark:bg-slate-950/60 border border-[#E2E8F0] dark:border-slate-800"
                          >
                            <span className="font-medium text-[#1E293B] dark:text-slate-200">
                              {item.modality === 'xray' ? 'X-ray' : item.modality === 'mri' ? 'MRI' : 'CT Scan'} · {item.predictedClass}
                            </span>
                            <span className="font-mono tabular-nums text-[#0D9488] dark:text-slate-400">
                              {(item.confidence * 100).toFixed(0)}% · {item.createdAtText}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                {/* Right Radiology Stage: Interactive Viewer + Prediction + Multilingual Explanation */}
                <section
                  className="animate-fade-up lg:col-span-7 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5 shadow-xs"
                  style={{ animationDelay: '70ms' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] dark:border-slate-800 pb-3">
                    <div>
                      <h2 className="text-lg font-semibold text-[#1E293B] dark:text-white flex items-center gap-2">
                        {renderModalityIcon(modality, 'w-5 h-5 text-[#0D9488] dark:text-teal-400')}
                        <span>{t.predictionHeader}</span>
                      </h2>
                      <p className="text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
                        {result
                          ? `Simulated via ${result.simulationSource} · ${result.modalityLabel}`
                          : `${activeModalitySpec.label} · ${selectedImageName}`}
                      </p>
                    </div>
                    {result && (
                      <span className="px-2.5 py-1 rounded bg-[#CCFBF1] dark:bg-slate-800 border border-[#99F6E4] dark:border-slate-700 text-xs font-mono text-[#115E59] dark:text-amber-400 font-semibold">
                        Simulated Output
                      </span>
                    )}
                  </div>

                  {loading && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center py-4 animate-fade-in">
                      <div className="relative aspect-square max-w-[280px] mx-auto w-full rounded-lg overflow-hidden border border-[#0D9488]/50 bg-[#091D1B]">
                        <img
                          src={selectedImageUrl}
                          alt={selectedImageName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain opacity-85"
                          style={{ filter: previewFilter, transform: `scale(${previewZoom})` }}
                        />
                        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-teal-400/35 to-transparent border-b border-teal-400 animate-scan-sweep" />
                      </div>
                      <div className="space-y-3">
                        <div className="text-sm font-mono text-[#0D9488] dark:text-teal-400">
                          {t.analyzing} ({activeModalitySpec.label} · {activeLangSpec.nativeLabel})
                        </div>
                        <div className="h-4 w-3/4 rounded bg-[#CCFBF1] dark:bg-slate-800 animate-pulse" />
                        <div className="h-24 w-full rounded bg-[#F8FAFC] dark:bg-slate-800/70 animate-pulse" />
                        <div className="h-14 w-full rounded bg-[#F8FAFC] dark:bg-slate-800/70 animate-pulse" />
                      </div>
                    </div>
                  )}

                  {!loading && !result && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center py-2 animate-fade-in">
                      {/* Interactive Crosshair & Zoom Radiology Preview */}
                      <div className="md:col-span-6 space-y-2.5">
                        <div
                          onMouseMove={handlePreviewMouseMove}
                          onMouseLeave={() => setCrosshair(null)}
                          className="relative aspect-square w-full rounded-lg overflow-hidden border border-[#E2E8F0] dark:border-slate-800 bg-[#091D1B] cursor-crosshair"
                        >
                          <img
                            src={selectedImageUrl}
                            alt={selectedImageName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain transition-transform duration-200 ease-out"
                            style={{
                              filter: previewFilter,
                              transform: `scale(${previewZoom})`,
                            }}
                          />
                          <div className="pointer-events-none absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#115E59]/85 border border-[#0D9488] text-xs font-mono text-[#CCFBF1]">
                            {previewZoom.toFixed(1)}x {invertPolarity ? '· INV' : ''}
                          </div>
                          {crosshair && (
                            <div className="pointer-events-none absolute top-2 left-2 px-2 py-1 rounded bg-[#115E59]/90 border border-[#0D9488] text-xs font-mono tabular-nums text-[#CCFBF1]">
                              X:{crosshair.x} · Y:{crosshair.y}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Light Teal Interactive Window/Level, Zoom & Polarity Panel */}
                      <div className="md:col-span-6 space-y-4">
                        <div className="space-y-1.5">
                          <div className="text-base font-semibold text-[#1E293B] dark:text-white">
                            {activeModalitySpec.label} Interactive Radiology Viewer
                          </div>
                          <p className="text-sm text-[#64748B] dark:text-slate-300 leading-relaxed">
                            Zoom, invert radiograph polarity, or tune window contrast before clicking <strong>{t.runAnalysis}</strong> to generate heatmaps and an explanation in <strong>{activeLangSpec.nativeLabel}</strong>.
                          </p>
                        </div>

                        <div className="rounded-lg border border-[#99F6E4] dark:border-slate-800 bg-[#CCFBF1]/65 dark:bg-slate-950/50 p-3.5 space-y-3">
                          <div className="flex items-center justify-between text-sm font-semibold text-[#1E293B] dark:text-slate-200">
                            <span className="inline-flex items-center gap-1.5">
                              <SlidersHorizontal className="w-4 h-4 text-[#115E59] dark:text-teal-400" />
                              Radiology Calibration Tools
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setPreviewContrast(100);
                                setPreviewBrightness(100);
                                setPreviewZoom(1);
                                setInvertPolarity(false);
                              }}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#115E59] dark:text-teal-400 hover:underline cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Reset
                            </button>
                          </div>

                          {/* Zoom & Invert Polarity Row */}
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setPreviewZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                              disabled={previewZoom <= 1}
                              aria-label="Zoom out scan"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-xs font-medium text-[#1E293B] dark:text-slate-200 disabled:opacity-50 cursor-pointer"
                            >
                              <ZoomOut className="w-3.5 h-3.5 text-[#115E59]" />
                            </button>
                            <span className="text-xs font-mono tabular-nums text-[#1E293B] dark:text-slate-300 min-w-[40px] text-center">
                              {previewZoom.toFixed(1)}x
                            </span>
                            <button
                              type="button"
                              onClick={() => setPreviewZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                              disabled={previewZoom >= 2.5}
                              aria-label="Zoom in scan"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 text-xs font-medium text-[#1E293B] dark:text-slate-200 disabled:opacity-50 cursor-pointer"
                            >
                              <ZoomIn className="w-3.5 h-3.5 text-[#115E59]" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setInvertPolarity((v) => !v)}
                              className={`ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                                invertPolarity
                                  ? 'bg-[#115E59] border-[#115E59] text-white'
                                  : 'bg-white dark:bg-slate-800 border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200'
                              }`}
                            >
                              <Contrast className="w-3.5 h-3.5" />
                              Invert Polarity
                            </button>
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-xs font-mono tabular-nums text-[#64748B] dark:text-slate-400">
                              <span>Contrast</span>
                              <span>{previewContrast}%</span>
                            </div>
                            <input
                              type="range"
                              min={70}
                              max={180}
                              value={previewContrast}
                              onChange={(e) => setPreviewContrast(Number(e.target.value))}
                              className="w-full accent-[#0D9488] cursor-pointer"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between text-xs font-mono tabular-nums text-[#64748B] dark:text-slate-400">
                              <span>Brightness</span>
                              <span>{previewBrightness}%</span>
                            </div>
                            <input
                              type="range"
                              min={70}
                              max={150}
                              value={previewBrightness}
                              onChange={(e) => setPreviewBrightness(Number(e.target.value))}
                              className="w-full accent-[#0D9488] cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {!loading && result && (
                    <div className="space-y-5 animate-scale-in">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="rounded-lg border border-[#99F6E4] dark:border-slate-800 bg-[#CCFBF1]/65 dark:bg-slate-950/50 p-4">
                          <div className="text-sm font-medium text-[#64748B] dark:text-slate-400">
                            {t.predictedClass}
                          </div>
                          <div className="mt-1 text-3xl font-bold text-[#115E59] dark:text-teal-400">
                            {result.predictedClass}
                          </div>
                        </div>
                        <div className="rounded-lg border border-[#99F6E4] dark:border-slate-800 bg-[#CCFBF1]/65 dark:bg-slate-950/50 p-4 space-y-2">
                          <div className="text-sm font-medium text-[#64748B] dark:text-slate-400">
                            {t.confidenceScore}
                          </div>
                          <div className="text-3xl font-bold font-mono tabular-nums text-[#1E293B] dark:text-white">
                            {(result.confidence * 100).toFixed(1)}%
                          </div>
                          <div className="h-2 w-full rounded-full bg-white dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-[#0D9488] dark:bg-teal-400 rounded-full transition-all duration-700"
                              style={{ width: `${Math.round(result.confidence * 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="text-sm font-semibold text-[#1E293B] dark:text-slate-300 mb-2">
                          {t.classDistribution}
                        </div>
                        <div className="h-44 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={result.probabilities.map((p) => ({
                                name: p.label,
                                pct: Number((p.probability * 100).toFixed(1)),
                              }))}
                              layout="vertical"
                              margin={{ top: 4, right: 24, left: 16, bottom: 4 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                              <XAxis type="number" domain={[0, 100]} unit="%" stroke="#64748B" fontSize={12} />
                              <YAxis dataKey="name" type="category" width={132} stroke="#64748B" fontSize={12} />
                              <Tooltip
                                formatter={(val: any) => [`${val}%`, 'Probability']}
                                contentStyle={{
                                  backgroundColor: '#115E59',
                                  borderColor: '#0D9488',
                                  color: '#f8fafc',
                                  fontSize: '13px',
                                }}
                              />
                              <Bar dataKey="pct" radius={[0, 4, 4, 0]}>
                                {result.probabilities.map((entry) => (
                                  <Cell
                                    key={entry.label}
                                    fill={entry.label === result.predictedClass ? '#0D9488' : '#94A3B8'}
                                  />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* Light Teal Multilingual Plain-Language Explanation + Clickable Region Focus */}
                      <div
                        dir={activeLangSpec.rtl && result.explanationLanguage === language ? 'rtl' : 'ltr'}
                        className="rounded-lg border border-[#99F6E4] dark:border-slate-700 bg-[#CCFBF1]/60 dark:bg-slate-950/60 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#115E59] dark:text-teal-400">
                            {t.explanationTitle}
                          </span>
                          <span className="text-xs font-mono text-[#0D9488] dark:text-slate-400">
                            Click region below to target heatmap reticle
                          </span>
                        </div>

                        {/* Interactive Attention Region Reticle Selector */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          {result.attentionRegions.map((reg, idx) => {
                            const focused = highlightedRegionIdx === idx;
                            return (
                              <button
                                key={`${reg.regionLabel}-${idx}`}
                                type="button"
                                onClick={() => setHighlightedRegionIdx(focused ? null : idx)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono border transition-all cursor-pointer ${
                                  focused
                                    ? 'bg-[#115E59] border-[#115E59] text-white shadow-xs'
                                    : 'bg-white dark:bg-slate-800 border-[#E2E8F0] dark:border-slate-700 text-[#1E293B] dark:text-slate-200 hover:border-[#0D9488]'
                                }`}
                              >
                                <Crosshair className="w-3.5 h-3.5 shrink-0" />
                                <span>{reg.regionLabel}</span>
                                <span className={focused ? 'text-[#CCFBF1]' : 'text-[#0D9488] dark:text-teal-400'}>
                                  {Math.round(reg.weight * 100)}%
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {result.explanationLanguage && result.explanationLanguage !== language && (
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm">
                            <span className="text-[#1E293B] dark:text-slate-300">
                              Explanation shown in{' '}
                              {LANGUAGE_OPTIONS.find((l) => l.code === result.explanationLanguage)?.nativeLabel ||
                                result.explanationLanguage}
                              . Generate in {activeLangSpec.nativeLabel}?
                            </span>
                            <button
                              type="button"
                              onClick={runAnalysis}
                              disabled={loading}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#115E59] hover:bg-[#0D9488] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                            >
                              <Globe className="w-3.5 h-3.5" />
                              Explain in {activeLangSpec.nativeLabel}
                            </button>
                          </div>
                        )}

                        <p className="text-base leading-relaxed text-[#1E293B] dark:text-slate-200">
                          {result.naturalLanguageExplanation}
                        </p>
                        <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                          {result.clinicalObservation}
                        </p>
                        <p className="text-xs font-medium text-amber-700 dark:text-amber-400 pt-1">
                          {t.disclaimer}
                        </p>
                      </div>
                    </div>
                  )}
                </section>
              </div>

              {/* Explainability Stage (5 Side-by-Side Views + Opacity + Heatmap Color Ramp + Symbols) */}
              {result && (
                <section className="animate-fade-up rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-slate-800 pb-4">
                    <div>
                      <h2 className="text-lg font-semibold text-[#1E293B] dark:text-white flex items-center gap-2">
                        <Layers className="w-5 h-5 text-[#0D9488] dark:text-teal-400" />
                        {t.xaiPanelTitle}
                      </h2>
                      <p className="text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
                        {t.xaiPanelSubtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Grad-CAM++ / Score-CAM Toggle */}
                      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#CCFBF1] dark:bg-slate-800 border border-[#99F6E4] dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => setCamToggle('gradcam_pp')}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-medium rounded transition-all cursor-pointer ${
                            camToggle === 'gradcam_pp'
                              ? 'bg-[#115E59] text-white shadow-xs'
                              : 'text-[#1E293B] dark:text-slate-300'
                          }`}
                        >
                          <HeatmapSymbolIcon method="gradcam_pp" className="w-4 h-4" />
                          Grad-CAM++
                        </button>
                        <button
                          type="button"
                          onClick={() => setCamToggle('scorecam')}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-medium rounded transition-all cursor-pointer ${
                            camToggle === 'scorecam'
                              ? 'bg-[#115E59] text-white shadow-xs'
                              : 'text-[#1E293B] dark:text-slate-300'
                          }`}
                        >
                          <HeatmapSymbolIcon method="scorecam" className="w-4 h-4" />
                          Score-CAM
                        </button>
                      </div>

                      {/* Heatmap Color Ramp Switcher */}
                      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#CCFBF1] dark:bg-slate-800 border border-[#99F6E4] dark:border-slate-700">
                        <Palette className="w-4 h-4 text-[#115E59] dark:text-teal-400 ml-1.5 mr-0.5" />
                        {(['jet', 'viridis', 'hot'] as HeatmapPalette[]).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setHeatmapPalette(p)}
                            className={`px-2.5 py-1 text-xs font-medium rounded capitalize transition-all cursor-pointer ${
                              heatmapPalette === p
                                ? 'bg-[#115E59] text-white shadow-xs'
                                : 'text-[#1E293B] dark:text-slate-300'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>

                      {/* Opacity Slider */}
                      <div className="flex items-center gap-2">
                        <label htmlFor="xai-opacity" className="text-sm font-medium text-[#1E293B] dark:text-slate-300 whitespace-nowrap">
                          {t.overlayOpacity}
                        </label>
                        <input
                          id="xai-opacity"
                          type="range"
                          min={0.1}
                          max={0.95}
                          step={0.05}
                          value={opacity}
                          onChange={(e) => setOpacity(parseFloat(e.target.value))}
                          className="w-24 accent-[#0D9488] cursor-pointer"
                        />
                        <span className="text-sm font-mono tabular-nums w-10 text-right text-[#115E59] dark:text-slate-200 font-semibold">
                          {Math.round(opacity * 100)}%
                        </span>
                      </div>

                      <select
                        aria-label="PDF overlay view"
                        value={pdfMethod}
                        onChange={(e) => setPdfMethod(e.target.value as XaiMethodId)}
                        className="text-sm rounded-md border border-[#99F6E4] dark:border-slate-700 bg-[#CCFBF1] dark:bg-slate-800 px-3 py-1.5 text-[#115E59] dark:text-slate-200 font-medium cursor-pointer"
                      >
                        <option value="gradcam">PDF View: Grad-CAM</option>
                        <option value="gradcam_pp">PDF View: Grad-CAM++</option>
                        <option value="scorecam">PDF View: Score-CAM</option>
                        <option value="lime">PDF View: LIME</option>
                        <option value="shap">PDF View: SHAP</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <XaiCanvasCard
                      title="Original Scan"
                      tooltip="Unmodified input scan decoded in-session."
                      imageSrc={selectedImageUrl}
                      regions={result.attentionRegions}
                      method="original"
                      opacity={opacity}
                      palette={heatmapPalette}
                      highlightedRegionIdx={highlightedRegionIdx}
                      delayMs={0}
                      legendText="Raw Input"
                      onCanvasReady={setOrigCanvasUrl}
                      onInspect={(title, url) => {
                        setSwipeSplit(55);
                        setInspectedCard({ title, url });
                      }}
                    />
                    <XaiCanvasCard
                      title="Grad-CAM"
                      tooltip={XAI_TOOLTIPS.gradcam.summary}
                      imageSrc={selectedImageUrl}
                      regions={result.attentionRegions}
                      method="gradcam"
                      opacity={opacity}
                      palette={heatmapPalette}
                      highlightedRegionIdx={highlightedRegionIdx}
                      delayMs={60}
                      legendText={`Palette: ${heatmapPalette.toUpperCase()}`}
                      onCanvasReady={pdfMethod === 'gradcam' ? setGradcamCanvasUrl : undefined}
                      onInspect={(title, url) => {
                        setSwipeSplit(55);
                        setInspectedCard({ title, url });
                      }}
                    />
                    <XaiCanvasCard
                      title={camToggle === 'gradcam_pp' ? 'Grad-CAM++' : 'Score-CAM'}
                      tooltip={XAI_TOOLTIPS[camToggle].summary}
                      imageSrc={selectedImageUrl}
                      regions={result.attentionRegions}
                      method={camToggle}
                      opacity={opacity}
                      palette={heatmapPalette}
                      highlightedRegionIdx={highlightedRegionIdx}
                      delayMs={120}
                      legendText={camToggle === 'gradcam_pp' ? 'Multi-peak gradient' : 'Perturbation salience'}
                      onCanvasReady={pdfMethod === camToggle ? setGradcamCanvasUrl : undefined}
                      onInspect={(title, url) => {
                        setSwipeSplit(55);
                        setInspectedCard({ title, url });
                      }}
                    />
                    <XaiCanvasCard
                      title="LIME Superpixels"
                      tooltip={XAI_TOOLTIPS.lime.summary}
                      imageSrc={selectedImageUrl}
                      regions={result.attentionRegions}
                      method="lime"
                      opacity={opacity}
                      palette={heatmapPalette}
                      highlightedRegionIdx={highlightedRegionIdx}
                      delayMs={180}
                      legendText="Green/Gold = Key patches"
                      onCanvasReady={pdfMethod === 'lime' ? setGradcamCanvasUrl : undefined}
                      onInspect={(title, url) => {
                        setSwipeSplit(55);
                        setInspectedCard({ title, url });
                      }}
                    />
                    <XaiCanvasCard
                      title="SHAP Overlay"
                      tooltip={XAI_TOOLTIPS.shap.summary}
                      imageSrc={selectedImageUrl}
                      regions={result.attentionRegions}
                      method="shap"
                      opacity={opacity}
                      palette={heatmapPalette}
                      highlightedRegionIdx={highlightedRegionIdx}
                      delayMs={240}
                      legendText="Red (+) · Teal (-)"
                      onCanvasReady={pdfMethod === 'shap' ? setGradcamCanvasUrl : undefined}
                      onInspect={(title, url) => {
                        setSwipeSplit(55);
                        setInspectedCard({ title, url });
                      }}
                    />
                  </div>
                </section>
              )}
            </>
          )}

          {/* Model Comparison Tab */}
          {activeTab === 'compare' && (
            <section className="space-y-6 animate-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] dark:border-slate-800 pb-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#1E293B] dark:text-white flex items-center gap-2">
                    <GitCompare className="w-5 h-5 text-[#0D9488] dark:text-teal-400" />
                    Backbone Model Comparison
                  </h2>
                  <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1">
                    Compare ResNet50, DenseNet121, and EfficientNet-B0 simulated predictions and Grad-CAM heatmaps side-by-side.
                  </p>
                </div>
                {!result && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('analyze')}
                    className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#115E59] text-white hover:bg-[#0D9488] cursor-pointer"
                  >
                    Run Analysis First
                  </button>
                )}
              </div>

              {!result ? (
                <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-base text-[#64748B] dark:text-slate-400">
                  Select or upload an image on the <strong>{t.navAnalyze}</strong> tab and run analysis to compare ResNet50, DenseNet121, and EfficientNet-B0.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {result.modelComparison.map((entry, idx) => (
                    <div
                      key={entry.architecture}
                      style={{ animationDelay: `${idx * 80}ms` }}
                      className="animate-fade-up rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4 transition-all duration-300 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-[#1E293B] dark:text-white">
                          {entry.architecture}
                        </h3>
                        <span className="text-sm font-mono tabular-nums px-2.5 py-0.5 rounded bg-[#CCFBF1] dark:bg-teal-950/50 text-[#115E59] dark:text-teal-400 font-semibold">
                          {(entry.confidence * 100).toFixed(1)}%
                        </span>
                      </div>

                      <div className="text-sm text-[#64748B] dark:text-slate-300">
                        Predicted: <strong className="text-[#1E293B] dark:text-white">{entry.predictedClass}</strong>
                      </div>

                      <XaiCanvasCard
                        title={`${entry.architecture} Grad-CAM`}
                        tooltip={`Simulated spatial attention profile for ${entry.architecture}.`}
                        imageSrc={selectedImageUrl}
                        regions={result.attentionRegions}
                        method="gradcam"
                        opacity={opacity}
                        palette={heatmapPalette}
                        highlightedRegionIdx={highlightedRegionIdx}
                        archOffsetSeed={idx - 1}
                        onInspect={(title, url) => {
                          setSwipeSplit(55);
                          setInspectedCard({ title, url });
                        }}
                      />

                      <div className="space-y-1.5">
                        {entry.probabilities.map((p) => (
                          <div key={p.label} className="space-y-0.5">
                            <div className="flex justify-between text-xs font-mono tabular-nums">
                              <span className="text-[#64748B] dark:text-slate-300">{p.label}</span>
                              <span className="text-[#1E293B] dark:text-slate-100 font-semibold">
                                {(p.probability * 100).toFixed(1)}%
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-[#CCFBF1] dark:bg-slate-800 overflow-hidden">
                              <div
                                className="h-full bg-[#0D9488] dark:bg-teal-400 rounded-full transition-all duration-500"
                                style={{ width: `${Math.round(p.probability * 100)}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                        {entry.focusSummary}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Metrics Dashboard Tab */}
          {activeTab === 'metrics' && (
            <div className="animate-fade-up">
              <MetricsDashboard modality={modality} onChangeModality={setModality} />
            </div>
          )}

          {/* How It Works Tab (Translated dynamically with XAI Heatmap Symbols) */}
          {activeTab === 'how' && (
            <section className="space-y-6 animate-fade-up">
              <div className="border-b border-[#E2E8F0] dark:border-slate-800 pb-4">
                <h2 className="text-2xl font-bold text-[#1E293B] dark:text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#0D9488] dark:text-teal-400" />
                  {t.howTitle}
                </h2>
                <p className="text-base text-[#64748B] dark:text-slate-400 mt-1">
                  {t.howSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {t.howCards.map((item, idx) => {
                  const methods: Array<'original' | 'gradcam' | 'lime' | 'shap'> = [
                    'original',
                    'gradcam',
                    'lime',
                    'shap',
                  ];
                  return (
                    <div
                      key={item.title}
                      style={{ animationDelay: `${idx * 70}ms` }}
                      className="animate-fade-up rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 transition-all duration-300 hover:border-[#0D9488] shadow-xs"
                    >
                      <div className="flex items-center gap-2.5 text-[#1E293B] dark:text-teal-400 font-semibold text-base">
                        <span className="w-9 h-9 rounded-lg bg-[#CCFBF1] dark:bg-slate-800 border border-[#99F6E4] dark:border-slate-700 flex items-center justify-center text-[#115E59] dark:text-teal-400 shrink-0">
                          <HeatmapSymbolIcon method={methods[idx] || 'gradcam'} className="w-4 h-4" />
                        </span>
                        <span>{item.title}</span>
                      </div>
                      <p className="text-base leading-relaxed text-[#64748B] dark:text-slate-300">
                        {item.body}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>

        <footer className="border-t border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#0B0E17] py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-sm text-[#64748B] dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#0D9488] dark:text-teal-400" />
              ExplainMed · Explainable AI for Medical Images
            </span>
            <span>{t.disclaimer}</span>
          </div>
        </footer>
      </div>

      {/* Interactive Split-Swipe Lightbox Modal for Pixel Comparison */}
      {inspectedCard && (
        <div
          className="fixed inset-0 z-50 bg-[#115E59]/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setInspectedCard(null)}
        >
          <div
            className="max-w-lg w-full rounded-lg border border-[#0D9488] bg-[#115E59] p-4 space-y-3 animate-scale-in text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-base font-semibold text-white">
              <span>{inspectedCard.title} — Interactive Split Compare</span>
              <button
                type="button"
                onClick={() => setInspectedCard(null)}
                aria-label="Close zoom preview"
                className="p-1 text-[#CCFBF1] hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-[#091D1B] border border-[#0D9488] select-none">
              <img
                src={origCanvasUrl || selectedImageUrl}
                alt="Original baseline"
                className="absolute inset-0 w-full h-full object-contain"
              />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 0 0 ${swipeSplit}%)` }}
              >
                <img
                  src={inspectedCard.url}
                  alt={inspectedCard.title}
                  className="w-full h-full object-contain"
                />
              </div>
              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#CCFBF1]"
                style={{ left: `${swipeSplit}%` }}
              />
              <div className="pointer-events-none absolute top-2 left-2 px-2 py-0.5 rounded bg-[#115E59]/85 text-xs font-mono text-slate-100">
                Original
              </div>
              <div className="pointer-events-none absolute top-2 right-2 px-2 py-0.5 rounded bg-[#115E59]/85 text-xs font-mono text-[#CCFBF1]">
                {inspectedCard.title}
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm text-[#CCFBF1]">
              <span className="font-mono whitespace-nowrap">Split Compare</span>
              <input
                type="range"
                min={0}
                max={100}
                value={swipeSplit}
                onChange={(e) => setSwipeSplit(Number(e.target.value))}
                className="w-full accent-[#0D9488] cursor-pointer"
              />
              <span className="font-mono tabular-nums w-12 text-right">{swipeSplit}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
