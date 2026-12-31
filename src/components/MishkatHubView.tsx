import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Gamepad2,
  Heart,
  History,
  Library,
  Loader2,
  Plus,
  RotateCcw,
  ScrollText,
  Send,
  Sparkles,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import {
  ISLAMIC_MATCHING_PAIRS,
  ISLAMIC_QUIZ_QUESTIONS,
  QuizCategory,
} from '../data/islamicQuizzesData';
import {
  DAILY_ADHKAR_ITEMS,
  DhikrCategory,
  HIFZ_SURAHS,
  LIBRARY_SHELF_ITEMS,
} from '../data/mishkatLibraryData';
import { SEERAH_MILESTONES, SeerahEra } from '../data/seerahData';
import { useLanguage } from '../i18n/LanguageContext';
import { NavigationTab } from '../types';

type HubTab = 'assistant' | 'hifz' | 'seerah' | 'games' | 'library';
type HifzStatus = 'new' | 'learning' | 'mastered';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface MishkatHubViewProps {
  onNavigateTab: (tab: NavigationTab) => void;
}

const HIFZ_STORAGE_KEY = 'mishkat_hifz_progress_v1';
const SEERAH_READ_KEY = 'mishkat_seerah_read_v1';
const QUIZ_BEST_KEY = 'mishkat_quiz_best_v1';
const ADHKAR_COUNTS_KEY = 'mishkat_adhkar_counts_v1';

function renderFormattedText(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-stone-950 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const MishkatHubView: React.FC<MishkatHubViewProps> = ({ onNavigateTab }) => {
  const { lang, formatNumber } = useLanguage();
  const [activeSubTab, setActiveSubTab] = useState<HubTab>('assistant');

  // ===== 1. Smart AI Assistant =====
  const [assistantMode, setAssistantMode] = useState<'general' | 'kids'>('general');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  const starterPrompts = useMemo(() => {
    if (assistantMode === 'kids') {
      return lang === 'ar'
        ? [
            'اشرح لي لماذا نصلي خمس مرات بطريقة جميلة للأطفال',
            'احكِ لي قصة قصيرة عن الصدق والأمانة عند النبي ﷺ',
            'كيف أبدأ حفظ سورة الإخلاص والفلق والناس؟',
          ]
        : lang === 'fr'
          ? [
              'Explique simplement pourquoi nous prions 5 fois par jour',
              'Raconte une petite histoire sur la gentillesse du Prophète ﷺ',
              'Comment mémoriser facilement la sourate Al-Ikhlas ?',
            ]
          : [
              'Explain why we pray 5 times a day in a simple way for kids',
              'Tell a short story about the honesty of Prophet Muhammad ﷺ',
              'How can I easily memorize Surah Al-Ikhlas?',
            ];
    }
    return lang === 'ar'
      ? [
          'ما هي أسهل خطة عملية لحفظ جزء عمّ في شهرين؟',
          'ما الفرق بين أركان الصلاة وسننها؟',
          'لخّص لي دروس صلح الحديبية من السيرة النبوية',
          'اذكر لي أذكاراً صحيحة للسكينة وتفريج الهم',
        ]
      : lang === 'fr'
        ? [
            'Propose un plan pratique pour mémoriser Juz Amma en 2 mois',
            'Quelle est la différence entre piliers et sunnas de la prière ?',
            'Quelles leçons retenir du traité d’Al-Hudaybiyyah ?',
          ]
        : [
            'Give me a practical plan to memorize Juz Amma in 2 months',
            'What is the difference between pillars and sunnahs of prayer?',
            'Summarize the key lessons from the Treaty of Hudaybiyyah',
          ];
  }, [assistantMode, lang]);

  const handleSendMessage = async (customText?: string) => {
    const text = (customText ?? chatInput).trim();
    if (!text || chatLoading) return;

    setChatError('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setChatInput('');
    setChatLoading(true);

    try {
      const resp = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          lang,
          mode: assistantMode,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        reply?: string;
        message?: string;
        error?: string;
      };
      if (!resp.ok || !data.reply) {
        setChatError(
          data.message ||
            data.error ||
            (lang === 'ar'
              ? 'تعذّر الاتصال بالمساعد الذكي حالياً.'
              : lang === 'fr'
                ? "Impossible de joindre l'assistant pour le moment."
                : 'Unable to reach the assistant right now.')
        );
        return;
      }
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: data.reply! },
      ]);
    } catch {
      setChatError(
        lang === 'ar'
          ? 'حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.'
          : lang === 'fr'
            ? 'Erreur réseau. Veuillez réessayer.'
            : 'Network error. Please try again.'
      );
    } finally {
      setChatLoading(false);
    }
  };

  // ===== 2. Quran Memorization (Hifz) Tracker =====
  const [hifzMap, setHifzMap] = useState<Record<number, HifzStatus>>(() => {
    try {
      const raw = localStorage.getItem(HIFZ_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Record<number, HifzStatus>;
    } catch {
      // ignore
    }
    return { 1: 'mastered' };
  });
  const [hifzFilter, setHifzFilter] = useState<'all' | 'essential' | 'juz_amma'>('all');
  const [repCount, setRepCount] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem(HIFZ_STORAGE_KEY, JSON.stringify(hifzMap));
    } catch {
      // ignore
    }
  }, [hifzMap]);

  const cycleHifzStatus = (surahNum: number) => {
    setHifzMap((prev) => {
      const curr = prev[surahNum] || 'new';
      const next: HifzStatus =
        curr === 'new' ? 'learning' : curr === 'learning' ? 'mastered' : 'new';
      return { ...prev, [surahNum]: next };
    });
  };

  const hifzStats = useMemo(() => {
    const mastered = HIFZ_SURAHS.filter((s) => hifzMap[s.number] === 'mastered');
    const learning = HIFZ_SURAHS.filter((s) => hifzMap[s.number] === 'learning');
    const masteredAyahs = mastered.reduce((acc, s) => acc + s.ayahs, 0);
    const totalAyahs = HIFZ_SURAHS.reduce((acc, s) => acc + s.ayahs, 0);
    const pct = Math.round((mastered.length / HIFZ_SURAHS.length) * 100);
    return { masteredCount: mastered.length, learningCount: learning.length, masteredAyahs, totalAyahs, pct };
  }, [hifzMap]);

  // ===== 3. Prophetic Seerah =====
  const [seerahEra, setSeerahEra] = useState<'all' | SeerahEra>('all');
  const [seerahRead, setSeerahRead] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SEERAH_READ_KEY);
      if (raw) return JSON.parse(raw) as string[];
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(SEERAH_READ_KEY, JSON.stringify(seerahRead));
    } catch {
      // ignore
    }
  }, [seerahRead]);

  const toggleSeerahRead = (id: string) => {
    setSeerahRead((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const visibleSeerah = useMemo(
    () => (seerahEra === 'all' ? SEERAH_MILESTONES : SEERAH_MILESTONES.filter((m) => m.era === seerahEra)),
    [seerahEra]
  );

  // ===== 4. Quizzes & Memory Game =====
  const [gameMode, setGameMode] = useState<'quiz' | 'matching'>('quiz');
  const [quizCat, setQuizCat] = useState<QuizCategory>('all');
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizBest, setQuizBest] = useState<number>(() => {
    try {
      return Number(localStorage.getItem(QUIZ_BEST_KEY) || 0);
    } catch {
      return 0;
    }
  });

  const quizPool = useMemo(
    () =>
      quizCat === 'all'
        ? ISLAMIC_QUIZ_QUESTIONS
        : ISLAMIC_QUIZ_QUESTIONS.filter((q) => q.category === quizCat),
    [quizCat]
  );
  const activeQ = quizPool[quizIdx] || quizPool[0];

  const handleAnswerQuiz = (optIdx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    if (optIdx === activeQ.correctIndex) {
      setQuizScore((s) => s + 1);
    }
  };

  const handleNextQuiz = () => {
    if (quizIdx + 1 < quizPool.length) {
      setQuizIdx((i) => i + 1);
      setSelectedOpt(null);
    } else {
      setQuizFinished(true);
      const pct = Math.round((quizScore / quizPool.length) * 100);
      if (pct > quizBest) {
        setQuizBest(pct);
        try {
          localStorage.setItem(QUIZ_BEST_KEY, String(pct));
        } catch {
          // ignore
        }
      }
    }
  };

  const resetQuiz = (cat: QuizCategory = quizCat) => {
    setQuizCat(cat);
    setQuizIdx(0);
    setSelectedOpt(null);
    setQuizScore(0);
    setQuizFinished(false);
  };

  // Matching Game State
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [pickedTerm, setPickedTerm] = useState<string | null>(null);
  const [pickedMatch, setPickedMatch] = useState<string | null>(null);
  const [moves, setMoves] = useState(0);
  const [wrongFlash, setWrongFlash] = useState(false);

  const shuffledMatches = useMemo(
    () => [...ISLAMIC_MATCHING_PAIRS].sort((a, b) => a.id.charCodeAt(1) % 3 - (b.id.charCodeAt(1) % 3) || b.id.localeCompare(a.id)),
    []
  );

  const checkPair = (termId: string | null, matchId: string | null) => {
    if (!termId || !matchId) return;
    setMoves((m) => m + 1);
    if (termId === matchId) {
      setMatchedIds((prev) => [...prev, termId]);
      setPickedTerm(null);
      setPickedMatch(null);
    } else {
      setWrongFlash(true);
      window.setTimeout(() => {
        setPickedTerm(null);
        setPickedMatch(null);
        setWrongFlash(false);
      }, 550);
    }
  };

  // ===== 5. Daily Adhkar & Library =====
  const [adhkarCat, setAdhkarCat] = useState<'all' | DhikrCategory>('all');
  const [adhkarCounts, setAdhkarCounts] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(ADHKAR_COUNTS_KEY);
      if (raw) return JSON.parse(raw) as Record<string, number>;
    } catch {
      // ignore
    }
    return {};
  });
  const [libraryFilter, setLibraryFilter] = useState<'all' | 'kids' | 'adults'>('all');

  useEffect(() => {
    try {
      localStorage.setItem(ADHKAR_COUNTS_KEY, JSON.stringify(adhkarCounts));
    } catch {
      // ignore
    }
  }, [adhkarCounts]);

  const visibleAdhkar = useMemo(
    () => (adhkarCat === 'all' ? DAILY_ADHKAR_ITEMS : DAILY_ADHKAR_ITEMS.filter((d) => d.category === adhkarCat)),
    [adhkarCat]
  );
  const visibleLibrary = useMemo(
    () => (libraryFilter === 'all' ? LIBRARY_SHELF_ITEMS : LIBRARY_SHELF_ITEMS.filter((l) => l.audience === libraryFilter)),
    [libraryFilter]
  );

  const subTabs: { id: HubTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'assistant',
      label: lang === 'ar' ? 'المساعد الذكي' : lang === 'fr' ? 'Assistant IA' : 'AI Assistant',
      icon: <Bot className="w-4 h-4" />,
    },
    {
      id: 'hifz',
      label: lang === 'ar' ? 'حفظ القرآن' : lang === 'fr' ? 'Mémorisation' : 'Quran Hifz',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'seerah',
      label: lang === 'ar' ? 'السيرة النبوية' : lang === 'fr' ? 'Sira' : 'Seerah',
      icon: <ScrollText className="w-4 h-4" />,
    },
    {
      id: 'games',
      label: lang === 'ar' ? 'المسابقات والألعاب' : lang === 'fr' ? 'Quiz & Jeux' : 'Quizzes & Games',
      icon: <Gamepad2 className="w-4 h-4" />,
    },
    {
      id: 'library',
      label: lang === 'ar' ? 'الأذكار والمكتبة' : lang === 'fr' ? 'Adhkar & Lib.' : 'Adhkar & Library',
      icon: <Library className="w-4 h-4" />,
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#043628] via-[#04523D] to-[#063E2F] border border-[#C9A227]/45 p-6 sm:p-8 text-white shadow-lg">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3D77A]">
            <Sparkles className="w-4 h-4" />
            <span>
              {lang === 'ar'
                ? 'مركز مِشْكَاة المتكامل للمعرفة'
                : lang === 'fr'
                  ? 'Centre de savoir islamique MISHKAT'
                  : 'MISHKAT Integrated Learning Hub'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold [text-wrap:balance]">
            {lang === 'ar'
              ? 'تعلّم، احفظ، وتدبّر في منصة واحدة متكاملة'
              : lang === 'fr'
                ? 'Apprenez, mémorisez et méditez en un seul espace'
                : 'Learn, Memorize & Reflect in One Platform'}
          </h1>
          <p className="text-sm text-emerald-50/85 leading-relaxed">
            {lang === 'ar'
              ? 'مساعد ذكي للتعلم الإسلامي، متابعة حفظ القرآن الكريم، السيرة النبوية، مسابقات وألعاب تعليمية، الأذكار اليومية ومكتبة للأطفال والكبار.'
              : lang === 'fr'
                ? 'Assistant intelligent, suivi de mémorisation du Coran, Sira du Prophète, quiz interactifs, Adhkar quotidiens et bibliothèque enfants & adultes.'
                : 'Smart Islamic learning assistant, Quran memorization tracker, Prophetic Seerah timeline, interactive quizzes & games, daily adhkar, and a kids & adults library.'}
          </p>
        </div>

        {/* Sub Navigation Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {subTabs.map((tab) => {
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors border ${
                  active
                    ? 'bg-[#C9A227] text-[#052319] border-[#F3D77A] shadow-xs'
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

      {/* ===== TAB 1: SMART AI ASSISTANT ===== */}
      {activeSubTab === 'assistant' && (
        <section className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl overflow-hidden flex flex-col shadow-xs">
          <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3 bg-stone-50/70 dark:bg-stone-950/40">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#046A50] text-[#F3D77A] border border-[#C9A227]/60 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                  {lang === 'ar'
                    ? 'مساعد مِشْكَاة الذكي'
                    : lang === 'fr'
                      ? 'Assistant Intelligent MISHKAT'
                      : 'MISHKAT Smart Assistant'}
                </h2>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  {lang === 'ar'
                    ? 'اسأل عن التفسير، الصلاة، السيرة، الأذكار أو خطط الحفظ'
                    : lang === 'fr'
                      ? 'Questions sur le Coran, la prière, la Sira ou les Adhkar'
                      : 'Ask about Tafsir, Prayer, Seerah, Adhkar, or Hifz plans'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setAssistantMode('general')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    assistantMode === 'general'
                      ? 'bg-[#046A50] text-white'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {lang === 'ar' ? 'عام' : lang === 'fr' ? 'Général' : 'General'}
                </button>
                <button
                  type="button"
                  onClick={() => setAssistantMode('kids')}
                  className={`px-3 py-1.5 rounded-lg transition-colors ${
                    assistantMode === 'kids'
                      ? 'bg-[#046A50] text-white'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {lang === 'ar' ? 'للأطفال' : lang === 'fr' ? 'Enfants' : 'Kids'}
                </button>
              </div>

              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setChatError('');
                  }}
                  aria-label="Clear"
                  className="min-h-[38px] min-w-[38px] rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center text-stone-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-6 min-h-[320px] max-h-[500px] overflow-y-auto space-y-4">
            {messages.length === 0 ? (
              <div className="py-6 space-y-5 text-center max-w-xl mx-auto">
                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                    {lang === 'ar'
                      ? assistantMode === 'kids'
                        ? 'مرحباً يا بطل! كيف أساعدك في التعلّم اليوم؟'
                        : 'بماذا تحب أن نبدأ رحلة التعلّم اليوم؟'
                      : lang === 'fr'
                        ? 'Comment puis-je vous aider à apprendre aujourd’hui ?'
                        : 'What would you like to learn today?'}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    {lang === 'ar'
                      ? 'اختر سؤالاً مقترحاً أو اكتب سؤالك في الأسفل. وللفتاوى الشخصية الدقيقة يُنصح دائماً بمراجعة عالم موثوق.'
                      : lang === 'fr'
                        ? 'Choisissez une suggestion ou posez votre question ci-dessous.'
                        : 'Pick a starter question below or type your own.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-start">
                  {starterPrompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => void handleSendMessage(p)}
                      className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-700 hover:border-[#C9A227] hover:bg-[#046A50]/5 text-xs sm:text-sm font-medium text-stone-800 dark:text-stone-200 transition-colors text-start"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-[#046A50] text-white'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border border-stone-200/80 dark:border-stone-700'
                    }`}
                  >
                    <div>{m.role === 'assistant' ? renderFormattedText(m.text) : m.text}</div>
                    {m.role === 'assistant' && (
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard?.writeText(m.text).then(() => {
                            setCopiedMsgId(m.id);
                            window.setTimeout(() => setCopiedMsgId(null), 1600);
                          });
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#046A50] dark:text-[#F3D77A] hover:underline"
                      >
                        {copiedMsgId === m.id ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>
                          {copiedMsgId === m.id
                            ? lang === 'ar' ? 'تم النسخ' : 'Copied'
                            : lang === 'ar' ? 'نسخ الإجابة' : 'Copy'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}

            {chatLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-4 py-3 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 inline-flex items-center gap-2 text-xs font-medium text-stone-600 dark:text-stone-300">
                  <Loader2 className="w-4 h-4 animate-spin text-[#046A50] dark:text-[#F3D77A]" />
                  <span>
                    {lang === 'ar' ? 'جاري إعداد الإجابة...' : lang === 'fr' ? 'Rédaction en cours...' : 'Thinking...'}
                  </span>
                </div>
              </div>
            )}

            {chatError && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
                {chatError}
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSendMessage();
            }}
            className="p-3.5 sm:p-4 border-t border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/40 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={chatLoading}
              placeholder={
                lang === 'ar'
                  ? 'اكتب سؤالك هنا...'
                  : lang === 'fr'
                    ? 'Posez votre question ici...'
                    : 'Type your Islamic learning question...'
              }
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#046A50]"
            />
            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="min-h-[44px] px-5 rounded-xl bg-[#046A50] hover:bg-[#035440] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">
                {lang === 'ar' ? 'إرسال' : lang === 'fr' ? 'Envoyer' : 'Send'}
              </span>
            </button>
          </form>
        </section>
      )}

      {/* ===== TAB 2: QURAN MEMORIZATION (HIFZ) TRACKER ===== */}
      {activeSubTab === 'hifz' && (
        <section className="space-y-5">
          {/* Summary KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-2">
              <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                {lang === 'ar' ? 'نسبة الإنجاز' : lang === 'fr' ? 'Progression globale' : 'Overall Progress'}
              </div>
              <div className="text-2xl font-bold text-[#046A50] dark:text-[#F3D77A] tabular-nums">
                {formatNumber(hifzStats.pct)}%
              </div>
              <div className="h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                <div
                  className="h-full bg-[#046A50] dark:bg-[#C9A227] transition-all duration-300"
                  style={{ width: `${hifzStats.pct}%` }}
                />
              </div>
            </div>

            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-1">
              <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                {lang === 'ar' ? 'السور المحفوظة / قيد الحفظ' : lang === 'fr' ? 'Sourates mémorisées / en cours' : 'Mastered / In Progress'}
              </div>
              <div className="text-2xl font-bold text-stone-900 dark:text-stone-100 tabular-nums">
                {formatNumber(hifzStats.masteredCount)} / {formatNumber(hifzStats.learningCount)}
              </div>
              <div className="text-xs text-stone-500">
                {formatNumber(hifzStats.masteredAyahs)} / {formatNumber(hifzStats.totalAyahs)}{' '}
                {lang === 'ar' ? 'آية' : 'ayahs'}
              </div>
            </div>

            {/* Repetition Counter Tool */}
            <div className="bg-white dark:bg-stone-900 border border-[#C9A227]/50 rounded-2xl p-5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  {lang === 'ar' ? 'عدّاد تكرار الآية' : lang === 'fr' ? 'Compteur de répétition' : 'Ayah Repetition'}
                </div>
                <div className="text-2xl font-bold text-[#046A50] dark:text-[#F3D77A] tabular-nums">
                  {formatNumber(repCount)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRepCount(0)}
                  aria-label="Reset"
                  className="min-h-[42px] min-w-[42px] rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setRepCount((c) => c + 1)}
                  className="min-h-[42px] px-4 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-sm font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تكرار' : '+1'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Filter & Open Mushaf */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800 text-xs font-semibold">
              {(
                [
                  { id: 'all', ar: 'الكل', fr: 'Tout', en: 'All' },
                  { id: 'juz_amma', ar: 'جزء عمّ', fr: 'Juz Amma', en: 'Juz Amma' },
                  { id: 'essential', ar: 'سور مختارة', fr: 'Essentielles', en: 'Essential' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setHifzFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                    hifzFilter === f.id
                      ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {f[lang]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('quran')}
              className="min-h-[40px] px-4 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <BookOpen className="w-4 h-4" />
              <span>{lang === 'ar' ? 'فتح المصحف والتلاوة' : lang === 'fr' ? 'Ouvrir le Coran' : 'Open Quran Reader'}</span>
            </button>
          </div>

          {/* Surahs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {HIFZ_SURAHS.filter((s) => hifzFilter === 'all' || s.group === hifzFilter).map((s) => {
              const status = hifzMap[s.number] || 'new';
              const statusStyle =
                status === 'mastered'
                  ? 'border-[#046A50] bg-[#046A50]/10 dark:bg-[#046A50]/25'
                  : status === 'learning'
                    ? 'border-[#C9A227] bg-[#C9A227]/10'
                    : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900';
              const statusLabel =
                status === 'mastered'
                  ? lang === 'ar' ? 'متقن ✓' : lang === 'fr' ? 'Maîtrisée ✓' : 'Mastered ✓'
                  : status === 'learning'
                    ? lang === 'ar' ? 'قيد الحفظ' : lang === 'fr' ? 'En cours' : 'Learning'
                    : lang === 'ar' ? 'جديد' : lang === 'fr' ? 'À apprendre' : 'New';
              return (
                <button
                  key={s.number}
                  type="button"
                  onClick={() => cycleHifzStatus(s.number)}
                  className={`p-4 rounded-2xl border text-start transition-all hover:shadow-xs flex items-center justify-between gap-2 ${statusStyle}`}
                >
                  <div>
                    <div className="text-sm font-bold text-stone-900 dark:text-stone-100">
                      {formatNumber(s.number)}. {lang === 'ar' ? s.nameAr : s.nameLatin}
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400">
                      {formatNumber(s.ayahs)} {lang === 'ar' ? 'آيات' : 'ayahs'}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap ${
                      status === 'mastered'
                        ? 'bg-[#046A50] text-white'
                        : status === 'learning'
                          ? 'bg-[#C9A227] text-[#052319]'
                          : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    {statusLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* ===== TAB 3: PROPHETIC SEERAH TIMELINE ===== */}
      {activeSubTab === 'seerah' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800 text-xs font-semibold">
              {(
                [
                  { id: 'all', ar: 'جميع المراحل', fr: 'Toutes', en: 'All Eras' },
                  { id: 'makkah', ar: 'العهد المكي', fr: 'Période mecquoise', en: 'Makkan Era' },
                  { id: 'madinah', ar: 'العهد المدني', fr: 'Période médinoise', en: 'Madinan Era' },
                ] as const
              ).map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => setSeerahEra(e.id)}
                  className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                    seerahEra === e.id
                      ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {e[lang]}
                </button>
              ))}
            </div>
            <div className="text-xs font-semibold text-[#046A50] dark:text-[#F3D77A] inline-flex items-center gap-1.5">
              <History className="w-4 h-4" />
              <span>
                {formatNumber(seerahRead.length)} / {formatNumber(SEERAH_MILESTONES.length)}{' '}
                {lang === 'ar' ? 'محطات مقروءة' : lang === 'fr' ? 'étapes lues' : 'read'}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {visibleSeerah.map((m, idx) => {
              const isRead = seerahRead.includes(m.id);
              return (
                <article
                  key={m.id}
                  className={`rounded-2xl border p-5 sm:p-6 transition-colors space-y-3 ${
                    isRead
                      ? 'bg-[#046A50]/5 dark:bg-[#046A50]/15 border-[#046A50]/50'
                      : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-[#046A50] dark:text-[#F3D77A]">
                        {formatNumber(idx + 1)}. {m.yearLabel[lang]} · {m.location[lang]}
                      </div>
                      <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                        {m.title[lang]}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSeerahRead(m.id)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
                        isRead
                          ? 'bg-[#046A50] text-white border-[#046A50]'
                          : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-[#C9A227]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {isRead
                          ? lang === 'ar' ? 'تمت القراءة' : lang === 'fr' ? 'Lu' : 'Read'
                          : lang === 'ar' ? 'تحديد كمقروء' : lang === 'fr' ? 'Marquer lu' : 'Mark read'}
                      </span>
                    </button>
                  </div>

                  <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                    {m.summary[lang]}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {m.lessons[lang].map((lesson) => (
                      <span
                        key={lesson}
                        className="px-3 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs text-stone-700 dark:text-stone-300 font-medium"
                      >
                        • {lesson}
                      </span>
                    ))}
                  </div>

                  <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                    {m.reference[lang]}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ===== TAB 4: QUIZZES & GAMES ===== */}
      {activeSubTab === 'games' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setGameMode('quiz')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  gameMode === 'quiz'
                    ? 'bg-[#046A50] text-white'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                {lang === 'ar' ? 'مسابقة الأسئلة' : lang === 'fr' ? 'Quiz islamique' : 'Islamic Quiz'}
              </button>
              <button
                type="button"
                onClick={() => setGameMode('matching')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  gameMode === 'matching'
                    ? 'bg-[#046A50] text-white'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                {lang === 'ar' ? 'لعبة التطابق' : lang === 'fr' ? 'Jeu d’association' : 'Matching Game'}
              </button>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#046A50] dark:text-[#F3D77A]">
              <Trophy className="w-4 h-4" />
              <span>
                {lang === 'ar' ? 'أعلى نتيجة:' : lang === 'fr' ? 'Record :' : 'Best:'}{' '}
                {formatNumber(quizBest)}%
              </span>
            </div>
          </div>

          {gameMode === 'quiz' ? (
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 sm:p-8 space-y-5">
              {/* Category Chips */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', ar: 'الكل', fr: 'Tout', en: 'All' },
                    { id: 'quran', ar: 'القرآن', fr: 'Coran', en: 'Quran' },
                    { id: 'seerah', ar: 'السيرة', fr: 'Sira', en: 'Seerah' },
                    { id: 'prayer', ar: 'الصلاة', fr: 'Prière', en: 'Prayer' },
                    { id: 'prophets', ar: 'الأنبياء', fr: 'Prophètes', en: 'Prophets' },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => resetQuiz(c.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      quizCat === c.id
                        ? 'bg-[#046A50] text-white border-[#C9A227]'
                        : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                    }`}
                  >
                    {c[lang]}
                  </button>
                ))}
              </div>

              {quizFinished ? (
                <div className="py-8 text-center space-y-4">
                  <Award className="w-12 h-12 text-[#C9A227] mx-auto" />
                  <h3 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
                    {formatNumber(quizScore)} / {formatNumber(quizPool.length)}
                  </h3>
                  <p className="text-sm text-stone-600 dark:text-stone-300">
                    {lang === 'ar'
                      ? 'أحسنت! واصل التعلّم والتدبّر لرفع معرفتك الدينية.'
                      : lang === 'fr'
                        ? 'Bravo ! Continuez à apprendre et progresser.'
                        : 'Well done! Keep learning and growing in knowledge.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => resetQuiz(quizCat)}
                    className="min-h-[44px] px-6 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-sm font-bold"
                  >
                    {lang === 'ar' ? 'إعادة المسابقة' : lang === 'fr' ? 'Rejouer' : 'Play Again'}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
                    <span>
                      {formatNumber(quizIdx + 1)} / {formatNumber(quizPool.length)}
                    </span>
                    <span>
                      {lang === 'ar' ? 'النقاط:' : 'Score:'} {formatNumber(quizScore)}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
                    {activeQ.question[lang]}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeQ.options[lang].map((opt, idx) => {
                      const answered = selectedOpt !== null;
                      const isCorrect = idx === activeQ.correctIndex;
                      const isPicked = idx === selectedOpt;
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
                          onClick={() => handleAnswerQuiz(idx)}
                          className={`min-h-[52px] px-4 py-3 rounded-xl border text-start text-sm font-semibold transition-colors ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOpt !== null && (
                    <div className="p-4 rounded-xl bg-[#046A50]/10 dark:bg-[#046A50]/20 border border-[#C9A227]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs sm:text-sm text-stone-800 dark:text-stone-200">
                        {activeQ.explanation[lang]}
                      </p>
                      <button
                        type="button"
                        onClick={handleNextQuiz}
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
            </div>
          ) : (
            <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-stone-600 dark:text-stone-300">
                  {lang === 'ar'
                    ? 'طابق كل نبي أو مصطلح بالوصف الصحيح له:'
                    : lang === 'fr'
                      ? 'Associez chaque terme à sa correspondance :'
                      : 'Match each term on the first side with its correct pair:'}
                </p>
                <div className="flex items-center gap-3 text-xs font-bold">
                  <span>
                    {lang === 'ar' ? 'المحاولات:' : 'Moves:'} {formatNumber(moves)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMatchedIds([]);
                      setPickedTerm(null);
                      setPickedMatch(null);
                      setMoves(0);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700"
                  >
                    {lang === 'ar' ? 'إعادة' : 'Reset'}
                  </button>
                </div>
              </div>

              {matchedIds.length === ISLAMIC_MATCHING_PAIRS.length ? (
                <div className="py-8 text-center space-y-3">
                  <Trophy className="w-12 h-12 text-[#C9A227] mx-auto" />
                  <h3 className="text-xl font-bold text-[#046A50] dark:text-[#F3D77A]">
                    {lang === 'ar' ? 'ممتاز! أكملت جميع التطابقات 🎉' : 'Congratulations! All matched!'}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {lang === 'ar' ? `في ${formatNumber(moves)} محاولات` : `In ${moves} moves`}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2.5">
                    {ISLAMIC_MATCHING_PAIRS.map((pair) => {
                      const done = matchedIds.includes(pair.id);
                      const picked = pickedTerm === pair.id;
                      return (
                        <button
                          key={`t-${pair.id}`}
                          type="button"
                          disabled={done}
                          onClick={() => {
                            setPickedTerm(pair.id);
                            checkPair(pair.id, pickedMatch);
                          }}
                          className={`w-full min-h-[48px] px-4 rounded-xl border text-sm font-bold transition-colors ${
                            done
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300 opacity-75'
                              : picked
                                ? wrongFlash
                                  ? 'bg-red-100 border-red-500 text-red-900'
                                  : 'bg-[#046A50] border-[#C9A227] text-white'
                                : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 hover:border-[#C9A227]'
                          }`}
                        >
                          {pair.term[lang]}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5">
                    {shuffledMatches.map((pair) => {
                      const done = matchedIds.includes(pair.id);
                      const picked = pickedMatch === pair.id;
                      return (
                        <button
                          key={`m-${pair.id}`}
                          type="button"
                          disabled={done}
                          onClick={() => {
                            setPickedMatch(pair.id);
                            checkPair(pickedTerm, pair.id);
                          }}
                          className={`w-full min-h-[48px] px-4 rounded-xl border text-sm font-semibold transition-colors ${
                            done
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-700 dark:text-emerald-300 opacity-75'
                              : picked
                                ? wrongFlash
                                  ? 'bg-red-100 border-red-500 text-red-900'
                                  : 'bg-[#C9A227] border-[#F3D77A] text-[#052319]'
                                : 'bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 hover:border-[#C9A227]'
                          }`}
                        >
                          {pair.match[lang]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* ===== TAB 5: DAILY ADHKAR & KIDS/ADULTS LIBRARY ===== */}
      {activeSubTab === 'library' && (
        <section className="space-y-8">
          {/* Daily Adhkar Section */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-[#046A50] dark:text-[#F3D77A]" />
                <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
                  {lang === 'ar'
                    ? 'الأذكار والأدعية اليومية'
                    : lang === 'fr'
                      ? 'Adhkar & Invocations quotidiens'
                      : 'Daily Adhkar & Duas'}
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
                {(
                  [
                    { id: 'all', ar: 'الكل', fr: 'Tout', en: 'All' },
                    { id: 'morning', ar: 'الصباح', fr: 'Matin', en: 'Morning' },
                    { id: 'evening', ar: 'المساء', fr: 'Soir', en: 'Evening' },
                    { id: 'after_prayer', ar: 'بعد الصلاة', fr: 'Après prière', en: 'After Prayer' },
                    { id: 'sleep', ar: 'النوم', fr: 'Sommeil', en: 'Sleep' },
                    { id: 'dua', ar: 'أدعية', fr: 'Duas', en: 'Duas' },
                  ] as const
                ).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setAdhkarCat(c.id)}
                    className={`px-3 py-1.5 rounded-lg border transition-colors ${
                      adhkarCat === c.id
                        ? 'bg-[#046A50] text-white border-[#C9A227]'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300'
                    }`}
                  >
                    {c[lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleAdhkar.map((item) => {
                const count = adhkarCounts[item.id] || 0;
                const done = count >= item.target;
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-5 space-y-3 transition-colors ${
                      done
                        ? 'bg-[#046A50]/5 dark:bg-[#046A50]/15 border-[#046A50]'
                        : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800'
                    }`}
                  >
                    <p
                      dir="rtl"
                      className="font-quran text-xl sm:text-2xl leading-relaxed text-stone-900 dark:text-stone-50"
                    >
                      {item.arabic}
                    </p>
                    <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300">
                      {item.translation[lang]}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                      <span className="text-[11px] font-semibold text-stone-500">
                        {item.source[lang]}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setAdhkarCounts((prev) => ({ ...prev, [item.id]: 0 }))
                          }
                          aria-label="Reset"
                          className="min-h-[34px] min-w-[34px] rounded-lg border border-stone-200 dark:border-stone-700 flex items-center justify-center"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setAdhkarCounts((prev) => ({
                              ...prev,
                              [item.id]: (prev[item.id] || 0) + 1,
                            }))
                          }
                          className={`min-h-[34px] px-3.5 rounded-lg text-xs font-bold tabular-nums ${
                            done
                              ? 'bg-[#046A50] text-white'
                              : 'bg-[#C9A227] text-[#052319]'
                          }`}
                        >
                          {formatNumber(count)} / {formatNumber(item.target)} {done ? '✓' : ''}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kids & Adults Library Shelf */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#046A50] dark:text-[#F3D77A]" />
                <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100">
                  {lang === 'ar'
                    ? 'المكتبة الإسلامية للأطفال والكبار'
                    : lang === 'fr'
                      ? 'Bibliothèque islamique enfants & adultes'
                      : 'Islamic Library for Kids & Adults'}
                </h2>
              </div>

              <div className="inline-flex p-1 rounded-xl bg-stone-200/70 dark:bg-stone-800 text-xs font-semibold">
                {(
                  [
                    { id: 'all', ar: 'الكل', fr: 'Tout', en: 'All' },
                    { id: 'kids', ar: 'للأطفال', fr: 'Enfants', en: 'Kids' },
                    { id: 'adults', ar: 'للكبار', fr: 'Adultes', en: 'Adults' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLibraryFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                      libraryFilter === f.id
                        ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-xs'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    {f[lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {visibleLibrary.map((card) => (
                <div
                  key={card.id}
                  className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <span className="inline-block text-[11px] font-bold text-[#046A50] dark:text-[#F3D77A]">
                      {card.audience === 'kids'
                        ? lang === 'ar' ? 'قسم الأطفال' : lang === 'fr' ? 'Enfants' : 'Kids'
                        : lang === 'ar' ? 'قسم الكبار' : lang === 'fr' ? 'Adultes' : 'Adults'}
                    </span>
                    <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                      {card.title[lang]}
                    </h3>
                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                      {card.subtitle[lang]}
                    </p>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400">
                      {card.takeaway[lang]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateTab(card.targetTab)}
                    className="min-h-[40px] px-4 rounded-xl bg-[#046A50]/10 hover:bg-[#046A50] text-[#046A50] hover:text-white dark:text-[#F3D77A] text-xs font-bold transition-colors"
                  >
                    {lang === 'ar' ? 'فتح القسم' : lang === 'fr' ? 'Ouvrir' : 'Open Section'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
