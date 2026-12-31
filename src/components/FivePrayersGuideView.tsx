import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Layers,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Volume2,
} from 'lucide-react';
import { PRAYER_POSTURE_IMAGES, PrayerId, WUDU_BANNER_IMAGE } from '../data/fivePrayersData';
import {
  buildLocalizedPrayerSteps,
  getLocalizedPrayers,
  getLocalizedWuduSteps,
} from '../data/fivePrayersI18n';
import { useLanguage } from '../i18n/LanguageContext';
import { formatTemplate } from '../i18n/translations';
import { fetchTtsBlobUrl, speakBrowserFallback } from '../lib/tts';
import { PrayerPostureDiagram, WuduStepDiagram } from './PrayerPostureIllustrations';

interface FivePrayersGuideViewProps {
  onOpenQuran: () => void;
  onShareApp: () => void;
}

type GuideSectionTab = 'simulator' | 'wudu' | 'overview';
type VisualDisplayMode = 'both' | 'photo' | 'diagram';

export const FivePrayersGuideView: React.FC<FivePrayersGuideViewProps> = ({
  onOpenQuran,
  onShareApp,
}) => {
  const { lang, isRtl, t, formatNumber } = useLanguage();
  const [sectionTab, setSectionTab] = useState<GuideSectionTab>('simulator');
  const [selectedPrayerId, setSelectedPrayerId] = useState<PrayerId>('fajr');
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [visualMode, setVisualMode] = useState<VisualDisplayMode>('both');
  const [autoPlaying, setAutoPlaying] = useState<boolean>(false);

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [loadingAudioKey, setLoadingAudioKey] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  const localizedPrayers = useMemo(() => getLocalizedPrayers(lang), [lang]);
  const localizedWuduSteps = useMemo(() => getLocalizedWuduSteps(lang), [lang]);

  const activePrayer = useMemo(
    () => localizedPrayers.find((p) => p.id === selectedPrayerId) || localizedPrayers[0],
    [localizedPrayers, selectedPrayerId]
  );

  const steps = useMemo(
    () => buildLocalizedPrayerSteps(selectedPrayerId, lang),
    [selectedPrayerId, lang]
  );
  const activeStep = steps[Math.min(currentStepIdx, Math.max(0, steps.length - 1))];

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingKey(null);
    setLoadingAudioKey(null);
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  // Stop any playing audio if user switches language
  useEffect(() => {
    stopAudio();
  }, [lang, stopAudio]);

  // Auto-advance step demonstration when autoPlaying is enabled
  useEffect(() => {
    if (!autoPlaying || sectionTab !== 'simulator') return;
    const timer = window.setInterval(() => {
      setCurrentStepIdx((prev) => {
        if (prev + 1 >= steps.length) {
          setAutoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [autoPlaying, sectionTab, steps.length]);

  const handleSelectPrayer = (id: PrayerId) => {
    setAutoPlaying(false);
    stopAudio();
    setSelectedPrayerId(id);
    setCurrentStepIdx(0);
    setSectionTab('simulator');
  };

  const handleJumpToRakah = (rakahNum: number) => {
    setAutoPlaying(false);
    const idx = steps.findIndex((s) => s.rakah === rakahNum);
    if (idx >= 0) {
      setCurrentStepIdx(idx);
    }
  };

  const handleSpeakText = async (text: string, key: string) => {
    if (speakingKey === key || loadingAudioKey === key) {
      stopAudio();
      return;
    }

    stopAudio();
    setLoadingAudioKey(key);

    const url = await fetchTtsBlobUrl(text.slice(0, 500), {
      lang,
      sceneId: `fard_${lang}_${key}`,
    });

    if (url) {
      try {
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => setSpeakingKey(null);
        audio.onerror = () => setSpeakingKey(null);
        await audio.play();
        setLoadingAudioKey(null);
        setSpeakingKey(key);
        return;
      } catch {
        URL.revokeObjectURL(url);
        audioUrlRef.current = null;
      }
    }

    setLoadingAudioKey(null);
    const spoke = speakBrowserFallback(text, lang, {
      onEnd: () => setSpeakingKey(null),
      onError: () => setSpeakingKey(null),
    });
    if (spoke) {
      setSpeakingKey(key);
    } else {
      setSpeakingKey(null);
    }
  };

  const activePhotoUrl = PRAYER_POSTURE_IMAGES[activeStep.posture];
  const progressPercent = Math.round(((currentStepIdx + 1) / steps.length) * 100);
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-8">
      {/* Educational Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#046A50] via-[#035440] to-[#02382A] text-white border border-[#C9A227]/60 p-6 sm:p-8 sm:min-h-[260px] flex flex-col justify-between shadow-xl">
        {/* Scenic Cover Artwork Layer (cropped cleanly to the dawn mosque, open Quran & lantern region) */}
        <div
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute inset-y-0 ltr:right-0 rtl:left-0 w-full sm:w-[68%] lg:w-[58%] h-full">
            <svg
              viewBox="0 0 790 408"
              preserveAspectRatio="xMinYMid slice"
              className="w-full h-full block opacity-55 sm:opacity-95"
            >
              <image
                href="/assets/aistudio/image_ba00cde3.png"
                x="0"
                y="0"
                width="1813"
                height="868"
              />
            </svg>
            {/* Subtle golden wave accent framing the scenic transition */}
            <svg
              viewBox="0 0 600 120"
              preserveAspectRatio="none"
              className="absolute bottom-0 inset-x-0 w-full h-12 sm:h-16 opacity-85"
            >
              <path
                d="M0,78 C170,12 390,118 600,38 L600,120 L0,120 Z"
                fill="#02382A"
              />
              <path
                d="M0,78 C170,12 390,118 600,38"
                fill="none"
                stroke="#E5BC32"
                strokeWidth="3.5"
                strokeOpacity="0.85"
              />
            </svg>
          </div>

          {/* Seamless emerald gradient scrim protecting text contrast in both RTL and LTR */}
          <div className="absolute inset-0 bg-[#034C39]/55 sm:bg-transparent rtl:sm:bg-gradient-to-l ltr:sm:bg-gradient-to-r rtl:sm:from-[#035440] rtl:sm:via-[#035440]/92 rtl:sm:via-[46%] ltr:sm:from-[#035440] ltr:sm:via-[#035440]/92 ltr:sm:via-[46%] sm:to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#023527] via-[#02382A]/70 to-transparent" />

          {/* Faint Islamic geometric lattice accent on text side */}
          <svg
            viewBox="0 0 320 220"
            className="hidden sm:block absolute top-0 rtl:right-0 ltr:left-0 w-72 h-48 opacity-15 text-[#E8CF78]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          >
            <path d="M40 0 L80 40 L40 80 L0 40 Z" />
            <path d="M120 0 L160 40 L120 80 L80 40 Z" />
            <path d="M200 0 L240 40 L200 80 L160 40 Z" />
            <path d="M80 40 L120 80 L80 120 L40 80 Z" />
            <path d="M160 40 L200 80 L160 120 L120 80 Z" />
            <path d="M240 40 L280 80 L240 120 L200 80 Z" />
            <circle cx="80" cy="40" r="10" />
            <circle cx="160" cy="40" r="10" />
            <circle cx="120" cy="80" r="10" />
            <circle cx="200" cy="80" r="10" />
          </svg>
        </div>

        {/* Interactive Foreground Content */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <img
              src="/mishkat-logo.png"
              alt={t.brand.name}
              className="hidden sm:block w-16 h-16 lg:w-20 lg:h-20 rounded-2xl object-contain bg-[#02382A]/55 border border-[#C9A227]/45 p-1.5 shadow-md shrink-0"
            />
            <div className="space-y-2.5">
              <div className="text-xs text-[#F0D57A] font-semibold flex flex-wrap items-center gap-2 drop-shadow-xs">
                <span>{t.brand.name}</span>
                <span aria-hidden="true">·</span>
                <span>{t.brand.tagline}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#F3D97E] [text-wrap:balance] drop-shadow-xs">
                {t.prayers.heroTitle}
              </h1>
              <p className="text-sm text-emerald-50/95 leading-relaxed max-w-xl drop-shadow-xs">
                {t.prayers.heroDesc}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 lg:self-end">
            <button
              type="button"
              onClick={onOpenQuran}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#045E47]/90 hover:bg-[#057055] border border-[#E5BC32]/35 text-white text-xs font-semibold inline-flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-[#F3D97E]" />
              <span>{t.prayers.btnLibrary}</span>
            </button>

            <button
              type="button"
              onClick={onShareApp}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#E5BC32] hover:bg-[#D4AB24] text-[#071A13] text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" />
              <span>{t.prayers.btnShare}</span>
            </button>
          </div>
        </div>

        {/* Primary Learning Mode Tabs */}
        <div className="relative z-10 mt-6 pt-5 border-t border-[#E5BC32]/25 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#02291F]/75 rounded-xl border border-white/15">
            <button
              type="button"
              onClick={() => {
                setAutoPlaying(false);
                setSectionTab('simulator');
              }}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                sectionTab === 'simulator'
                  ? 'bg-[#E5BC32] text-[#071A13] shadow-xs'
                  : 'text-emerald-50 hover:text-white'
              }`}
            >
              {t.prayers.tabSimulator}
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoPlaying(false);
                setSectionTab('wudu');
              }}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                sectionTab === 'wudu'
                  ? 'bg-[#E5BC32] text-[#071A13] shadow-xs'
                  : 'text-emerald-50 hover:text-white'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>{t.prayers.tabWudu}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAutoPlaying(false);
                setSectionTab('overview');
              }}
              className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                sectionTab === 'overview'
                  ? 'bg-[#E5BC32] text-[#071A13] shadow-xs'
                  : 'text-emerald-50 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{t.prayers.tabOverview}</span>
            </button>
          </div>

          <div className="text-xs text-emerald-50/90 tabular-nums drop-shadow-xs">
            {t.prayers.heroStats}
          </div>
        </div>
      </section>

      {sectionTab === 'simulator' && (
        <div className="space-y-6">
          {/* Five Fard Prayers Selector Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {localizedPrayers.map((p) => {
              const active = p.id === selectedPrayerId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPrayer(p.id)}
                  className={`min-h-[68px] p-3.5 rounded-2xl border text-start transition-colors flex flex-col justify-between gap-1 ${
                    active
                      ? 'bg-emerald-800 border-emerald-800 text-white shadow-sm'
                      : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 hover:border-emerald-700/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="text-sm font-bold whitespace-nowrap">{p.name}</span>
                    <span
                      className={`text-xs font-bold tabular-nums whitespace-nowrap ${
                        active ? 'text-amber-200' : 'text-emerald-800 dark:text-emerald-400'
                      }`}
                    >
                      {formatNumber(p.rakahs)} {t.prayers.rakahUnit}
                    </span>
                  </div>
                  <div
                    className={`text-[11px] truncate ${
                      active ? 'text-emerald-100' : 'text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {p.recitationMode}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Two-Zone Educational Sandbox: Visual Stage + Steps Control Deck */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Visual Interactive Stage */}
            <div className="lg:col-span-7 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-6 space-y-5">
              {/* Stage Header & Visual Mode Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100 dark:border-stone-800">
                <div>
                  <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    {activePrayer.name} ·{' '}
                    {formatTemplate(t.prayers.rakahOf, {
                      current: formatNumber(activeStep.rakah),
                      total: formatNumber(activePrayer.rakahs),
                    })}{' '}
                    ·{' '}
                    {formatTemplate(t.prayers.stepOf, {
                      current: formatNumber(currentStepIdx + 1),
                      total: formatNumber(steps.length),
                    })}
                  </div>
                  <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50 mt-0.5">
                    {activeStep.title}
                  </h2>
                </div>

                <div className="inline-flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl">
                  {(
                    [
                      { id: 'both', label: t.prayers.modeBoth },
                      { id: 'photo', label: t.prayers.modePhoto },
                      { id: 'diagram', label: t.prayers.modeDiagram },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setVisualMode(mode.id)}
                      className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        visualMode === mode.id
                          ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                          : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                  <span>{formatTemplate(t.prayers.progressLabel, { prayer: activePrayer.name })}</span>
                  <span>
                    {progressPercent}% ·{' '}
                    {formatTemplate(t.prayers.stepRulingLabel, { ruling: activeStep.ruling })}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                  <div
                    className={`h-full bg-emerald-800 dark:bg-emerald-500 transition-all duration-300 ${
                      isRtl ? 'origin-right' : 'origin-left'
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {/* Dual Picture + Annotated Diagram Showcase */}
              <div
                className={`grid gap-4 items-stretch ${
                  visualMode === 'both' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {(visualMode === 'both' || visualMode === 'photo') && (
                  <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-950 flex flex-col">
                    {!failedImages[activePhotoUrl] ? (
                      <img
                        src={activePhotoUrl}
                        alt={`${t.prayers.photoAltPrefix} ${activeStep.title}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [activePhotoUrl]: true }))
                        }
                        className="w-full h-60 sm:h-64 object-cover"
                      />
                    ) : (
                      <div className="w-full h-60 sm:h-64 flex flex-col items-center justify-center p-4 bg-emerald-950/10 text-emerald-800 dark:text-emerald-400 gap-2">
                        <Layers className="w-8 h-8" />
                        <span className="text-xs font-bold">{activeStep.title}</span>
                      </div>
                    )}
                    <div className="px-3.5 py-2 text-xs text-stone-600 dark:text-stone-400 border-t border-stone-200 dark:border-stone-800">
                      {t.prayers.photoCaption}
                    </div>
                  </div>
                )}

                {(visualMode === 'both' || visualMode === 'diagram') && (
                  <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-[#FAF7EF] flex flex-col justify-between p-3">
                    <PrayerPostureDiagram posture={activeStep.posture} />
                    <div className="pt-2 text-xs text-[#6B3E0C] font-semibold text-center">
                      {t.prayers.diagramCaption}
                    </div>
                  </div>
                )}
              </div>

              {/* Dhikr & Instructional Explanation */}
              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">
                    {t.prayers.dhikrTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void handleSpeakText(`${activeStep.title}. ${activeStep.dhikr}`, activeStep.id)
                    }
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    {loadingAudioKey === activeStep.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : speakingKey === activeStep.id ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {loadingAudioKey === activeStep.id
                        ? t.common.preparingAudio
                        : speakingKey === activeStep.id
                          ? t.prayers.stopAudio
                          : t.prayers.listenDhikr}
                    </span>
                  </button>
                </div>

                <p
                  className={`${
                    lang === 'ar'
                      ? 'font-quran text-xl sm:text-2xl leading-loose'
                      : 'font-sans text-base sm:text-lg leading-relaxed'
                  } font-bold text-stone-900 dark:text-stone-50`}
                >
                  {activeStep.dhikr}
                </p>

                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed pt-2 border-t border-emerald-200/70 dark:border-emerald-900">
                  {activeStep.instruction}
                </p>

                <p className="text-xs text-stone-600 dark:text-stone-400">
                  {t.prayers.alignmentNotePrefix} {activeStep.alignmentTip}
                </p>
              </div>

              {/* Step Navigation Transport Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentStepIdx === 0}
                    onClick={() => {
                      setAutoPlaying(false);
                      setCurrentStepIdx((i) => Math.max(0, i - 1));
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 disabled:opacity-45 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <PrevIcon className="w-4 h-4" />
                    <span>{t.prayers.prevStep}</span>
                  </button>

                  <button
                    type="button"
                    disabled={currentStepIdx + 1 >= steps.length}
                    onClick={() => {
                      setAutoPlaying(false);
                      setCurrentStepIdx((i) => Math.min(steps.length - 1, i + 1));
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-45 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <span>{t.prayers.nextStep}</span>
                    <NextIcon className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAutoPlaying((v) => !v)}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      autoPlaying
                        ? 'bg-emerald-800 border-emerald-800 text-white'
                        : 'border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                    }`}
                  >
                    {autoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{autoPlaying ? t.prayers.stopAutoPlay : t.prayers.autoPlay}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlaying(false);
                      setCurrentStepIdx(0);
                    }}
                    aria-label={t.prayers.restartAria}
                    className="min-h-[44px] px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t.common.reset}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Steps Sequence Checklist */}
            <aside className="lg:col-span-5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                    {formatTemplate(t.prayers.sequenceTitle, { prayer: activePrayer.name })}
                  </h3>
                  <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    {formatTemplate(t.prayers.stepsCount, { count: formatNumber(steps.length) })}
                  </span>
                </div>

                {/* Rak'ah Quick Jump */}
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: activePrayer.rakahs }, (_, i) => i + 1).map((rNum) => {
                    const isCurrentRakah = activeStep.rakah === rNum;
                    return (
                      <button
                        key={rNum}
                        type="button"
                        onClick={() => handleJumpToRakah(rNum)}
                        className={`min-h-[38px] px-3 py-1 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                          isCurrentRakah
                            ? 'bg-emerald-800 text-white'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                        }`}
                      >
                        {formatTemplate(t.prayers.rakahLabel, { num: formatNumber(rNum) })}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="max-h-[540px] overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800 pe-1">
                {steps.map((step, idx) => {
                  const isCurrent = idx === currentStepIdx;
                  const isDone = idx < currentStepIdx;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => {
                        setAutoPlaying(false);
                        setCurrentStepIdx(idx);
                      }}
                      className={`w-full min-h-[48px] px-3 py-2.5 flex items-center justify-between gap-3 text-start rounded-xl transition-colors ${
                        isCurrent
                          ? 'bg-emerald-800 text-white'
                          : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`text-xs font-mono tabular-nums w-6 shrink-0 ${
                            isCurrent ? 'text-amber-200 font-bold' : 'opacity-70'
                          }`}
                        >
                          {formatNumber(idx + 1)}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold truncate">{step.title}</div>
                          <div
                            className={`text-[11px] truncate ${
                              isCurrent ? 'text-emerald-100' : 'text-stone-500 dark:text-stone-400'
                            }`}
                          >
                            {formatTemplate(t.prayers.rakahLabel, {
                              num: formatNumber(step.rakah),
                            })}{' '}
                            · {step.ruling}
                          </div>
                        </div>
                      </div>
                      {isDone && !isCurrent && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </aside>
          </div>
        </div>
      )}

      {sectionTab === 'wudu' && (
        <div className="space-y-6">
          {/* Wudu Hero Banner */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl overflow-hidden">
            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-center space-y-3">
              <div className="text-xs text-stone-500 dark:text-stone-400">
                {t.prayers.wuduKicker}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-50">
                {t.prayers.wuduTitle}
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {t.prayers.wuduDesc}
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() =>
                    void handleSpeakText(localizedWuduSteps[7].dhikrOrDua, 'wudu_dua_intro')
                  }
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>
                    {speakingKey === 'wudu_dua_intro' ? t.prayers.stopAudio : t.prayers.wuduDuaBtn}
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 min-h-[220px] bg-stone-100 dark:bg-stone-800">
              {!failedImages[WUDU_BANNER_IMAGE] ? (
                <img
                  src={WUDU_BANNER_IMAGE}
                  alt={t.prayers.wuduImgAlt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [WUDU_BANNER_IMAGE]: true }))
                  }
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[220px] flex items-center justify-center p-6 text-emerald-800 dark:text-emerald-400">
                  <Droplets className="w-10 h-10" />
                </div>
              )}
            </div>
          </section>

          {/* 8 Illustrated Wudu Step Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {localizedWuduSteps.map((wStep) => {
              const speechKey = `wudu_${wStep.stepNumber}`;
              const isSpeaking = speakingKey === speechKey;
              return (
                <article
                  key={wStep.stepNumber}
                  className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-3">
                    <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                      {formatTemplate(t.prayers.wuduStepPrefix, {
                        num: formatNumber(wStep.stepNumber),
                      })}{' '}
                      · {wStep.ruling} · {wStep.countText}
                    </div>

                    <WuduStepDiagram diagram={wStep.diagram} />

                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-50">
                      {wStep.title}
                    </h3>

                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                      {wStep.instruction}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-stone-100 dark:border-stone-800 space-y-2">
                    <p className="text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                      {t.prayers.wuduCautionPrefix} {wStep.commonMistakeToAvoid}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        void handleSpeakText(`${wStep.title}. ${wStep.dhikrOrDua}`, speechKey)
                      }
                      className="w-full min-h-[40px] px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      {isSpeaking ? (
                        <Pause className="w-3.5 h-3.5 text-emerald-800 dark:text-emerald-400" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5 text-emerald-800 dark:text-emerald-400" />
                      )}
                      <span>{isSpeaking ? t.common.stop : t.prayers.wuduListenBtn}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {sectionTab === 'overview' && (
        <div className="space-y-6">
          {/* 5 Daily Prayers Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {localizedPrayers.map((p) => (
              <article
                key={p.id}
                className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                    {formatTemplate(t.prayers.overviewRakahs, {
                      count: formatNumber(p.rakahs),
                    })}{' '}
                    · {p.recitationMode}
                  </div>
                  <h3 className="text-lg font-bold text-stone-900 dark:text-stone-50">{p.name}</h3>

                  {/* Visual Rak'ahs Indicator */}
                  <div
                    className="flex items-center gap-1.5"
                    aria-label={`${p.rakahs} ${t.prayers.rakahUnit}`}
                  >
                    {Array.from({ length: p.rakahs }, (_, i) => (
                      <span
                        key={i}
                        className="h-2.5 flex-1 rounded-full bg-emerald-800 dark:bg-emerald-500"
                      />
                    ))}
                  </div>

                  <div className="space-y-1.5 text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                    <p>
                      <strong className="text-stone-900 dark:text-stone-100">
                        {t.prayers.overviewTime}{' '}
                      </strong>
                      {p.timeWindow}
                    </p>
                    <p>
                      <strong className="text-stone-900 dark:text-stone-100">
                        {t.prayers.overviewSunnah}{' '}
                      </strong>
                      {p.sunnahRawatib}
                    </p>
                    <p className="text-emerald-800 dark:text-emerald-400 font-medium">{p.virtue}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPrayer(p.id)}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>{formatTemplate(t.prayers.overviewStartBtn, { prayer: p.name })}</span>
                  <NextIcon className="w-4 h-4" />
                </button>
              </article>
            ))}
          </div>

          {/* Pillars & Conditions Educational Matrix */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-2.5">
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-50">
                {t.prayers.conditionsTitle}
              </h3>
              <ul className="text-xs text-stone-600 dark:text-stone-300 space-y-1.5 list-disc ps-4 leading-relaxed">
                {t.prayers.conditionsList.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-2.5">
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-50">
                {t.prayers.pillarsTitle}
              </h3>
              <ul className="text-xs text-stone-600 dark:text-stone-300 space-y-1.5 list-disc ps-4 leading-relaxed">
                {t.prayers.pillarsList.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-2.5">
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-50">
                {t.prayers.obligationsTitle}
              </h3>
              <ul className="text-xs text-stone-600 dark:text-stone-300 space-y-1.5 list-disc ps-4 leading-relaxed">
                {t.prayers.obligationsList.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
