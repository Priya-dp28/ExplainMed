import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Eye,
  Globe,
  Layers,
  Moon,
  ScanLine,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import { SAMPLE_GALLERY } from '../data/explainMedData';
import { signInWithGoogle } from '../firebase';
import { LANGUAGE_OPTIONS, UI_TRANSLATIONS, type LanguageCode } from '../i18n/translations';
import {
  CtScanSliceIcon,
  MedicalAiShieldIcon,
  MriBrainIcon,
  XrayLungsIcon,
} from './MedicalIcons';

interface LoginPageProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
}

export function LoginPage({
  darkMode,
  onToggleDarkMode,
  language,
  onChangeLanguage,
}: LoginPageProps) {
  const [activePreviewIdx, setActivePreviewIdx] = useState(0);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const t = UI_TRANSLATIONS[language];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActivePreviewIdx((prev) => (prev + 1) % SAMPLE_GALLERY.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, []);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in window was closed before completing login.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Browser blocked the sign-in popup. Please allow popups for this site and try again.');
      } else {
        setAuthError(err?.message || 'Unable to complete Google sign-in.');
      }
      setSigningIn(false);
    }
  };

  const activeSample = SAMPLE_GALLERY[activePreviewIdx];

  const renderModalityIcon = (modality: string, isActive: boolean) => {
    const cls = `w-4 h-4 shrink-0 ${isActive ? 'text-[#0D9488] dark:text-teal-400' : 'text-[#64748B] dark:text-slate-400'}`;
    if (modality === 'xray') return <XrayLungsIcon className={cls} />;
    if (modality === 'mri') return <MriBrainIcon className={cls} />;
    return <CtScanSliceIcon className={cls} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#07090E] clinical-grid-bg text-[#1E293B] dark:text-slate-100 transition-colors">
      <header className="border-b border-[#0F524E] bg-[#115E59] text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div className="w-9 h-9 rounded-lg bg-[#0D9488]/40 border border-[#5EEAD4]/40 flex items-center justify-center text-[#CCFBF1]">
              <MedicalAiShieldIcon className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white block leading-none">
                ExplainMed
              </span>
              <span className="text-xs font-mono text-[#CCFBF1] mt-0.5 block">
                Clinical XAI Workstation
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label className="inline-flex items-center gap-1.5 text-sm text-slate-100">
              <Globe className="w-4 h-4 text-[#CCFBF1]" />
              <select
                aria-label="Select explanation language"
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
                className="rounded-md border border-[#1E756F] bg-[#0D4F4B] px-3 py-1.5 text-sm font-medium text-white cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeLabel} ({opt.label})
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={onToggleDarkMode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-md border border-[#1E756F] bg-[#0D4F4B] text-white hover:bg-[#0D9488] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {darkMode ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Showcase */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6 animate-fade-up">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-sm font-mono text-[#0D9488] dark:text-teal-400">
                <Activity className="w-4 h-4 shrink-0" />
                <span>Radiology XAI Workstation · {LANGUAGE_OPTIONS.length} Languages</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#1E293B] dark:text-white leading-tight [text-wrap:balance]">
                {t.heroTitle}
              </h1>
              <p className="text-base text-[#64748B] dark:text-slate-300 max-w-xl leading-relaxed">
                {t.heroSubtitle}
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-6 relative aspect-square rounded-lg overflow-hidden bg-[#091D1B] border border-[#115E59]">
                  <img
                    key={activeSample.id}
                    src={activeSample.imageUrl}
                    alt={activeSample.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover animate-fade-in"
                  />
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-transparent via-teal-400/25 to-transparent border-b border-teal-400/70 animate-scan-sweep" />
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-xs font-mono text-slate-100 bg-[#115E59]/90 px-2.5 py-1.5 rounded border border-[#0D9488]">
                    <span>{activeSample.modalityLabel}</span>
                    <span className="text-[#CCFBF1] truncate ml-2">{activeSample.title}</span>
                  </div>
                </div>

                <div className="sm:col-span-6 space-y-2.5">
                  <div className="text-sm font-semibold text-[#64748B] dark:text-slate-400">
                    Supported Diagnostic Scans
                  </div>
                  <div className="space-y-2">
                    {SAMPLE_GALLERY.map((item, idx) => {
                      const active = idx === activePreviewIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActivePreviewIdx(idx)}
                          className={`w-full text-left p-3 rounded-lg border transition-all duration-200 cursor-pointer ${
                            active
                              ? 'border-[#0D9488] dark:border-teal-400 bg-[#CCFBF1]/65 dark:bg-teal-950/30 translate-x-1'
                              : 'border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#0D9488]/60 dark:hover:border-slate-700'
                          }`}
                        >
                          <div className="text-sm font-semibold text-[#1E293B] dark:text-white flex items-center justify-between">
                            <span className="inline-flex items-center gap-2">
                              {renderModalityIcon(item.modality, active)}
                              {item.modalityLabel}
                            </span>
                            <ScanLine
                              className={`w-4 h-4 ${
                                active ? 'text-[#0D9488] dark:text-teal-400' : 'text-[#64748B]'
                              }`}
                            />
                          </div>
                          <div className="text-xs text-[#64748B] dark:text-slate-400 mt-1 pl-6 leading-snug">
                            {item.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sign-In Card */}
          <div className="lg:col-span-5 flex items-center animate-scale-in" style={{ animationDelay: '80ms' }}>
            <div className="w-full rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="space-y-2">
                <div className="w-12 h-12 rounded-lg bg-[#CCFBF1] dark:bg-teal-950/40 border border-[#99F6E4] dark:border-teal-800/60 flex items-center justify-center text-[#115E59] dark:text-teal-400 animate-subtle-float">
                  <MedicalAiShieldIcon className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-[#1E293B] dark:text-white">
                  {t.signInTitle}
                </h2>
                <p className="text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                  {t.signInSubtitle}
                </p>
              </div>

              <div className="rounded-lg border border-[#99F6E4] dark:border-slate-800 bg-[#CCFBF1]/55 dark:bg-slate-950/60 p-4 space-y-2.5 text-sm text-[#1E293B] dark:text-slate-300">
                <div className="flex items-center gap-2.5">
                  <Layers className="w-4 h-4 text-[#0D9488] dark:text-teal-400 shrink-0" />
                  <span>Grad-CAM, Grad-CAM++, Score-CAM, LIME & SHAP maps</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Eye className="w-4 h-4 text-[#0D9488] dark:text-teal-400 shrink-0" />
                  <span>Interactive zoom, invert & split-swipe heatmap compare</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-[#0D9488] dark:text-teal-400 shrink-0" />
                  <span>Understand findings across {LANGUAGE_OPTIONS.length} languages (English, हिन्दी, தமிழ், తెలుగు, മലയാളം, বাংলা, Español, Français, العربية, 中文 & more)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#0D9488] dark:text-teal-400 shrink-0" />
                  <span>{t.inSessionNotice}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={signingIn}
                className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-lg bg-[#115E59] hover:bg-[#0D9488] active:scale-[0.99] disabled:bg-slate-400 text-white text-base font-semibold transition-all duration-200 cursor-pointer"
              >
                <span>{signingIn ? t.connectingAccount : t.continueGoogle}</span>
                {!signingIn && <ArrowRight className="w-4 h-4" />}
              </button>

              {authError && (
                <div className="animate-fade-in rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-3 text-sm text-red-700 dark:text-red-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="pt-4 border-t border-[#E2E8F0] dark:border-slate-800 text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                {t.disclaimer} · {t.simulatedNotice}
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-[#0B0E17] py-4">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-sm text-[#64748B] dark:text-slate-400">
          <span>ExplainMed · Explainable AI for Medical Images</span>
          <span>{t.disclaimer}</span>
        </div>
      </footer>
    </div>
  );
}

