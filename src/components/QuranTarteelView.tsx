import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Download,
  Headphones,
  Heart,
  Loader2,
  Moon,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Repeat1,
  Search,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FEATURED_SURAH_NUMBERS,
  TARTEEL_RECITERS,
  TarteelReciter,
  TarteelSurahMeta,
  getFullSurahAudioUrl,
  normalizeSearchDigits,
} from '../data/tarteelReciters';
import { useLanguage } from '../i18n/LanguageContext';
import { formatTemplate } from '../i18n/translations';
import { toArabicIndic } from './IlluminatedMushaf';

const FAVORITES_STORAGE_KEY = 'mishkat_tarteel_favorites_v1';
const LAST_PLAYED_STORAGE_KEY = 'mishkat_tarteel_last_v1';
const SANCTUARY_BACKDROP = '/src/assets/images/mishkat_splash_backdrop_1798290717432.jpg';

type RepeatMode = 'autoplay' | 'repeat' | 'off';
type SurahFilter = 'all' | 'Meccan' | 'Medinan' | 'favorites';
type StyleFilter = 'all' | 'murattal' | 'mujawwad';

interface TextAyah {
  numberInSurah: number;
  text: string;
}

const surahTextCache = new Map<number, TextAyah[]>();

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const QuranTarteelView: React.FC = () => {
  const { lang, isRtl, dir, t, formatNumber } = useLanguage();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shouldAutoPlayRef = useRef<boolean>(false);

  // Restore last played Surah and Reciter
  const initialLast = useMemo(() => {
    try {
      const raw = localStorage.getItem(LAST_PLAYED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { surah?: number; reciterId?: string };
        const s =
          parsed.surah && parsed.surah >= 1 && parsed.surah <= 114 ? parsed.surah : 1;
        const r =
          parsed.reciterId && TARTEEL_RECITERS.some((x) => x.id === parsed.reciterId)
            ? parsed.reciterId
            : TARTEEL_RECITERS[0].id;
        return { surah: s, reciterId: r };
      }
    } catch {
      // ignore
    }
    return { surah: 1, reciterId: TARTEEL_RECITERS[0].id };
  }, []);

  const [surahs, setSurahs] = useState<TarteelSurahMeta[]>([]);
  const [surahsLoading, setSurahsLoading] = useState(false);
  const [surahsError, setSurahsError] = useState('');

  const [selectedSurah, setSelectedSurah] = useState<number>(initialLast.surah);
  const [reciterId, setReciterId] = useState<string>(initialLast.reciterId);

  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 114);
        }
      }
    } catch {
      // ignore
    }
    return [1, 18, 36, 55, 67];
  });

  // Filters & search
  const [surahSearch, setSurahSearch] = useState('');
  const [surahFilter, setSurahFilter] = useState<SurahFilter>('all');
  const [reciterSearch, setReciterSearch] = useState('');
  const [styleFilter, setStyleFilter] = useState<StyleFilter>('all');

  // Audio playback state
  const [playing, setPlaying] = useState(false);
  const [buffering, setBuffering] = useState(false);
  const [audioError, setAudioError] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<0.75 | 1 | 1.25>(1);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('autoplay');

  // Sleep timer (minutes remaining in seconds)
  const [sleepMinutes, setSleepMinutes] = useState<0 | 15 | 30 | 60>(0);
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number>(0);

  // Optional follow-along Surah text drawer
  const [showText, setShowText] = useState(false);
  const [textAyahs, setTextAyahs] = useState<TextAyah[]>([]);
  const [textLoading, setTextLoading] = useState(false);
  const [textError, setTextError] = useState('');

  const activeReciter: TarteelReciter = useMemo(
    () => TARTEEL_RECITERS.find((r) => r.id === reciterId) || TARTEEL_RECITERS[0],
    [reciterId]
  );

  const activeSurahMeta = useMemo(
    () => surahs.find((s) => s.number === selectedSurah) || null,
    [surahs, selectedSurah]
  );

  const activeAudioUrl = useMemo(
    () => getFullSurahAudioUrl(activeReciter, selectedSurah),
    [activeReciter, selectedSurah]
  );

  // Persist last played state
  useEffect(() => {
    try {
      localStorage.setItem(
        LAST_PLAYED_STORAGE_KEY,
        JSON.stringify({ surah: selectedSurah, reciterId })
      );
    } catch {
      // ignore
    }
  }, [selectedSurah, reciterId]);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  // Fetch 114 Surah catalog
  const loadSurahs = useCallback(async () => {
    setSurahsLoading(true);
    setSurahsError('');
    try {
      const res = await fetch('https://api.alquran.cloud/v1/surah');
      if (!res.ok) throw new Error('network');
      const json = (await res.json()) as { data?: TarteelSurahMeta[] };
      if (!json.data || !Array.isArray(json.data)) throw new Error('invalid');
      setSurahs(json.data);
    } catch {
      setSurahsError(t.tarteel.surahsLoadError);
    } finally {
      setSurahsLoading(false);
    }
  }, [t.tarteel.surahsLoadError]);

  useEffect(() => {
    void loadSurahs();
  }, [loadSurahs]);

  // Fetch optional Surah Arabic text when user toggles Follow Along
  const loadSurahText = useCallback(
    async (surahNum: number) => {
      const cached = surahTextCache.get(surahNum);
      if (cached) {
        setTextAyahs(cached);
        setTextError('');
        return;
      }
      setTextLoading(true);
      setTextError('');
      try {
        const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNum}/quran-uthmani`);
        if (!res.ok) throw new Error('network');
        const json = (await res.json()) as { data?: { ayahs?: TextAyah[] } };
        const ayahs = json.data?.ayahs || [];
        surahTextCache.set(surahNum, ayahs);
        setTextAyahs(ayahs);
      } catch {
        setTextError(t.tarteel.textLoadError);
      } finally {
        setTextLoading(false);
      }
    },
    [t.tarteel.textLoadError]
  );

  useEffect(() => {
    if (showText) {
      void loadSurahText(selectedSurah);
    }
  }, [showText, selectedSurah, loadSurahText]);

  // Sync audio source when Surah or Reciter changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError('');
    setCurrentTime(0);
    setDuration(0);
    audio.src = activeAudioUrl;
    audio.playbackRate = playbackRate;
    audio.volume = muted ? 0 : volume;
    audio.load();

    if (shouldAutoPlayRef.current) {
      setBuffering(true);
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          setBuffering(false);
          setPlaying(false);
        });
      }
    }
  }, [activeAudioUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync playback rate & volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepMinutes === 0) {
      setSleepRemainingSec(0);
      return;
    }
    setSleepRemainingSec(sleepMinutes * 60);
    const id = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          if (audioRef.current) {
            audioRef.current.pause();
          }
          shouldAutoPlayRef.current = false;
          setPlaying(false);
          setSleepMinutes(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sleepMinutes]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      shouldAutoPlayRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError('');
    if (playing) {
      shouldAutoPlayRef.current = false;
      audio.pause();
      setPlaying(false);
      setBuffering(false);
    } else {
      shouldAutoPlayRef.current = true;
      setBuffering(true);
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          setBuffering(false);
          setPlaying(false);
          setAudioError(t.tarteel.playError);
        });
      }
    }
  };

  const handleSelectSurah = (num: number, startPlaying = true) => {
    if (num < 1 || num > 114) return;
    setAudioError('');
    shouldAutoPlayRef.current = startPlaying;
    if (num === selectedSurah && startPlaying) {
      const audio = audioRef.current;
      if (audio) {
        setBuffering(true);
        audio.play().catch(() => {
          setBuffering(false);
          setAudioError(t.tarteel.playError);
        });
      }
      return;
    }
    setSelectedSurah(num);
  };

  const handleSelectReciter = (nextId: string) => {
    if (nextId === reciterId) return;
    setAudioError('');
    shouldAutoPlayRef.current = playing;
    setReciterId(nextId);
  };

  const handlePrevSurah = () => {
    const prev = selectedSurah <= 1 ? 114 : selectedSurah - 1;
    handleSelectSurah(prev, playing || shouldAutoPlayRef.current);
  };

  const handleNextSurah = () => {
    const next = selectedSurah >= 114 ? 1 : selectedSurah + 1;
    handleSelectSurah(next, playing || shouldAutoPlayRef.current);
  };

  const handleAudioEnded = () => {
    const audio = audioRef.current;
    if (repeatMode === 'repeat' && audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }
    if (repeatMode === 'autoplay') {
      const next = selectedSurah >= 114 ? 1 : selectedSurah + 1;
      shouldAutoPlayRef.current = true;
      setSelectedSurah(next);
      return;
    }
    shouldAutoPlayRef.current = false;
    setPlaying(false);
  };

  const handleCycleRepeat = () => {
    setRepeatMode((prev) => (prev === 'autoplay' ? 'repeat' : prev === 'repeat' ? 'off' : 'autoplay'));
  };

  const handleCycleSpeed = () => {
    setPlaybackRate((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 0.75 : 1));
  };

  const handleCycleSleep = () => {
    setSleepMinutes((prev) => (prev === 0 ? 15 : prev === 15 ? 30 : prev === 30 ? 60 : 0));
  };

  const toggleFavorite = (num: number) => {
    setFavorites((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const filteredReciters = useMemo(() => {
    const q = normalizeSearchDigits(reciterSearch);
    return TARTEEL_RECITERS.filter((r) => {
      if (styleFilter !== 'all' && r.style !== styleFilter) return false;
      if (!q) return true;
      const haystack = normalizeSearchDigits(
        `${r.name.ar} ${r.name.fr} ${r.name.en} ${r.country.ar} ${r.country.fr} ${r.country.en}`
      );
      return haystack.includes(q);
    });
  }, [reciterSearch, styleFilter]);

  const filteredSurahs = useMemo(() => {
    const q = normalizeSearchDigits(surahSearch);
    return surahs.filter((s) => {
      if (surahFilter === 'favorites' && !favorites.includes(s.number)) return false;
      if ((surahFilter === 'Meccan' || surahFilter === 'Medinan') && s.revelationType !== surahFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = normalizeSearchDigits(`${s.number} ${s.name} ${s.englishName}`);
      return haystack.includes(q);
    });
  }, [surahs, surahSearch, surahFilter, favorites]);

  const featuredSurahs = useMemo(() => {
    if (surahs.length === 0) return [];
    return FEATURED_SURAH_NUMBERS.map((n) => surahs.find((s) => s.number === n)).filter(
      (s): s is TarteelSurahMeta => Boolean(s)
    );
  }, [surahs]);

  const activeSurahLabel = activeSurahMeta
    ? lang === 'ar'
      ? activeSurahMeta.name
      : activeSurahMeta.englishName
    : `${t.tarteel.surahWord} ${formatNumber(selectedSurah)}`;

  const revelationLabel = activeSurahMeta
    ? activeSurahMeta.revelationType === 'Meccan'
      ? t.tarteel.meccan
      : t.tarteel.medinan
    : '';

  const isFavorite = favorites.includes(selectedSurah);
  const PrevIcon = isRtl ? SkipForward : SkipBack;
  const NextIcon = isRtl ? SkipBack : SkipForward;

  return (
    <div dir={dir} className="space-y-8">
      {/* Persistent Full-Surah Audio Element */}
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => {
          setPlaying(true);
          setBuffering(false);
          setAudioError('');
        }}
        onPause={() => setPlaying(false)}
        onWaiting={() => setBuffering(true)}
        onCanPlay={() => setBuffering(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={handleAudioEnded}
        onError={() => {
          setBuffering(false);
          setPlaying(false);
          if (shouldAutoPlayRef.current) {
            setAudioError(t.tarteel.playError);
          }
        }}
      />

      {/* Hero Listening Studio */}
      <section className="relative rounded-3xl overflow-hidden border border-[#C9A227]/45 bg-[#033A2C] text-white shadow-lg">
        <img
          src={SANCTUARY_BACKDROP}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(135deg, rgba(4, 106, 80, 0.90) 0%, rgba(3, 66, 50, 0.92) 55%, rgba(2, 38, 29, 0.97) 100%)',
          }}
        />

        <div className="relative z-10 p-6 sm:p-8 lg:p-10 space-y-7">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="text-xs font-medium text-[#E8CF78] flex flex-wrap items-center gap-2">
                <span>{t.tarteel.kicker}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatTemplate(t.tarteel.recitersCount, {
                    count: formatNumber(TARTEEL_RECITERS.length),
                  })}
                </span>
              </div>
              <h1 className="font-quran text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F3D785] leading-tight [text-wrap:balance]">
                {activeSurahLabel}
              </h1>
              <div className="text-sm text-emerald-50/90 flex flex-wrap items-center gap-2">
                <span className="font-semibold text-white">{activeReciter.name[lang]}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeReciter.style === 'murattal' ? t.tarteel.murattal : t.tarteel.mujawwad}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeReciter.riwayah[lang]}</span>
                {activeSurahMeta && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{revelationLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatTemplate(t.tarteel.ayahsCount, {
                        count: formatNumber(activeSurahMeta.numberOfAyahs),
                      })}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleFavorite(selectedSurah)}
                aria-label={isFavorite ? t.tarteel.removeFavorite : t.tarteel.addFavorite}
                className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  isFavorite
                    ? 'border-[#C9A227] bg-[#C9A227]/20 text-[#F3D785]'
                    : 'border-white/20 bg-white/10 hover:bg-white/15 text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                <span className="hidden sm:inline">
                  {isFavorite ? t.tarteel.favorited : t.tarteel.favorite}
                </span>
              </button>

              <a
                href={activeAudioUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.tarteel.downloadMp3}
                className="min-h-[42px] px-3.5 rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">{t.tarteel.downloadMp3}</span>
              </a>
            </div>
          </div>

          {/* Seek Bar */}
          <div className="space-y-2">
            <input
              type="range"
              min={0}
              max={duration > 0 ? duration : 100}
              step={1}
              value={duration > 0 ? Math.min(currentTime, duration) : 0}
              onChange={(e) => {
                const next = Number(e.target.value);
                setCurrentTime(next);
                if (audioRef.current && duration > 0) {
                  audioRef.current.currentTime = next;
                }
              }}
              aria-label={t.tarteel.seekAria}
              className="w-full accent-[#C9A227] cursor-pointer"
            />
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-emerald-100/85">
              <span>{formatClock(currentTime)}</span>
              <span>
                {sleepRemainingSec > 0
                  ? `${t.tarteel.sleepTimerActive} ${formatClock(sleepRemainingSec)}`
                  : activeSurahMeta
                    ? `${t.tarteel.surahWord} ${formatNumber(activeSurahMeta.number)} / ${formatNumber(114)}`
                    : ''}
              </span>
              <span>{duration > 0 ? formatClock(duration) : '--:--'}</span>
            </div>
          </div>

          {/* Primary Transport Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={handlePrevSurah}
                aria-label={t.tarteel.prevSurah}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <PrevIcon className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleTogglePlay}
                className="min-h-[52px] px-7 rounded-2xl bg-[#C9A227] hover:bg-[#B89220] text-[#071A13] font-bold text-sm inline-flex items-center gap-2.5 shadow-md transition-colors whitespace-nowrap shrink-0"
              >
                {buffering ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : playing ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current" />
                )}
                <span>
                  {buffering
                    ? t.common.preparingAudio
                    : playing
                      ? t.common.pause
                      : t.tarteel.listenBtn}
                </span>
              </button>

              <button
                type="button"
                onClick={handleNextSurah}
                aria-label={t.tarteel.nextSurah}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
              >
                <NextIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Secondary Controls: Repeat, Speed, Sleep Timer, Volume, Text */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCycleRepeat}
                className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  repeatMode !== 'off'
                    ? 'border-[#C9A227]/70 bg-[#C9A227]/15 text-[#F3D785]'
                    : 'border-white/20 bg-white/5 hover:bg-white/15 text-emerald-100'
                }`}
              >
                {repeatMode === 'repeat' ? (
                  <Repeat1 className="w-4 h-4" />
                ) : (
                  <Repeat className="w-4 h-4" />
                )}
                <span>
                  {repeatMode === 'autoplay'
                    ? t.tarteel.modeAutoplay
                    : repeatMode === 'repeat'
                      ? t.tarteel.modeRepeat
                      : t.tarteel.modeOff}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCycleSpeed}
                className="min-h-[40px] px-3 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 text-white text-xs font-mono tabular-nums font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                {playbackRate}×
              </button>

              <button
                type="button"
                onClick={handleCycleSleep}
                className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  sleepMinutes > 0
                    ? 'border-[#C9A227]/70 bg-[#C9A227]/15 text-[#F3D785]'
                    : 'border-white/20 bg-white/5 hover:bg-white/15 text-emerald-100'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span className="tabular-nums">
                  {sleepMinutes > 0 ? `${sleepMinutes}m` : t.tarteel.sleepTimer}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowText((prev) => !prev)}
                className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  showText
                    ? 'border-[#C9A227] bg-[#C9A227] text-[#071A13]'
                    : 'border-white/20 bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>{showText ? t.tarteel.hideText : t.tarteel.showText}</span>
              </button>

              <div className="hidden md:flex items-center gap-2 ps-1">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? t.tarteel.unmute : t.tarteel.mute}
                  className="min-h-[40px] min-w-[40px] rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 text-white flex items-center justify-center transition-colors"
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setVolume(next);
                    if (next > 0 && muted) setMuted(false);
                  }}
                  aria-label={t.tarteel.volumeAria}
                  className="w-20 accent-[#C9A227] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {audioError && (
            <div className="p-3.5 rounded-xl bg-red-950/50 border border-red-400/35 text-xs text-red-100 flex items-center justify-between gap-3">
              <span>{audioError}</span>
              <button
                type="button"
                onClick={() => handleSelectSurah(selectedSurah, true)}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 font-semibold whitespace-nowrap shrink-0"
              >
                {t.common.retry}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Optional Follow-Along Surah Text Panel */}
      {showText && (
        <section className="rounded-2xl border border-[#C9A227]/35 bg-[#FDFBF5] dark:bg-stone-900 p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-stone-800">
            <h2 className="font-quran text-2xl font-bold text-[#046A50] dark:text-[#C9A227]">
              {activeSurahLabel}
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
              {activeSurahMeta
                ? `${revelationLabel} · ${formatTemplate(t.tarteel.ayahsCount, {
                    count: formatNumber(activeSurahMeta.numberOfAyahs),
                  })}`
                : ''}
            </span>
          </div>

          {textLoading ? (
            <div className="py-8 flex items-center justify-center gap-2 text-sm text-stone-500 dark:text-stone-400">
              <Loader2 className="w-5 h-5 animate-spin text-[#046A50] dark:text-[#C9A227]" />
              <span>{t.tarteel.loadingText}</span>
            </div>
          ) : textError ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-sm text-red-700 dark:text-red-400">{textError}</p>
              <button
                type="button"
                onClick={() => void loadSurahText(selectedSurah)}
                className="min-h-[40px] px-4 rounded-xl bg-[#046A50] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t.common.retry}</span>
              </button>
            </div>
          ) : (
            <div dir="rtl" className="text-right space-y-4">
              {selectedSurah !== 1 && selectedSurah !== 9 && (
                <p className="font-quran text-center text-2xl text-[#046A50] dark:text-[#C9A227]">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
              )}
              <p className="font-quran text-xl sm:text-2xl leading-[2.3] text-stone-900 dark:text-stone-100">
                {textAyahs.map((a) => (
                  <span key={a.numberInSurah}>
                    {a.text}{' '}
                    <span className="inline-block text-base text-[#046A50] dark:text-[#C9A227] font-semibold mx-1 tabular-nums">
                      ﴿{toArabicIndic(a.numberInSurah)}﴾
                    </span>{' '}
                  </span>
                ))}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Featured Quick-Play Surahs */}
      {featuredSurahs.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-stone-800 dark:text-stone-200">
            {t.tarteel.featuredTitle}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {featuredSurahs.map((s) => {
              const active = s.number === selectedSurah;
              return (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => handleSelectSurah(s.number, true)}
                  className={`min-h-[54px] px-3 py-2.5 rounded-xl border text-center transition-colors ${
                    active
                      ? 'bg-[#046A50] text-white border-[#C9A227]'
                      : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 hover:border-[#046A50] dark:hover:border-[#C9A227]'
                  }`}
                >
                  <div className="font-quran text-base font-bold truncate">
                    {lang === 'ar' ? s.name.replace(/^سُورَةُ\s+/, '') : s.englishName}
                  </div>
                  <div
                    className={`text-[11px] tabular-nums ${
                      active ? 'text-[#E8CF78]' : 'text-stone-500 dark:text-stone-400'
                    }`}
                  >
                    {formatNumber(s.number)}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Two-Column Studio: Reciters + Complete 114 Surahs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Reciters Picker (5 cols) */}
        <section className="lg:col-span-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100 inline-flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#046A50] dark:text-[#C9A227]" />
              <span>{t.tarteel.recitersHeading}</span>
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
              {formatNumber(filteredReciters.length)}
            </span>
          </div>

          <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl">
            {(['all', 'murattal', 'mujawwad'] as StyleFilter[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setStyleFilter(mode)}
                className={`flex-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  styleFilter === mode
                    ? 'bg-white dark:bg-stone-900 text-[#046A50] dark:text-[#C9A227] shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {mode === 'all'
                  ? t.common.all
                  : mode === 'murattal'
                    ? t.tarteel.murattal
                    : t.tarteel.mujawwad}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="text"
              value={reciterSearch}
              onChange={(e) => setReciterSearch(e.target.value)}
              placeholder={t.tarteel.searchReciter}
              className="w-full min-h-[42px] ps-9 pe-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#046A50] dark:focus:ring-[#C9A227]"
            />
          </div>

          <div className="max-h-[440px] overflow-y-auto space-y-1.5 pe-1">
            {filteredReciters.map((r) => {
              const active = r.id === reciterId;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleSelectReciter(r.id)}
                  className={`w-full min-h-[54px] px-3.5 py-2.5 rounded-xl border text-start flex items-center justify-between gap-3 transition-colors ${
                    active
                      ? 'bg-[#046A50]/10 dark:bg-[#046A50]/30 border-[#046A50] dark:border-[#C9A227]'
                      : 'border-transparent hover:bg-stone-50 dark:hover:bg-stone-800/70'
                  }`}
                >
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-bold truncate ${
                        active
                          ? 'text-[#046A50] dark:text-[#F3D785]'
                          : 'text-stone-900 dark:text-stone-100'
                      }`}
                    >
                      {r.name[lang]}
                    </div>
                    <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                      {r.style === 'murattal' ? t.tarteel.murattal : t.tarteel.mujawwad} ·{' '}
                      {r.country[lang]}
                    </div>
                  </div>
                  {active && (
                    <span className="w-8 h-8 rounded-lg bg-[#046A50] text-white flex items-center justify-center shrink-0">
                      {playing ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                    </span>
                  )}
                </button>
              );
            })}
            {filteredReciters.length === 0 && (
              <p className="py-8 text-center text-xs text-stone-500 dark:text-stone-400">
                {t.tarteel.noReciters}
              </p>
            )}
          </div>
        </section>

        {/* All 114 Surahs List (7 cols) */}
        <section className="lg:col-span-7 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {t.tarteel.surahsHeading}
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
              {formatNumber(filteredSurahs.length)} / {formatNumber(114)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl">
            {(
              [
                { id: 'all', label: t.common.all },
                { id: 'Meccan', label: t.tarteel.meccan },
                { id: 'Medinan', label: t.tarteel.medinan },
                {
                  id: 'favorites',
                  label: `${t.tarteel.favorites} (${formatNumber(favorites.length)})`,
                },
              ] as { id: SurahFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSurahFilter(tab.id)}
                className={`flex-1 min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  surahFilter === tab.id
                    ? 'bg-white dark:bg-stone-900 text-[#046A50] dark:text-[#C9A227] shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
            <input
              type="text"
              value={surahSearch}
              onChange={(e) => setSurahSearch(e.target.value)}
              placeholder={t.tarteel.searchSurah}
              className="w-full min-h-[42px] ps-9 pe-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs focus:outline-none focus:ring-2 focus:ring-[#046A50] dark:focus:ring-[#C9A227]"
            />
          </div>

          {surahsLoading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-sm text-stone-500 dark:text-stone-400">
              <Loader2 className="w-5 h-5 animate-spin text-[#046A50] dark:text-[#C9A227]" />
              <span>{t.tarteel.loadingSurahs}</span>
            </div>
          ) : surahsError ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-red-700 dark:text-red-400">{surahsError}</p>
              <button
                type="button"
                onClick={() => void loadSurahs()}
                className="min-h-[42px] px-4 rounded-xl bg-[#046A50] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t.common.retry}</span>
              </button>
            </div>
          ) : (
            <div className="max-h-[440px] overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800 pe-1">
              {filteredSurahs.map((s) => {
                const active = s.number === selectedSurah;
                const fav = favorites.includes(s.number);
                return (
                  <div
                    key={s.number}
                    className={`flex items-center justify-between gap-3 py-2.5 px-2.5 rounded-xl transition-colors ${
                      active
                        ? 'bg-[#046A50]/8 dark:bg-[#046A50]/25'
                        : 'hover:bg-stone-50 dark:hover:bg-stone-800/50'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectSurah(s.number, true)}
                      className="flex-1 min-w-0 flex items-center gap-3 text-start"
                    >
                      <span
                        className={`w-9 h-9 rounded-lg text-xs font-bold tabular-nums flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-[#046A50] text-[#F3D785]'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                        }`}
                      >
                        {formatNumber(s.number)}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`text-sm sm:text-base font-bold truncate ${
                            lang === 'ar' ? 'font-quran' : ''
                          } ${
                            active
                              ? 'text-[#046A50] dark:text-[#F3D785]'
                              : 'text-stone-900 dark:text-stone-100'
                          }`}
                        >
                          {lang === 'ar' ? s.name : s.englishName}
                        </div>
                        <div className="text-xs text-stone-500 dark:text-stone-400">
                          {s.revelationType === 'Meccan' ? t.tarteel.meccan : t.tarteel.medinan} ·{' '}
                          <span className="tabular-nums">
                            {formatTemplate(t.tarteel.ayahsCount, {
                              count: formatNumber(s.numberOfAyahs),
                            })}
                          </span>
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleFavorite(s.number)}
                        aria-label={fav ? t.tarteel.removeFavorite : t.tarteel.addFavorite}
                        className={`min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center transition-colors ${
                          fav
                            ? 'text-[#C9A227]'
                            : 'text-stone-400 hover:text-[#C9A227]'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${fav ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          active ? handleTogglePlay() : handleSelectSurah(s.number, true)
                        }
                        aria-label={active && playing ? t.common.pause : t.tarteel.listenBtn}
                        className={`min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center transition-colors ${
                          active
                            ? 'bg-[#046A50] text-white'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-[#046A50] hover:text-white'
                        }`}
                      >
                        {active && playing ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredSurahs.length === 0 && (
                <p className="py-10 text-center text-xs text-stone-500 dark:text-stone-400">
                  {surahFilter === 'favorites' ? t.tarteel.noFavorites : t.tarteel.noSurahs}
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
