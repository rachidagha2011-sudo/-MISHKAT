import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Plus,
  Save,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_STORY_PALETTES,
  FactLevel,
  LocalizedText,
  StoryCategory,
  StoryEvent,
  StoryGlossaryItem,
  StoryQuizQuestion,
  StoryRecord,
  StoryStatus,
  StorySymbolKey,
  StoryVerseRef,
  StoryVideoScene,
  pickText,
} from '../data/storiesTypes';
import { Language } from '../i18n/translations';
import { useLanguage } from '../i18n/LanguageContext';
import {
  BUILT_IN_STORIES,
  deleteStoryFromCloud,
  saveStoryToCloud,
  updateStoryStatusInCloud,
} from '../services/storiesService';

interface StoriesAdminDashboardProps {
  user: User | null;
  isAdmin: boolean;
  stories: StoryRecord[];
  onSignIn: () => Promise<void>;
  onRefresh: () => Promise<void>;
  onBack: () => void;
}

const SYMBOL_OPTIONS: StorySymbolKey[] = [
  'oasis',
  'tree',
  'ark',
  'sanctuary',
  'wheat',
  'sea',
  'lantern',
  'scales',
  'scroll',
  'crescent',
  'compass',
  'mountain',
];

const emptyText = (): LocalizedText => ({ ar: '', fr: '', en: '' });

function createBlankStory(): StoryRecord {
  const slug = `story-${Date.now().toString(36)}`;
  return {
    id: slug,
    category: 'values',
    status: 'draft',
    order: 200,
    isProphet: false,
    imageUrl: '',
    audioUrl: '',
    videoUrl: '',
    symbol: 'lantern',
    palette: DEFAULT_STORY_PALETTES.values,
    title: emptyText(),
    subtitle: emptyText(),
    summary: emptyText(),
    eraLabel: emptyText(),
    readingMinutes: 5,
    events: [
      {
        id: 'ev-1',
        title: emptyText(),
        description: emptyText(),
        factLevel: 'established',
      },
    ],
    verses: [],
    lessons: [emptyText()],
    glossary: [],
    quiz: [],
    sources: [emptyText()],
    authenticityNote: emptyText(),
    videoScenes: [
      {
        kicker: emptyText(),
        headline: emptyText(),
        subline: emptyText(),
        durationSec: 6,
      },
    ],
  };
}

export const StoriesAdminDashboard: React.FC<StoriesAdminDashboardProps> = ({
  user,
  isAdmin,
  stories,
  onSignIn,
  onRefresh,
  onBack,
}) => {
  const { lang: language, t, dir } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<'all' | StoryStatus>('all');
  const [editing, setEditing] = useState<StoryRecord | null>(null);
  const [editLang, setEditLang] = useState<Language>('ar');
  const [nonDepictionConfirmed, setNonDepictionConfirmed] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const builtInIds = useMemo(() => new Set(BUILT_IN_STORIES.map((s) => s.id)), []);
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const filteredStories = useMemo(
    () =>
      stories.filter((s) => (statusFilter === 'all' ? true : s.status === statusFilter)),
    [statusFilter, stories]
  );

  const statusLabel = (s: StoryStatus) => {
    if (s === 'draft') return t.stories.adminStatusDraft;
    if (s === 'review') return t.stories.adminStatusReview;
    return t.stories.adminStatusPublished;
  };

  if (!user) {
    return (
      <div dir={dir} className="max-w-xl mx-auto rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-8 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 mx-auto text-amber-600 dark:text-amber-400" />
        <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">{t.stories.adminTitle}</h2>
        <p className="text-sm text-stone-600 dark:text-stone-400">{t.stories.adminSignInRequired}</p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => void onSignIn()}
            className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold"
          >
            {t.account.signInBtn}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 text-sm font-semibold text-stone-700 dark:text-stone-200"
          >
            {t.stories.adminBackToStories}
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div dir={dir} className="max-w-xl mx-auto rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-8 text-center space-y-4">
        <ShieldAlert className="w-10 h-10 mx-auto text-amber-600 dark:text-amber-400" />
        <h2 className="text-xl font-bold text-stone-900 dark:text-stone-50">{t.stories.adminTitle}</h2>
        <p className="text-sm text-stone-600 dark:text-stone-400">{t.stories.adminNotAuthorized}</p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold"
        >
          {t.stories.adminBackToStories}
        </button>
      </div>
    );
  }

  const updateLocalized = (
    field: 'title' | 'subtitle' | 'summary' | 'eraLabel' | 'authenticityNote',
    val: string
  ) => {
    if (!editing) return;
    setEditing({
      ...editing,
      [field]: { ...editing[field], [editLang]: val },
    });
  };

  const handleSave = async () => {
    if (!editing || !user) return;
    if (editing.status === 'published' && !nonDepictionConfirmed) {
      setMessage({ type: 'err', text: t.stories.adminNonDepictionRequired });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      await saveStoryToCloud(editing, user.uid, nonDepictionConfirmed);
      await onRefresh();
      setMessage({ type: 'ok', text: t.stories.adminSavedMsg });
      setEditing(null);
    } catch {
      setMessage({ type: 'err', text: t.stories.adminErrorMsg });
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatus = async (story: StoryRecord, status: StoryStatus) => {
    setMessage(null);
    try {
      await updateStoryStatusInCloud(story.id, status, story, user.uid);
      await onRefresh();
      setMessage({ type: 'ok', text: t.stories.adminSavedMsg });
    } catch {
      setMessage({ type: 'err', text: t.stories.adminErrorMsg });
    }
  };

  const handleDelete = async (id: string) => {
    setMessage(null);
    try {
      await deleteStoryFromCloud(id);
      setConfirmDeleteId(null);
      await onRefresh();
      setMessage({ type: 'ok', text: t.stories.adminSavedMsg });
    } catch {
      setMessage({ type: 'err', text: t.stories.adminErrorMsg });
    }
  };

  if (editing) {
    return (
      <div dir={dir} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-400"
          >
            <BackIcon className="w-4 h-4" />
            <span>{t.stories.adminCancel}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? t.stories.adminSaving : t.stories.adminSave}</span>
          </button>
        </div>

        {message && (
          <div
            className={`rounded-xl px-4 py-3 text-sm font-medium border ${
              message.type === 'ok'
                ? 'border-emerald-600/40 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                : 'border-red-600/40 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Core Metadata */}
        <section className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <label className="space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
            <span>{t.stories.adminFieldId}</span>
            <input
              type="text"
              dir="ltr"
              value={editing.id}
              onChange={(e) => setEditing({ ...editing, id: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100 font-mono"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
            <span>{t.stories.adminFieldCategory}</span>
            <select
              value={editing.category}
              onChange={(e) => {
                const category = e.target.value as StoryCategory;
                setEditing({
                  ...editing,
                  category,
                  isProphet: category === 'prophets',
                  palette: DEFAULT_STORY_PALETTES[category],
                });
              }}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
            >
              <option value="prophets">{t.stories.catProphets}</option>
              <option value="quranic_righteous">{t.stories.catQuranicRighteous}</option>
              <option value="companions">{t.stories.catCompanions}</option>
              <option value="scholars">{t.stories.catScholars}</option>
              <option value="values">{t.stories.catValues}</option>
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
            <span>{t.stories.adminFieldStatus}</span>
            <select
              value={editing.status}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as StoryStatus })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
            >
              <option value="draft">{t.stories.adminStatusDraft}</option>
              <option value="review">{t.stories.adminStatusReview}</option>
              <option value="published">{t.stories.adminStatusPublished}</option>
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
            <span>{t.stories.adminFieldOrder}</span>
            <input
              type="number"
              min={0}
              max={10000}
              value={editing.order}
              onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100 tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
            <span>{t.stories.adminFieldReadingMin}</span>
            <input
              type="number"
              min={1}
              max={120}
              value={editing.readingMinutes}
              onChange={(e) =>
                setEditing({ ...editing, readingMinutes: Math.max(1, Number(e.target.value) || 5) })
              }
              className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100 tabular-nums"
            />
          </label>
          <label className="space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
            <span>{t.stories.adminFieldSymbol}</span>
            <select
              value={editing.symbol}
              onChange={(e) => setEditing({ ...editing, symbol: e.target.value as StorySymbolKey })}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
            >
              {SYMBOL_OPTIONS.map((sym) => (
                <option key={sym} value={sym}>
                  {sym}
                </option>
              ))}
            </select>
          </label>
          <label className="sm:col-span-2 lg:col-span-3 flex items-center gap-2.5 text-sm font-medium text-stone-800 dark:text-stone-200 pt-1">
            <input
              type="checkbox"
              checked={editing.isProphet}
              onChange={(e) => setEditing({ ...editing, isProphet: e.target.checked })}
              className="w-4 h-4 accent-emerald-800"
            />
            <span>{t.stories.adminFieldIsProphet}</span>
          </label>
        </section>

        {/* Media URLs & Non-depiction Confirmation */}
        <section className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-50">
              {t.stories.adminMediaHeading}
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400">{t.stories.adminMediaHint}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
              <span>{t.stories.adminFieldImageUrl}</span>
              <input
                type="url"
                dir="ltr"
                value={editing.imageUrl || ''}
                onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
              <span>{t.stories.adminFieldAudioUrl}</span>
              <input
                type="url"
                dir="ltr"
                value={editing.audioUrl || ''}
                onChange={(e) => setEditing({ ...editing, audioUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
              <span>{t.stories.adminFieldVideoUrl}</span>
              <input
                type="url"
                dir="ltr"
                value={editing.videoUrl || ''}
                onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
              />
            </label>
          </div>
          <label className="flex items-start gap-2.5 text-sm font-medium text-emerald-900 dark:text-emerald-300 pt-1">
            <input
              type="checkbox"
              checked={nonDepictionConfirmed}
              onChange={(e) => setNonDepictionConfirmed(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-emerald-800 shrink-0"
            />
            <span>{t.stories.adminNonDepictionCheck}</span>
          </label>
        </section>

        {/* Language Switcher for Translations */}
        <section className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-50">
              {t.stories.adminLangHeading}
            </h3>
            <div className="flex items-center gap-1.5">
              {(['ar', 'fr', 'en'] as Language[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setEditLang(l)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-colors ${
                    editLang === l
                      ? 'bg-emerald-800 text-white'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                  }`}
                >
                  {l === 'ar' ? 'العربية' : l === 'fr' ? 'Français' : 'English'}
                </button>
              ))}
            </div>
          </div>

          <div dir={editLang === 'ar' ? 'rtl' : 'ltr'} className="space-y-4">
            <label className="block space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
              <span>{t.stories.adminFieldTitle}</span>
              <input
                type="text"
                value={editing.title[editLang]}
                onChange={(e) => updateLocalized('title', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
              />
            </label>
            <label className="block space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
              <span>{t.stories.adminFieldSubtitle}</span>
              <input
                type="text"
                value={editing.subtitle[editLang]}
                onChange={(e) => updateLocalized('subtitle', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
              />
            </label>
            <label className="block space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
              <span>{t.stories.adminFieldEra}</span>
              <input
                type="text"
                value={editing.eraLabel[editLang]}
                onChange={(e) => updateLocalized('eraLabel', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
              />
            </label>
            <label className="block space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
              <span>{t.stories.adminFieldSummary}</span>
              <textarea
                rows={3}
                value={editing.summary[editLang]}
                onChange={(e) => updateLocalized('summary', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
              />
            </label>
            <label className="block space-y-1 text-xs font-semibold text-stone-600 dark:text-stone-400">
              <span>{t.stories.adminFieldAuthenticity}</span>
              <textarea
                rows={2}
                value={editing.authenticityNote[editLang]}
                onChange={(e) => updateLocalized('authenticityNote', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
              />
            </label>

            {/* Events */}
            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {t.stories.adminEventsHeading}
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      events: [
                        ...editing.events,
                        {
                          id: `ev-${editing.events.length + 1}`,
                          title: emptyText(),
                          description: emptyText(),
                          factLevel: 'established',
                        },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.stories.adminAddEvent}
                </button>
              </div>
              {editing.events.map((ev, idx) => (
                <div
                  key={ev.id || idx}
                  className="p-3 rounded-xl border border-stone-200 dark:border-stone-700 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={ev.factLevel}
                      onChange={(e) => {
                        const next: StoryEvent[] = [...editing.events];
                        next[idx] = { ...ev, factLevel: e.target.value as FactLevel };
                        setEditing({ ...editing, events: next });
                      }}
                      className="px-2.5 py-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                    >
                      <option value="established">{t.stories.factEstablished}</option>
                      <option value="historical">{t.stories.factHistorical}</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          events: editing.events.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs text-red-600 dark:text-red-400"
                    >
                      {t.stories.adminRemove}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={ev.title[editLang]}
                    onChange={(e) => {
                      const next = [...editing.events];
                      next[idx] = { ...ev, title: { ...ev.title, [editLang]: e.target.value } };
                      setEditing({ ...editing, events: next });
                    }}
                    placeholder={t.stories.adminFieldTitle}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <textarea
                    rows={2}
                    value={ev.description[editLang]}
                    onChange={(e) => {
                      const next = [...editing.events];
                      next[idx] = {
                        ...ev,
                        description: { ...ev.description, [editLang]: e.target.value },
                      };
                      setEditing({ ...editing, events: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                </div>
              ))}
            </div>

            {/* Verses & Hadith */}
            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {t.stories.adminVersesHeading}
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      verses: [
                        ...editing.verses,
                        {
                          arabicText: '',
                          surahRef: emptyText(),
                          translation: { fr: '', en: '' },
                          kind: 'quran',
                        },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.stories.adminAddVerse}
                </button>
              </div>
              {editing.verses.map((v, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-stone-200 dark:border-stone-700 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={v.kind}
                      onChange={(e) => {
                        const next: StoryVerseRef[] = [...editing.verses];
                        next[idx] = { ...v, kind: e.target.value as 'quran' | 'hadith' };
                        setEditing({ ...editing, verses: next });
                      }}
                      className="px-2.5 py-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs"
                    >
                      <option value="quran">{t.stories.quranBadge}</option>
                      <option value="hadith">{t.stories.hadithBadge}</option>
                    </select>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          verses: editing.verses.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs text-red-600 dark:text-red-400"
                    >
                      {t.stories.adminRemove}
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    dir="rtl"
                    value={v.arabicText}
                    onChange={(e) => {
                      const next = [...editing.verses];
                      next[idx] = { ...v, arabicText: e.target.value };
                      setEditing({ ...editing, verses: next });
                    }}
                    placeholder="النص القرآني أو الحديث الصحيح"
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm font-quran"
                  />
                  <input
                    type="text"
                    value={v.surahRef[editLang]}
                    onChange={(e) => {
                      const next = [...editing.verses];
                      next[idx] = {
                        ...v,
                        surahRef: { ...v.surahRef, [editLang]: e.target.value },
                      };
                      setEditing({ ...editing, verses: next });
                    }}
                    placeholder={t.stories.sourcesTitle}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  {editLang !== 'ar' && (
                    <textarea
                      rows={2}
                      value={v.translation[editLang]}
                      onChange={(e) => {
                        const next = [...editing.verses];
                        next[idx] = {
                          ...v,
                          translation: { ...v.translation, [editLang]: e.target.value },
                        };
                        setEditing({ ...editing, verses: next });
                      }}
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Lessons */}
            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {t.stories.adminLessonsHeading}
                </h4>
                <button
                  type="button"
                  onClick={() => setEditing({ ...editing, lessons: [...editing.lessons, emptyText()] })}
                  className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.stories.adminAddLesson}
                </button>
              </div>
              {editing.lessons.map((lesson, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={lesson[editLang]}
                    onChange={(e) => {
                      const next = [...editing.lessons];
                      next[idx] = { ...lesson, [editLang]: e.target.value };
                      setEditing({ ...editing, lessons: next });
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        lessons: editing.lessons.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-xs text-red-600 dark:text-red-400"
                  >
                    {t.stories.adminRemove}
                  </button>
                </div>
              ))}
            </div>

            {/* Sources */}
            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {t.stories.adminSourcesHeading}
                </h4>
                <button
                  type="button"
                  onClick={() => setEditing({ ...editing, sources: [...editing.sources, emptyText()] })}
                  className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.stories.adminAddSource}
                </button>
              </div>
              {editing.sources.map((src, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={src[editLang]}
                    onChange={(e) => {
                      const next = [...editing.sources];
                      next[idx] = { ...src, [editLang]: e.target.value };
                      setEditing({ ...editing, sources: next });
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        sources: editing.sources.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-xs text-red-600 dark:text-red-400"
                  >
                    {t.stories.adminRemove}
                  </button>
                </div>
              ))}
            </div>

            {/* Glossary */}
            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {t.stories.adminGlossaryHeading}
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      glossary: [
                        ...editing.glossary,
                        { term: emptyText(), definition: emptyText() },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.stories.adminAddGlossary}
                </button>
              </div>
              {editing.glossary.map((g, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={g.term[editLang]}
                    onChange={(e) => {
                      const next: StoryGlossaryItem[] = [...editing.glossary];
                      next[idx] = { ...g, term: { ...g.term, [editLang]: e.target.value } };
                      setEditing({ ...editing, glossary: next });
                    }}
                    className="sm:col-span-4 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <input
                    type="text"
                    value={g.definition[editLang]}
                    onChange={(e) => {
                      const next: StoryGlossaryItem[] = [...editing.glossary];
                      next[idx] = {
                        ...g,
                        definition: { ...g.definition, [editLang]: e.target.value },
                      };
                      setEditing({ ...editing, glossary: next });
                    }}
                    className="sm:col-span-7 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        glossary: editing.glossary.filter((_, i) => i !== idx),
                      })
                    }
                    className="sm:col-span-1 text-xs text-red-600 dark:text-red-400"
                  >
                    {t.stories.adminRemove}
                  </button>
                </div>
              ))}
            </div>

            {/* Video Scenes */}
            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {t.stories.adminVideoScenesHeading}
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      videoScenes: [
                        ...editing.videoScenes,
                        { kicker: emptyText(), headline: emptyText(), subline: emptyText(), durationSec: 6 },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.stories.adminAddVideoScene}
                </button>
              </div>
              {editing.videoScenes.map((sc, idx) => (
                <div key={idx} className="p-3 rounded-xl border border-stone-200 dark:border-stone-700 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="number"
                      min={4}
                      max={30}
                      value={sc.durationSec}
                      onChange={(e) => {
                        const next: StoryVideoScene[] = [...editing.videoScenes];
                        next[idx] = { ...sc, durationSec: Math.max(4, Number(e.target.value) || 6) };
                        setEditing({ ...editing, videoScenes: next });
                      }}
                      className="w-20 px-2 py-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          videoScenes: editing.videoScenes.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs text-red-600 dark:text-red-400"
                    >
                      {t.stories.adminRemove}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={sc.kicker[editLang]}
                    onChange={(e) => {
                      const next = [...editing.videoScenes];
                      next[idx] = { ...sc, kicker: { ...sc.kicker, [editLang]: e.target.value } };
                      setEditing({ ...editing, videoScenes: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <input
                    type="text"
                    value={sc.headline[editLang]}
                    onChange={(e) => {
                      const next = [...editing.videoScenes];
                      next[idx] = { ...sc, headline: { ...sc.headline, [editLang]: e.target.value } };
                      setEditing({ ...editing, videoScenes: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <input
                    type="text"
                    value={sc.subline[editLang]}
                    onChange={(e) => {
                      const next = [...editing.videoScenes];
                      next[idx] = { ...sc, subline: { ...sc.subline, [editLang]: e.target.value } };
                      setEditing({ ...editing, videoScenes: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                </div>
              ))}
            </div>

            {/* Quiz */}
            <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-stone-900 dark:text-stone-50">
                  {t.stories.adminQuizHeading}
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      quiz: [
                        ...editing.quiz,
                        {
                          id: `q-${editing.quiz.length + 1}`,
                          question: emptyText(),
                          options: [emptyText(), emptyText(), emptyText(), emptyText()],
                          correctIndex: 0,
                          explanation: emptyText(),
                        },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-emerald-800 dark:text-emerald-400 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.stories.adminAddQuiz}
                </button>
              </div>
              {editing.quiz.map((q, idx) => (
                <div key={q.id || idx} className="p-3 rounded-xl border border-stone-200 dark:border-stone-700 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold flex items-center gap-1.5">
                      <span>{t.stories.adminCorrectAnswer}</span>
                      <select
                        value={q.correctIndex}
                        onChange={(e) => {
                          const next: StoryQuizQuestion[] = [...editing.quiz];
                          next[idx] = { ...q, correctIndex: Number(e.target.value) };
                          setEditing({ ...editing, quiz: next });
                        }}
                        className="px-2 py-1 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs tabular-nums"
                      >
                        <option value={0}>1</option>
                        <option value={1}>2</option>
                        <option value={2}>3</option>
                        <option value={3}>4</option>
                      </select>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          quiz: editing.quiz.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-xs text-red-600 dark:text-red-400"
                    >
                      {t.stories.adminRemove}
                    </button>
                  </div>
                  <input
                    type="text"
                    value={q.question[editLang]}
                    onChange={(e) => {
                      const next = [...editing.quiz];
                      next[idx] = { ...q, question: { ...q.question, [editLang]: e.target.value } };
                      setEditing({ ...editing, quiz: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => (
                      <input
                        key={oi}
                        type="text"
                        value={opt[editLang]}
                        onChange={(e) => {
                          const next = [...editing.quiz];
                          const nextOpts: StoryQuizQuestion['options'] = [
                            ...q.options,
                          ] as StoryQuizQuestion['options'];
                          nextOpts[oi] = { ...opt, [editLang]: e.target.value };
                          next[idx] = { ...q, options: nextOpts };
                          setEditing({ ...editing, quiz: next });
                        }}
                        placeholder={`${oi + 1}`}
                        className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                      />
                    ))}
                  </div>
                  <input
                    type="text"
                    value={q.explanation[editLang]}
                    onChange={(e) => {
                      const next = [...editing.quiz];
                      next[idx] = {
                        ...q,
                        explanation: { ...q.explanation, [editLang]: e.target.value },
                      };
                      setEditing({ ...editing, quiz: next });
                    }}
                    placeholder={t.stories.quizExplanation}
                    className="w-full px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div dir={dir} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-400 mb-1"
          >
            <BackIcon className="w-3.5 h-3.5" />
            <span>{t.stories.adminBackToStories}</span>
          </button>
          <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-50">
            {t.stories.adminTitle}
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            {t.stories.adminSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(createBlankStory());
            setNonDepictionConfirmed(true);
            setMessage(null);
          }}
          className="min-h-[42px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>{t.stories.adminNewStory}</span>
        </button>
      </div>

      {message && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium border flex items-center gap-2 ${
            message.type === 'ok'
              ? 'border-emerald-600/40 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
              : 'border-red-600/40 bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300'
          }`}
        >
          {message.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* Workflow Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: t.stories.adminFilterAll },
            { id: 'draft', label: t.stories.adminFilterDraft },
            { id: 'review', label: t.stories.adminFilterReview },
            { id: 'published', label: t.stories.adminFilterPublished },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
              statusFilter === tab.id
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-stone-500 dark:text-stone-400">{t.stories.adminBuiltInNote}</p>

      {/* Stories List */}
      <div className="space-y-3">
        {filteredStories.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-8 text-center text-sm text-stone-500 dark:text-stone-400">
            {t.stories.adminNoStories}
          </div>
        ) : (
          filteredStories.map((story) => {
            const isBuiltIn = builtInIds.has(story.id);
            return (
              <div
                key={story.id}
                className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <p className="text-base font-bold text-stone-900 dark:text-stone-50 truncate">
                    {pickText(story.title, language)}
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    <span className="font-mono">{story.id}</span>
                    <span aria-hidden="true"> · </span>
                    <span
                      className={
                        story.status === 'published'
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : story.status === 'review'
                          ? 'text-amber-700 dark:text-amber-400 font-semibold'
                          : ''
                      }
                    >
                      {statusLabel(story.status)}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span className="tabular-nums">{story.quiz.length} Q</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {story.status !== 'published' && (
                    <button
                      type="button"
                      onClick={() => void handleQuickStatus(story, 'published')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold"
                    >
                      {t.stories.adminPublish}
                    </button>
                  )}
                  {story.status === 'draft' && (
                    <button
                      type="button"
                      onClick={() => void handleQuickStatus(story, 'review')}
                      className="px-3 py-1.5 rounded-lg border border-amber-500/60 text-amber-800 dark:text-amber-300 text-xs font-semibold"
                    >
                      {t.stories.adminSendReview}
                    </button>
                  )}
                  {story.status === 'published' && (
                    <button
                      type="button"
                      onClick={() => void handleQuickStatus(story, 'review')}
                      className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold"
                    >
                      {t.stories.adminUnpublish}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditing({ ...story });
                      setNonDepictionConfirmed(true);
                      setMessage(null);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t.stories.adminEdit}</span>
                  </button>
                  {!isBuiltIn && (
                    <>
                      {confirmDeleteId === story.id ? (
                        <button
                          type="button"
                          onClick={() => void handleDelete(story.id)}
                          className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold"
                        >
                          {t.stories.adminDeleteConfirm}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(story.id)}
                          aria-label={t.stories.adminDelete}
                          className="p-1.5 rounded-lg border border-red-300 dark:border-red-900 text-red-600 dark:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
