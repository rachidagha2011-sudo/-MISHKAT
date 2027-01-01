import React, { useMemo, useState } from 'react';
import {
  Award,
  Box,
  Clock,
  Compass,
  Globe2,
  MapPin,
  Rocket,
  ScrollText,
  Search,
  Shield,
  Trophy,
  Users,
} from 'lucide-react';
import {
  HISTORICAL_FIGURES,
  Scene3DPreset,
  TIME_EPOCHS,
  TIME_JOURNEY_QUIZZES,
  TIME_MAP_SITES,
  TimeRealm,
} from '../data/timeJourneyData';
import { useLanguage } from '../i18n/LanguageContext';
import { HadithJourneysMapView } from './HadithJourneysMapView';
import { IslamicHistoryView } from './IslamicHistoryView';
import { TimeJourney3DScene } from './TimeJourney3DScene';
import { TimeTravelWorldMap } from './TimeTravelWorldMap';

type JourneyTab = '3d' | 'eras' | 'map' | 'figures' | 'quiz' | 'islamic_history' | 'journeys';

const TIME_QUIZ_BEST_KEY = 'mishkat_time_quiz_best_v1';
const MIN_YEAR = -3000;
const MAX_YEAR = 2200;

function matchEpochIndexForYear(year: number): number {
  if (year < 570) return 0; // Ancient civilizations (-3000 to 569)
  if (year < 750) return 1; // Prophetic dawn (570 to 749)
  if (year < 1300) return 2; // Golden age (750 to 1299)
  if (year < 1900) return 3; // Cultural exchange (1300 to 1899)
  if (year <= 2050) return 4; // Present world (1900 to 2050)
  return 5; // Future (2051+)
}

function formatYearDisplay(year: number, lang: 'ar' | 'fr' | 'en'): string {
  const abs = Math.abs(Math.round(year));
  if (year < 0) {
    if (lang === 'ar') return `${abs} ق.م`;
    if (lang === 'fr') return `${abs} av. J.-C.`;
    return `${abs} BCE`;
  }
  const hijri = year >= 622 ? Math.round((year - 622) * (33 / 32)) + 1 : null;
  if (lang === 'ar') return hijri ? `${year} م · ~${hijri} هـ` : `${year} م`;
  if (lang === 'fr') return hijri ? `${year} · ~${hijri} H` : `${year}`;
  return hijri ? `${year} CE · ~${hijri} AH` : `${year} CE`;
}

export const TimeJourneyView: React.FC = () => {
  const { lang, formatNumber } = useLanguage();
  const [subTab, setSubTab] = useState<JourneyTab>('3d');
  const [selectedYear, setSelectedYear] = useState<number>(859);
  const [yearInput, setYearInput] = useState<string>('859');
  const [epochIdx, setEpochIdx] = useState<number>(2); // Golden Age
  const [realmFilter, setRealmFilter] = useState<'all' | TimeRealm>('all');
  const [figureSearch, setFigureSearch] = useState<string>('');
  const [selectedSiteId, setSelectedSiteId] = useState<string>(TIME_MAP_SITES[0].id);

  // Quiz state
  const [quizRealm, setQuizRealm] = useState<'all' | TimeRealm>('all');
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(TIME_QUIZ_BEST_KEY) || 0);
    } catch {
      return 0;
    }
  });

  const activeEpoch = TIME_EPOCHS[epochIdx] || TIME_EPOCHS[0];
  const [scenePreset, setScenePreset] = useState<Scene3DPreset>(activeEpoch.scene3d);

  const applyYear = (rawYear: number) => {
    const clamped = Math.max(MIN_YEAR, Math.min(MAX_YEAR, Math.round(rawYear)));
    setSelectedYear(clamped);
    setYearInput(String(clamped));
    const nextIdx = matchEpochIndexForYear(clamped);
    setEpochIdx(nextIdx);
    setScenePreset(TIME_EPOCHS[nextIdx].scene3d);
  };

  const handleSelectEpoch = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(TIME_EPOCHS.length - 1, idx));
    const ep = TIME_EPOCHS[safeIdx];
    setEpochIdx(safeIdx);
    setSelectedYear(ep.year);
    setYearInput(String(ep.year));
    setScenePreset(ep.scene3d);
  };

  const handleYearSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(yearInput.trim());
    if (Number.isFinite(parsed)) {
      applyYear(parsed);
    }
  };

  const visibleEpochs = useMemo(
    () =>
      realmFilter === 'all'
        ? TIME_EPOCHS.map((ep, idx) => ({ ep, idx }))
        : TIME_EPOCHS.map((ep, idx) => ({ ep, idx })).filter(({ ep }) => ep.realm === realmFilter),
    [realmFilter]
  );

  const visibleFigures = useMemo(() => {
    const q = figureSearch.trim().toLowerCase();
    return HISTORICAL_FIGURES.filter((f) => {
      if (realmFilter !== 'all' && f.era !== realmFilter) return false;
      if (!q) return true;
      return (
        f.name.ar.toLowerCase().includes(q) ||
        f.name.fr.toLowerCase().includes(q) ||
        f.name.en.toLowerCase().includes(q) ||
        f.field[lang].toLowerCase().includes(q) ||
        f.origin[lang].toLowerCase().includes(q) ||
        f.bio[lang].toLowerCase().includes(q)
      );
    });
  }, [realmFilter, figureSearch, lang]);

  const quizPool = useMemo(
    () => (quizRealm === 'all' ? TIME_JOURNEY_QUIZZES : TIME_JOURNEY_QUIZZES.filter((q) => q.era === quizRealm)),
    [quizRealm]
  );
  const activeQuiz = quizPool[quizIdx] || quizPool[0];

  const handleAnswer = (optIdx: number) => {
    if (pickedOpt !== null) return;
    setPickedOpt(optIdx);
    if (optIdx === activeQuiz.correctIndex) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (quizIdx + 1 < quizPool.length) {
      setQuizIdx((i) => i + 1);
      setPickedOpt(null);
    } else {
      setFinished(true);
      const pct = Math.round((score / quizPool.length) * 100);
      if (pct > bestScore) {
        setBestScore(pct);
        try {
          localStorage.setItem(TIME_QUIZ_BEST_KEY, String(pct));
        } catch {
          // ignore
        }
      }
    }
  };

  const resetQuiz = (nextRealm: 'all' | TimeRealm = quizRealm) => {
    setQuizRealm(nextRealm);
    setQuizIdx(0);
    setPickedOpt(null);
    setScore(0);
    setStreak(0);
    setFinished(false);
  };

  const tabs: { id: JourneyTab; label: string; icon: React.ReactNode }[] = [
    {
      id: '3d',
      label: lang === 'ar' ? 'آلة الزمن ومشاهد 3D' : lang === 'fr' ? 'Machine & 3D' : 'Time Machine & 3D',
      icon: <Box className="w-4 h-4" />,
    },
    {
      id: 'eras',
      label: lang === 'ar' ? 'الماضي · الحاضر · المستقبل' : lang === 'fr' ? 'Passé · Présent · Futur' : 'Past · Present · Future',
      icon: <Clock className="w-4 h-4" />,
    },
    {
      id: 'map',
      label: lang === 'ar' ? 'الخرائط التاريخية' : lang === 'fr' ? 'Cartes historiques' : 'Historical Maps',
      icon: <Globe2 className="w-4 h-4" />,
    },
    {
      id: 'figures',
      label: lang === 'ar' ? 'العلماء والشخصيات' : lang === 'fr' ? 'Savants & figures' : 'Scholars & Figures',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'quiz',
      label: lang === 'ar' ? 'الاختبارات والمسابقات' : lang === 'fr' ? 'Quiz & défis' : 'Quizzes & Contests',
      icon: <Trophy className="w-4 h-4" />,
    },
    {
      id: 'islamic_history',
      label:
        lang === 'ar'
          ? 'تاريخ الإسلام · الزعماء والمعارك'
          : lang === 'fr'
            ? 'Histoire islamique & batailles'
            : 'Islamic History & Battles',
      icon: <Shield className="w-4 h-4" />,
    },
    {
      id: 'journeys',
      label:
        lang === 'ar'
          ? 'مدارات الحديث (خريطة الرواة)'
          : lang === 'fr'
            ? 'Voyages du Hadith'
            : 'Hadith Journeys Map',
      icon: <MapPin className="w-4 h-4" />,
    },
  ];

  const quizProgressPct = Math.round(((quizIdx + (pickedOpt !== null ? 1 : 0)) / quizPool.length) * 100);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#04241B] via-[#064A39] to-[#0B2E3B] border border-[#C9A227]/45 p-6 sm:p-8 text-white shadow-lg">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3D77A]">
            <Compass className="w-4 h-4" />
            <span>
              {lang === 'ar'
                ? 'مِشْكَاة · رحلة عبر الزمن'
                : lang === 'fr'
                  ? 'MISHKAT · Voyage à travers le temps'
                  : 'MISHKAT · Journey Through Time'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold [text-wrap:balance]">
            {lang === 'ar'
              ? 'TIME TRAVEL – رحلة المعرفة والاستكشاف'
              : lang === 'fr'
                ? 'TIME TRAVEL – Voyage du savoir et de la découverte'
                : 'TIME TRAVEL – Journey of Knowledge & Discovery'}
          </h1>
          <p className="text-sm text-emerald-50/85 leading-relaxed">
            {lang === 'ar'
              ? 'اختر أي سنة في آلة الزمن لتسافر بين الماضي العريق والحاضر المتنوّع والمستقبل المشرق عبر مشاهد ثلاثية الأبعاد، خرائط تاريخية دقيقة، سير العلماء، واختبارات تفاعلية.'
              : lang === 'fr'
                ? 'Choisissez n’importe quelle année pour explorer le passé, le présent et le futur grâce aux scènes 3D, cartes historiques précises, grands savants et quiz.'
                : 'Pick any year on the Time Machine to explore the ancient past, our connected present, and future visions with interactive 3D scenes, real-geography historical maps, scholars, and quizzes.'}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors border ${
                  active
                    ? 'bg-[#C9A227] text-[#052319] border-[#F3D77A]'
                    : 'bg-white/10 hover:bg-white/15 text-white border-white/15'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* ===== TAB 1: TIME MACHINE, YEAR PICKER & 3D SCENES ===== */}
      {subTab === '3d' && (
        <section className="space-y-5">
          {/* Interactive Time Machine & Exact Year Selector */}
          <div className="bg-white dark:bg-stone-900 border border-[#C9A227]/45 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#046A50] dark:text-[#F3D77A]">
                <Clock className="w-4 h-4" />
                <span>
                  {lang === 'ar'
                    ? 'آلة الزمن واختيار السنة'
                    : lang === 'fr'
                      ? 'Machine temporelle & choix de l’année'
                      : 'Time Machine & Year Selector'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-[#C9A227]/40 text-sm sm:text-base font-bold text-[#046A50] dark:text-[#F3D77A] tabular-nums">
                  {formatYearDisplay(selectedYear, lang)}
                </span>

                <form onSubmit={handleYearSubmit} className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={MIN_YEAR}
                    max={MAX_YEAR}
                    value={yearInput}
                    onChange={(e) => setYearInput(e.target.value)}
                    aria-label={lang === 'ar' ? 'أدخل السنة' : 'Enter year'}
                    className="w-24 min-h-[38px] px-2.5 py-1 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-xs sm:text-sm font-bold text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-[#046A50]"
                  />
                  <button
                    type="submit"
                    className="min-h-[38px] px-3.5 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-xs font-bold transition-colors"
                  >
                    {lang === 'ar' ? 'انتقال' : lang === 'fr' ? 'Aller' : 'Go'}
                  </button>
                </form>
              </div>
            </div>

            {/* Continuous Year Slider (-3000 to 2200) */}
            <div className="space-y-1.5">
              <input
                type="range"
                min={MIN_YEAR}
                max={MAX_YEAR}
                step={1}
                value={selectedYear}
                onChange={(e) => applyYear(Number(e.target.value))}
                aria-label="Time Machine Year Slider"
                className="w-full accent-[#046A50] cursor-pointer"
              />
              <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-semibold text-stone-500 dark:text-stone-400 tabular-nums">
                <span>{lang === 'ar' ? '٣٠٠٠ ق.م (الماضي)' : '3000 BCE'}</span>
                <span>{lang === 'ar' ? '٦٢٢ م (الهجرة)' : '622 CE'}</span>
                <span>{lang === 'ar' ? '٨٥٩ م (القرويين)' : '859 CE'}</span>
                <span>{lang === 'ar' ? '٢٠٢٦ م (الحاضر)' : '2026 CE'}</span>
                <span>{lang === 'ar' ? '٢٢٠٠ م (المستقبل)' : '2200 CE'}</span>
              </div>
            </div>

            {/* Quick Era Jump Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {TIME_EPOCHS.map((ep, idx) => (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => handleSelectEpoch(idx)}
                  className={`px-2.5 py-2 rounded-xl border text-center transition-colors ${
                    idx === epochIdx
                      ? 'bg-[#046A50] text-white border-[#C9A227]'
                      : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-[#C9A227]/60'
                  }`}
                >
                  <div className="text-[11px] font-bold tabular-nums">{ep.yearDisplay[lang]}</div>
                  <div className="text-[10px] opacity-85 truncate">{ep.badge[lang]}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive 3D Viewport */}
          <TimeJourney3DScene
            preset={scenePreset}
            onSelectPreset={setScenePreset}
            title={activeEpoch.title[lang]}
            subtitle={formatYearDisplay(selectedYear, lang)}
          />

          {/* Active Epoch Details */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#046A50] dark:text-[#F3D77A]">
                  {activeEpoch.badge[lang]} · {activeEpoch.yearDisplay[lang]}
                </div>
                <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
                  {activeEpoch.title[lang]}
                </h2>
                <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                  {activeEpoch.subtitle[lang]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRealmFilter(activeEpoch.realm);
                  setSubTab('map');
                }}
                className="min-h-[38px] px-3.5 rounded-xl border border-[#C9A227]/60 bg-amber-50/70 dark:bg-amber-950/30 text-[#6B3E0C] dark:text-[#F3D77A] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
              >
                <Globe2 className="w-3.5 h-3.5" />
                <span>
                  {lang === 'ar' ? 'عرض على الخريطة التاريخية' : lang === 'fr' ? 'Voir sur la carte' : 'View on Map'}
                </span>
              </button>
            </div>

            <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              {activeEpoch.summary[lang]}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {activeEpoch.highlights[lang].map((item) => (
                <div
                  key={item}
                  className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/70 border border-stone-200 dark:border-stone-700 text-xs sm:text-sm font-medium text-stone-800 dark:text-stone-200"
                >
                  • {item}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== TAB 2: PAST · PRESENT · FUTURE ERAS ===== */}
      {subTab === 'eras' && (
        <section className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', ar: 'جميع العصور', fr: 'Toutes les époques', en: 'All Eras' },
                { id: 'past', ar: 'السفر إلى الماضي', fr: 'Passé', en: 'Past' },
                { id: 'present', ar: 'استكشاف الحاضر', fr: 'Présent', en: 'Present' },
                { id: 'future', ar: 'رحلة إلى المستقبل', fr: 'Futur', en: 'Future' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRealmFilter(f.id)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                  realmFilter === f.id
                    ? 'bg-[#046A50] text-white border-[#C9A227]'
                    : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                }`}
              >
                {f[lang]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleEpochs.map(({ ep, idx }) => {
              const Icon = ep.realm === 'past' ? ScrollText : ep.realm === 'present' ? Globe2 : Rocket;
              return (
                <article
                  key={ep.id}
                  className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-[#C9A227]/70 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046A50] dark:text-[#F3D77A]">
                        <Icon className="w-4 h-4" />
                        <span>{ep.badge[lang]}</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-stone-500 dark:text-stone-400">
                        {ep.yearDisplay[lang]}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                      {ep.title[lang]}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                      {ep.summary[lang]}
                    </p>
                    <ul className="space-y-1.5 pt-1 text-xs text-stone-600 dark:text-stone-400">
                      {ep.highlights[lang].map((h) => (
                        <li key={h}>• {h}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectEpoch(idx);
                        setSubTab('3d');
                      }}
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Box className="w-4 h-4" />
                      <span>
                        {lang === 'ar' ? 'مشهد 3D' : lang === 'fr' ? 'Scène 3D' : '3D Scene'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRealmFilter(ep.realm);
                        setSubTab('map');
                      }}
                      className="min-h-[42px] px-3 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:border-[#C9A227] transition-colors"
                    >
                      <Globe2 className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'الخريطة' : lang === 'fr' ? 'Carte' : 'Map'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ===== TAB 3: REAL-GEOGRAPHY HISTORICAL WORLD MAP ===== */}
      {subTab === 'map' && (
        <TimeTravelWorldMap
          sites={TIME_MAP_SITES}
          realmFilter={realmFilter}
          onChangeRealmFilter={setRealmFilter}
          selectedSiteId={selectedSiteId}
          onSelectSiteId={setSelectedSiteId}
          onOpenSceneForRealm={(preset) => {
            setScenePreset(preset);
            setSubTab('3d');
          }}
        />
      )}

      {/* ===== TAB 4: SCHOLARS & HISTORICAL FIGURES ===== */}
      {subTab === 'figures' && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', ar: 'الجميع', fr: 'Tous', en: 'All' },
                  { id: 'past', ar: 'الماضي والعلماء', fr: 'Passé & savants', en: 'Past Scholars' },
                  { id: 'present', ar: 'الحاضر', fr: 'Présent', en: 'Present' },
                  { id: 'future', ar: 'المستقبل', fr: 'Futur', en: 'Future' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setRealmFilter(f.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    realmFilter === f.id
                      ? 'bg-[#046A50] text-white border-[#C9A227]'
                      : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                  }`}
                >
                  {f[lang]}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={figureSearch}
                onChange={(e) => setFigureSearch(e.target.value)}
                placeholder={
                  lang === 'ar'
                    ? 'ابحث عن عالم أو تخصص...'
                    : lang === 'fr'
                      ? 'Rechercher un savant...'
                      : 'Search scholars or field...'
                }
                className="w-full min-h-[40px] ps-9 pe-3 py-1.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#046A50]"
              />
            </div>
          </div>

          {visibleFigures.length === 0 ? (
            <div className="py-10 text-center text-sm text-stone-500 dark:text-stone-400 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl">
              {lang === 'ar'
                ? 'لا توجد شخصيات مطابقة لبحثك.'
                : lang === 'fr'
                  ? 'Aucune figure trouvée.'
                  : 'No matching historical figures found.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {visibleFigures.map((fig) => (
                <article
                  key={fig.id}
                  className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 flex flex-col justify-between gap-3 hover:border-[#C9A227]/60 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#046A50] dark:text-[#F3D77A]">
                      <span>{fig.field[lang]}</span>
                      <span className="font-mono text-stone-500">{fig.years}</span>
                    </div>
                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                      {fig.name[lang]}
                    </h3>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400">
                      {fig.origin[lang]}
                    </div>
                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                      {fig.bio[lang]}
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-stone-100 dark:border-stone-800 text-[11px] font-semibold text-[#046A50] dark:text-[#C9A227]">
                    {fig.legacy[lang]}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ===== TAB 5: ERA QUIZZES & CONTESTS ===== */}
      {subTab === 'quiz' && (
        <section className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', ar: 'تحدي شامل', fr: 'Défi global', en: 'All Eras' },
                  { id: 'past', ar: 'الماضي', fr: 'Passé', en: 'Past' },
                  { id: 'present', ar: 'الحاضر', fr: 'Présent', en: 'Present' },
                  { id: 'future', ar: 'المستقبل', fr: 'Futur', en: 'Future' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => resetQuiz(r.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    quizRealm === r.id
                      ? 'bg-[#046A50] text-white border-[#C9A227]'
                      : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                  }`}
                >
                  {r[lang]}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 text-xs font-bold text-[#046A50] dark:text-[#F3D77A]">
              {streak > 1 && (
                <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-[#6B3E0C] dark:text-amber-200">
                  {lang === 'ar' ? `سلسلة: ${formatNumber(streak)}` : `Streak: ${formatNumber(streak)}`}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="w-4 h-4" />
                <span>
                  {lang === 'ar' ? 'أفضل نتيجة:' : lang === 'fr' ? 'Meilleur score :' : 'Best:'}{' '}
                  {formatNumber(bestScore)}%
                </span>
              </span>
            </div>
          </div>

          {!finished && (
            <div className="w-full h-2 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#046A50] to-[#C9A227] transition-all duration-300"
                style={{ width: `${quizProgressPct}%` }}
              />
            </div>
          )}

          {finished ? (
            <div className="py-8 text-center space-y-4">
              <Award className="w-12 h-12 text-[#C9A227] mx-auto" />
              <h3 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
                {formatNumber(score)} / {formatNumber(quizPool.length)}
              </h3>
              <p className="text-sm text-stone-600 dark:text-stone-300">
                {lang === 'ar'
                  ? 'أتممت تحدي رحلة عبر الزمن بنجاح! واصل استكشاف العصور والعلماء.'
                  : lang === 'fr'
                    ? 'Bravo ! Vous avez terminé ce défi à travers le temps.'
                    : 'Great journey! You completed this time-travel challenge.'}
              </p>
              <button
                type="button"
                onClick={() => resetQuiz(quizRealm)}
                className="min-h-[44px] px-6 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-sm font-bold"
              >
                {lang === 'ar' ? 'إعادة التحدي' : lang === 'fr' ? 'Recommencer' : 'Try Again'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                <span>
                  {formatNumber(quizIdx + 1)} / {formatNumber(quizPool.length)}
                </span>
                <span>
                  {lang === 'ar' ? 'النقاط:' : lang === 'fr' ? 'Score :' : 'Score:'}{' '}
                  {formatNumber(score)}
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
                {activeQuiz.question[lang]}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeQuiz.options[lang].map((opt, idx) => {
                  const answered = pickedOpt !== null;
                  const isCorrect = idx === activeQuiz.correctIndex;
                  const isPicked = idx === pickedOpt;
                  const cls = answered
                    ? isCorrect
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-600 text-emerald-900 dark:text-emerald-200'
                      : isPicked
                        ? 'bg-red-100 dark:bg-red-950/60 border-red-500 text-red-900 dark:text-red-200'
                        : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 opacity-60'
                    : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 hover:border-[#C9A227]';
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleAnswer(idx)}
                      className={`min-h-[52px] px-4 py-3 rounded-xl border text-start text-sm font-semibold transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {pickedOpt !== null && (
                <div className="p-4 rounded-xl bg-[#046A50]/10 dark:bg-[#046A50]/20 border border-[#C9A227]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-stone-800 dark:text-stone-200">
                    {activeQuiz.explanation[lang]}
                  </p>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="min-h-[40px] px-5 rounded-xl bg-[#046A50] text-white text-xs font-bold shrink-0"
                  >
                    {quizIdx + 1 < quizPool.length
                      ? lang === 'ar' ? 'السؤال التالي' : lang === 'fr' ? 'Suivant' : 'Next'
                      : lang === 'ar' ? 'عرض النتيجة' : lang === 'fr' ? 'Résultat' : 'Finish'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ===== TAB 6: ISLAMIC HISTORY, LEADERS & BATTLES ===== */}
      {subTab === 'islamic_history' && <IslamicHistoryView />}

      {/* ===== TAB 7: HADITH JOURNEYS ATLAS ===== */}
      {subTab === 'journeys' && <HadithJourneysMapView />}
    </div>
  );
};
