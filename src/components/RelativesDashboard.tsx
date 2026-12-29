import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellRing,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Gift,
  Home,
  MessageCircle,
  MessageSquarePlus,
  Phone,
  Plus,
  Search,
  Share2,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { GreetingCategoryId } from '../data/greetingsLibrary';
import {
  IslamicOccasion,
  formatCountdownArabic,
  getTodayDualDates,
} from '../lib/islamicCalendar';
import { OccasionAlertSettings } from '../lib/occasionAlerts';
import {
  formatRelativeTimeArabic,
  formatWhatsAppNumber,
  getContactTypeLabel,
  getFrequencyLabel,
  getRelativeStatus,
} from '../lib/validation';
import {
  ContactLogRecord,
  RelativeFilter,
  RelativeRecord,
  ReminderStatus,
} from '../types';
import { AppBrandHeroCard } from './AppBrandHeroCard';
import { GreetingsLibraryView } from './GreetingsLibraryView';
import { HeritageHeroPanel } from './HeritageHeroPanel';
import { IslamicCalendarView } from './IslamicCalendarView';
import { PWAInstallButton } from './PWAInstallButton';

interface RelativesDashboardProps {
  relatives: RelativeRecord[];
  logs: ContactLogRecord[];
  isFamilyMode: boolean;
  familyGroupName: string;
  notificationsEnabled: boolean;
  onEnableNotifications: () => void;
  onAddRelative: () => void;
  onEditRelative: (relative: RelativeRecord) => void;
  onDeleteRelative: (relative: RelativeRecord) => void;
  onLogContact: (relative: RelativeRecord) => void;
  onLogWhatsAppGreeting: (relative: RelativeRecord, greetingTitle: string) => Promise<void>;
  onOpenFamily: () => void;
  onOpenQuran: () => void;
  onShareApp: () => void;
  occasionAlertSettings: OccasionAlertSettings;
  activeOccasionBanners: IslamicOccasion[];
  onUpdateOccasionAlerts: (next: OccasionAlertSettings) => void;
  onDismissOccasionBanner: (occurrenceId: string) => void;
}

function StatusLabel({ status, label }: { status: ReminderStatus; label: string }) {
  if (status === 'overdue') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  if (status === 'due_today') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  if (status === 'upcoming') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 dark:text-stone-300">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}

function ContactTypeIcon({ type }: { type: ContactLogRecord['contactType'] }) {
  switch (type) {
    case 'call':
      return <Phone className="w-4 h-4" />;
    case 'visit':
      return <Home className="w-4 h-4" />;
    case 'message':
      return <MessageCircle className="w-4 h-4" />;
    case 'gift':
      return <Gift className="w-4 h-4" />;
  }
}

export const RelativesDashboard: React.FC<RelativesDashboardProps> = ({
  relatives,
  logs,
  isFamilyMode,
  familyGroupName,
  notificationsEnabled,
  onEnableNotifications,
  onAddRelative,
  onEditRelative,
  onDeleteRelative,
  onLogContact,
  onLogWhatsAppGreeting,
  onOpenFamily,
  onOpenQuran,
  onShareApp,
  occasionAlertSettings,
  activeOccasionBanners,
  onUpdateOccasionAlerts,
  onDismissOccasionBanner,
}) => {
  const [workspaceMode, setWorkspaceMode] = useState<'tracker' | 'greetings' | 'calendar'>('tracker');
  const [greetingTargetId, setGreetingTargetId] = useState<string | null>(null);
  const [greetingInitialCategory, setGreetingInitialCategory] = useState<GreetingCategoryId>('all');
  const [filter, setFilter] = useState<RelativeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const todayDualDates = useMemo(() => getTodayDualDates(), []);
  const now = Date.now();

  const enrichedRelatives = useMemo(() => {
    return relatives
      .map((rel) => ({
        relative: rel,
        statusInfo: getRelativeStatus(rel, now),
      }))
      .sort((a, b) => {
        const order: Record<ReminderStatus, number> = {
          overdue: 0,
          due_today: 1,
          upcoming: 2,
          connected: 3,
        };
        const diff = order[a.statusInfo.status] - order[b.statusInfo.status];
        if (diff !== 0) return diff;
        return a.statusInfo.daysUntilDue - b.statusInfo.daysUntilDue;
      });
  }, [relatives, now]);

  const metrics = useMemo(() => {
    const dueCount = enrichedRelatives.filter(
      (item) => item.statusInfo.status === 'overdue' || item.statusInfo.status === 'due_today'
    ).length;
    const connectedCount = enrichedRelatives.filter(
      (item) => item.statusInfo.status === 'connected' || item.statusInfo.status === 'upcoming'
    ).length;
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const weekLogs = logs.filter((l) => l.contactedAt >= weekAgo).length;

    return {
      totalRelatives: relatives.length,
      dueCount,
      connectedCount,
      weekLogs,
    };
  }, [enrichedRelatives, relatives.length, logs, now]);

  const filteredRelatives = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedRelatives.filter(({ relative, statusInfo }) => {
      if (filter === 'due' && statusInfo.status !== 'overdue' && statusInfo.status !== 'due_today') {
        return false;
      }
      if (filter === 'upcoming' && statusInfo.status !== 'upcoming') {
        return false;
      }
      if (filter === 'connected' && statusInfo.status !== 'connected') {
        return false;
      }
      if (!q) return true;
      return (
        relative.name.toLowerCase().includes(q) ||
        relative.relation.toLowerCase().includes(q) ||
        relative.notes.toLowerCase().includes(q)
      );
    });
  }, [enrichedRelatives, filter, searchQuery]);

  const firstDueRelative = enrichedRelatives.find(
    (item) => item.statusInfo.status === 'overdue' || item.statusInfo.status === 'due_today'
  )?.relative;

  const openGreetingForRelative = (relativeId: string) => {
    setGreetingTargetId(relativeId);
    setGreetingInitialCategory('all');
    setWorkspaceMode('greetings');
  };

  const openGreetingsByCategory = (cat: GreetingCategoryId) => {
    setGreetingTargetId(null);
    setGreetingInitialCategory(cat);
    setWorkspaceMode('greetings');
  };

  return (
    <div className="space-y-8">
      {/* Workspace Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-stone-200/70 dark:bg-stone-800/80 rounded-xl overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setWorkspaceMode('tracker')}
            className={`min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              workspaceMode === 'tracker'
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            متابعة الأقارب
          </button>
          <button
            type="button"
            onClick={() => {
              setGreetingTargetId(null);
              setGreetingInitialCategory('all');
              setWorkspaceMode('greetings');
            }}
            className={`min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              workspaceMode === 'greetings'
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            رسائل التهنئة والمباركات
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceMode('calendar')}
            className={`min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
              workspaceMode === 'calendar'
                ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-800 dark:text-emerald-400" />
            <span>الأعياد ورمضان</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton variant="compact" />
          <button
            type="button"
            onClick={onShareApp}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-800 dark:text-emerald-400" />
            <span>مشاركة التطبيق</span>
          </button>
        </div>
      </div>

      {workspaceMode === 'calendar' ? (
        <IslamicCalendarView
          onOpenGreetings={openGreetingsByCategory}
          notificationsEnabled={notificationsEnabled}
          onEnableNotifications={onEnableNotifications}
          alertSettings={occasionAlertSettings}
          onUpdateAlertSettings={onUpdateOccasionAlerts}
        />
      ) : workspaceMode === 'greetings' ? (
        <GreetingsLibraryView
          key={`${greetingTargetId || 'all'}-${greetingInitialCategory}`}
          relatives={relatives}
          initialRelativeId={greetingTargetId}
          initialCategory={greetingInitialCategory}
          onLogWhatsAppGreeting={onLogWhatsAppGreeting}
        />
      ) : (
        <div className="space-y-10">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <AppBrandHeroCard
          isFamilyMode={isFamilyMode}
          familyGroupName={familyGroupName}
          hijriDate={todayDualDates.hijriFormatted}
          gregorianDate={todayDualDates.gregorianFormatted}
          dueCount={metrics.dueCount}
          firstDueName={firstDueRelative?.name}
          onOpenCalendar={() => setWorkspaceMode('calendar')}
          onPrimaryKinshipAction={
            firstDueRelative ? () => onLogContact(firstDueRelative) : onAddRelative
          }
          onOpenFamily={onOpenFamily}
          onOpenQuran={onOpenQuran}
          onShareApp={onShareApp}
        />

        <HeritageHeroPanel onOpenQuran={onOpenQuran} />
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4" aria-label="إحصائيات التواصل">
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5">
          <div className="text-xs text-stone-500 dark:text-stone-400">إجمالي الأقارب</div>
          <div className="text-2xl font-bold tabular-nums mt-1 text-stone-900 dark:text-stone-100">
            {metrics.totalRelatives}
          </div>
        </div>

        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5">
          <div className="text-xs text-stone-500 dark:text-stone-400">مستحق للتواصل اليوم</div>
          <div
            className={`text-2xl font-bold tabular-nums mt-1 ${
              metrics.dueCount > 0
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-emerald-800 dark:text-emerald-400'
            }`}
          >
            {metrics.dueCount}
          </div>
        </div>

        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5">
          <div className="text-xs text-stone-500 dark:text-stone-400">على تواصل منتظم</div>
          <div className="text-2xl font-bold tabular-nums mt-1 text-emerald-800 dark:text-emerald-400">
            {metrics.connectedCount}
          </div>
        </div>

        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5">
          <div className="text-xs text-stone-500 dark:text-stone-400">صلات هذا الأسبوع</div>
          <div className="text-2xl font-bold tabular-nums mt-1 text-stone-900 dark:text-stone-100">
            {metrics.weekLogs}
          </div>
        </div>
      </section>

      {/* Active Eid & Occasions Reminder Banners */}
      {activeOccasionBanners.length > 0 && (
        <section className="space-y-3" aria-label="تنبيهات المناسبات والأعياد القادمة">
          {activeOccasionBanners.map((occ) => (
            <div
              key={occ.id}
              className="bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-2xl p-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white flex items-center justify-center shrink-0">
                  <BellRing className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                      {occ.title}
                    </h2>
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
                      ({formatCountdownArabic(occ.daysDiff)})
                    </span>
                  </div>
                  <p className="text-xs text-stone-700 dark:text-stone-300 tabular-nums">
                    {occ.hijriLabel} · {occ.gregorianLabel}
                  </p>
                  <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                    {occ.kinshipTip}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openGreetingsByCategory(occ.greetingCategory)}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>رسائل التهنئة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWorkspaceMode('calendar')}
                  className="min-h-[40px] px-3.5 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-white/80 dark:bg-stone-900 hover:bg-white text-stone-800 dark:text-stone-200 text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  جدول الأعياد
                </button>
                <button
                  type="button"
                  onClick={() => onDismissOccasionBanner(occ.id)}
                  aria-label="إخفاء التنبيه"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Optional Notification Reminder Bar */}
      {!notificationsEnabled && typeof Notification !== 'undefined' && Notification.permission !== 'denied' && (
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 text-emerald-800 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                تفعيل تذكيرات المتصفح
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                احصل على تنبيه لطيف عند حلول موعد التواصل مع أحد أقاربك.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onEnableNotifications}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            تفعيل التذكيرات
          </button>
        </div>
      )}

      {/* Relatives Directory & Filters */}
      <section className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-stone-200/70 dark:bg-stone-800/80 rounded-xl overflow-x-auto">
            {(
              [
                { id: 'all', label: 'الكل' },
                { id: 'due', label: 'مستحق الآن' },
                { id: 'upcoming', label: 'قريباً' },
                { id: 'connected', label: 'تم التواصل' },
              ] as { id: RelativeFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث بالاسم أو صلة القرابة..."
                aria-label="بحث عن قريب"
                className="w-full min-h-[44px] pr-10 pl-3.5 py-2 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <button
              type="button"
              onClick={onAddRelative}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة قريب</span>
            </button>
          </div>
        </div>

        {filteredRelatives.length === 0 ? (
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-10 text-center space-y-3">
            <Users className="w-10 h-10 text-stone-400 mx-auto" />
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {relatives.length === 0 ? 'قائمة الأقارب فارغة حالياً' : 'لا توجد نتائج مطابقة'}
            </h3>
            <p className="text-sm text-stone-500 dark:text-stone-400 max-w-md mx-auto">
              {relatives.length === 0
                ? 'ابدأ بإضافة والديك أو إخوتك وأقاربك لتحديد وتيرة التواصل وتسجيل صلاتك بانتظام.'
                : 'جرّب تغيير كلمة البحث أو التبديل إلى تبويب «الكل».'}
            </p>
            {relatives.length === 0 && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onAddRelative}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>إضافة أول قريب</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl divide-y divide-stone-100 dark:divide-stone-800">
            {filteredRelatives.map(({ relative, statusInfo }) => {
              const waNumber = formatWhatsAppNumber(relative.phone);
              return (
                <div
                  key={relative.id}
                  className="p-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-stone-50/70 dark:hover:bg-stone-800/30 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                        {relative.name}
                      </h3>
                      <StatusLabel status={statusInfo.status} label={statusInfo.label} />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
                      <span>{relative.relation}</span>
                      <span aria-hidden="true">·</span>
                      <span>التذكير {getFrequencyLabel(relative.frequencyDays)}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        آخر تواصل: {formatRelativeTimeArabic(relative.lastContactAt, now)}
                        {relative.lastContactAt > 0 && relative.lastContactType !== 'none'
                          ? ` (${getContactTypeLabel(relative.lastContactType)}${
                              relative.lastContactBy ? ` بواسطة ${relative.lastContactBy}` : ''
                            })`
                          : ''}
                      </span>
                    </div>

                    {relative.notes && (
                      <p className="text-xs text-stone-600 dark:text-stone-400 pt-0.5 line-clamp-2">
                        {relative.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {relative.phone && (
                      <>
                        <a
                          href={`tel:${relative.phone.replace(/\s+/g, '')}`}
                          aria-label={`اتصال بـ ${relative.name}`}
                          className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <Phone className="w-4 h-4" />
                          <span className="hidden sm:inline">اتصال</span>
                        </a>
                        {waNumber && (
                          <a
                            href={`https://wa.me/${waNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`مراسلة ${relative.name} عبر واتساب`}
                            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span className="hidden sm:inline">واتساب</span>
                          </a>
                        )}
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => openGreetingForRelative(relative.id)}
                      className="min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <MessageSquarePlus className="w-4 h-4" />
                      <span>رسالة تهنئة</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onLogContact(relative)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>تسجيل تواصل</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onEditRelative(relative)}
                      aria-label={`تعديل ${relative.name}`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteRelative(relative)}
                      aria-label={`حذف ${relative.name}`}
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Contact Log */}
      {logs.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              سجل التواصل الأخير
            </h2>
            <span className="text-xs text-stone-500 dark:text-stone-400 tabular-nums">
              آخر {Math.min(logs.length, 6)} تفاعلات
            </span>
          </div>

          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl divide-y divide-stone-100 dark:divide-stone-800">
            {logs.slice(0, 6).map((log) => (
              <div key={log.id} className="p-4 sm:px-6 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 text-emerald-800 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <ContactTypeIcon type={log.contactType} />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                      {log.relativeName}
                    </div>
                    <div className="text-xs text-stone-500 dark:text-stone-400 flex flex-wrap items-center gap-1.5 mt-0.5">
                      <span>{getContactTypeLabel(log.contactType)}</span>
                      <span aria-hidden="true">·</span>
                      <span>بواسطة {log.performedByName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelativeTimeArabic(log.contactedAt, now)}</span>
                    </div>
                    {log.note && (
                      <p className="text-xs text-stone-600 dark:text-stone-300 mt-1">{log.note}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
        </div>
      )}
    </div>
  );
};
