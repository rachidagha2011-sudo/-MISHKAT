import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { StoryQuizQuestion, pickText } from '../data/storiesTypes';
import { useLanguage } from '../i18n/LanguageContext';
import { formatTemplate } from '../i18n/translations';

interface StoryQuizViewProps {
  questions: StoryQuizQuestion[];
  bestScore?: number;
  bestTotal?: number;
  onComplete: (score: number, total: number) => void;
}

export const StoryQuizView: React.FC<StoryQuizViewProps> = ({
  questions,
  bestScore,
  bestTotal,
  onComplete,
}) => {
  const { lang: language, t, dir } = useLanguage();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!questions || questions.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-8 text-center text-sm text-stone-600 dark:text-stone-400">
        {t.stories.quizNoQuestions}
      </div>
    );
  }

  const total = questions.length;
  const current = questions[currentIdx];
  const answered = selectedIdx !== null;
  const isCorrect = answered && selectedIdx === current.correctIndex;

  const handleSelect = (idx: number) => {
    if (answered) return;
    setSelectedIdx(idx);
    if (idx === current.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 < total) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedIdx(null);
    } else {
      setFinished(true);
      onComplete(score, total);
    }
  };

  const handleRetry = () => {
    setCurrentIdx(0);
    setSelectedIdx(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const passed = score >= Math.ceil(total * 0.6);
    return (
      <div
        dir={dir}
        className="rounded-2xl border border-[#D4AF37]/40 bg-white dark:bg-stone-900 p-6 sm:p-8 text-center space-y-5"
      >
        <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-800/10 dark:bg-emerald-400/10 text-emerald-800 dark:text-emerald-400 flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-stone-900 dark:text-stone-50">
            {t.stories.quizResultTitle}
          </h3>
          <p className="text-3xl font-extrabold text-emerald-800 dark:text-emerald-400 tabular-nums">
            {formatTemplate(t.stories.quizResultScore, { score, total })}
          </p>
          <p className="text-sm text-stone-600 dark:text-stone-400 max-w-md mx-auto">
            {passed ? t.stories.quizPassedMsg : t.stories.quizReviewMsg}
          </p>
        </div>
        <button
          type="button"
          onClick={handleRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t.stories.quizRetry}</span>
        </button>
      </div>
    );
  }

  const progressPct = Math.round(((currentIdx + (answered ? 1 : 0)) / total) * 100);

  return (
    <div dir={dir} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-stone-900 dark:text-stone-50">
            {t.stories.quizTitle}
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            {t.stories.quizDesc}
            {typeof bestTotal === 'number' && bestTotal > 0 && (
              <>
                {' · '}
                <span className="tabular-nums">
                  {formatTemplate(t.stories.quizScoreTemplate, {
                    score: bestScore ?? 0,
                    total: bestTotal,
                  })}
                </span>
              </>
            )}
          </p>
        </div>
        <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-400 tabular-nums">
          {formatTemplate(t.stories.quizQuestionOf, { current: currentIdx + 1, total })}
        </span>
      </div>

      <div className="h-1.5 w-full rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
        <div
          className="h-full bg-emerald-700 dark:bg-emerald-400 transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 sm:p-6 space-y-5">
        <p className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-50 leading-relaxed">
          {pickText(current.question, language)}
        </p>

        <div className="grid grid-cols-1 gap-3">
          {current.options.map((opt, idx) => {
            const isSelected = selectedIdx === idx;
            const isRightOption = idx === current.correctIndex;
            let stateClasses =
              'border-stone-200 dark:border-stone-700 bg-stone-50/60 dark:bg-stone-800/40 hover:border-emerald-700 dark:hover:border-emerald-500 text-stone-800 dark:text-stone-200';
            if (answered) {
              if (isRightOption) {
                stateClasses =
                  'border-emerald-700 dark:border-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-100';
              } else if (isSelected) {
                stateClasses =
                  'border-red-600 dark:border-red-400 bg-red-50 dark:bg-red-950/50 text-red-950 dark:text-red-100';
              } else {
                stateClasses =
                  'border-stone-200 dark:border-stone-800 opacity-65 text-stone-600 dark:text-stone-400';
              }
            }
            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => handleSelect(idx)}
                className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-start text-sm font-medium transition-colors flex items-center justify-between gap-3 ${stateClasses}`}
              >
                <span className="leading-snug">{pickText(opt, language)}</span>
                {answered && isRightOption && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                )}
                {answered && isSelected && !isRightOption && (
                  <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="rounded-xl border border-stone-200 dark:border-stone-700 bg-[#F8F7F4] dark:bg-stone-800/60 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span className="text-emerald-800 dark:text-emerald-400">
                    {t.stories.quizCorrect}
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                  <span className="text-red-700 dark:text-red-400">
                    {t.stories.quizIncorrect}
                  </span>
                </>
              )}
            </div>
            <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
              <strong className="font-semibold text-stone-900 dark:text-stone-100">
                {t.stories.quizExplanation}:{' '}
              </strong>
              {pickText(current.explanation, language)}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
              >
                {currentIdx + 1 < total ? t.stories.quizNext : t.stories.quizFinish}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
