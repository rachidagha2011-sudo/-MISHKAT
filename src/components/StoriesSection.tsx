import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Film,
  Heart,
  Search,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { StoriesAdminDashboard } from './StoriesAdminDashboard';
import { StoryDetailView } from './StoryDetailView';
import { StorySymbolArtwork } from './StorySymbolArtwork';
import {
  QURANIC_PROPHETS_INDEX,
  STORIES_HERO_IMAGE,
  StoryCategory,
  StoryProgressRecord,
  StoryRecord,
  pickText,
} from '../data/storiesTypes';
import { useLanguage } from '../i18n/LanguageContext';
import { formatTemplate } from '../i18n/translations';
import {
  BUILT_IN_STORIES,
  isAdminUser,
  isQuickAdminEmail,
  loadStories,
  loadStoryProgress,
  saveStoryProgress,
} from '../services/storiesService';
import { unlockBrowserSpeech } from '../lib/tts';

interface StoriesSectionProps {
  user: User | null;
  authReady: boolean;
  onSignIn: () => Promise<void>;
}

type CategoryFilter = 'all' | StoryCategory | 'favorites';

export const StoriesSection: React.FC<StoriesSectionProps> = ({
  user,
  authReady,
  onSignIn,
}) => {
  const { lang: language, t, dir } = useLanguage();
  const [stories, setStories] = useState<StoryRecord[]>(BUILT_IN_STORIES);
  const [cloudSynced, setCloudSynced] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [progressMap, setProgressMap] = useState<Record<string, StoryProgressRecord>>({});
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [autoStartVideo, setAutoStartVideo] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [indexExpanded, setIndexExpanded] = useState(false);

  const uid = user?.uid ?? null;
  const isVerified = Boolean(user?.emailVerified);

  // Check admin role
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setIsAdmin(false);
      return;
    }
    if (isQuickAdminEmail(user)) {
      setIsAdmin(true);
      return;
    }
    let active = true;
    void isAdminUser(user).then((res) => {
      if (active) setIsAdmin(res);
    });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const refreshStories = useCallback(async () => {
    const res = await loadStories(isAdmin);
    setStories(res.stories);
    setCloudSynced(res.source === 'cloud');
  }, [isAdmin]);

  useEffect(() => {
    void refreshStories();
  }, [refreshStories]);

  useEffect(() => {
    let active = true;
    void loadStoryProgress(uid).then((map) => {
      if (active) setProgressMap(map);
    });
    return () => {
      active = false;
    };
  }, [uid]);

  const publishedStories = useMemo(
    () => stories.filter((s) => s.status === 'published'),
    [stories]
  );

  const completedCount = useMemo(
    () =>
      publishedStories.filter((s) => progressMap[s.id]?.completed).length,
    [progressMap, publishedStories]
  );

  const favoritesCount = useMemo(
    () =>
      publishedStories.filter((s) => progressMap[s.id]?.favorite).length,
    [progressMap, publishedStories]
  );

  const updateProgress = useCallback(
    (storyId: string, updater: (prev: StoryProgressRecord) => StoryProgressRecord) => {
      setProgressMap((prevMap) => {
        const current: StoryProgressRecord = prevMap[storyId] || {
          storyId,
          favorite: false,
          completed: false,
          quizScore: 0,
          quizTotal: 0,
          updatedAt: Date.now(),
        };
        const next = { ...updater(current), updatedAt: Date.now() };
        void saveStoryProgress(uid, next, isVerified);
        return { ...prevMap, [storyId]: next };
      });
    },
    [isVerified, uid]
  );

  const handleToggleFavorite = (storyId: string) => {
    updateProgress(storyId, (prev) => ({ ...prev, favorite: !prev.favorite }));
  };

  const handleToggleComplete = (storyId: string) => {
    updateProgress(storyId, (prev) => ({ ...prev, completed: !prev.completed }));
  };

  const handleQuizComplete = (storyId: string, score: number, total: number) => {
    updateProgress(storyId, (prev) => ({
      ...prev,
      completed: true,
      quizScore: Math.max(prev.quizScore, score),
      quizTotal: total,
    }));
  };

  const filteredStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedStories.filter((story) => {
      if (activeCategory === 'favorites' && !progressMap[story.id]?.favorite) {
        return false;
      }
      if (
        activeCategory !== 'all' &&
        activeCategory !== 'favorites' &&
        story.category !== activeCategory
      ) {
        return false;
      }
      if (!q) return true;
      const hay = [
        story.title.ar,
        story.title.fr,
        story.title.en,
        story.subtitle.ar,
        story.subtitle.fr,
        story.subtitle.en,
        story.summary.ar,
        story.summary.fr,
        story.summary.en,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [activeCategory, progressMap, publishedStories, searchQuery]);

  const categoryLabel = (cat: StoryCategory): string => {
    switch (cat) {
      case 'prophets':
        return t.stories.catProphets;
      case 'quranic_righteous':
        return t.stories.catQuranicRighteous;
      case 'companions':
        return t.stories.catCompanions;
      case 'scholars':
        return t.stories.catScholars;
      case 'values':
        return t.stories.catValues;
    }
  };

  const selectedStory = useMemo(
    () => (selectedStoryId ? stories.find((s) => s.id === selectedStoryId) || null : null),
    [selectedStoryId, stories]
  );

  if (adminOpen) {
    return (
      <StoriesAdminDashboard
        user={user}
        isAdmin={isAdmin}
        stories={stories}
        onSignIn={onSignIn}
        onRefresh={refreshStories}
        onBack={() => setAdminOpen(false)}
      />
    );
  }

  if (selectedStory) {
    return (
      <StoryDetailView
        story={selectedStory}
        progress={progressMap[selectedStory.id]}
        initialTab="video"
        autoStartVideo={autoStartVideo}
        onBack={() => {
          setSelectedStoryId(null);
          setAutoStartVideo(false);
        }}
        onToggleFavorite={handleToggleFavorite}
        onToggleComplete={handleToggleComplete}
        onQuizComplete={handleQuizComplete}
      />
    );
  }

  const filterTabs: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: t.stories.catAll },
    { id: 'prophets', label: t.stories.catProphets },
    { id: 'quranic_righteous', label: t.stories.catQuranicRighteous },
    { id: 'companions', label: t.stories.catCompanions },
    { id: 'scholars', label: t.stories.catScholars },
    { id: 'values', label: t.stories.catValues },
    { id: 'favorites', label: t.stories.catFavorites },
  ];

  const publishedIds = new Set(publishedStories.map((s) => s.id));

  return (
    <div dir={dir} className="space-y-8">
      {/* Hero Banner */}
      <section className="rounded-3xl overflow-hidden border border-[#C9A227]/40 bg-gradient-to-br from-[#046A50] via-[#034E3B] to-[#023226] text-white shadow-md">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center space-y-4">
            <p className="text-xs font-semibold text-[#E8CC76] tracking-wide">
              {t.stories.kicker}
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              {t.stories.heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed max-w-2xl">
              {t.stories.heroDesc}
            </p>

            {/* Unboxed Progress Strip */}
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-emerald-100/90">
              <span className="tabular-nums">
                <strong className="text-[#F0D57E] font-bold">{publishedStories.length}</strong>{' '}
                {t.stories.statPublished}
              </span>
              <span aria-hidden="true" className="text-emerald-500">·</span>
              <span className="tabular-nums">
                <strong className="text-[#F0D57E] font-bold">{completedCount}</strong>{' '}
                {t.stories.statCompleted}
              </span>
              <span aria-hidden="true" className="text-emerald-500">·</span>
              <span className="tabular-nums">
                <strong className="text-[#F0D57E] font-bold">{favoritesCount}</strong>{' '}
                {t.stories.statFavorites}
              </span>
              <span aria-hidden="true" className="text-emerald-500">·</span>
              <span className="text-emerald-200/80">
                {cloudSynced ? t.stories.cloudSynced : t.stories.offlineReady}
              </span>
            </div>

            {isAdmin && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setAdminOpen(true)}
                  className="min-h-[40px] px-4 py-2 rounded-xl bg-[#C9A227] hover:bg-[#B89220] text-[#071A13] text-xs font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <Settings className="w-4 h-4" />
                  <span>{t.stories.adminBtn}</span>
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-[290px]">
            <img
              src={STORIES_HERO_IMAGE}
              alt={t.stories.heroImageAlt}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Islamic Guidelines Note */}
      <div className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-600 dark:text-stone-300 border-b border-stone-200 dark:border-stone-800 pb-4">
        <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-800 dark:text-emerald-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">{t.stories.guidelineNote}</p>
      </div>

      {/* Search & Category Filters */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.stories.searchPlaceholder}
              aria-label={t.stories.searchAria}
              className="w-full min-h-[42px] ps-10 pe-4 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-700/40"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {filterTabs.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                  active
                    ? 'bg-emerald-800 border-emerald-800 text-white'
                    : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-emerald-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 25 Quranic Prophets Index (visible in all / prophets views) */}
      {(activeCategory === 'all' || activeCategory === 'prophets') && !searchQuery.trim() && (
        <section className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-hidden">
          <button
            type="button"
            onClick={() => setIndexExpanded((v) => !v)}
            className="w-full px-5 py-4 flex items-center justify-between gap-3 text-start hover:bg-stone-50 dark:hover:bg-stone-800/50 transition-colors"
          >
            <div className="space-y-0.5">
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-50">
                {t.stories.prophetsIndexTitle}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {t.stories.prophetsIndexSubtitle}
              </p>
            </div>
            {indexExpanded ? (
              <ChevronUp className="w-5 h-5 text-stone-500 shrink-0" />
            ) : (
              <ChevronDown className="w-5 h-5 text-stone-500 shrink-0" />
            )}
          </button>

          {indexExpanded && (
            <div className="px-5 pb-5 pt-1 border-t border-stone-200 dark:border-stone-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {QURANIC_PROPHETS_INDEX.map((entry) => {
                const available = Boolean(entry.storyId && publishedIds.has(entry.storyId));
                return available && entry.storyId ? (
                  <button
                    key={entry.order}
                    type="button"
                    onClick={() => setSelectedStoryId(entry.storyId!)}
                    className="px-3.5 py-2.5 rounded-xl border border-emerald-700/30 bg-emerald-50/50 dark:bg-emerald-950/30 hover:border-emerald-700 text-start flex items-center justify-between gap-2 transition-colors"
                  >
                    <span className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                      <span className="text-emerald-800 dark:text-emerald-400 tabular-nums me-2">
                        {entry.order}.
                      </span>
                      {pickText(entry.name, language)}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-400 shrink-0">
                      {t.stories.prophetsIndexAvailable}
                    </span>
                  </button>
                ) : (
                  <div
                    key={entry.order}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200/70 dark:border-stone-800 flex items-center justify-between gap-2 text-stone-500 dark:text-stone-400"
                  >
                    <span className="text-sm">
                      <span className="tabular-nums me-2">{entry.order}.</span>
                      {pickText(entry.name, language)}
                    </span>
                    <span className="text-[11px] shrink-0">{t.stories.prophetsIndexSoon}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Stories Grid */}
      {filteredStories.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-10 text-center text-sm text-stone-600 dark:text-stone-400">
          {activeCategory === 'favorites' ? t.stories.emptyFavorites : t.stories.emptySearch}
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStories.map((story) => {
            const prog = progressMap[story.id];
            const isFav = Boolean(prog?.favorite);
            const isDone = Boolean(prog?.completed);
            return (
              <article
                key={story.id}
                className="group rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 flex flex-col hover:border-emerald-700/50 dark:hover:border-emerald-500/40 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setSelectedStoryId(story.id)}
                  className="text-start flex-1 flex flex-col"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden relative bg-[#042117]">
                    <StorySymbolArtwork
                      story={story}
                      alt={pickText(story.title, language)}
                      className="w-full h-full transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent flex items-end justify-between p-3.5 text-white text-xs font-semibold">
                      <span className="truncate max-w-[72%] text-[#F5DC87]">
                        {pickText(story.eraLabel, language)}
                      </span>
                      <span className="tabular-nums text-white/95 shrink-0">
                        {story.events.length} {language === 'ar' ? 'مشاهد' : language === 'fr' ? 'scènes' : 'scenes'}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col space-y-2.5">
                    <p className="text-xs font-medium text-[#9F7B16] dark:text-[#E5C560]">
                      {categoryLabel(story.category)}
                      <span aria-hidden="true"> · </span>
                      <span className="text-stone-500 dark:text-stone-400 tabular-nums">
                        {formatTemplate(t.stories.readingMinTemplate, { n: story.readingMinutes })}
                      </span>
                    </p>
                    <h3 className="text-lg font-bold text-stone-900 dark:text-stone-50 leading-snug group-hover:text-[#046A50] dark:group-hover:text-[#C9A227] transition-colors">
                      {pickText(story.title, language)}
                    </h3>
                    <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed line-clamp-3 flex-1">
                      {pickText(story.summary, language)}
                    </p>
                  </div>
                </button>

                <div className="px-5 py-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      unlockBrowserSpeech();
                      setAutoStartVideo(true);
                      setSelectedStoryId(story.id);
                    }}
                    className="font-semibold text-[#046A50] dark:text-[#C9A227] hover:underline underline-offset-4 inline-flex items-center gap-1.5"
                  >
                    <Film className="w-3.5 h-3.5" />
                    <span>{t.stories.tabVideo}</span>
                  </button>
                  <div className="flex items-center gap-3">
                    {isDone && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.stories.completedLabel}</span>
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(story.id)}
                      aria-label={isFav ? t.stories.removeFavorite : t.stories.addFavorite}
                      className={`p-1 rounded-lg transition-colors ${
                        isFav
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-stone-400 hover:text-amber-600 dark:hover:text-amber-400'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
