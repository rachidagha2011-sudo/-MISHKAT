import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  Landmark,
  MapPin,
  ScrollText,
  Search,
  Shield,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  HISTORY_QUIZ_QUESTIONS,
  HistoryEraGroup,
  ISLAMIC_BATTLES,
  ISLAMIC_HISTORY_ERAS,
  ISLAMIC_LEADERS,
} from '../data/islamicHistoryData';
import { useLanguage } from '../i18n/LanguageContext';

type HistorySectionTab = 'eras' | 'leaders' | 'battles' | 'quiz';

const HISTORY_QUIZ_BEST_KEY = 'mishkat_islamic_history_quiz_v1';

const ERA_LABELS: Record<'all' | HistoryEraGroup, { ar: string; fr: string; en: string }> = {
  all: { ar: 'الكل', fr: 'Tout', en: 'All' },
  prophetic: { ar: 'العصر النبوي', fr: 'Époque prophétique', en: 'Prophetic Era' },
  rashidun: { ar: 'الخلافة الراشدة', fr: 'Rachidoun', en: 'Rashidun' },
  umayyad_abbasid: { ar: 'الأموية والعباسية', fr: 'Omeyyades & Abbassides', en: 'Umayyad & Abbasid' },
  andalus_maghreb: { ar: 'الأندلس والمغرب', fr: 'Al-Andalous & Maghreb', en: 'Al-Andalus & Maghreb' },
  ayyubid_ottoman: { ar: 'الأيوبية والعثمانية', fr: 'Ayyoubides & Ottomans', en: 'Ayyubid & Ottoman' },
};

const BATTLE_GROUP_LABELS: Record<
  'all' | 'prophetic' | 'early_conquests' | 'decisive_eras',
  { ar: string; fr: string; en: string }
> = {
  all: { ar: 'الكل', fr: 'Toutes', en: 'All' },
  prophetic: { ar: 'الغزوات النبوية', fr: 'Époque prophétique', en: 'Prophetic Era' },
  early_conquests: { ar: 'الفتوحات الأولى', fr: 'Premières campagnes', en: 'Early Campaigns' },
  decisive_eras: { ar: 'المعارك الفاصلة', fr: 'Batailles décisives', en: 'Decisive Battles' },
};

export const IslamicHistoryView: React.FC = () => {
  const { lang, formatNumber } = useLanguage();
  const [section, setSection] = useState<HistorySectionTab>('eras');
  const [eraFilter, setEraFilter] = useState<'all' | HistoryEraGroup>('all');
  const [battleFilter, setBattleFilter] = useState<
    'all' | 'prophetic' | 'early_conquests' | 'decisive_eras'
  >('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(ISLAMIC_HISTORY_ERAS[0].id);

  // Quiz state
  const [quizIdx, setQuizIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(HISTORY_QUIZ_BEST_KEY) || 0);
    } catch {
      return 0;
    }
  });

  const normalizedQuery = query.trim().toLowerCase();

  const filteredLeaders = useMemo(() => {
    return ISLAMIC_LEADERS.filter((item) => {
      if (eraFilter !== 'all' && item.group !== eraFilter) return false;
      if (!normalizedQuery) return true;
      return (
        item.name[lang].toLowerCase().includes(normalizedQuery) ||
        item.epithet[lang].toLowerCase().includes(normalizedQuery) ||
        item.region[lang].toLowerCase().includes(normalizedQuery)
      );
    });
  }, [eraFilter, normalizedQuery, lang]);

  const filteredBattles = useMemo(() => {
    return ISLAMIC_BATTLES.filter((item) => {
      if (battleFilter !== 'all' && item.group !== battleFilter) return false;
      if (!normalizedQuery) return true;
      return (
        item.name[lang].toLowerCase().includes(normalizedQuery) ||
        item.location[lang].toLowerCase().includes(normalizedQuery) ||
        item.commanders[lang].toLowerCase().includes(normalizedQuery)
      );
    });
  }, [battleFilter, normalizedQuery, lang]);

  const activeQ = HISTORY_QUIZ_QUESTIONS[quizIdx] || HISTORY_QUIZ_QUESTIONS[0];

  const handlePickOption = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === activeQ.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIdx + 1 < HISTORY_QUIZ_QUESTIONS.length) {
      setQuizIdx((i) => i + 1);
      setPicked(null);
    } else {
      setFinished(true);
      const pct = Math.round((score / HISTORY_QUIZ_QUESTIONS.length) * 100);
      if (pct > bestScore) {
        setBestScore(pct);
        try {
          localStorage.setItem(HISTORY_QUIZ_BEST_KEY, String(pct));
        } catch {
          // ignore
        }
      }
    }
  };

  const resetQuiz = () => {
    setQuizIdx(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
  };

  const subTabs: { id: HistorySectionTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'eras',
      label:
        lang === 'ar'
          ? `العصور الزمنية (${formatNumber(ISLAMIC_HISTORY_ERAS.length)})`
          : lang === 'fr'
            ? `Époques (${ISLAMIC_HISTORY_ERAS.length})`
            : `Eras (${ISLAMIC_HISTORY_ERAS.length})`,
      icon: <Landmark className="w-4 h-4" />,
    },
    {
      id: 'leaders',
      label:
        lang === 'ar'
          ? `الزعماء والقادة (${formatNumber(ISLAMIC_LEADERS.length)})`
          : lang === 'fr'
            ? `Dirigeants (${ISLAMIC_LEADERS.length})`
            : `Leaders (${ISLAMIC_LEADERS.length})`,
      icon: <Crown className="w-4 h-4" />,
    },
    {
      id: 'battles',
      label:
        lang === 'ar'
          ? `الغزوات والمعارك (${formatNumber(ISLAMIC_BATTLES.length)})`
          : lang === 'fr'
            ? `Batailles (${ISLAMIC_BATTLES.length})`
            : `Battles (${ISLAMIC_BATTLES.length})`,
      icon: <Shield className="w-4 h-4" />,
    },
    {
      id: 'quiz',
      label: lang === 'ar' ? 'اختبار التاريخ' : lang === 'fr' ? 'Quiz historique' : 'History Quiz',
      icon: <Trophy className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <div className="rounded-2xl bg-gradient-to-br from-[#043628] via-[#054F3B] to-[#02241B] border border-[#C9A227]/45 p-5 sm:p-6 text-white space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3D77A]">
              <ScrollText className="w-4 h-4" />
              <span>
                {lang === 'ar'
                  ? 'موسوعة تاريخ الإسلام · دروس وعِبر'
                  : lang === 'fr'
                    ? 'Encyclopédie d’histoire islamique'
                    : 'Islamic History Encyclopedia'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              {lang === 'ar'
                ? 'تاريخ الإسلام والزعماء والمعارك الفاصلة'
                : lang === 'fr'
                  ? 'Histoire de l’islam, dirigeants et batailles décisives'
                  : 'Islamic History, Leaders & Decisive Battles'}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-50/85 leading-relaxed">
              {lang === 'ar'
                ? 'عرض تربوي موثّق لأهم العصور الإسلامية والقادة الذين بنوا الحضارة وأبرز الغزوات والمعارك الفاصلة مع الدروس والقيادة الأخلاقية.'
                : lang === 'fr'
                  ? 'Une approche éducative et vérifiée des grandes époques, des figures d’État et des batailles décisives avec leurs enseignements moraux.'
                  : 'A verified educational overview of major Islamic eras, statesmanship, and decisive battles highlighting strategy, mercy, and historical lessons.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 shrink-0">
            <div className="rounded-xl bg-black/25 border border-[#C9A227]/35 px-3 py-2 text-center">
              <div className="text-lg font-extrabold text-[#F3D77A] tabular-nums">
                {formatNumber(ISLAMIC_HISTORY_ERAS.length)}
              </div>
              <div className="text-[10px] text-emerald-100/80">
                {lang === 'ar' ? 'عصور' : lang === 'fr' ? 'époques' : 'eras'}
              </div>
            </div>
            <div className="rounded-xl bg-black/25 border border-[#C9A227]/35 px-3 py-2 text-center">
              <div className="text-lg font-extrabold text-[#F3D77A] tabular-nums">
                {formatNumber(ISLAMIC_LEADERS.length)}
              </div>
              <div className="text-[10px] text-emerald-100/80">
                {lang === 'ar' ? 'قادة' : lang === 'fr' ? 'dirigeants' : 'leaders'}
              </div>
            </div>
            <div className="rounded-xl bg-black/25 border border-[#C9A227]/35 px-3 py-2 text-center">
              <div className="text-lg font-extrabold text-[#F3D77A] tabular-nums">
                {formatNumber(ISLAMIC_BATTLES.length)}
              </div>
              <div className="text-[10px] text-emerald-100/80">
                {lang === 'ar' ? 'معارك' : lang === 'fr' ? 'batailles' : 'battles'}
              </div>
            </div>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/15">
          {subTabs.map((tab) => {
            const active = section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSection(tab.id);
                  setQuery('');
                }}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
                  active
                    ? 'bg-[#E5BC32] text-[#052319] border-[#F6DD86]'
                    : 'bg-white/10 hover:bg-white/15 text-white border-white/15'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===== ERAS TIMELINE ===== */}
      {section === 'eras' && (
        <div className="space-y-4">
          {ISLAMIC_HISTORY_ERAS.map((era, idx) => {
            const isOpen = expandedId === era.id;
            return (
              <article
                key={era.id}
                className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : era.id)}
                  className="w-full p-4 sm:p-5 text-start flex items-center justify-between gap-4 hover:bg-stone-50 dark:hover:bg-stone-800/40 transition-colors"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#046A50] text-[#F3D77A] border border-[#C9A227]/60 text-sm font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                      {formatNumber(idx + 1)}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100">
                        {era.title[lang]}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
                        <span className="font-semibold text-[#046A50] dark:text-[#E7CA67] tabular-nums">
                          {era.period[lang]}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#C9A227]" />
                          {era.capital[lang]}
                        </span>
                      </div>
                    </div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-stone-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-stone-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-stone-100 dark:border-stone-800 space-y-4">
                    <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed pt-2">
                      {era.summary[lang]}
                    </p>
                    <ul className="space-y-2">
                      {era.highlights[lang].map((hl) => (
                        <li
                          key={hl}
                          className="flex items-start gap-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#046A50] dark:text-[#C9A227] shrink-0 mt-0.5" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="rounded-xl bg-[#046A50]/8 dark:bg-[#046A50]/20 border border-[#C9A227]/35 px-4 py-3 text-xs sm:text-sm text-stone-800 dark:text-stone-200">
                      <span className="font-bold text-[#046A50] dark:text-[#F3D77A]">
                        {lang === 'ar'
                          ? 'نقطة التحوّل: '
                          : lang === 'fr'
                            ? 'Tournant : '
                            : 'Turning point: '}
                      </span>
                      {era.turningPoint[lang]}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* ===== LEADERS & STATESMEN ===== */}
      {section === 'leaders' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                ['all', 'rashidun', 'andalus_maghreb', 'ayyubid_ottoman'] as const
              ).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setEraFilter(g)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    eraFilter === g
                      ? 'bg-[#046A50] text-white border-[#C9A227]'
                      : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800'
                  }`}
                >
                  {ERA_LABELS[g][lang]}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'ar' ? 'ابحث عن قائد أو منطقة...' : lang === 'fr' ? 'Rechercher...' : 'Search leaders...'
                }
                className="w-full min-h-[38px] ps-9 pe-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-[#046A50]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLeaders.map((leader) => (
              <article
                key={leader.id}
                className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 flex flex-col gap-3 shadow-xs hover:border-[#C9A227]/60 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <h3 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-stone-100">
                      {leader.name[lang]}
                    </h3>
                    <div className="text-xs font-bold text-[#046A50] dark:text-[#F3D77A]">
                      {leader.epithet[lang]}
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#046A50]/10 dark:bg-[#C9A227]/15 text-[#046A50] dark:text-[#F3D77A] whitespace-nowrap shrink-0 tabular-nums">
                    {leader.lifespan[lang]}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500 dark:text-stone-400">
                  <span>{leader.role[lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#C9A227]" />
                    {leader.region[lang]}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  {leader.summary[lang]}
                </p>

                <ul className="space-y-1.5 pt-1">
                  {leader.achievements[lang].map((a) => (
                    <li
                      key={a}
                      className="flex items-start gap-2 text-xs text-stone-700 dark:text-stone-300"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#C9A227] shrink-0 mt-0.5" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>

                <blockquote className="mt-auto pt-3 border-t border-stone-100 dark:border-stone-800 text-xs italic text-[#046A50] dark:text-[#E7CA67] leading-relaxed">
                  {leader.legacyQuote[lang]}
                </blockquote>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ===== BATTLES & DECISIVE CAMPAIGNS ===== */}
      {section === 'battles' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'prophetic', 'early_conquests', 'decisive_eras'] as const).map((bg) => (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setBattleFilter(bg)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                    battleFilter === bg
                      ? 'bg-[#046A50] text-white border-[#C9A227]'
                      : 'bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800'
                  }`}
                >
                  {BATTLE_GROUP_LABELS[bg][lang]}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  lang === 'ar' ? 'ابحث عن معركة أو قائد...' : lang === 'fr' ? 'Rechercher...' : 'Search battles...'
                }
                className="w-full min-h-[38px] ps-9 pe-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:border-[#046A50]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredBattles.map((battle) => (
              <article
                key={battle.id}
                className="rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-5 flex flex-col gap-3 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <h3 className="text-base sm:text-lg font-extrabold text-stone-900 dark:text-stone-100">
                      {battle.name[lang]}
                    </h3>
                    <div className="inline-flex items-center gap-1 text-[11px] text-stone-500 dark:text-stone-400">
                      <MapPin className="w-3 h-3 text-[#C9A227]" />
                      <span>{battle.location[lang]}</span>
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <div className="text-xs font-extrabold text-[#046A50] dark:text-[#F3D77A] tabular-nums">
                      {battle.yearHijri}
                    </div>
                    <div className="text-[10px] text-stone-500 dark:text-stone-400 tabular-nums">
                      {battle.yearGregorian}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-stone-50 dark:bg-stone-800/70 px-3 py-2">
                    <div className="text-[10px] font-bold text-stone-500 dark:text-stone-400">
                      {lang === 'ar' ? 'القيادة' : lang === 'fr' ? 'Commandement' : 'Command'}
                    </div>
                    <div className="font-semibold text-stone-900 dark:text-stone-100 mt-0.5">
                      {battle.commanders[lang]}
                    </div>
                  </div>
                  <div className="rounded-xl bg-stone-50 dark:bg-stone-800/70 px-3 py-2">
                    <div className="text-[10px] font-bold text-stone-500 dark:text-stone-400">
                      {lang === 'ar' ? 'الأطراف' : lang === 'fr' ? 'Forces en présence' : 'Sides'}
                    </div>
                    <div className="font-semibold text-stone-900 dark:text-stone-100 mt-0.5">
                      {battle.sides[lang]}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  <p>
                    <strong className="text-stone-900 dark:text-stone-100">
                      {lang === 'ar' ? 'السياق: ' : lang === 'fr' ? 'Contexte : ' : 'Context: '}
                    </strong>
                    {battle.background[lang]}
                  </p>
                  <p>
                    <strong className="text-stone-900 dark:text-stone-100">
                      {lang === 'ar' ? 'النتيجة: ' : lang === 'fr' ? 'Résultat : ' : 'Outcome: '}
                    </strong>
                    {battle.outcome[lang]}
                  </p>
                </div>

                <div
                  className={`mt-auto rounded-xl px-3.5 py-2.5 text-xs border ${
                    battle.isPeacefulEntry
                      ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-[#046A50]/8 dark:bg-[#046A50]/20 border-[#C9A227]/35 text-stone-800 dark:text-stone-200'
                  }`}
                >
                  <strong className="text-[#046A50] dark:text-[#F3D77A]">
                    {lang === 'ar' ? 'العبرة والدرس: ' : lang === 'fr' ? 'Leçon : ' : 'Lesson: '}
                  </strong>
                  {battle.lesson[lang]}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ===== HISTORY QUIZ ===== */}
      {section === 'quiz' && (
        <div className="max-w-2xl mx-auto">
          {finished ? (
            <div className="rounded-3xl bg-white dark:bg-stone-900 border border-[#C9A227]/50 p-8 text-center space-y-4">
              <Award className="w-12 h-12 text-[#C9A227] mx-auto" />
              <h3 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100">
                {lang === 'ar' ? 'أحسنت! انتهى الاختبار' : lang === 'fr' ? 'Quiz terminé !' : 'Quiz Complete!'}
              </h3>
              <div className="text-3xl font-extrabold text-[#046A50] dark:text-[#F3D77A] tabular-nums">
                {formatNumber(score)} / {formatNumber(HISTORY_QUIZ_QUESTIONS.length)}
              </div>
              <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                {lang === 'ar'
                  ? `أفضل نتيجة: ${formatNumber(bestScore)}%`
                  : lang === 'fr'
                    ? `Meilleur score : ${bestScore}%`
                    : `Best score: ${bestScore}%`}
              </div>
              <button
                type="button"
                onClick={resetQuiz}
                className="min-h-[44px] px-6 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-sm font-bold transition-colors"
              >
                {lang === 'ar' ? 'إعادة الاختبار' : lang === 'fr' ? 'Recommencer' : 'Try Again'}
              </button>
            </div>
          ) : (
            <div className="rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 sm:p-8 space-y-5 shadow-xs">
              <div className="flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400 tabular-nums">
                <span>
                  {lang === 'ar'
                    ? `السؤال ${formatNumber(quizIdx + 1)} من ${formatNumber(HISTORY_QUIZ_QUESTIONS.length)}`
                    : `${quizIdx + 1} / ${HISTORY_QUIZ_QUESTIONS.length}`}
                </span>
                <span className="font-bold text-[#046A50] dark:text-[#F3D77A]">
                  {lang === 'ar' ? `النقاط: ${formatNumber(score)}` : `Score: ${score}`}
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 leading-snug">
                {activeQ.question[lang]}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeQ.options[lang].map((opt, idx) => {
                  const answered = picked !== null;
                  const isCorrect = idx === activeQ.correctIndex;
                  const isPicked = idx === picked;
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
                      onClick={() => handlePickOption(idx)}
                      className={`min-h-[50px] px-4 py-3 rounded-xl border text-start text-sm font-semibold transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div className="p-4 rounded-xl bg-[#046A50]/10 dark:bg-[#046A50]/20 border border-[#C9A227]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-stone-800 dark:text-stone-200">
                    {activeQ.explanation[lang]}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="min-h-[40px] px-5 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-xs font-bold shrink-0"
                  >
                    {quizIdx + 1 < HISTORY_QUIZ_QUESTIONS.length
                      ? lang === 'ar'
                        ? 'السؤال التالي'
                        : lang === 'fr'
                          ? 'Suivant'
                          : 'Next'
                      : lang === 'ar'
                        ? 'عرض النتيجة'
                        : lang === 'fr'
                          ? 'Résultat'
                          : 'Finish'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
