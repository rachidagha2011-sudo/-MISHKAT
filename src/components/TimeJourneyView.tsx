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

type JourneyTab = 'islamic_history' | 'journeys' | '3d' | 'eras' | 'map' | 'figures' | 'quiz';

const TIME_QUIZ_BEST_KEY = 'mishkat_time_quiz_best_v1';

export const TimeJourneyView: React.FC = () => {
  const { lang, formatNumber } = useLanguage();
  const [subTab, setSubTab] = useState<JourneyTab>('islamic_history');
  const [epochIdx, setEpochIdx] = useState(2); // Start at Golden Age (850 CE)
  const [realmFilter, setRealmFilter] = useState<'all' | TimeRealm>('all');
  const [selectedSiteId, setSelectedSiteId] = useState<string>(TIME_MAP_SITES[0].id);

  // Quiz state
  const [quizRealm, setQuizRealm] = useState<'all' | TimeRealm>('all');
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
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

  const handleSelectEpoch = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(TIME_EPOCHS.length - 1, idx));
    setEpochIdx(safeIdx);
    setScenePreset(TIME_EPOCHS[safeIdx].scene3d);
  };

  const visibleSites = useMemo(
    () => (realmFilter === 'all' ? TIME_MAP_SITES : TIME_MAP_SITES.filter((s) => s.era === realmFilter)),
    [realmFilter]
  );
  const activeSite = useMemo(
    () => visibleSites.find((s) => s.id === selectedSiteId) || visibleSites[0] || TIME_MAP_SITES[0],
    [visibleSites, selectedSiteId]
  );

  const visibleFigures = useMemo(
    () => (realmFilter === 'all' ? HISTORICAL_FIGURES : HISTORICAL_FIGURES.filter((f) => f.era === realmFilter)),
    [realmFilter]
  );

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
    setFinished(false);
  };

  const tabs: { id: JourneyTab; label: string; icon: React.ReactNode }[] = [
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
    {
      id: '3d',
      label: lang === 'ar' ? 'تجربة 3D وآلة الزمن' : lang === 'fr' ? 'Scènes 3D & Machine' : '3D & Time Machine',
      icon: <Box className="w-4 h-4" />,
    },
    {
      id: 'eras',
      label: lang === 'ar' ? 'الماضي · الحاضر · المستقبل' : lang === 'fr' ? 'Passé · Présent · Futur' : 'Past · Present · Future',
      icon: <Clock className="w-4 h-4" />,
    },
    {
      id: 'map',
      label: lang === 'ar' ? 'الخرائط التفاعلية' : lang === 'fr' ? 'Carte interactive' : 'Interactive Map',
      icon: <Globe2 className="w-4 h-4" />,
    },
    {
      id: 'figures',
      label: lang === 'ar' ? 'شخصيات تاريخية' : lang === 'fr' ? 'Figures historiques' : 'Historical Figures',
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: 'quiz',
      label: lang === 'ar' ? 'اختبارات وتحديات' : lang === 'fr' ? 'Quiz & défis' : 'Quizzes & Challenges',
      icon: <Trophy className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#04241B] via-[#064A39] to-[#0B2E3B] border border-[#C9A227]/45 p-6 sm:p-8 text-white shadow-lg">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3D77A]">
            <Compass className="w-4 h-4" />
            <span>
              {lang === 'ar'
                ? 'مِشْكَاة · استكشاف الحضارات والزمن'
                : lang === 'fr'
                  ? 'MISHKAT · Explorer les civilisations et le temps'
                  : 'MISHKAT · Civilizations & Eras Explorer'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold [text-wrap:balance]">
            {lang === 'ar'
              ? 'رحلة عبر الزمن'
              : lang === 'fr'
                ? 'Voyage à travers le temps'
                : 'Journey Through Time'}
          </h1>
          <p className="text-sm text-emerald-50/85 leading-relaxed">
            {lang === 'ar'
              ? 'سافر بين الماضي العريق والحاضر المتنوّع والمستقبل المشرق عبر مشاهد ثلاثية الأبعاد، آلة زمن تفاعلية، خرائط المواقع التاريخية، شخصيات العلماء، وتحديات ممتعة.'
              : lang === 'fr'
                ? 'Explorez le passé, le présent et le futur grâce aux scènes 3D, à la machine à remonter le temps, aux cartes interactives, aux grands savants et aux quiz.'
                : 'Travel across the ancient past, our vibrant present, and scientific future visions with interactive 3D scenes, a time machine slider, historical world map, scholars, and challenges.'}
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

      {/* ===== TAB 0: ISLAMIC HISTORY, LEADERS & BATTLES ===== */}
      {subTab === 'islamic_history' && <IslamicHistoryView />}

      {/* ===== TAB 0B: HADITH JOURNEYS ATLAS ===== */}
      {subTab === 'journeys' && <HadithJourneysMapView />}

      {/* ===== TAB 1: 3D SCENE & TIME MACHINE SLIDER ===== */}
      {subTab === '3d' && (
        <section className="space-y-5">
          {/* Interactive Time Machine Bar */}
          <div className="bg-white dark:bg-stone-900 border border-[#C9A227]/45 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#046A50] dark:text-[#F3D77A]">
                <Clock className="w-4 h-4" />
                <span>
                  {lang === 'ar' ? 'آلة الزمن التفاعلية' : lang === 'fr' ? 'Machine temporelle' : 'Interactive Time Machine'}
                </span>
              </div>
              <span className="text-lg font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                {activeEpoch.yearDisplay[lang]}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={TIME_EPOCHS.length - 1}
              step={1}
              value={epochIdx}
              onChange={(e) => handleSelectEpoch(Number(e.target.value))}
              aria-label="Time Machine Era Selector"
              className="w-full accent-[#046A50] cursor-pointer"
            />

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
            subtitle={activeEpoch.yearDisplay[lang]}
          />

          {/* Active Epoch Details */}
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-4">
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
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TIME_EPOCHS.map((ep, idx) => {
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

                <button
                  type="button"
                  onClick={() => {
                    handleSelectEpoch(idx);
                    setSubTab('3d');
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Box className="w-4 h-4" />
                  <span>
                    {lang === 'ar' ? 'استكشاف بمشهد 3D' : lang === 'fr' ? 'Explorer en 3D' : 'Explore in 3D'}
                  </span>
                </button>
              </article>
            );
          })}
        </section>
      )}

      {/* ===== TAB 3: INTERACTIVE WORLD MAP ===== */}
      {subTab === 'map' && (
        <section className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', ar: 'جميع المواقع', fr: 'Tous les sites', en: 'All Sites' },
                { id: 'past', ar: 'الماضي والحضارات', fr: 'Passé', en: 'Past' },
                { id: 'present', ar: 'الحاضر والعالم', fr: 'Présent', en: 'Present' },
                { id: 'future', ar: 'المستقبل', fr: 'Futur', en: 'Future' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRealmFilter(f.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  realmFilter === f.id
                    ? 'bg-[#046A50] text-white border-[#C9A227]'
                    : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                }`}
              >
                {f[lang]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Stylized Emerald & Gold Interactive World Map */}
            <div className="lg:col-span-8 bg-[#04241B] border border-[#C9A227]/45 rounded-2xl p-3 sm:p-4 overflow-hidden">
              <svg viewBox="0 0 1000 500" className="w-full h-auto block rounded-xl bg-[#07332A]">
                {/* Subtle Latitude / Longitude grid */}
                {[100, 200, 300, 400].map((y) => (
                  <line key={`lat-${y}`} x1={0} y1={y} x2={1000} y2={y} stroke="rgba(201,162,39,0.14)" strokeWidth={1} />
                ))}
                {[200, 400, 600, 800].map((x) => (
                  <line key={`lon-${x}`} x1={x} y1={0} x2={x} y2={500} stroke="rgba(201,162,39,0.14)" strokeWidth={1} />
                ))}

                {/* Stylized World Continents */}
                <g fill="#0D5744" stroke="rgba(201,162,39,0.45)" strokeWidth={1.2}>
                  {/* North America */}
                  <path d="M90,75 L270,55 L320,120 L295,180 L230,210 L175,185 L130,145 Z" />
                  {/* South America */}
                  <path d="M245,245 L335,260 L365,335 L315,435 L268,425 L252,320 Z" />
                  {/* Europe */}
                  <path d="M460,65 L580,60 L600,130 L525,148 L468,140 Z" />
                  {/* Africa */}
                  <path d="M465,160 L585,158 L628,235 L585,365 L525,380 L488,285 L455,215 Z" />
                  {/* Asia */}
                  <path d="M595,62 L855,68 L905,145 L845,235 L730,245 L635,215 L602,140 Z" />
                  {/* Australia */}
                  <path d="M775,305 L890,305 L910,385 L815,395 L770,350 Z" />
                </g>

                {/* Interactive Glowing Pins */}
                {visibleSites.map((site) => {
                  const selected = site.id === activeSite.id;
                  return (
                    <g
                      key={site.id}
                      onClick={() => setSelectedSiteId(site.id)}
                      className="cursor-pointer"
                    >
                      {selected && (
                        <circle cx={site.x} cy={site.y} r={18} fill="rgba(243,215,122,0.28)" />
                      )}
                      <circle
                        cx={site.x}
                        cy={site.y}
                        r={selected ? 9 : 6.5}
                        fill={selected ? '#F3D77A' : '#C9A227'}
                        stroke="#04241B"
                        strokeWidth={2}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Active Site Info Card */}
            <aside className="lg:col-span-4 bg-white dark:bg-stone-900 border border-[#C9A227]/45 rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046A50] dark:text-[#F3D77A]">
                  <MapPin className="w-4 h-4" />
                  <span>
                    {activeSite.country[lang]} · {activeSite.yearLabel[lang]}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100">
                  {activeSite.name[lang]}
                </h3>
                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  {activeSite.description[lang]}
                </p>
                <div className="p-3.5 rounded-xl bg-[#046A50]/10 dark:bg-[#046A50]/25 border border-[#C9A227]/35 text-xs font-medium text-stone-800 dark:text-stone-200">
                  {activeSite.fact[lang]}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-stone-100 dark:border-stone-800">
                {visibleSites.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSiteId(s.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      s.id === activeSite.id
                        ? 'bg-[#046A50] text-white'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                    }`}
                  >
                    {s.country[lang]}
                  </button>
                ))}
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* ===== TAB 4: HISTORICAL FIGURES ===== */}
      {subTab === 'figures' && (
        <section className="space-y-5">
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
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
                  realmFilter === f.id
                    ? 'bg-[#046A50] text-white border-[#C9A227]'
                    : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                }`}
              >
                {f[lang]}
              </button>
            ))}
          </div>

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
        </section>
      )}

      {/* ===== TAB 5: ERA QUIZZES & CHALLENGES ===== */}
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
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046A50] dark:text-[#F3D77A]">
              <Trophy className="w-4 h-4" />
              <span>
                {lang === 'ar' ? 'أفضل نتيجة:' : 'Best:'} {formatNumber(bestScore)}%
              </span>
            </div>
          </div>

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
                {lang === 'ar' ? 'إعادة التحدي' : 'Try Again'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                <span>
                  {formatNumber(quizIdx + 1)} / {formatNumber(quizPool.length)}
                </span>
                <span>
                  {lang === 'ar' ? 'النقاط:' : 'Score:'} {formatNumber(score)}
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
                      ? lang === 'ar' ? 'السؤال التالي' : 'Next'
                      : lang === 'ar' ? 'عرض النتيجة' : 'Finish'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
