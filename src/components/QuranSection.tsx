import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Languages,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import {
  getLocalizedReciterName,
  getLocalizedReciterShortName,
  getLocalizedReciterStyle,
  getLocalizedReciters,
  getLocalizedSilatHadiths,
  getLocalizedSilatVerses,
} from '../data/islamicLibraryI18n';
import { QURAN_RECITERS, QuranReciter, getAyahAudioUrl } from '../data/reciters';
import { useLanguage } from '../i18n/LanguageContext';
import { formatTemplate } from '../i18n/translations';
import { HadithJourneysMapView } from './HadithJourneysMapView';
import { IlluminatedIslamicFrame } from './IlluminatedIslamicFrame';
import { IlluminatedMushaf, MushafAyah, toArabicIndic } from './IlluminatedMushaf';
import { QuranSearchBar } from './QuranSearchBar';
import { SahihLibraryView } from './SahihLibraryView';

interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  revelationType: 'Meccan' | 'Medinan';
  numberOfAyahs: number;
}

const QURAN_BOOKMARK_KEY = 'silat_quran_bookmark_v1';
const QURAN_RECITER_KEY = 'silat_quran_reciter_v1';

function formatAudioClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

export const QuranSection: React.FC = () => {
  const { lang, isRtl, t, formatNumber } = useLanguage();
  const [subTab, setSubTab] = useState<'silat' | 'mushaf' | 'sahihayn' | 'journeys'>('mushaf');
  const [readerLayout, setReaderLayout] = useState<'mushaf_page' | 'verse_list'>('mushaf_page');
  const [selectedAyahNumber, setSelectedAyahNumber] = useState<number | null>(null);
  const [copiedAyah, setCopiedAyah] = useState(false);
  const [bannerFailed, setBannerFailed] = useState(false);

  // Surah list & reader state
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [surahListLoading, setSurahListLoading] = useState(false);
  const [surahListError, setSurahListError] = useState('');
  const [surahSearch, setSurahSearch] = useState('');

  const [selectedSurah, setSelectedSurah] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(QURAN_BOOKMARK_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { surah?: number };
        if (parsed.surah && parsed.surah >= 1 && parsed.surah <= 114) {
          return parsed.surah;
        }
      }
    } catch {
      // ignore
    }
    return 1;
  });

  const [ayahs, setAyahs] = useState<MushafAyah[]>([]);
  const [loadedSurahNumber, setLoadedSurahNumber] = useState<number | null>(null);
  const [surahLoading, setSurahLoading] = useState(false);
  const [surahError, setSurahError] = useState('');
  const [showTafsir, setShowTafsir] = useState(lang === 'ar');
  const [showTranslation, setShowTranslation] = useState(lang !== 'ar');

  useEffect(() => {
    if (lang === 'ar') {
      setShowTafsir(true);
      setShowTranslation(false);
    } else {
      setShowTranslation(true);
    }
  }, [lang]);

  // Reciters & Audio Player state
  const [reciterStyleFilter, setReciterStyleFilter] = useState<'all' | 'مرتل' | 'مجود'>('all');
  const [reciterId, setReciterId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(QURAN_RECITER_KEY);
      if (saved && QURAN_RECITERS.some((r) => r.id === saved)) {
        return saved;
      }
    } catch {
      // ignore
    }
    return QURAN_RECITERS[0].id;
  });

  const localizedReciters = useMemo(() => getLocalizedReciters(lang), [lang]);
  const activeReciter: QuranReciter = useMemo(
    () => QURAN_RECITERS.find((r) => r.id === reciterId) || QURAN_RECITERS[0],
    [reciterId]
  );

  const visibleReciters = useMemo(() => {
    if (reciterStyleFilter === 'all') return localizedReciters;
    return localizedReciters.filter((r) => r.style === reciterStyleFilter);
  }, [localizedReciters, reciterStyleFilter]);

  const silatVerses = useMemo(() => getLocalizedSilatVerses(lang), [lang]);
  const silatHadiths = useMemo(() => getLocalizedSilatHadiths(lang), [lang]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [playingAyahNumber, setPlayingAyahNumber] = useState<number | null>(null);
  const [repeatAyah, setRepeatAyah] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<0.75 | 1 | 1.25>(1);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioError, setAudioError] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadAudioRef = useRef<HTMLAudioElement | null>(null);
  const pendingJumpRef = useRef<{
    surahNumber: number;
    ayahNumberInSurah: number;
    globalAyahNumber?: number;
    autoPlay?: boolean;
  } | null>(null);

  // Bookmark state
  const [bookmarkSurah, setBookmarkSurah] = useState<number | null>(() => {
    try {
      const saved = localStorage.getItem(QURAN_BOOKMARK_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { surah?: number };
        return parsed.surah || null;
      }
    } catch {
      return null;
    }
    return null;
  });

  const fetchSurahList = useCallback(async () => {
    setSurahListLoading(true);
    setSurahListError('');
    try {
      const res = await fetch('https://api.alquran.cloud/v1/surah');
      if (!res.ok) throw new Error('Network error');
      const json = (await res.json()) as { data?: SurahMeta[] };
      if (Array.isArray(json.data)) {
        setSurahs(json.data);
      } else {
        throw new Error('Invalid format');
      }
    } catch {
      setSurahListError(t.quran.surahsError);
    } finally {
      setSurahListLoading(false);
    }
  }, [t.quran.surahsError]);

  const fetchSurahContent = useCallback(
    async (surahNumber: number) => {
      setSurahLoading(true);
      setSurahError('');
      try {
        const res = await fetch(
          `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,ar.muyassar,en.sahih,fr.hamidullah`
        );
        if (!res.ok) throw new Error('Network error');
        const json = (await res.json()) as {
          data?: {
            ayahs: { number: number; numberInSurah: number; text: string }[];
          }[];
        };
        const editions = json.data;
        if (!Array.isArray(editions) || editions.length < 1) {
          throw new Error('Invalid surah response');
        }
        const uthmani = editions[0].ayahs || [];
        const muyassar = editions[1]?.ayahs || [];
        const sahihEn = editions[2]?.ayahs || [];
        const hamidullahFr = editions[3]?.ayahs || [];

        const merged: MushafAyah[] = uthmani.map((a, idx) => ({
          number: a.number,
          numberInSurah: a.numberInSurah,
          text: a.text,
          tafsir: muyassar[idx]?.text,
          translationEn: sahihEn[idx]?.text,
          translationFr: hamidullahFr[idx]?.text,
        }));
        setAyahs(merged);
        setLoadedSurahNumber(surahNumber);
      } catch {
        setSurahError(t.quran.surahLoadError);
      } finally {
        setSurahLoading(false);
      }
    },
    [t.quran.surahLoadError]
  );

  useEffect(() => {
    if (subTab === 'mushaf' && surahs.length === 0 && !surahListLoading) {
      void fetchSurahList();
    }
  }, [subTab, surahs.length, surahListLoading, fetchSurahList]);

  useEffect(() => {
    if (subTab === 'mushaf') {
      void fetchSurahContent(selectedSurah);
    }
  }, [subTab, selectedSurah, fetchSurahContent]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setPlayingAyahNumber(null);
    setAudioCurrentTime(0);
    setAudioDuration(0);
  }, []);

  const preloadNextAyah = useCallback(
    (currentGlobalAyah: number, rec: QuranReciter) => {
      const idx = ayahs.findIndex((a) => a.number === currentGlobalAyah);
      if (idx >= 0 && idx + 1 < ayahs.length) {
        const nextUrl = getAyahAudioUrl(rec, ayahs[idx + 1].number);
        if (!preloadAudioRef.current) {
          preloadAudioRef.current = new Audio();
        }
        preloadAudioRef.current.src = nextUrl;
        preloadAudioRef.current.preload = 'auto';
      }
    },
    [ayahs]
  );

  const startAyahPlayback = useCallback(
    (globalAyahNumber: number, rec: QuranReciter = activeReciter) => {
      setAudioError('');
      const audio = audioRef.current;
      if (!audio) return;

      setPlayingAyahNumber(globalAyahNumber);
      setSelectedAyahNumber(globalAyahNumber);
      audio.src = getAyahAudioUrl(rec, globalAyahNumber);
      audio.playbackRate = playbackRate;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          preloadNextAyah(globalAyahNumber, rec);
        })
        .catch(() => {
          setIsPlaying(false);
          setAudioError(
            formatTemplate(t.quran.reciterPlayError, {
              reciter: getLocalizedReciterShortName(rec, lang),
            })
          );
        });
    },
    [activeReciter, playbackRate, preloadNextAyah, lang, t.quran.reciterPlayError]
  );

  const playAyahAudio = useCallback(
    (globalAyahNumber: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (playingAyahNumber === globalAyahNumber) {
        if (isPlaying) {
          audio.pause();
          setIsPlaying(false);
        } else {
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        }
        return;
      }
      startAyahPlayback(globalAyahNumber, activeReciter);
    },
    [activeReciter, isPlaying, playingAyahNumber, startAyahPlayback]
  );

  const playSurahAudio = () => {
    if (ayahs.length === 0) return;
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      return;
    }
    const startTarget = playingAyahNumber || selectedAyahNumber || ayahs[0].number;
    if (playingAyahNumber === startTarget && audioRef.current?.src) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => startAyahPlayback(startTarget, activeReciter));
    } else {
      startAyahPlayback(startTarget, activeReciter);
    }
  };

  const handleSelectReciter = (nextReciter: QuranReciter) => {
    setReciterId(nextReciter.id);
    try {
      localStorage.setItem(QURAN_RECITER_KEY, nextReciter.id);
    } catch {
      // ignore
    }
    setAudioError('');

    const targetAyah = playingAyahNumber || selectedAyahNumber;
    if (isPlaying && targetAyah) {
      startAyahPlayback(targetAyah, nextReciter);
    } else if (targetAyah && audioRef.current) {
      audioRef.current.src = getAyahAudioUrl(nextReciter, targetAyah);
    }
  };

  const handlePrevAyah = () => {
    if (ayahs.length === 0) return;
    const currentIdx = ayahs.findIndex(
      (a) => a.number === (playingAyahNumber || selectedAyahNumber)
    );
    const targetIdx = currentIdx > 0 ? currentIdx - 1 : 0;
    startAyahPlayback(ayahs[targetIdx].number, activeReciter);
  };

  const handleNextAyah = () => {
    if (ayahs.length === 0) return;
    const currentIdx = ayahs.findIndex(
      (a) => a.number === (playingAyahNumber || selectedAyahNumber)
    );
    const targetIdx = currentIdx >= 0 && currentIdx + 1 < ayahs.length ? currentIdx + 1 : 0;
    startAyahPlayback(ayahs[targetIdx].number, activeReciter);
  };

  const handleAudioEnded = () => {
    if (playingAyahNumber !== null) {
      if (repeatAyah) {
        startAyahPlayback(playingAyahNumber, activeReciter);
        return;
      }
      const currentIdx = ayahs.findIndex((a) => a.number === playingAyahNumber);
      if (currentIdx >= 0 && currentIdx + 1 < ayahs.length) {
        startAyahPlayback(ayahs[currentIdx + 1].number, activeReciter);
        return;
      }
    }
    setIsPlaying(false);
    setPlayingAyahNumber(null);
    setAudioCurrentTime(0);
  };

  const handleSaveBookmark = (surahNum: number) => {
    try {
      localStorage.setItem(QURAN_BOOKMARK_KEY, JSON.stringify({ surah: surahNum }));
      setBookmarkSurah(surahNum);
    } catch {
      // ignore
    }
  };

  const openSurahFromVerse = (surahNum: number) => {
    stopAudio();
    setSelectedAyahNumber(null);
    setSelectedSurah(surahNum);
    setSubTab('mushaf');
  };

  const scrollToAyahElement = useCallback((globalAyahNumber: number) => {
    window.setTimeout(() => {
      const el = document.querySelector(`[data-ayah-number="${globalAyahNumber}"]`);
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
  }, []);

  const handleJumpToAyah = useCallback(
    (params: {
      surahNumber: number;
      ayahNumberInSurah: number;
      globalAyahNumber?: number;
      autoPlay?: boolean;
    }) => {
      setSubTab('mushaf');

      // Already on the target surah and its ayahs are loaded
      if (
        loadedSurahNumber === params.surahNumber &&
        !surahLoading &&
        ayahs.length > 0
      ) {
        const match =
          (params.globalAyahNumber
            ? ayahs.find((a) => a.number === params.globalAyahNumber)
            : undefined) ||
          ayahs.find((a) => a.numberInSurah === params.ayahNumberInSurah);

        if (match) {
          setSelectedAyahNumber(match.number);
          scrollToAyahElement(match.number);
          if (params.autoPlay) {
            startAyahPlayback(match.number, activeReciter);
          }
          return;
        }
      }

      stopAudio();
      pendingJumpRef.current = params;
      if (selectedSurah !== params.surahNumber) {
        setSelectedAyahNumber(null);
        setSelectedSurah(params.surahNumber);
      }
    },
    [
      activeReciter,
      ayahs,
      loadedSurahNumber,
      scrollToAyahElement,
      selectedSurah,
      startAyahPlayback,
      stopAudio,
      surahLoading,
    ]
  );

  // Fulfill pending search jump once target surah ayahs finish loading
  useEffect(() => {
    const pending = pendingJumpRef.current;
    if (!pending) return;
    if (surahLoading || loadedSurahNumber !== pending.surahNumber || ayahs.length === 0) {
      return;
    }

    const match =
      (pending.globalAyahNumber
        ? ayahs.find((a) => a.number === pending.globalAyahNumber)
        : undefined) ||
      ayahs.find((a) => a.numberInSurah === pending.ayahNumberInSurah);

    pendingJumpRef.current = null;
    if (match) {
      setSelectedAyahNumber(match.number);
      scrollToAyahElement(match.number);
      if (pending.autoPlay) {
        startAyahPlayback(match.number, activeReciter);
      }
    }
  }, [activeReciter, ayahs, loadedSurahNumber, scrollToAyahElement, startAyahPlayback, surahLoading]);

  const getSurahDisplayName = (meta?: SurahMeta) => {
    if (!meta) return `${t.quran.surahPrefix} ${formatNumber(selectedSurah)}`;
    return lang === 'ar' ? meta.name : meta.englishName;
  };

  const getAyahTranslation = (ayah: MushafAyah) =>
    lang === 'fr' ? ayah.translationFr || ayah.translationEn : ayah.translationEn;

  const currentSurahMeta = surahs.find((s) => s.number === selectedSurah);
  const currentSurahDisplayName = getSurahDisplayName(currentSurahMeta);
  const filteredSurahs = surahs.filter((s) => {
    const q = surahSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.includes(q) ||
      s.englishName.toLowerCase().includes(q) ||
      String(s.number) === q
    );
  });

  const activeAyahObj = ayahs.find(
    (a) => a.number === (playingAyahNumber || selectedAyahNumber)
  );
  const ArrowIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-8">
      {/* Hidden shared audio element */}
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setAudioCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration || 0)}
        onEnded={handleAudioEnded}
        onError={() => {
          setIsPlaying(false);
          setAudioError(t.quran.audioLoadError);
        }}
      />

      {/* Editorial Quran Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="text-xs text-stone-500 dark:text-stone-400">
              {formatTemplate(t.quran.kicker, { count: formatNumber(QURAN_RECITERS.length) })}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-50 [text-wrap:balance]">
              {t.quran.heroTitle}
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed max-w-xl">
              {t.quran.heroDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl">
              <button
                type="button"
                onClick={() => setSubTab('mushaf')}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  subTab === 'mushaf'
                    ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {t.quran.tabMushaf}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setSubTab('sahihayn');
                }}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  subTab === 'sahihayn'
                    ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {t.quran.tabSahihayn}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setSubTab('journeys');
                }}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  subTab === 'journeys'
                    ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {lang === 'ar'
                  ? 'مدارات الحديث'
                  : lang === 'fr'
                    ? 'Voyages du Hadith'
                    : 'Hadith Journeys'}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setSubTab('silat');
                }}
                className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  subTab === 'silat'
                    ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {t.quran.tabSilat}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 min-h-[200px] bg-stone-200 dark:bg-stone-800 relative">
          {!bannerFailed ? (
            <img
              src="/src/assets/images/quran_mushaf_banner_1797277483470.jpg"
              alt={t.quran.bannerAlt}
              referrerPolicy="no-referrer"
              onError={() => setBannerFailed(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full min-h-[200px] flex items-center justify-center p-6 bg-stone-100 dark:bg-stone-900">
              <BookOpen className="w-10 h-10 text-emerald-800 dark:text-emerald-400" />
            </div>
          )}
        </div>
      </section>

      {subTab === 'sahihayn' ? (
        <SahihLibraryView />
      ) : subTab === 'journeys' ? (
        <HadithJourneysMapView />
      ) : subTab === 'silat' ? (
        <div className="space-y-8">
          {/* Embedded Verses inside Illuminated Parchment Frame */}
          <IlluminatedIslamicFrame
            bannerText={t.quran.silatVersesBanner}
            subBanner={
              <p className="text-center text-xs font-semibold text-[#6B3E0C]">
                {t.quran.silatVersesSub}
              </p>
            }
            footerSeal={t.quran.silatVersesSeal}
          >
            <div className="divide-y divide-[#D49B27]/40">
              {silatVerses.map((verse) => (
                <article key={verse.id} className="py-5 first:pt-1 last:pb-1 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B3E0C]">
                    <span className="font-bold">
                      {verse.surahName} · {verse.ayahNumber}
                    </span>
                    <button
                      type="button"
                      onClick={() => openSurahFromVerse(verse.surahIndex)}
                      className="inline-flex items-center gap-1 text-[#065F46] font-bold hover:underline min-h-[36px]"
                    >
                      <span>{t.quran.openSurahInMushaf}</span>
                      <ArrowIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p
                    dir="rtl"
                    className="font-quran text-2xl sm:text-[28px] text-[#1A140B] leading-[52px] text-center font-bold px-2 py-1"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(to bottom, transparent 0px, transparent 50px, rgba(180, 132, 62, 0.22) 51px, rgba(180, 132, 62, 0.22) 52px)',
                    }}
                  >
                    ﴿{verse.arabicText}﴾
                  </p>

                  <div className="pt-2 space-y-1 text-center sm:text-start">
                    <p className="text-sm font-medium text-[#3F2E12]">{verse.meaning}</p>
                    <p className="text-xs text-[#78551E]">{verse.reflection}</p>
                  </div>
                </article>
              ))}
            </div>
          </IlluminatedIslamicFrame>

          {/* Embedded Hadiths inside Illuminated Parchment Frame */}
          <IlluminatedIslamicFrame
            bannerText={t.quran.silatHadithsBanner}
            subBanner={
              <p className="text-center text-xs font-semibold text-[#6B3E0C]">
                {t.quran.silatHadithsSub}
              </p>
            }
            footerSeal={t.quran.silatHadithsSeal}
          >
            <div className="divide-y divide-[#D49B27]/40">
              {silatHadiths.map((hadith) => (
                <article key={hadith.id} className="py-5 first:pt-1 last:pb-1 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B3E0C] font-semibold">
                    <span>{hadith.source}</span>
                    <span>· {hadith.narrator}</span>
                  </div>

                  <p
                    className={`${
                      lang === 'ar' ? 'font-quran text-xl sm:text-2xl leading-[48px]' : 'text-base sm:text-lg leading-relaxed'
                    } text-[#1A140B] text-center font-bold px-2 py-1`}
                    style={
                      lang === 'ar'
                        ? {
                            backgroundImage:
                              'repeating-linear-gradient(to bottom, transparent 0px, transparent 46px, rgba(180, 132, 62, 0.22) 47px, rgba(180, 132, 62, 0.22) 48px)',
                          }
                        : undefined
                    }
                  >
                    {hadith.text}
                  </p>

                  <p className="text-xs sm:text-sm text-[#5C3D0E] text-center sm:text-start pt-1">
                    {hadith.benefit}
                  </p>
                </article>
              ))}
            </div>
          </IlluminatedIslamicFrame>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Advanced Keyword & Surah:Ayah Search Bar */}
          <QuranSearchBar
            surahs={surahs}
            currentSurah={selectedSurah}
            currentSurahName={currentSurahDisplayName}
            onSelectSurah={(surahNum) => {
              stopAudio();
              setSelectedAyahNumber(null);
              setSelectedSurah(surahNum);
            }}
            onJumpToAyah={handleJumpToAyah}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Surah Selector Sidebar */}
          <aside className="lg:col-span-4 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={surahSearch}
                onChange={(e) => setSurahSearch(e.target.value)}
                placeholder={t.quran.surahSearchPlaceholder}
                aria-label={t.quran.surahSearchAria}
                className="w-full min-h-[44px] ps-9 pe-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            {surahListLoading ? (
              <div className="py-8 text-center text-xs text-stone-500">
                {t.quran.loadingSurahs}
              </div>
            ) : surahListError ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs text-red-600 dark:text-red-400">{surahListError}</p>
                <button
                  type="button"
                  onClick={() => void fetchSurahList()}
                  className="min-h-[40px] px-4 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t.common.retry}</span>
                </button>
              </div>
            ) : (
              <div className="max-h-[460px] overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800 pe-1">
                {filteredSurahs.map((s) => (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setSelectedAyahNumber(null);
                      setSelectedSurah(s.number);
                    }}
                    className={`w-full min-h-[44px] px-3 py-2.5 flex items-center justify-between text-start rounded-xl transition-colors ${
                      selectedSurah === s.number
                        ? 'bg-emerald-800 text-white'
                        : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono tabular-nums opacity-75 w-6">
                        {formatNumber(s.number)}
                      </span>
                      <span className="text-sm font-bold">{getSurahDisplayName(s)}</span>
                    </div>
                    <span className="text-xs opacity-75 tabular-nums whitespace-nowrap">
                      {formatNumber(s.numberOfAyahs)} {t.quran.ayahUnit}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </aside>

          {/* Active Surah Reader, Reciters Selector & Mushaf */}
          <div className="lg:col-span-8 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-6 space-y-5">
            {/* Surah Header & Primary Playback */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
              <div>
                <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
                  {currentSurahDisplayName}
                </h2>
                <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  {currentSurahMeta
                    ? `${currentSurahMeta.revelationType === 'Meccan' ? t.quran.meccan : t.quran.medinan} · ${formatNumber(currentSurahMeta.numberOfAyahs)} ${t.quran.ayahUnit}`
                    : t.quran.tabMushaf}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={ayahs.length === 0}
                  onClick={playSurahAudio}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>{t.quran.stopRecitation}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>{t.quran.playSurah}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleSaveBookmark(selectedSurah)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    bookmarkSurah === selectedSurah
                      ? 'border-emerald-700 text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30'
                      : 'border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                  <span>
                    {bookmarkSurah === selectedSurah
                      ? t.quran.bookmarkedLabel
                      : t.quran.saveBookmark}
                  </span>
                </button>
              </div>
            </div>

            {/* Reciters Gallery */}
            <div className="bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
                  <h3 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {t.quran.chooseReciter}
                  </h3>
                  <span className="text-xs text-stone-500 dark:text-stone-400">
                    · {getLocalizedReciterName(activeReciter, lang)} (
                    {getLocalizedReciterStyle(activeReciter.style, lang)})
                  </span>
                </div>

                <div className="inline-flex items-center gap-1 p-0.5 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg">
                  {(['all', 'مرتل', 'مجود'] as const).map((styleTab) => (
                    <button
                      key={styleTab}
                      type="button"
                      onClick={() => setReciterStyleFilter(styleTab)}
                      className={`min-h-[30px] px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        reciterStyleFilter === styleTab
                          ? 'bg-emerald-800 text-white'
                          : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                      }`}
                    >
                      {styleTab === 'all'
                        ? t.common.all
                        : styleTab === 'مرتل'
                          ? t.quran.styleMurattal
                          : t.quran.styleMujawwad}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {visibleReciters.map((r) => {
                  const selected = r.id === activeReciter.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleSelectReciter(r)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-start shrink-0 transition-colors flex flex-col justify-center ${
                        selected
                          ? 'bg-emerald-800 border-emerald-800 text-white'
                          : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200 hover:border-stone-300 dark:hover:border-stone-700'
                      }`}
                    >
                      <span className="text-xs font-bold whitespace-nowrap">
                        {r.displayShortName}
                      </span>
                      <span
                        className={`text-[10px] whitespace-nowrap ${
                          selected ? 'text-emerald-100' : 'text-stone-500 dark:text-stone-400'
                        }`}
                      >
                        {r.displayStyle}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Audio Transport Bar */}
              {(isPlaying || playingAyahNumber !== null) && (
                <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                      {getLocalizedReciterName(activeReciter, lang)}
                      {activeAyahObj
                        ? ` · ${t.quran.ayahLabel} ${formatNumber(activeAyahObj.numberInSurah)}`
                        : ''}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handlePrevAyah}
                        aria-label={t.quran.prevAyahAria}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-white dark:hover:bg-stone-900"
                      >
                        {isRtl ? <SkipForward className="w-3.5 h-3.5" /> : <SkipBack className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={playSurahAudio}
                        aria-label={isPlaying ? t.common.pause : t.common.play}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-emerald-800 text-white hover:bg-emerald-900"
                      >
                        {isPlaying ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : (
                          <Play className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleNextAyah}
                        aria-label={t.quran.nextAyahAria}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-white dark:hover:bg-stone-900"
                      >
                        {isRtl ? <SkipBack className="w-3.5 h-3.5" /> : <SkipForward className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => setRepeatAyah((v) => !v)}
                        title={t.quran.repeatAyahTitle}
                        className={`min-h-[36px] px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                          repeatAyah
                            ? 'bg-emerald-800 border-emerald-800 text-white'
                            : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300'
                        }`}
                      >
                        <Repeat className="w-3 h-3" />
                        <span>{t.quran.repeatBtn}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setPlaybackRate((r) => (r === 1 ? 1.25 : r === 1.25 ? 0.75 : 1))
                        }
                        title={t.quran.speedTitle}
                        className="min-h-[36px] px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 text-[11px] font-mono tabular-nums text-stone-700 dark:text-stone-300"
                      >
                        {playbackRate}x
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-[11px] font-mono tabular-nums text-stone-500 w-9">
                      {formatAudioClock(audioCurrentTime)}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={audioDuration || 1}
                      step={0.1}
                      value={Math.min(audioCurrentTime, audioDuration || 1)}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (audioRef.current) {
                          audioRef.current.currentTime = val;
                          setAudioCurrentTime(val);
                        }
                      }}
                      aria-label={t.quran.ayahLabel}
                      className="flex-1 accent-emerald-800 cursor-pointer"
                    />
                    <span className="text-[11px] font-mono tabular-nums text-stone-500 w-9 text-end">
                      {formatAudioClock(audioDuration)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Layout & Tafsir/Translation Options */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 p-0.5 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl">
                <button
                  type="button"
                  onClick={() => setReaderLayout('mushaf_page')}
                  className={`min-h-[36px] px-3.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    readerLayout === 'mushaf_page'
                      ? 'bg-emerald-800 text-white'
                      : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                  }`}
                >
                  {t.quran.layoutMushaf}
                </button>
                <button
                  type="button"
                  onClick={() => setReaderLayout('verse_list')}
                  className={`min-h-[36px] px-3.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    readerLayout === 'verse_list'
                      ? 'bg-emerald-800 text-white'
                      : 'text-stone-600 dark:text-stone-300 hover:text-stone-900'
                  }`}
                >
                  {t.quran.layoutList}
                </button>
              </div>

              <div className="flex items-center gap-2">
                {lang === 'ar' && (
                  <button
                    type="button"
                    onClick={() => setShowTafsir((v) => !v)}
                    className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      showTafsir
                        ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                        : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    {t.quran.tafsirBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowTranslation((v) => !v)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                    showTranslation
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                      : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300'
                  }`}
                >
                  <Languages className="w-3.5 h-3.5" />
                  <span>{t.quran.translationBtn}</span>
                </button>
              </div>
            </div>

            {audioError && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-300">
                {audioError}
              </div>
            )}

            {surahLoading ? (
              <div className="py-12 text-center text-sm text-stone-500">
                {t.quran.loadingSurah}
              </div>
            ) : surahError ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm text-red-600 dark:text-red-400">{surahError}</p>
                <button
                  type="button"
                  onClick={() => void fetchSurahContent(selectedSurah)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold inline-flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{t.common.retry}</span>
                </button>
              </div>
            ) : readerLayout === 'mushaf_page' ? (
              <div className="space-y-4">
                <IlluminatedMushaf
                  surahNumber={selectedSurah}
                  surahName={currentSurahDisplayName}
                  revelationType={currentSurahMeta?.revelationType}
                  totalAyahs={currentSurahMeta?.numberOfAyahs || ayahs.length}
                  ayahs={ayahs}
                  activeAyahNumber={playingAyahNumber}
                  selectedAyahNumber={selectedAyahNumber}
                  isPlaying={isPlaying}
                  onSelectAyah={(ayah) => {
                    setSelectedAyahNumber(ayah.number);
                    playAyahAudio(ayah.number);
                  }}
                />

                {!activeAyahObj ? (
                  <p className="text-xs text-stone-500 dark:text-stone-400 text-center">
                    {formatTemplate(t.quran.mushafHint, {
                      reciter: getLocalizedReciterShortName(activeReciter, lang),
                    })}
                  </p>
                ) : (
                  <div className="bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-emerald-800 dark:text-emerald-400">
                        {currentSurahDisplayName} · {t.quran.ayahLabel}{' '}
                        {formatNumber(activeAyahObj.numberInSurah)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => playAyahAudio(activeAyahObj.number)}
                          className="min-h-[36px] px-3 py-1 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          {isPlaying && playingAyahNumber === activeAyahObj.number ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span>{t.common.stop}</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span>{t.quran.reciteBtn}</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const translationText =
                              lang !== 'ar' ? getAyahTranslation(activeAyahObj) : '';
                            const copyPayload = translationText
                              ? `﴿${activeAyahObj.text}﴾\n"${translationText}"\n[${currentSurahDisplayName} · ${t.quran.ayahLabel} ${activeAyahObj.numberInSurah}]`
                              : `﴿${activeAyahObj.text}﴾ [${currentSurahDisplayName} : ${activeAyahObj.numberInSurah}]`;
                            void navigator.clipboard
                              ?.writeText(copyPayload)
                              .then(() => {
                                setCopiedAyah(true);
                                setTimeout(() => setCopiedAyah(false), 1800);
                              });
                          }}
                          className="min-h-[36px] px-3 py-1 rounded-lg border border-stone-200 dark:border-stone-700 text-xs font-medium inline-flex items-center gap-1.5"
                        >
                          {copiedAyah ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                              <span>{t.quran.ayahCopiedBtn}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>{t.quran.copyAyahBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    {lang === 'ar' && showTafsir && activeAyahObj.tafsir && (
                      <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                        {activeAyahObj.tafsir}
                      </p>
                    )}
                    {showTranslation && (
                      <p
                        dir="ltr"
                        className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed text-left"
                      >
                        {getAyahTranslation(activeAyahObj) || t.quran.translationUnavailable}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <IlluminatedIslamicFrame
                bannerDir={selectedSurah !== 9 ? 'rtl' : lang === 'ar' ? 'rtl' : 'ltr'}
                bannerText={
                  selectedSurah !== 9
                    ? 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ'
                    : currentSurahDisplayName
                }
                subBanner={
                  <div className="flex items-center justify-center gap-3 text-xs text-[#6B3E0C] font-semibold">
                    <span>{currentSurahDisplayName}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {currentSurahMeta?.revelationType === 'Meccan'
                        ? t.quran.meccan
                        : t.quran.medinan}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatNumber(currentSurahMeta?.numberOfAyahs || ayahs.length)}{' '}
                      {t.quran.ayahUnit}
                    </span>
                  </div>
                }
                footerSeal={formatTemplate(t.quran.mushafFooterSeal, {
                  surah: currentSurahDisplayName,
                })}
              >
                <div className="divide-y divide-[#D49B27]/40">
                  {ayahs.map((ayah) => {
                    const isActiveAyah = isPlaying && playingAyahNumber === ayah.number;
                    const isSelectedAyah = selectedAyahNumber === ayah.number;
                    return (
                      <div
                        key={ayah.number}
                        data-ayah-number={ayah.number}
                        className={`py-5 space-y-2.5 rounded-xl px-3 transition-colors ${
                          isActiveAyah
                            ? 'bg-emerald-700/12'
                            : isSelectedAyah
                              ? 'bg-amber-500/15 ring-1 ring-[#C9A227]/50'
                              : ''
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <p
                            dir="rtl"
                            className="font-quran text-xl sm:text-2xl text-[#1A140B] font-bold leading-loose flex-1 text-right"
                          >
                            {ayah.text}{' '}
                            <span className="inline-flex items-center justify-center align-middle mx-1 w-7 h-7 rounded-full border border-[#B45309]/85 bg-[#FFFDF5] text-xs font-sans font-bold tabular-nums text-[#6B3E0C]">
                              {lang === 'ar' ? toArabicIndic(ayah.numberInSurah) : ayah.numberInSurah}
                            </span>
                          </p>
                          <button
                            type="button"
                            onClick={() => playAyahAudio(ayah.number)}
                            aria-label={`${t.quran.ayahLabel} ${ayah.numberInSurah}`}
                            className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border shrink-0 mt-1 transition-colors ${
                              isActiveAyah
                                ? 'bg-[#065F46] border-[#065F46] text-[#FEF08A]'
                                : 'bg-[#FFFDF5] border-[#D49B27] text-[#6B3E0C] hover:bg-[#FEF08A]/40'
                            }`}
                          >
                            {isActiveAyah ? (
                              <Pause className="w-4 h-4" />
                            ) : (
                              <Play className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        {lang === 'ar' && showTafsir && ayah.tafsir && (
                          <p className="text-xs sm:text-sm text-[#4B3412] leading-relaxed">
                            {ayah.tafsir}
                          </p>
                        )}

                        {showTranslation && (
                          <p
                            dir="ltr"
                            className="text-xs sm:text-sm text-[#4B3412] text-left leading-relaxed"
                          >
                            {getAyahTranslation(ayah) || t.quran.translationUnavailable}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </IlluminatedIslamicFrame>
            )}
          </div>
        </div>
        </div>
      )}
    </div>
  );
};
