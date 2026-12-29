import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Circle,
  Film,
  Headphones,
  Heart,
  HelpCircle,
  Pause,
  Play,
  Share2,
  ShieldCheck,
  Square,
} from 'lucide-react';
import { IlluminatedIslamicFrame } from './IlluminatedIslamicFrame';
import { StoryQuizView } from './StoryQuizView';
import { StorySymbolArtwork } from './StorySymbolArtwork';
import { StoryVideoPlayer } from './StoryVideoPlayer';
import {
  StoryProgressRecord,
  StoryRecord,
  pickText,
} from '../data/storiesTypes';
import { useLanguage } from '../i18n/LanguageContext';
import { formatTemplate } from '../i18n/translations';
import {
  fetchTtsBlobUrl,
  getCachedTtsBlobUrl,
  speakSpeechQueue,
  splitIntoSpeechChunks,
  stopBrowserSpeech,
  unlockAudioElement,
  unlockBrowserSpeech,
} from '../lib/tts';

interface StoryDetailViewProps {
  story: StoryRecord;
  progress: StoryProgressRecord | undefined;
  initialTab?: DetailTab;
  autoStartVideo?: boolean;
  onBack: () => void;
  onToggleFavorite: (storyId: string) => void;
  onToggleComplete: (storyId: string) => void;
  onQuizComplete: (storyId: string, score: number, total: number) => void;
}

export type DetailTab = 'story' | 'audio' | 'video' | 'glossary' | 'quiz';

export const StoryDetailView: React.FC<StoryDetailViewProps> = ({
  story,
  progress,
  initialTab = 'video',
  autoStartVideo = false,
  onBack,
  onToggleFavorite,
  onToggleComplete,
  onQuizComplete,
}) => {
  const { lang: language, t, dir } = useLanguage();
  const [activeTab, setActiveTab] = useState<DetailTab>(initialTab);
  const [shareFeedback, setShareFeedback] = useState(false);

  // Full story narration state
  const [narrationState, setNarrationState] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const [narratingChapterIdx, setNarratingChapterIdx] = useState<number>(-1);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const reqIdRef = useRef(0);

  const isFavorite = Boolean(progress?.favorite);
  const isCompleted = Boolean(progress?.completed);
  const customAudioUrl = story.audioUrl?.trim();
  const isSafeAudioUrl = Boolean(customAudioUrl && /^https:\/\//.test(customAudioUrl));

  const stopNarration = useCallback(() => {
    reqIdRef.current += 1;
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
      audioRef.current = null;
    }
    if (audioElRef.current) {
      try {
        audioElRef.current.onended = null;
        audioElRef.current.onerror = null;
        audioElRef.current.pause();
      } catch {
        // ignore
      }
    }
    stopBrowserSpeech();
    setNarratingChapterIdx(-1);
    setNarrationState('idle');
  }, []);

  useEffect(() => {
    return () => {
      stopNarration();
      if (blobUrlRef.current) {
        blobUrlRef.current = null;
      }
    };
  }, [stopNarration]);

  useEffect(() => {
    stopNarration();
    setActiveTab(initialTab);
  }, [initialTab, story.id, stopNarration]);

  // Complete story chapters for full uninterrupted narration (zero truncation!)
  const narrationChapters = useMemo(() => {
    const items: { title: string; text: string }[] = [
      {
        title: pickText(story.title, language),
        text: `${pickText(story.title, language)}. ${pickText(story.summary, language)}`,
      },
      ...story.events.map((ev) => ({
        title: pickText(ev.title, language),
        text: `${pickText(ev.title, language)}. ${pickText(ev.description, language)}`,
      })),
    ];
    story.verses.forEach((v) => {
      const refText = pickText(v.surahRef, language);
      const quote =
        language === 'ar'
          ? v.arabicText
          : language === 'fr'
            ? v.translation.fr
            : v.translation.en;
      items.push({
        title: refText,
        text: `${quote}. ${refText}`,
      });
    });
    if (story.lessons.length > 0) {
      items.push({
        title: t.stories.lessonsTitle,
        text: `${t.stories.lessonsTitle}. ${story.lessons.map((l) => pickText(l, language)).join('. ')}`,
      });
    }
    return items;
  }, [language, story, t.stories.lessonsTitle]);

  const handlePlayPauseNarration = async (startChapter = 0) => {
    unlockAudioElement(audioElRef.current);
    unlockBrowserSpeech();
    if (startChapter === 0 && narrationState === 'playing' && audioRef.current) {
      audioRef.current.pause();
      setNarrationState('paused');
      return;
    }
    if (startChapter === 0 && narrationState === 'paused' && audioRef.current) {
      try {
        await audioRef.current.play();
        setNarrationState('playing');
      } catch {
        stopNarration();
      }
      return;
    }
    if (startChapter === 0 && narrationState === 'playing') {
      stopNarration();
      return;
    }

    stopNarration();
    const myReqId = ++reqIdRef.current;

    if (isSafeAudioUrl && customAudioUrl) {
      const audio = new Audio(customAudioUrl);
      audioRef.current = audio;
      audio.onended = () => setNarrationState('idle');
      audio.onerror = () => stopNarration();
      try {
        await audio.play();
        setNarrationState('playing');
      } catch {
        stopNarration();
      }
      return;
    }

    // Build flattened sentence queue covering the FULL story from startChapter onward
    const flatQueue: { text: string; chapterIdx: number }[] = [];
    for (let i = startChapter; i < narrationChapters.length; i++) {
      const chChunks = splitIntoSpeechChunks(narrationChapters[i].text, 150);
      for (const c of chChunks) {
        flatQueue.push({ text: c, chapterIdx: i });
      }
    }
    if (flatQueue.length === 0) return;

    const fallbackFrom = (idx: number) => {
      if (reqIdRef.current !== myReqId) return;
      const slice = flatQueue.slice(idx);
      setNarrationState('playing');
      const ok = speakSpeechQueue(
        slice.map((item) => item.text),
        language,
        {
          onChunkStart: (offset) => {
            if (reqIdRef.current !== myReqId) return;
            setNarratingChapterIdx(slice[offset]?.chapterIdx ?? startChapter);
          },
          onEnd: () => {
            if (reqIdRef.current !== myReqId) return;
            setNarratingChapterIdx(-1);
            setNarrationState('idle');
          },
          onError: () => {
            if (reqIdRef.current !== myReqId) return;
            setNarratingChapterIdx(-1);
            setNarrationState('idle');
          },
        }
      );
      if (!ok) setNarrationState('idle');
    };

    const preloadIdx = (idx: number) => {
      const text = flatQueue[idx]?.text;
      if (!text) return;
      if (getCachedTtsBlobUrl(text, { lang: language, voice: 'Charon' })) return;
      void fetchTtsBlobUrl(text, { lang: language, voice: 'Charon', fast: true, timeoutMs: 16000 });
    };

    const playIdx = (idx: number) => {
      if (reqIdRef.current !== myReqId) return;
      if (idx >= flatQueue.length) {
        setNarratingChapterIdx(-1);
        setNarrationState('idle');
        return;
      }

      const item = flatQueue[idx];
      setNarratingChapterIdx(item.chapterIdx);
      preloadIdx(idx + 1);
      preloadIdx(idx + 2);

      const startAudio = (url: string) => {
        if (reqIdRef.current !== myReqId) return;
        const el = audioElRef.current;
        if (!el) {
          fallbackFrom(idx);
          return;
        }
        el.onended = () => {
          if (reqIdRef.current !== myReqId) return;
          playIdx(idx + 1);
        };
        el.onerror = () => fallbackFrom(idx);
        el.src = url;
        el.volume = 1;
        setNarrationState('playing');
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => fallbackFrom(idx));
        }
      };

      const cached = getCachedTtsBlobUrl(item.text, { lang: language, voice: 'Charon' });
      if (cached) {
        startAudio(cached);
        return;
      }

      setNarrationState('loading');
      void fetchTtsBlobUrl(item.text, {
        lang: language,
        voice: 'Charon',
        fast: true,
        timeoutMs: 16000,
      }).then((url) => {
        if (reqIdRef.current !== myReqId) return;
        if (!url) {
          fallbackFrom(idx);
          return;
        }
        startAudio(url);
      });
    };

    playIdx(0);
  };

  // Clear cached narration blob when language changes
  useEffect(() => {
    stopNarration();
    if (blobUrlRef.current) {
      blobUrlRef.current = null;
    }
  }, [language, stopNarration]);

  const handleShare = async () => {
    const shareTitle = pickText(story.title, language);
    const shareText = `${shareTitle}\n${pickText(story.summary, language)}\n${window.location.href}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: shareTitle, text: shareText, url: window.location.href });
        return;
      }
    } catch {
      // fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setShareFeedback(true);
      setTimeout(() => setShareFeedback(false), 2400);
    } catch {
      // ignore
    }
  };

  const tabs: { id: DetailTab; label: string; icon: React.ReactNode }[] = [
    { id: 'video', label: t.stories.tabVideo, icon: <Film className="w-4 h-4 shrink-0" /> },
    { id: 'audio', label: t.stories.tabAudio, icon: <Headphones className="w-4 h-4 shrink-0" /> },
    { id: 'story', label: t.stories.tabStory, icon: <BookOpen className="w-4 h-4 shrink-0" /> },
    { id: 'glossary', label: t.stories.tabGlossary, icon: <BookMarked className="w-4 h-4 shrink-0" /> },
    { id: 'quiz', label: t.stories.tabQuiz, icon: <HelpCircle className="w-4 h-4 shrink-0" /> },
  ];

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  return (
    <div dir={dir} className="space-y-6">
      <audio ref={audioElRef} preload="auto" playsInline className="hidden" />
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-400 hover:text-emerald-950 dark:hover:text-emerald-300 transition-colors"
        >
          <BackIcon className="w-4 h-4" />
          <span>{t.stories.backToLibrary}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(story.id)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              isFavorite
                ? 'border-amber-500/70 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:border-amber-500/60'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            <span>{isFavorite ? t.stories.removeFavorite : t.stories.addFavorite}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleComplete(story.id)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              isCompleted
                ? 'border-emerald-700 bg-emerald-800 text-white'
                : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:border-emerald-700'
            }`}
          >
            {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
            <span>{isCompleted ? t.stories.markedComplete : t.stories.markComplete}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="min-h-[38px] px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:border-emerald-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>{shareFeedback ? t.stories.shareCopied : t.stories.shareStory}</span>
          </button>
        </div>
      </div>

      {/* Hero Section */}
      <div className="rounded-3xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 aspect-video lg:aspect-auto lg:min-h-[260px]">
            <StorySymbolArtwork
              story={story}
              alt={pickText(story.title, language)}
              className="w-full h-full"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-4">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              {pickText(story.eraLabel, language)}
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">
                {formatTemplate(t.stories.readingMinTemplate, { n: story.readingMinutes })}
              </span>
              {progress && progress.quizTotal > 0 && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span className="text-emerald-800 dark:text-emerald-400 tabular-nums">
                    {formatTemplate(t.stories.quizScoreTemplate, {
                      score: progress.quizScore,
                      total: progress.quizTotal,
                    })}
                  </span>
                </>
              )}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50 leading-tight">
              {pickText(story.title, language)}
            </h1>
            <p className="text-sm sm:text-base font-medium text-emerald-800 dark:text-emerald-400">
              {pickText(story.subtitle, language)}
            </p>
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
              {pickText(story.summary, language)}
            </p>
            {story.isProphet && (
              <p className="text-xs text-stone-500 dark:text-stone-400 flex items-center gap-1.5 pt-1">
                <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>{t.stories.nonDepictionBanner}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-stone-200 dark:border-stone-800">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[42px] px-4 py-2 text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                active
                  ? 'border-emerald-800 dark:border-emerald-400 text-emerald-800 dark:text-emerald-400'
                  : 'border-transparent text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'story' && (
        <div className="space-y-8">
          {/* Ordered Events Timeline */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">
              {t.stories.eventsTitle}
            </h2>
            <ol className="space-y-4">
              {story.events.map((ev, idx) => (
                <li
                  key={ev.id || idx}
                  className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 sm:p-6 space-y-2.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-50 flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-emerald-800 text-white text-xs font-bold inline-flex items-center justify-center shrink-0 tabular-nums">
                        {idx + 1}
                      </span>
                      <span>{pickText(ev.title, language)}</span>
                    </h3>
                    <span
                      className={`text-xs font-semibold ${
                        ev.factLevel === 'established'
                          ? 'text-emerald-800 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {ev.factLevel === 'established'
                        ? t.stories.factEstablished
                        : t.stories.factHistorical}
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-stone-700 dark:text-stone-300 leading-relaxed">
                    {pickText(ev.description, language)}
                  </p>
                  {ev.note && pickText(ev.note, language) && (
                    <p className="text-xs text-stone-500 dark:text-stone-400 pt-1">
                      {pickText(ev.note, language)}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </section>

          {/* Quranic Verses & Sahih Hadith */}
          {story.verses.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">
                {t.stories.versesTitle}
              </h2>
              <div className="space-y-5">
                {story.verses.map((v, idx) => (
                  <IlluminatedIslamicFrame
                    key={idx}
                    compact
                    showLanterns={false}
                    dir={dir}
                    bannerDir={language === 'ar' ? 'rtl' : 'ltr'}
                    bannerText={
                      v.kind === 'quran' ? t.stories.quranBadge : t.stories.hadithBadge
                    }
                    footerSeal={pickText(v.surahRef, language)}
                  >
                    <div className="space-y-4">
                      <p
                        dir="rtl"
                        className="font-quran text-xl sm:text-2xl leading-[2.1] text-[#1A140B] text-center"
                      >
                        {v.arabicText}
                      </p>
                      {language !== 'ar' && (
                        <p
                          dir="ltr"
                          className="text-sm sm:text-base text-[#4B3A1E] text-center leading-relaxed max-w-2xl mx-auto"
                        >
                          {language === 'fr' ? v.translation.fr : v.translation.en}
                        </p>
                      )}
                    </div>
                  </IlluminatedIslamicFrame>
                ))}
              </div>
            </section>
          )}

          {/* Educational Lessons */}
          {story.lessons.length > 0 && (
            <section className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 space-y-4">
              <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">
                {t.stories.lessonsTitle}
              </h2>
              <ul className="space-y-3">
                {story.lessons.map((lesson, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm sm:text-base text-stone-700 dark:text-stone-300 leading-relaxed"
                  >
                    <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5 shrink-0">
                      ❖
                    </span>
                    <span>{pickText(lesson, language)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Authenticity & Sources */}
          <section className="rounded-2xl border border-[#D4AF37]/35 bg-[#FDFBF5] dark:bg-stone-900/80 p-6 space-y-4">
            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-50 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-800 dark:text-emerald-400 shrink-0" />
                <span>{t.stories.authenticityTitle}</span>
              </h2>
              <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                {pickText(story.authenticityNote, language)}
              </p>
            </div>
            {story.sources.length > 0 && (
              <div className="pt-2 border-t border-stone-200/80 dark:border-stone-800 space-y-2">
                <h3 className="text-xs font-bold text-stone-600 dark:text-stone-400">
                  {t.stories.sourcesTitle}
                </h3>
                <ul className="space-y-1 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                  {story.sources.map((src, idx) => (
                    <li key={idx}>• {pickText(src, language)}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'audio' && (
        <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-5 relative aspect-video md:aspect-auto md:min-h-[250px] overflow-hidden bg-[#06291D]">
              <StorySymbolArtwork
                story={story}
                alt={pickText(story.title, language)}
                className="w-full h-full"
              />
              <button
                type="button"
                onClick={() => {
                  stopNarration();
                  setActiveTab('video');
                }}
                className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent flex items-end justify-between p-4 text-white text-xs font-semibold hover:from-black/80 transition-colors"
              >
                <span>{t.stories.tabVideo}</span>
                <span className="inline-flex items-center gap-1.5 text-[#F2D67B]">
                  <Film className="w-4 h-4" />
                  <span>{t.stories.videoPlay}</span>
                </span>
              </button>
            </div>

            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-5">
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">
                  {t.stories.audioTitle}
                </h2>
                <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  {t.stories.audioDesc}
                </p>
                <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
                  {isSafeAudioUrl ? t.stories.audioCustomLabel : t.stories.audioGeneratedLabel}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handlePlayPauseNarration()}
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  {narrationState === 'playing' ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  <span>
                    {narrationState === 'loading'
                      ? t.stories.audioLoading
                      : narrationState === 'playing'
                      ? t.stories.audioPause
                      : t.stories.audioPlayFull}
                  </span>
                </button>

                {narrationState !== 'idle' && (
                  <button
                    type="button"
                    onClick={stopNarration}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 text-sm font-semibold inline-flex items-center gap-2 hover:border-red-500 transition-colors"
                  >
                    <Square className="w-4 h-4" />
                    <span>{t.stories.audioStop}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    stopNarration();
                    setActiveTab('video');
                  }}
                  className="min-h-[46px] px-4 py-2.5 rounded-xl border border-[#D4AF37]/60 text-emerald-900 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Film className="w-4 h-4" />
                  <span>{t.stories.tabVideo}</span>
                </button>
              </div>

              <div className="border-t border-stone-200 dark:border-stone-800 pt-4 space-y-2 max-h-60 overflow-y-auto">
                {narrationChapters.map((ch, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => void handlePlayPauseNarration(idx)}
                    className={`w-full text-start px-3 py-2 rounded-xl text-xs sm:text-sm transition-colors ${
                      narratingChapterIdx === idx
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-300 font-semibold border border-emerald-700/30'
                        : 'text-stone-600 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-800/60 border border-transparent'
                    }`}
                  >
                    <span className="tabular-nums me-1.5 text-emerald-800 dark:text-emerald-400">
                      {idx + 1}.
                    </span>
                    <span>{ch.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'video' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">
              {t.stories.videoTitle}
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              {t.stories.videoDesc}
            </p>
          </div>
          <StoryVideoPlayer story={story} autoStart={autoStartVideo} />
        </div>
      )}

      {activeTab === 'glossary' && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">
              {t.stories.glossaryTitle}
            </h2>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              {t.stories.glossaryDesc}
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {story.glossary.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 space-y-1.5"
              >
                <h3 className="text-base font-bold text-emerald-800 dark:text-emerald-400">
                  {pickText(item.term, language)}
                </h3>
                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  {pickText(item.definition, language)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'quiz' && (
        <StoryQuizView
          questions={story.quiz}
          bestScore={progress?.quizScore}
          bestTotal={progress?.quizTotal}
          onComplete={(score, total) => onQuizComplete(story.id, score, total)}
        />
      )}
    </div>
  );
};
