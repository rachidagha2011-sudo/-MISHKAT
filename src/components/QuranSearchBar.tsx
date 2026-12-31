import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Clock,
  Copy,
  Filter,
  Loader2,
  Play,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export interface QuranSearchSurahMeta {
  number: number;
  name: string;
  englishName: string;
  revelationType: 'Meccan' | 'Medinan';
  numberOfAyahs: number;
}

interface SearchApiMatch {
  number: number;
  numberInSurah: number;
  text: string;
  surah: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation?: string;
    revelationType: 'Meccan' | 'Medinan';
  };
}

type SearchEditionKey = 'ar' | 'fr' | 'en';
type SearchScope = 'all' | 'current';
type RevelationFilter = 'all' | 'Meccan' | 'Medinan';

interface QuranSearchBarProps {
  surahs: QuranSearchSurahMeta[];
  currentSurah: number;
  currentSurahName: string;
  onSelectSurah: (surahNumber: number) => void;
  onJumpToAyah: (params: {
    surahNumber: number;
    ayahNumberInSurah: number;
    globalAyahNumber?: number;
    autoPlay?: boolean;
  }) => void;
}

const RECENT_SEARCHES_KEY = 'mishkat_quran_recent_searches_v1';
const MAX_RECENT = 6;
const RESULTS_PAGE_SIZE = 20;

const EDITION_MAP: Record<SearchEditionKey, string> = {
  ar: 'quran-simple-clean',
  fr: 'fr.hamidullah',
  en: 'en.sahih',
};

const QUICK_TOPICS: Record<'ar' | 'fr' | 'en', string[]> = {
  ar: ['الرحمة', 'الصبر', 'التوبة', 'الوالدين', 'الرزق', 'الفرج', 'الدعاء', 'السكينة'],
  fr: ['misericorde', 'patience', 'repentir', 'parents', 'pardon', 'priere', 'lumiere', 'paix'],
  en: ['mercy', 'patience', 'repentance', 'parents', 'forgiveness', 'prayer', 'light', 'peace'],
};

const ARABIC_INDIC_MAP: Record<string, string> = {
  '٠': '0',
  '١': '1',
  '٢': '2',
  '٣': '3',
  '٤': '4',
  '٥': '5',
  '٦': '6',
  '٧': '7',
  '٨': '8',
  '٩': '9',
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9',
};

function toWesternDigits(input: string): string {
  return input.replace(/[٠-٩۰-۹]/g, (d) => ARABIC_INDIC_MAP[d] ?? d);
}

function stripArabicDiacritics(str: string): string {
  return str
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

function hasArabicChars(str: string): boolean {
  return /[\u0600-\u06FF]/.test(str);
}

function detectEditionForQuery(query: string, fallback: SearchEditionKey): SearchEditionKey {
  if (hasArabicChars(query)) return 'ar';
  return fallback === 'ar' ? 'en' : fallback;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightMatch(text: string, query: string): React.ReactNode {
  const cleanQuery = query.trim();
  if (!cleanQuery || cleanQuery.length < 2) return text;

  if (hasArabicChars(cleanQuery)) {
    const normalizedQuery = stripArabicDiacritics(cleanQuery);
    if (!normalizedQuery) return text;

    // Build a regex that allows optional Arabic diacritics between characters
    const DIACRITICS = '[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]*';
    const pattern = normalizedQuery
      .split('')
      .map((ch) => {
        if (ch === 'ا') return '[اأإآٱ]' + DIACRITICS;
        if (ch === 'ه') return '[ههة]' + DIACRITICS;
        if (ch === 'ي') return '[يىئ]' + DIACRITICS;
        if (ch === 'و') return '[وؤ]' + DIACRITICS;
        return escapeRegExp(ch) + DIACRITICS;
      })
      .join('');

    try {
      const regex = new RegExp(`(${pattern})`, 'g');
      const parts = text.split(regex);
      return parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <mark
            key={idx}
            className="bg-amber-200/90 dark:bg-amber-500/35 text-emerald-950 dark:text-amber-100 rounded px-0.5 font-bold"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      );
    } catch {
      return text;
    }
  }

  try {
    const regex = new RegExp(`(${escapeRegExp(cleanQuery)})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, idx) =>
      idx % 2 === 1 ? (
        <mark
          key={idx}
          className="bg-amber-200/90 dark:bg-amber-500/35 text-emerald-950 dark:text-amber-100 rounded px-0.5 font-bold"
        >
          {part}
        </mark>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  } catch {
    return text;
  }
}

interface ParsedJump {
  surahNumber: number;
  ayahNumberInSurah: number;
}

function parseDirectJump(
  rawQuery: string,
  surahs: QuranSearchSurahMeta[],
  currentSurah: number
): ParsedJump | null {
  const normalized = toWesternDigits(rawQuery.trim()).replace(/\s+/g, '');
  const pairMatch = normalized.match(/^(\d{1,3})[:/\-.](\d{1,3})$/);
  if (pairMatch) {
    const s = Number(pairMatch[1]);
    const a = Number(pairMatch[2]);
    if (s >= 1 && s <= 114 && a >= 1) {
      const meta = surahs.find((item) => item.number === s);
      if (!meta || a <= meta.numberOfAyahs) {
        return { surahNumber: s, ayahNumberInSurah: a };
      }
    }
  }

  const singleMatch = normalized.match(/^(\d{1,3})$/);
  if (singleMatch) {
    const num = Number(singleMatch[1]);
    const currentMeta = surahs.find((item) => item.number === currentSurah);
    if (num >= 1 && currentMeta && num <= currentMeta.numberOfAyahs) {
      return { surahNumber: currentSurah, ayahNumberInSurah: num };
    }
  }

  return null;
}

export const QuranSearchBar: React.FC<QuranSearchBarProps> = ({
  surahs,
  currentSurah,
  currentSurahName,
  onSelectSurah,
  onJumpToAyah,
}) => {
  const { lang, isRtl, formatNumber } = useLanguage();

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const [editionKey, setEditionKey] = useState<SearchEditionKey>(lang);
  const [revelationFilter, setRevelationFilter] = useState<RevelationFilter>('all');
  const [showFilters, setShowFilters] = useState(false);

  const [results, setResults] = useState<SearchApiMatch[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [visibleCount, setVisibleCount] = useState<number>(RESULTS_PAGE_SIZE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [activeSearchTerm, setActiveSearchTerm] = useState('');
  const [activeSearchEdition, setActiveSearchEdition] = useState<SearchEditionKey>(lang);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, MAX_RECENT);
      }
    } catch {
      // ignore
    }
    return [];
  });

  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setEditionKey(lang);
  }, [lang]);

  const copy = useMemo(() => {
    if (lang === 'fr') {
      return {
        title: 'Recherche avancée dans le Coran',
        subtitle: 'Recherchez un verset, une sourate ou accédez directement (ex : 2:255)',
        placeholder: 'Mot-clé, nom de sourate ou référence (ex : 2:255, miséricorde)...',
        searchBtn: 'Rechercher',
        clearBtn: 'Effacer',
        filtersBtn: 'Filtres',
        scopeLabel: 'Portée',
        scopeAll: 'Tout le Coran',
        scopeCurrent: `Sourate ${currentSurahName}`,
        textLangLabel: 'Langue du texte',
        quickTopics: 'Thèmes rapides',
        recent: 'Recherches récentes',
        clearRecent: 'Vider',
        directJump: 'Accès direct au verset',
        openAyah: 'Ouvrir',
        listenAyah: 'Écouter',
        copyAyah: 'Copier',
        copied: 'Copié',
        surahMatches: 'Sourates correspondantes',
        verseResults: 'Résultats des versets',
        allRev: 'Toutes',
        meccan: 'Mecquoise',
        medinan: 'Médinoise',
        ayah: 'Verset',
        ayahs: 'versets',
        loading: 'Recherche dans le Coran en cours...',
        noResults: 'Aucun verset trouvé pour cette recherche.',
        noResultsHint: 'Essayez un autre mot-clé, changez la langue du texte ou élargissez la portée.',
        errorMsg: 'Impossible d’effectuer la recherche pour le moment.',
        retry: 'Réessayer',
        showMore: 'Afficher plus',
        remaining: 'restants',
        closeResults: 'Fermer les résultats',
        resultsCount: (n: number) => `${formatNumber(n)} verset${n > 1 ? 's' : ''}`,
      };
    }
    if (lang === 'en') {
      return {
        title: 'Advanced Quran Search',
        subtitle: 'Search verses, surahs, or jump directly (e.g. 2:255)',
        placeholder: 'Keyword, surah name, or reference (e.g. 2:255, mercy)...',
        searchBtn: 'Search',
        clearBtn: 'Clear',
        filtersBtn: 'Filters',
        scopeLabel: 'Scope',
        scopeAll: 'Entire Quran',
        scopeCurrent: `Surah ${currentSurahName}`,
        textLangLabel: 'Search Language',
        quickTopics: 'Quick Topics',
        recent: 'Recent Searches',
        clearRecent: 'Clear',
        directJump: 'Direct Verse Jump',
        openAyah: 'Open',
        listenAyah: 'Listen',
        copyAyah: 'Copy',
        copied: 'Copied',
        surahMatches: 'Matching Surahs',
        verseResults: 'Verse Results',
        allRev: 'All',
        meccan: 'Meccan',
        medinan: 'Medinan',
        ayah: 'Ayah',
        ayahs: 'ayahs',
        loading: 'Searching across the Holy Quran...',
        noResults: 'No verses found for this search.',
        noResultsHint: 'Try another keyword, switch search language, or search the entire Quran.',
        errorMsg: 'Unable to run search right now.',
        retry: 'Retry',
        showMore: 'Show more',
        remaining: 'remaining',
        closeResults: 'Close results',
        resultsCount: (n: number) => `${formatNumber(n)} verse${n === 1 ? '' : 's'}`,
      };
    }
    return {
      title: 'البحث المتطور في القرآن الكريم',
      subtitle: 'ابحث عن أي آية أو سورة بالكلمات المفتاحية أو انتقل مباشرة مثل (2:255)',
      placeholder: 'اكتب كلمة مفتاحية، اسم سورة، أو رقم الآية (مثال: 2:255، الرحمة)...',
      searchBtn: 'بحث',
      clearBtn: 'مسح',
      filtersBtn: 'تصفية',
      scopeLabel: 'نطاق البحث',
      scopeAll: 'القرآن كله',
      scopeCurrent: `سورة ${currentSurahName.replace(/^سُورَةُ\s+/, '')}`,
      textLangLabel: 'لغة البحث',
      quickTopics: 'مواضيع سريعة',
      recent: 'آخر عمليات البحث',
      clearRecent: 'مسح السجل',
      directJump: 'انتقال مباشر إلى الآية',
      openAyah: 'فتح الآية',
      listenAyah: 'استماع',
      copyAyah: 'نسخ',
      copied: 'تم النسخ',
      surahMatches: 'سور مطابقة',
      verseResults: 'نتائج الآيات',
      allRev: 'الكل',
      meccan: 'مكية',
      medinan: 'مدنية',
      ayah: 'آية',
      ayahs: 'آية',
      loading: 'جارٍ البحث في آيات القرآن الكريم...',
      noResults: 'لم يُعثر على آيات مطابقة لهذا البحث.',
      noResultsHint: 'جرّب كلمة مفتاحية أخرى، أو غيّر لغة البحث، أو ابحث في القرآن كله.',
      errorMsg: 'تعذّر تنفيذ البحث حالياً، يرجى المحاولة مرة أخرى.',
      retry: 'إعادة المحاولة',
      showMore: 'عرض المزيد',
      remaining: 'متبقية',
      closeResults: 'إخفاء النتائج',
      resultsCount: (n: number) => `${formatNumber(n)} آية`,
    };
  }, [lang, currentSurahName, formatNumber]);

  const saveRecentSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (clean.length < 2) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((item) => item !== clean)].slice(0, MAX_RECENT);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // ignore
    }
  };

  // Instant local Surah matches
  const matchedSurahs = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    const western = toWesternDigits(trimmed);
    const normAr = stripArabicDiacritics(trimmed);
    const lower = western.toLowerCase();

    return surahs
      .filter((s) => {
        if (String(s.number) === western) return true;
        if (s.englishName.toLowerCase().includes(lower)) return true;
        const nameNorm = stripArabicDiacritics(s.name).replace(/^سوره\s+/, '');
        if (normAr && nameNorm.includes(normAr.replace(/^سوره\s+/, ''))) return true;
        if (s.name.includes(trimmed)) return true;
        return false;
      })
      .slice(0, 6);
  }, [query, surahs]);

  // Direct jump (e.g. "2:255" or "18:10" or "255")
  const directJump = useMemo(
    () => parseDirectJump(query, surahs, currentSurah),
    [query, surahs, currentSurah]
  );

  const directJumpSurahMeta = useMemo(
    () => (directJump ? surahs.find((s) => s.number === directJump.surahNumber) : undefined),
    [directJump, surahs]
  );

  const executeSearch = useCallback(
    async (
      rawTerm: string,
      opts?: { scopeOverride?: SearchScope; editionOverride?: SearchEditionKey; saveHistory?: boolean }
    ) => {
      const trimmed = rawTerm.trim();
      if (trimmed.length < 2) {
        abortRef.current?.abort();
        setResults([]);
        setTotalCount(0);
        setHasSearched(false);
        setError('');
        setLoading(false);
        return;
      }

      // Skip remote keyword search if input is purely a direct surah:ayah jump
      const normalizedDigits = toWesternDigits(trimmed).replace(/\s+/g, '');
      if (/^\d{1,3}([:/\-.]\d{1,3})?$/.test(normalizedDigits)) {
        abortRef.current?.abort();
        setResults([]);
        setTotalCount(0);
        setHasSearched(false);
        setError('');
        setLoading(false);
        return;
      }

      const effectiveScope = opts?.scopeOverride ?? scope;
      const baseEdition = opts?.editionOverride ?? editionKey;
      const effectiveEdition = detectEditionForQuery(trimmed, baseEdition);
      const apiTerm = effectiveEdition === 'ar' ? stripArabicDiacritics(trimmed) : trimmed;

      if (!apiTerm || apiTerm.length < 2) return;

      const surahParam = effectiveScope === 'current' ? String(currentSurah) : 'all';
      const editionId = EDITION_MAP[effectiveEdition];

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError('');
      setHasSearched(true);
      setActiveSearchTerm(trimmed);
      setActiveSearchEdition(effectiveEdition);
      setVisibleCount(RESULTS_PAGE_SIZE);
      setRevelationFilter('all');

      if (opts?.saveHistory) {
        saveRecentSearch(trimmed);
      }

      try {
        const res = await fetch(
          `https://api.alquran.cloud/v1/search/${encodeURIComponent(apiTerm)}/${surahParam}/${editionId}`,
          { signal: controller.signal }
        );

        if (res.status === 404) {
          setResults([]);
          setTotalCount(0);
          return;
        }
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const json = (await res.json()) as {
          data?: {
            count?: number;
            matches?: SearchApiMatch[];
          };
        };

        const matches = Array.isArray(json.data?.matches) ? json.data.matches : [];
        setResults(matches);
        setTotalCount(json.data?.count ?? matches.length);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError(copy.errorMsg);
        setResults([]);
        setTotalCount(0);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [scope, editionKey, currentSurah, saveRecentSearch, copy.errorMsg]
  );

  // Debounced live search when typing
  useEffect(() => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    const trimmed = query.trim();
    if (!trimmed) {
      abortRef.current?.abort();
      setResults([]);
      setTotalCount(0);
      setHasSearched(false);
      setError('');
      setLoading(false);
      return;
    }

    if (trimmed.length >= 2) {
      debounceRef.current = window.setTimeout(() => {
        void executeSearch(trimmed);
      }, 450);
    }

    return () => {
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, [query, executeSearch]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (debounceRef.current) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceRef.current) window.clearTimeout(debounceRef.current);

    if (directJump) {
      onJumpToAyah({
        surahNumber: directJump.surahNumber,
        ayahNumberInSurah: directJump.ayahNumberInSurah,
      });
      return;
    }
    void executeSearch(query, { saveHistory: true });
  };

  const handleChipClick = (topic: string) => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    setQuery(topic);
    const detected = detectEditionForQuery(topic, lang);
    setEditionKey(detected);
    void executeSearch(topic, { editionOverride: detected, saveHistory: true });
  };

  const handleClear = () => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    abortRef.current?.abort();
    setQuery('');
    setResults([]);
    setTotalCount(0);
    setHasSearched(false);
    setError('');
    setLoading(false);
    setRevelationFilter('all');
    inputRef.current?.focus();
  };

  const revelationCounts = useMemo(() => {
    let meccan = 0;
    let medinan = 0;
    for (const item of results) {
      if (item.surah.revelationType === 'Meccan') meccan += 1;
      else medinan += 1;
    }
    return { all: results.length, meccan, medinan };
  }, [results]);

  const filteredResults = useMemo(() => {
    if (revelationFilter === 'all') return results;
    return results.filter((item) => item.surah.revelationType === revelationFilter);
  }, [results, revelationFilter]);

  const displayedResults = filteredResults.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredResults.length - displayedResults.length);

  const handleCopyMatch = (match: SearchApiMatch) => {
    const surahName = lang === 'ar' ? match.surah.name : match.surah.englishName;
    const payload =
      activeSearchEdition === 'ar'
        ? `﴿${match.text}﴾ [${surahName} : ${match.numberInSurah}]`
        : `"${match.text}" [${surahName} · ${copy.ayah} ${match.numberInSurah}]`;
    const key = `${match.surah.number}:${match.numberInSurah}`;
    void navigator.clipboard?.writeText(payload).then(() => {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1600);
    });
  };

  const showResultsPanel = Boolean(directJump || matchedSurahs.length > 0 || hasSearched || loading || error);

  const getSurahDisplay = (meta?: { number: number; name: string; englishName: string }) => {
    if (!meta) return '';
    return lang === 'ar' ? meta.name : meta.englishName;
  };

  return (
    <section
      aria-label={copy.title}
      className="bg-gradient-to-br from-[#046A50]/[0.06] via-white to-[#C9A227]/[0.07] dark:from-emerald-950/50 dark:via-stone-900 dark:to-amber-950/20 border border-[#C9A227]/40 dark:border-emerald-800/70 rounded-2xl p-4 sm:p-5 space-y-4 shadow-sm"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#046A50] text-[#FEF08A] flex items-center justify-center shrink-0 shadow-sm">
            <Search className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 leading-tight">
              {copy.title}
            </h2>
            <p className="text-[11px] sm:text-xs text-stone-600 dark:text-stone-400 mt-0.5">
              {copy.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
            showFilters || scope === 'current' || editionKey !== lang
              ? 'bg-[#046A50] border-[#046A50] text-white'
              : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-[#C9A227]'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>{copy.filtersBtn}</span>
        </button>
      </div>

      {/* Main Search Input Form */}
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#046A50] dark:text-emerald-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            aria-label={copy.title}
            className="w-full min-h-[46px] ps-10 pe-10 py-2.5 rounded-xl bg-white dark:bg-stone-950 border border-stone-300 dark:border-stone-700 focus:border-[#046A50] focus:ring-2 focus:ring-[#046A50]/25 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={copy.clearBtn}
              className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#046A50] hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shrink-0 shadow-sm"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Search className="w-4 h-4" />
          )}
          <span>{directJump ? copy.openAyah : copy.searchBtn}</span>
        </button>
      </form>

      {/* Advanced Filters Row */}
      {showFilters && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="bg-white/80 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 rounded-xl p-2.5 space-y-1.5">
            <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 inline-flex items-center gap-1">
              <Filter className="w-3 h-3" />
              {copy.scopeLabel}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setScope('all');
                  if (query.trim().length >= 2 && !directJump) {
                    void executeSearch(query, { scopeOverride: 'all' });
                  }
                }}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors truncate ${
                  scope === 'all'
                    ? 'bg-[#046A50] text-white'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                {copy.scopeAll}
              </button>
              <button
                type="button"
                onClick={() => {
                  setScope('current');
                  if (query.trim().length >= 2 && !directJump) {
                    void executeSearch(query, { scopeOverride: 'current' });
                  }
                }}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors truncate ${
                  scope === 'current'
                    ? 'bg-[#046A50] text-white'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                {copy.scopeCurrent}
              </button>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-stone-950/70 border border-stone-200 dark:border-stone-800 rounded-xl p-2.5 space-y-1.5">
            <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400">
              {copy.textLangLabel}
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'ar', label: 'العربية' },
                  { id: 'fr', label: 'Français' },
                  { id: 'en', label: 'English' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setEditionKey(item.id);
                    if (query.trim().length >= 2 && !directJump && !hasArabicChars(query)) {
                      void executeSearch(query, { editionOverride: item.id });
                    }
                  }}
                  className={`min-h-[34px] px-2 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    editionKey === item.id
                      ? 'bg-[#C9A227] text-stone-950'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Quick Topics & Recent Searches */}
      {!showResultsPanel && (
        <div className="space-y-2.5 pt-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#046A50] dark:text-emerald-400 inline-flex items-center gap-1 me-1">
              <Sparkles className="w-3.5 h-3.5 text-[#C9A227]" />
              {copy.quickTopics}:
            </span>
            {QUICK_TOPICS[lang].map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => handleChipClick(topic)}
                className="min-h-[30px] px-3 py-1 rounded-full bg-white dark:bg-stone-900 border border-[#C9A227]/45 dark:border-stone-700 text-xs font-semibold text-stone-700 dark:text-stone-200 hover:bg-[#046A50] hover:text-white hover:border-[#046A50] transition-colors"
              >
                {topic}
              </button>
            ))}
          </div>

          {recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400 inline-flex items-center gap-1 me-1">
                <Clock className="w-3 h-3" />
                {copy.recent}:
              </span>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleChipClick(term)}
                  className="min-h-[28px] px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-[11px] font-medium text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
                >
                  {term}
                </button>
              ))}
              <button
                type="button"
                onClick={clearRecentSearches}
                className="text-[11px] font-semibold text-stone-400 hover:text-red-600 dark:hover:text-red-400 ms-1 transition-colors"
              >
                {copy.clearRecent}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Results Panel */}
      {showResultsPanel && (
        <div className="bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 space-y-4">
          {/* Direct Jump Card (e.g. 2:255) */}
          {directJump && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-[#046A50]/30">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#046A50] text-[#FEF08A] flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-[#046A50] dark:text-emerald-400">
                    {copy.directJump}
                  </div>
                  <div className="text-sm font-bold text-stone-900 dark:text-stone-100">
                    {getSurahDisplay(directJumpSurahMeta) ||
                      `${formatNumber(directJump.surahNumber)}`}{' '}
                    · {copy.ayah} {formatNumber(directJump.ayahNumberInSurah)}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onJumpToAyah({
                      surahNumber: directJump.surahNumber,
                      ayahNumberInSurah: directJump.ayahNumberInSurah,
                      autoPlay: false,
                    })
                  }
                  className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#046A50] hover:bg-emerald-900 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>{copy.openAyah}</span>
                  {isRtl ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onJumpToAyah({
                      surahNumber: directJump.surahNumber,
                      ayahNumberInSurah: directJump.ayahNumberInSurah,
                      autoPlay: true,
                    })
                  }
                  className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#C9A227] bg-amber-50 dark:bg-amber-950/30 text-[#6B3E0C] dark:text-amber-200 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{copy.listenAyah}</span>
                </button>
              </div>
            </div>
          )}

          {/* Matching Surahs Strip */}
          {matchedSurahs.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-stone-500 dark:text-stone-400">
                {copy.surahMatches}
              </div>
              <div className="flex flex-wrap gap-2">
                {matchedSurahs.map((s) => (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => {
                      saveRecentSearch(query);
                      onSelectSurah(s.number);
                    }}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-2 transition-colors ${
                      s.number === currentSurah
                        ? 'bg-[#046A50] border-[#046A50] text-white'
                        : 'bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:border-[#046A50]'
                    }`}
                  >
                    <span className="font-mono tabular-nums opacity-75">
                      {formatNumber(s.number)}
                    </span>
                    <span>{getSurahDisplay(s)}</span>
                    <span className="text-[10px] opacity-70 font-medium">
                      ({formatNumber(s.numberOfAyahs)})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Verse Search Results Header & Revelation Filter */}
          {(hasSearched || loading || error) && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-100 dark:border-stone-800">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                    {copy.verseResults}
                  </span>
                  {!loading && !error && (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-[#046A50] dark:text-emerald-300 text-[11px] font-bold tabular-nums">
                      {copy.resultsCount(totalCount)}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {results.length > 0 && scope === 'all' && (
                    <div className="inline-flex items-center gap-0.5 p-0.5 bg-stone-100 dark:bg-stone-900 rounded-lg border border-stone-200 dark:border-stone-800">
                      {(
                        [
                          { id: 'all', label: copy.allRev, count: revelationCounts.all },
                          { id: 'Meccan', label: copy.meccan, count: revelationCounts.meccan },
                          { id: 'Medinan', label: copy.medinan, count: revelationCounts.medinan },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setRevelationFilter(tab.id);
                            setVisibleCount(RESULTS_PAGE_SIZE);
                          }}
                          className={`min-h-[28px] px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                            revelationFilter === tab.id
                              ? 'bg-[#046A50] text-white'
                              : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                          }`}
                        >
                          {tab.label} ({formatNumber(tab.count)})
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleClear}
                    className="min-h-[28px] px-2.5 py-0.5 rounded-lg text-[11px] font-semibold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 inline-flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    <span>{copy.closeResults}</span>
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-stone-500">
                  <Loader2 className="w-5 h-5 animate-spin text-[#046A50]" />
                  <span>{copy.loading}</span>
                </div>
              ) : error ? (
                <div className="py-6 text-center space-y-2.5">
                  <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
                  <button
                    type="button"
                    onClick={() => void executeSearch(query)}
                    className="min-h-[36px] px-4 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{copy.retry}</span>
                  </button>
                </div>
              ) : filteredResults.length === 0 ? (
                <div className="py-6 text-center space-y-1">
                  <p className="text-sm font-semibold text-stone-700 dark:text-stone-200">
                    {copy.noResults}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">{copy.noResultsHint}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="max-h-[420px] overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800 pe-1 space-y-0">
                    {displayedResults.map((match) => {
                      const key = `${match.surah.number}:${match.numberInSurah}`;
                      const isCopied = copiedKey === key;
                      const isArabicText = activeSearchEdition === 'ar';

                      return (
                        <article
                          key={`${match.number}-${key}`}
                          className="py-3.5 first:pt-1 last:pb-1 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-bold text-[#046A50] dark:text-emerald-400">
                                {getSurahDisplay(match.surah)}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-[10px] font-semibold text-stone-600 dark:text-stone-300">
                                {match.surah.revelationType === 'Meccan'
                                  ? copy.meccan
                                  : copy.medinan}
                              </span>
                              <span className="text-stone-500 dark:text-stone-400 tabular-nums font-semibold">
                                · {copy.ayah} {formatNumber(match.numberInSurah)}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  saveRecentSearch(activeSearchTerm);
                                  onJumpToAyah({
                                    surahNumber: match.surah.number,
                                    ayahNumberInSurah: match.numberInSurah,
                                    globalAyahNumber: match.number,
                                    autoPlay: false,
                                  });
                                }}
                                className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#046A50] hover:bg-emerald-900 text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                              >
                                <BookOpen className="w-3 h-3" />
                                <span>{copy.openAyah}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  saveRecentSearch(activeSearchTerm);
                                  onJumpToAyah({
                                    surahNumber: match.surah.number,
                                    ayahNumberInSurah: match.numberInSurah,
                                    globalAyahNumber: match.number,
                                    autoPlay: true,
                                  });
                                }}
                                className="min-h-[32px] px-2.5 py-1 rounded-lg border border-[#C9A227]/70 bg-amber-50 dark:bg-amber-950/30 text-[#6B3E0C] dark:text-amber-200 text-[11px] font-semibold inline-flex items-center gap-1 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
                              >
                                <Play className="w-3 h-3" />
                                <span>{copy.listenAyah}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleCopyMatch(match)}
                                aria-label={copy.copyAyah}
                                className="min-h-[32px] min-w-[32px] px-2 py-1 rounded-lg border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 inline-flex items-center justify-center transition-colors"
                              >
                                {isCopied ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          <p
                            dir={isArabicText ? 'rtl' : 'ltr'}
                            className={
                              isArabicText
                                ? 'font-quran text-lg sm:text-xl leading-loose text-stone-900 dark:text-stone-100 text-right'
                                : 'text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300 text-left'
                            }
                          >
                            {highlightMatch(match.text, activeSearchTerm)}
                          </p>
                        </article>
                      );
                    })}
                  </div>

                  {remainingCount > 0 && (
                    <div className="pt-2 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + RESULTS_PAGE_SIZE)}
                        className="min-h-[38px] px-5 py-1.5 rounded-xl border border-[#046A50]/40 text-[#046A50] dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-bold transition-colors"
                      >
                        {copy.showMore} ({formatNumber(remainingCount)} {copy.remaining})
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
