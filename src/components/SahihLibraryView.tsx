import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  Copy,
  Hash,
  Loader2,
  Pause,
  RefreshCw,
  Search,
  Share2,
  Volume2,
} from 'lucide-react';
import {
  SAHIH_COLLECTIONS,
  SahihBookId,
  findSectionByHadithNumber,
  normalizeArabicForSearch,
} from '../data/sahihBooks';
import {
  LocalizedSahihSection,
  getLocalizedCollectionInfo,
} from '../data/sahihBooksI18n';
import { useLanguage } from '../i18n/LanguageContext';
import { formatTemplate } from '../i18n/translations';
import { fetchTtsBlobUrl, speakBrowserFallback } from '../lib/tts';
import { IlluminatedIslamicFrame } from './IlluminatedIslamicFrame';

interface RawHadithEntry {
  hadithnumber?: number | string;
  arabicnumber?: number | string;
  text?: string;
}

interface HadithItem {
  hadithNumber: number;
  arabicNumber: number;
  text: string;
  normalizedText: string;
  isArabic: boolean;
}

interface SahihBookmark {
  bookId: SahihBookId;
  section: number;
  hadithNumber: number;
  sectionTitle: string;
}

const SAHIH_BOOKMARK_KEY = 'silat_sahih_bookmark_v1';
const SAHIH_CACHE_PREFIX = 'silat_sahih_sec_v1_';
const PAGE_SIZE = 25;

const sectionMemoryCache = new Map<string, HadithItem[]>();

function loadCachedSection(cacheKey: string): HadithItem[] | null {
  const mem = sectionMemoryCache.get(cacheKey);
  if (mem) return mem;
  try {
    const raw = localStorage.getItem(`${SAHIH_CACHE_PREFIX}${cacheKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { items?: HadithItem[] };
    if (Array.isArray(parsed.items) && parsed.items.length > 0) {
      sectionMemoryCache.set(cacheKey, parsed.items);
      return parsed.items;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function saveCachedSection(cacheKey: string, items: HadithItem[]) {
  sectionMemoryCache.set(cacheKey, items);
  try {
    localStorage.setItem(
      `${SAHIH_CACHE_PREFIX}${cacheKey}`,
      JSON.stringify({ savedAt: Date.now(), items })
    );
  } catch {
    // quota exceeded - keep in memory cache only
  }
}

function getEditionPrefix(lang: 'ar' | 'fr' | 'en'): 'ara' | 'fra' | 'eng' {
  if (lang === 'fr') return 'fra';
  if (lang === 'en') return 'eng';
  return 'ara';
}

async function fetchEditionSection(
  edition: string,
  section: number,
  isArabic: boolean
): Promise<HadithItem[] | null> {
  const cacheKey = `${edition}_${section}`;
  const cached = loadCachedSection(cacheKey);
  if (cached) {
    return cached.map((item) => ({
      ...item,
      isArabic: typeof item.isArabic === 'boolean' ? item.isArabic : isArabic,
    }));
  }

  const urls = [
    `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${edition}/sections/${section}.min.json`,
    `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${edition}/sections/${section}.json`,
    `https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/${edition}/sections/${section}.min.json`,
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const json = (await res.json()) as { hadiths?: RawHadithEntry[] };
      if (!Array.isArray(json.hadiths)) continue;

      const items: HadithItem[] = json.hadiths
        .map((h) => {
          const text = String(h.text || '').trim();
          const num = Number(h.hadithnumber || h.arabicnumber || 0);
          const arNum = Number(h.arabicnumber || h.hadithnumber || 0);
          return {
            hadithNumber: Number.isFinite(num) ? num : 0,
            arabicNumber: Number.isFinite(arNum) ? arNum : 0,
            text,
            normalizedText: normalizeArabicForSearch(text).toLowerCase(),
            isArabic,
          };
        })
        .filter((h) => h.text.length > 0 && h.hadithNumber > 0);

      if (items.length > 0) {
        saveCachedSection(cacheKey, items);
        return items;
      }
    } catch {
      // try next mirror
    }
  }

  return null;
}

async function fetchSectionHadiths(
  bookId: SahihBookId,
  section: number,
  lang: 'ar' | 'fr' | 'en'
): Promise<HadithItem[]> {
  const prefix = getEditionPrefix(lang);
  const primaryEdition = `${prefix}-${bookId}`;
  const isPrimaryArabic = lang === 'ar';

  const primaryItems = await fetchEditionSection(primaryEdition, section, isPrimaryArabic);
  if (primaryItems) return primaryItems;

  // Fallback to Arabic if a specific section translation is unavailable (e.g. Muslim introduction)
  if (!isPrimaryArabic) {
    const fallbackItems = await fetchEditionSection(`ara-${bookId}`, section, true);
    if (fallbackItems) return fallbackItems;
  }

  throw new Error('Failed to load hadiths');
}

export const SahihLibraryView: React.FC = () => {
  const { lang, t, formatNumber } = useLanguage();
  const [bookmark, setBookmark] = useState<SahihBookmark | null>(() => {
    try {
      const raw = localStorage.getItem(SAHIH_BOOKMARK_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as SahihBookmark;
    } catch {
      return null;
    }
  });

  const [bookId, setBookId] = useState<SahihBookId>('bukhari');
  const [selectedSection, setSelectedSection] = useState<number>(
    SAHIH_COLLECTIONS.bukhari.defaultSection
  );
  const [bookSearch, setBookSearch] = useState('');
  const [hadithSearch, setHadithSearch] = useState('');
  const [jumpNumberInput, setJumpNumberInput] = useState('');
  const [highlightedHadith, setHighlightedHadith] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [hadiths, setHadiths] = useState<HadithItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [jumpStatusMsg, setJumpStatusMsg] = useState('');

  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [playingHadithKey, setPlayingHadithKey] = useState<string | null>(null);
  const [loadingAudioKey, setLoadingAudioKey] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const hadithCardRefs = useRef<Map<number, HTMLElement>>(new Map());

  const collection = useMemo(
    () => getLocalizedCollectionInfo(bookId, lang),
    [bookId, lang]
  );
  const currentSectionMeta: LocalizedSahihSection = useMemo(
    () =>
      collection.sections.find((s) => s.section === selectedSection) ||
      collection.sections[0],
    [collection, selectedSection]
  );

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
    setPlayingHadithKey(null);
    setLoadingAudioKey(null);
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  const loadSection = useCallback(
    async (targetBook: SahihBookId, targetSection: number, targetLang: 'ar' | 'fr' | 'en') => {
      setLoading(true);
      setErrorMsg('');
      setVisibleCount(PAGE_SIZE);
      try {
        const items = await fetchSectionHadiths(targetBook, targetSection, targetLang);
        setHadiths(items);
      } catch {
        setErrorMsg(t.sahih.loadError);
        setHadiths([]);
      } finally {
        setLoading(false);
      }
    },
    [t.sahih.loadError]
  );

  useEffect(() => {
    stopAudio();
    void loadSection(bookId, selectedSection, lang);
  }, [bookId, selectedSection, lang, loadSection, stopAudio]);

  // Scroll highlighted hadith into view once loaded
  useEffect(() => {
    if (!highlightedHadith || loading || hadiths.length === 0) return;
    const idx = hadiths.findIndex((h) => h.hadithNumber === highlightedHadith);
    if (idx >= 0 && idx + 1 > visibleCount) {
      setVisibleCount(idx + 5);
    }
    const timer = window.setTimeout(() => {
      const el = hadithCardRefs.current.get(highlightedHadith);
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [highlightedHadith, loading, hadiths, visibleCount]);

  const handleSelectBook = (nextBook: SahihBookId) => {
    if (nextBook === bookId) return;
    setBookId(nextBook);
    setSelectedSection(SAHIH_COLLECTIONS[nextBook].defaultSection);
    setBookSearch('');
    setHadithSearch('');
    setHighlightedHadith(null);
    setJumpStatusMsg('');
  };

  const handleSelectSection = (secNum: number) => {
    setSelectedSection(secNum);
    setHadithSearch('');
    setHighlightedHadith(null);
    setJumpStatusMsg('');
  };

  const handleJumpToHadith = (e: React.FormEvent) => {
    e.preventDefault();
    setJumpStatusMsg('');
    const num = Number(jumpNumberInput.trim());
    if (!Number.isInteger(num) || num < 1 || num > collection.totalHadiths) {
      setJumpStatusMsg(
        formatTemplate(t.sahih.jumpRangeError, {
          max: formatNumber(collection.totalHadiths),
          book: collection.shortName,
        })
      );
      return;
    }

    const foundSec = findSectionByHadithNumber(bookId, num);
    if (!foundSec) {
      setJumpStatusMsg(t.sahih.jumpNotFound);
      return;
    }

    setHadithSearch('');
    setHighlightedHadith(num);
    if (foundSec.section !== selectedSection) {
      setSelectedSection(foundSec.section);
    }
  };

  const handleSaveBookmark = (hadithNum: number) => {
    const next: SahihBookmark = {
      bookId,
      section: selectedSection,
      hadithNumber: hadithNum,
      sectionTitle: currentSectionMeta.title,
    };
    setBookmark(next);
    try {
      localStorage.setItem(SAHIH_BOOKMARK_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleOpenBookmark = () => {
    if (!bookmark) return;
    setBookId(bookmark.bookId);
    setSelectedSection(bookmark.section);
    setHadithSearch('');
    setHighlightedHadith(bookmark.hadithNumber);
    setJumpStatusMsg('');
  };

  const handleListenHadith = async (item: HadithItem) => {
    const audioKey = `${bookId}_${item.hadithNumber}`;
    if (playingHadithKey === audioKey || loadingAudioKey === audioKey) {
      stopAudio();
      return;
    }

    stopAudio();
    setLoadingAudioKey(audioKey);

    const spokenLang = item.isArabic ? 'ar' : lang;
    const spokenText = item.text.slice(0, 750);
    const url = await fetchTtsBlobUrl(spokenText, {
      lang: spokenLang,
      sceneId: `sahih_${spokenLang}_${audioKey}`,
    });

    if (url) {
      try {
        audioUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onended = () => setPlayingHadithKey(null);
        audio.onerror = () => setPlayingHadithKey(null);
        await audio.play();
        setLoadingAudioKey(null);
        setPlayingHadithKey(audioKey);
        return;
      } catch {
        URL.revokeObjectURL(url);
        audioUrlRef.current = null;
      }
    }

    setLoadingAudioKey(null);
    const spoke = speakBrowserFallback(spokenText, spokenLang, {
      onEnd: () => setPlayingHadithKey(null),
      onError: () => setPlayingHadithKey(null),
    });
    if (spoke) {
      setPlayingHadithKey(audioKey);
    } else {
      setPlayingHadithKey(null);
    }
  };

  const handleCopyHadith = async (item: HadithItem) => {
    const hadithLabel = formatTemplate(t.sahih.hadithNumberLabel, {
      num: item.hadithNumber,
    });
    const formatted = `${item.text}\n[${collection.name} · ${currentSectionMeta.title} · ${hadithLabel}]`;
    try {
      await navigator.clipboard?.writeText(formatted);
      setCopiedId(item.hadithNumber);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleShareWhatsApp = (item: HadithItem) => {
    const hadithLabel = formatTemplate(t.sahih.hadithNumberLabel, {
      num: item.hadithNumber,
    });
    const formatted = `${item.text}\n\n${collection.name} · ${currentSectionMeta.title} · ${hadithLabel}\n— ${t.brand.name}`;
    const url = `https://wa.me/?text=${encodeURIComponent(formatted)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const filteredSections = useMemo(() => {
    const q = normalizeArabicForSearch(bookSearch).toLowerCase();
    if (!q) return collection.sections;
    return collection.sections.filter(
      (s) =>
        normalizeArabicForSearch(s.titleAr).includes(q) ||
        s.title.toLowerCase().includes(q) ||
        String(s.section) === q ||
        (Number(q) >= s.hadithFrom && Number(q) <= s.hadithTo)
    );
  }, [collection.sections, bookSearch]);

  const featuredSections = useMemo(
    () => collection.sections.filter((s) => s.featured),
    [collection.sections]
  );

  const filteredHadiths = useMemo(() => {
    const q = normalizeArabicForSearch(hadithSearch).toLowerCase();
    if (!q) return hadiths;
    return hadiths.filter(
      (h) =>
        h.normalizedText.includes(q) ||
        String(h.hadithNumber) === q ||
        String(h.arabicNumber) === q
    );
  }, [hadiths, hadithSearch]);

  const displayedHadiths = filteredHadiths.slice(0, visibleCount);
  const hasMoreHadiths = filteredHadiths.length > displayedHadiths.length;

  const bookmarkCollectionName = bookmark
    ? getLocalizedCollectionInfo(bookmark.bookId, lang).shortName
    : '';

  return (
    <div className="space-y-6">
      {/* Collection Switcher Card */}
      <section className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs text-stone-500 dark:text-stone-400">
              {t.sahih.kickerPrefix} · {collection.author}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-50">
              {t.sahih.title}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 max-w-2xl leading-relaxed">
              {collection.description}
            </p>
          </div>

          {/* Primary Book Toggle */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700">
              <button
                type="button"
                onClick={() => handleSelectBook('bukhari')}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  bookId === 'bukhari'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                {t.sahih.bukhariBtn}
              </button>
              <button
                type="button"
                onClick={() => handleSelectBook('muslim')}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                  bookId === 'muslim'
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
                }`}
              >
                {t.sahih.muslimBtn}
              </button>
            </div>

            {bookmark && (
              <button
                type="button"
                onClick={handleOpenBookmark}
                className="min-h-[44px] px-3.5 py-2 rounded-xl border border-emerald-700/40 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 transition-colors whitespace-nowrap"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>
                  {formatTemplate(t.sahih.myBookmarkBtn, {
                    book: bookmarkCollectionName,
                    num: formatNumber(bookmark.hadithNumber),
                  })}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Featured Sections Quick Access */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-stone-100 dark:border-stone-800">
          <span className="text-xs font-semibold text-stone-500 dark:text-stone-400 me-1">
            {t.sahih.featuredLabel}
          </span>
          {featuredSections.map((sec) => {
            const active = sec.section === selectedSection;
            return (
              <button
                key={sec.section}
                type="button"
                onClick={() => handleSelectSection(sec.section)}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-emerald-800 border-emerald-800 text-white'
                    : 'bg-stone-50 dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:border-emerald-700/50'
                }`}
              >
                {sec.title}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 12-Column Books Index + Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Books Sidebar */}
        <aside className="lg:col-span-4 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
              {formatTemplate(t.sahih.indexTitle, { book: collection.shortName })}
            </h3>
            <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums whitespace-nowrap">
              {formatTemplate(t.sahih.booksCount, { count: formatNumber(collection.totalBooks) })}
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={bookSearch}
              onChange={(e) => setBookSearch(e.target.value)}
              placeholder={t.sahih.bookSearchPlaceholder}
              aria-label={t.sahih.bookSearchAria}
              className="w-full min-h-[44px] ps-9 pe-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
          </div>

          <div className="max-h-[540px] overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800 pe-1">
            {filteredSections.length === 0 ? (
              <p className="py-6 text-center text-xs text-stone-500">{t.sahih.noBooksFound}</p>
            ) : (
              filteredSections.map((sec) => {
                const active = sec.section === selectedSection;
                return (
                  <button
                    key={sec.section}
                    type="button"
                    onClick={() => handleSelectSection(sec.section)}
                    className={`w-full min-h-[46px] px-3 py-2.5 flex items-center justify-between gap-3 text-start rounded-xl transition-colors ${
                      active
                        ? 'bg-emerald-800 text-white'
                        : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-mono tabular-nums opacity-75 w-6 shrink-0">
                        {formatNumber(sec.section)}
                      </span>
                      <span className="text-sm font-bold truncate">{sec.title}</span>
                    </div>
                    <span className="text-[11px] opacity-75 tabular-nums shrink-0">
                      {formatNumber(sec.hadithFrom)}–{formatNumber(sec.hadithTo)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Active Book Hadith Reader */}
        <div className="lg:col-span-8 space-y-5">
          {/* Search & Number Jump Toolbar */}
          <div className="bg-white dark:bg-stone-900 border border-[#D49B27]/45 dark:border-stone-800 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
              <div className="md:col-span-7 relative">
                <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={hadithSearch}
                  onChange={(e) => {
                    setHadithSearch(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder={t.sahih.hadithSearchPlaceholder}
                  aria-label={t.sahih.hadithSearchAria}
                  className="w-full min-h-[44px] ps-9 pe-3 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <form onSubmit={handleJumpToHadith} className="md:col-span-5 flex gap-2">
                <div className="relative flex-1">
                  <Hash className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="number"
                    min={1}
                    max={collection.totalHadiths}
                    value={jumpNumberInput}
                    onChange={(e) => setJumpNumberInput(e.target.value)}
                    placeholder={formatTemplate(t.sahih.jumpPlaceholder, {
                      max: formatNumber(collection.totalHadiths),
                    })}
                    aria-label={t.sahih.jumpAria}
                    className="w-full min-h-[44px] ps-9 pe-2 py-2 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  {t.sahih.jumpBtn}
                </button>
              </form>
            </div>

            {jumpStatusMsg && (
              <p className="text-xs text-amber-700 dark:text-amber-400">{jumpStatusMsg}</p>
            )}
          </div>

          {/* Illuminated Parchment Book Frame */}
          <IlluminatedIslamicFrame
            bannerText={currentSectionMeta.title}
            subBanner={
              <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs text-[#6B3E0C] font-semibold">
                <span>{collection.name}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatTemplate(t.sahih.bookNumberLabel, {
                    num: formatNumber(currentSectionMeta.section),
                  })}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {formatTemplate(t.sahih.hadithRangeLabel, {
                    from: formatNumber(currentSectionMeta.hadithFrom),
                    to: formatNumber(currentSectionMeta.hadithTo),
                  })}
                </span>
                {hadiths.length > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatTemplate(t.sahih.hadithsLoadedLabel, {
                        count: formatNumber(hadiths.length),
                      })}
                    </span>
                  </>
                )}
              </div>
            }
            footerSeal={`${collection.name} · ${currentSectionMeta.title}`}
          >
            {loading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#6B3E0C]">
                <Loader2 className="w-6 h-6 animate-spin text-[#065F46]" />
                <span className="text-sm font-semibold">
                  {formatTemplate(t.sahih.loadingHadiths, {
                    book: currentSectionMeta.title,
                  })}
                </span>
              </div>
            ) : errorMsg ? (
              <div className="py-12 text-center space-y-3">
                <BookOpen className="w-8 h-8 text-[#92400E] mx-auto" />
                <p className="text-sm text-red-700 font-semibold">{errorMsg}</p>
                <button
                  type="button"
                  onClick={() => void loadSection(bookId, selectedSection, lang)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D49B27] bg-[#FFFDF5] text-[#6B3E0C] text-xs font-semibold inline-flex items-center gap-2 hover:bg-[#FEF08A]/40"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{t.common.retry}</span>
                </button>
              </div>
            ) : filteredHadiths.length === 0 ? (
              <div className="py-12 text-center space-y-3 text-[#6B3E0C]">
                <p className="text-sm font-semibold">{t.sahih.noHadithsFound}</p>
                <button
                  type="button"
                  onClick={() => setHadithSearch('')}
                  className="min-h-[40px] px-4 py-1.5 rounded-xl border border-[#D49B27] bg-[#FFFDF5] text-[#6B3E0C] text-xs font-semibold"
                >
                  {t.sahih.showAllBtn}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#D49B27]/45">
                {displayedHadiths.map((item) => {
                  const audioKey = `${bookId}_${item.hadithNumber}`;
                  const isPlaying = playingHadithKey === audioKey;
                  const isLoadingAudio = loadingAudioKey === audioKey;
                  const isHighlighted = highlightedHadith === item.hadithNumber;
                  const isBookmarked =
                    bookmark?.bookId === bookId &&
                    bookmark?.hadithNumber === item.hadithNumber;

                  return (
                    <article
                      key={`${bookId}-${selectedSection}-${item.hadithNumber}`}
                      ref={(el) => {
                        if (el) {
                          hadithCardRefs.current.set(item.hadithNumber, el);
                        } else {
                          hadithCardRefs.current.delete(item.hadithNumber);
                        }
                      }}
                      className={`py-6 first:pt-2 space-y-4 rounded-xl px-2 sm:px-3 transition-colors ${
                        isHighlighted ? 'bg-emerald-700/10 ring-1 ring-[#065F46]/40' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B3E0C]">
                        <span className="inline-flex items-center gap-2 font-bold text-[#065F46] tabular-nums">
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full border-2 border-[#B45309]/85 bg-[#FFFDF5] text-[#6B3E0C] text-xs font-sans font-bold">
                            {formatNumber(item.hadithNumber)}
                          </span>
                          <span>
                            {collection.name} ·{' '}
                            {formatTemplate(t.sahih.hadithNumberLabel, {
                              num: formatNumber(item.hadithNumber),
                            })}
                          </span>
                        </span>
                        <span className="font-semibold">{currentSectionMeta.title}</span>
                      </div>

                      {lang !== 'ar' && item.isArabic && (
                        <div className="text-[11px] font-semibold text-[#78551E]">
                          {t.sahih.originalTextLabel}
                        </div>
                      )}

                      <p
                        dir={item.isArabic ? 'rtl' : 'ltr'}
                        className={`${
                          item.isArabic
                            ? 'font-quran text-xl sm:text-2xl font-bold leading-[48px] text-center sm:text-right'
                            : 'font-sans text-[15px] sm:text-base font-medium leading-[1.85] text-start'
                        } text-[#1A140B] px-2 py-1`}
                        style={
                          item.isArabic
                            ? {
                                backgroundImage:
                                  'repeating-linear-gradient(to bottom, transparent 0px, transparent 46px, rgba(180, 132, 62, 0.24) 47px, rgba(180, 132, 62, 0.24) 48px)',
                              }
                            : undefined
                        }
                      >
                        {item.text}
                      </p>

                      {/* Action Controls */}
                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleListenHadith(item)}
                          className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                            isPlaying
                              ? 'bg-[#065F46] text-[#FEF08A]'
                              : 'bg-[#FFFDF5] border border-[#D49B27] text-[#1A140B] hover:bg-[#FEF08A]/40'
                          }`}
                        >
                          {isLoadingAudio ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : isPlaying ? (
                            <Pause className="w-3.5 h-3.5" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5 text-[#065F46]" />
                          )}
                          <span>
                            {isLoadingAudio
                              ? t.common.preparingAudio
                              : isPlaying
                                ? t.common.stop
                                : t.common.listen}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleCopyHadith(item)}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FFFDF5] border border-[#D49B27]/80 text-xs font-semibold text-[#5C3D0E] hover:bg-[#FEF08A]/40 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          {copiedId === item.hadithNumber ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#065F46]" />
                              <span>{t.common.copied}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>{t.common.copy}</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleShareWhatsApp(item)}
                          className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#FFFDF5] border border-[#D49B27]/80 text-xs font-semibold text-[#5C3D0E] hover:bg-[#FEF08A]/40 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <Share2 className="w-3.5 h-3.5 text-[#065F46]" />
                          <span>{t.common.shareWhatsApp}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSaveBookmark(item.hadithNumber)}
                          className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ms-auto ${
                            isBookmarked
                              ? 'border-[#065F46] bg-[#065F46] text-[#FEF08A]'
                              : 'bg-[#FFFDF5] border-[#D49B27]/80 text-[#5C3D0E] hover:bg-[#FEF08A]/40'
                          }`}
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                          <span>{isBookmarked ? t.common.bookmarked : t.common.bookmark}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}

                {hasMoreHadiths && (
                  <div className="pt-5 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                      className="min-h-[44px] px-6 py-2.5 rounded-xl border-2 border-[#D49B27] bg-[#065F46] hover:bg-[#044E39] text-[#FEF08A] text-xs font-bold transition-colors"
                    >
                      {formatTemplate(t.sahih.remainingHadiths, {
                        count: formatNumber(filteredHadiths.length - displayedHadiths.length),
                      })}
                    </button>
                  </div>
                )}
              </div>
            )}
          </IlluminatedIslamicFrame>
        </div>
      </div>
    </div>
  );
};
