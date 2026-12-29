import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MessageCircle,
  MoonStar,
  Sparkles,
} from 'lucide-react';
import { GreetingCategoryId } from '../data/greetingsLibrary';
import {
  IslamicOccasion,
  OccasionCategory,
  downloadOccasionIcs,
  formatCountdownArabic,
  getIslamicOccasionsForYear,
  getNextUpcomingMajorOccasion,
  getRamadanLength,
  getRamadanScheduleForYear,
  getTodayDualDates,
} from '../lib/islamicCalendar';
import {
  AlertLeadDays,
  OccasionAlertSettings,
  downloadAllOccasionsIcs,
  formatOccasionNotificationText,
  getOccasionBaseKey,
} from '../lib/occasionAlerts';

interface IslamicCalendarViewProps {
  onOpenGreetings: (category: GreetingCategoryId) => void;
  notificationsEnabled: boolean;
  onEnableNotifications: () => void;
  alertSettings: OccasionAlertSettings;
  onUpdateAlertSettings: (next: OccasionAlertSettings) => void;
}

type CalendarSubView = 'occasions' | 'ramadan_days';
type CategoryFilter = 'all' | OccasionCategory;

export const IslamicCalendarView: React.FC<IslamicCalendarViewProps> = ({
  onOpenGreetings,
  notificationsEnabled,
  onEnableNotifications,
  alertSettings,
  onUpdateAlertSettings,
}) => {
  const today = useMemo(() => getTodayDualDates(), []);
  const nextUpcoming = useMemo(() => getNextUpcomingMajorOccasion(), []);

  const [selectedHijriYear, setSelectedHijriYear] = useState<number>(today.hijriYear);
  const [subView, setSubView] = useState<CalendarSubView>('occasions');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [savedIcsId, setSavedIcsId] = useState<string | null>(null);
  const [testAlertNotice, setTestAlertNotice] = useState<string | null>(null);

  const occasions = useMemo(
    () => getIslamicOccasionsForYear(selectedHijriYear),
    [selectedHijriYear]
  );

  const ramadanDays = useMemo(
    () => getRamadanScheduleForYear(selectedHijriYear),
    [selectedHijriYear]
  );

  const ramadanLength = useMemo(
    () => getRamadanLength(selectedHijriYear),
    [selectedHijriYear]
  );

  const filteredOccasions = useMemo(() => {
    if (categoryFilter === 'all') return occasions;
    return occasions.filter((item) => item.category === categoryFilter);
  }, [occasions, categoryFilter]);

  const gregorianYearSpan = useMemo(() => {
    if (occasions.length === 0) return '';
    const firstYear = occasions[0].gregorianDate.getUTCFullYear();
    const lastOccasion = occasions[occasions.length - 1];
    const lastDate = lastOccasion.gregorianEndDate || lastOccasion.gregorianDate;
    const lastYear = lastDate.getUTCFullYear();
    return firstYear === lastYear ? `${firstYear} م` : `${firstYear} – ${lastYear} م`;
  }, [occasions]);

  const handleExportIcs = (occasion: IslamicOccasion) => {
    downloadOccasionIcs(occasion);
    setSavedIcsId(occasion.id);
    window.setTimeout(() => {
      setSavedIcsId((prev) => (prev === occasion.id ? null : prev));
    }, 2200);
  };

  const handleToggleOccasionMute = (occasionId: string) => {
    const baseKey = getOccasionBaseKey(occasionId);
    const exists = alertSettings.mutedKeys.includes(baseKey);
    const nextMuted = exists
      ? alertSettings.mutedKeys.filter((k) => k !== baseKey)
      : [...alertSettings.mutedKeys, baseKey];
    onUpdateAlertSettings({
      ...alertSettings,
      mutedKeys: nextMuted,
    });
  };

  const handleExportAllYearAlerts = () => {
    const enabledOccasions = occasions.filter(
      (occ) => !alertSettings.mutedKeys.includes(getOccasionBaseKey(occ.id))
    );
    downloadAllOccasionsIcs(
      enabledOccasions.length > 0 ? enabledOccasions : occasions,
      alertSettings.leadDays,
      selectedHijriYear
    );
    setTestAlertNotice(
      `تم تنزيل ملف تنبيهات السنة الهجرية ${selectedHijriYear} هـ بصيغة .ics لإضافته لتقويم الهاتف.`
    );
    window.setTimeout(() => setTestAlertNotice(null), 4000);
  };

  const handleSendTestAlert = () => {
    const target = nextUpcoming || occasions[0];
    if (!target) return;
    const msg = formatOccasionNotificationText(target);
    if (notificationsEnabled && typeof Notification !== 'undefined') {
      try {
        new Notification(`تجربة تنبيه: ${msg.title}`, {
          body: msg.body,
          icon: '/mishkat-logo.png',
        });
        setTestAlertNotice(`تم إرسال إشعار تجريبي لمناسبة «${target.title}».`);
      } catch {
        setTestAlertNotice(`معاينة التنبيه: ${msg.title} — ${msg.body}`);
      }
    } else {
      setTestAlertNotice(`معاينة التنبيه: ${msg.title} — ${msg.body}`);
    }
    window.setTimeout(() => setTestAlertNotice(null), 4500);
  };

  const ramadanStartOccasion = occasions.find((o) => o.id.startsWith('ramadan-start-'));
  const eidFitrOccasion = occasions.find((o) => o.id.startsWith('eid-fitr-'));
  const eidAdhaOccasion = occasions.find((o) => o.id.startsWith('eid-adha-'));

  return (
    <div className="space-y-8">
      {/* Top Dual-Date & Next Major Occasion Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="text-xs font-medium text-stone-500 dark:text-stone-400 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-400 font-semibold">
                <Calendar className="w-3.5 h-3.5" />
                <span>تاريخ اليوم الهجري والميلادي</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>تقويم أم القرى</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60">
                <div className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-400">
                  التاريخ الهجري اليوم
                </div>
                <div className="text-xl font-bold text-stone-900 dark:text-stone-50 mt-1 tabular-nums">
                  {today.hijriFormatted}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800">
                <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                  التاريخ الميلادي اليوم
                </div>
                <div className="text-xl font-bold text-stone-900 dark:text-stone-50 mt-1 tabular-nums">
                  {today.gregorianFormatted}
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
            تُحسب التواريخ وفق تقويم أم القرى الفلكي، وقد يختلف دخول الشهر الهجري يوماً واحداً حسب الرؤية الشرعية للهلال في بلدك.
          </p>
        </div>

        {/* Next Upcoming Occasion Countdown */}
        <div className="lg:col-span-5 bg-gradient-to-br from-emerald-900 to-emerald-950 text-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-sm">
          {nextUpcoming ? (
            <>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-200 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>أقرب مناسبة قادمة</span>
                  </span>
                  <span className="text-xs font-bold tabular-nums px-2.5 py-1 rounded-lg bg-white/15 text-emerald-50">
                    {formatCountdownArabic(nextUpcoming.daysDiff)}
                  </span>
                </div>

                <h2 className="text-2xl font-bold leading-snug">{nextUpcoming.title}</h2>
                <div className="space-y-1 text-sm text-emerald-100 tabular-nums">
                  <div>الهجري: {nextUpcoming.hijriRangeLabel || nextUpcoming.hijriLabel}</div>
                  <div>الميلادي: {nextUpcoming.gregorianLabel}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenGreetings(nextUpcoming.greetingCategory)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>تجهيز تهنئة للأقارب</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExportIcs(nextUpcoming)}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  {savedIcsId === nextUpcoming.id ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>تم الحفظ</span>
                    </>
                  ) : (
                    <>
                      <CalendarPlus className="w-4 h-4" />
                      <span>حفظ في التقويم</span>
                    </>
                  )}
                </button>
              </div>
            </>
          ) : (
            <div className="text-sm text-emerald-100">جميع المواعيد محدّثة تلقائياً.</div>
          )}
        </div>
      </section>

      {/* Quick 3-Milestone Summary Strip for Selected Hijri Year */}
      <section
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
        aria-label="ملخص رمضان والأعياد للسنة المختارة"
      >
        {ramadanStartOccasion && (
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <span>بداية رمضان ({ramadanLength} يوماً)</span>
              <span className="font-semibold text-emerald-800 dark:text-emerald-400 tabular-nums">
                {formatCountdownArabic(ramadanStartOccasion.daysDiff)}
              </span>
            </div>
            <div className="text-base font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              {ramadanStartOccasion.hijriLabel}
            </div>
            <div className="text-xs text-stone-600 dark:text-stone-300 tabular-nums">
              {ramadanStartOccasion.gregorianLabel}
            </div>
          </div>
        )}

        {eidFitrOccasion && (
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <span>عيد الفطر المبارك</span>
              <span className="font-semibold text-emerald-800 dark:text-emerald-400 tabular-nums">
                {formatCountdownArabic(eidFitrOccasion.daysDiff)}
              </span>
            </div>
            <div className="text-base font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              {eidFitrOccasion.hijriRangeLabel}
            </div>
            <div className="text-xs text-stone-600 dark:text-stone-300 tabular-nums">
              {eidFitrOccasion.gregorianLabel}
            </div>
          </div>
        )}

        {eidAdhaOccasion && (
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <span>عيد الأضحى المبارك</span>
              <span className="font-semibold text-emerald-800 dark:text-emerald-400 tabular-nums">
                {formatCountdownArabic(eidAdhaOccasion.daysDiff)}
              </span>
            </div>
            <div className="text-base font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              {eidAdhaOccasion.hijriRangeLabel}
            </div>
            <div className="text-xs text-stone-600 dark:text-stone-300 tabular-nums">
              {eidAdhaOccasion.gregorianLabel}
            </div>
          </div>
        )}
      </section>

      {/* Eid & Occasions Notifications Settings Card */}
      <section className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                تنبيهات المناسبات والأعياد
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 leading-relaxed">
                فعّل التذكيرات التلقائية قبل قدوم رمضان والأعياد لتجهيز معايدات الأرحام في وقتها.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateAlertSettings({
                  ...alertSettings,
                  enabled: !alertSettings.enabled,
                })
              }
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                alertSettings.enabled
                  ? 'bg-emerald-800 hover:bg-emerald-900 text-white'
                  : 'border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              {alertSettings.enabled ? (
                <>
                  <Bell className="w-4 h-4" />
                  <span>التنبيهات مفعّلة</span>
                </>
              ) : (
                <>
                  <BellOff className="w-4 h-4" />
                  <span>التنبيهات متوقفة</span>
                </>
              )}
            </button>

            {!notificationsEnabled &&
              typeof Notification !== 'undefined' &&
              Notification.permission !== 'denied' && (
                <button
                  type="button"
                  onClick={onEnableNotifications}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/80 text-emerald-900 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <BellRing className="w-4 h-4" />
                  <span>تفعيل إشعارات المتصفح</span>
                </button>
              )}

            <button
              type="button"
              onClick={handleSendTestAlert}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              تجربة تنبيه
            </button>

            <button
              type="button"
              onClick={handleExportAllYearAlerts}
              className="min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <CalendarPlus className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
              <span>تنزيل تنبيهات السنة (.ics)</span>
            </button>
          </div>
        </div>

        {/* Lead Days Selector */}
        {alertSettings.enabled && (
          <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs font-semibold text-stone-600 dark:text-stone-300">
              موعد بدء التنبيه قبل المناسبة:
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl overflow-x-auto max-w-full">
              {(
                [
                  { days: 0 as AlertLeadDays, label: 'في يوم المناسبة' },
                  { days: 1 as AlertLeadDays, label: 'قبل يوم واحد' },
                  { days: 3 as AlertLeadDays, label: 'قبل 3 أيام' },
                  { days: 7 as AlertLeadDays, label: 'قبل أسبوع' },
                ]
              ).map((opt) => (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() =>
                    onUpdateAlertSettings({
                      ...alertSettings,
                      leadDays: opt.days,
                    })
                  }
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    alertSettings.leadDays === opt.days
                      ? 'bg-white dark:bg-stone-900 text-emerald-800 dark:text-emerald-400 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {testAlertNotice && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-200">
            {testAlertNotice}
          </div>
        )}
      </section>

      {/* Controls: Year Switcher + Sub-View Tabs + Category Filter */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Sub-view Switcher */}
          <div className="inline-flex items-center gap-1 p-1 bg-stone-200/70 dark:bg-stone-800/80 rounded-xl">
            <button
              type="button"
              onClick={() => setSubView('occasions')}
              className={`min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                subView === 'occasions'
                  ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              الأعياد والمناسبات
            </button>
            <button
              type="button"
              onClick={() => setSubView('ramadan_days')}
              className={`min-h-[40px] px-4 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                subView === 'ramadan_days'
                  ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                  : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
              }`}
            >
              <MoonStar className="w-3.5 h-3.5" />
              <span>جدول أيام رمضان ({ramadanLength} يوماً)</span>
            </button>
          </div>

          {subView === 'occasions' && (
            <div className="inline-flex items-center gap-1 p-1 bg-stone-200/70 dark:bg-stone-800/80 rounded-xl overflow-x-auto">
              {[
                { id: 'all' as const, label: 'الكل' },
                { id: 'eid' as const, label: 'الأعياد' },
                { id: 'ramadan' as const, label: 'رمضان' },
                { id: 'season' as const, label: 'مناسبات السنة' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`min-h-[38px] px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    categoryFilter === tab.id
                      ? 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-sm'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Hijri Year Stepper */}
        <div className="inline-flex items-center justify-between sm:justify-start gap-2 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl px-2 py-1.5 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setSelectedHijriYear((y) => Math.max(1440, y - 1))}
            aria-label="السنة الهجرية السابقة"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="px-2 text-center">
            <div className="text-sm font-bold text-stone-900 dark:text-stone-100 tabular-nums">
              {selectedHijriYear} هـ{' '}
              {selectedHijriYear === today.hijriYear && (
                <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-400">
                  (الحالي)
                </span>
              )}
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400 tabular-nums">
              {gregorianYearSpan}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSelectedHijriYear((y) => Math.min(1460, y + 1))}
            aria-label="السنة الهجرية التالية"
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Main Content Area */}
      {subView === 'occasions' ? (
        <section className="space-y-4">
          {filteredOccasions.map((item) => {
            const isPast = item.daysDiff < 0;
            const isToday = item.daysDiff === 0;
            const isSoon = item.daysDiff > 0 && item.daysDiff <= 30;
            const isSaved = savedIcsId === item.id;

            return (
              <article
                key={item.id}
                className={`bg-white dark:bg-stone-900 border rounded-2xl p-5 sm:p-6 transition-colors ${
                  isToday
                    ? 'border-emerald-600 dark:border-emerald-500 ring-1 ring-emerald-600/20'
                    : isSoon
                      ? 'border-emerald-300 dark:border-emerald-800'
                      : 'border-stone-200 dark:border-stone-800'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                          {item.title}
                        </h3>
                        <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums ${
                          isToday
                            ? 'text-emerald-800 dark:text-emerald-300'
                            : isPast
                              ? 'text-stone-400 dark:text-stone-500'
                              : isSoon
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-emerald-800 dark:text-emerald-400'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>{formatCountdownArabic(item.daysDiff)}</span>
                      </span>
                    </div>

                    {/* Dual Date Columns */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-800">
                        <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                          التاريخ الهجري
                        </div>
                        <div className="text-sm font-bold text-stone-900 dark:text-stone-100 mt-0.5 tabular-nums">
                          {item.hijriRangeLabel || item.hijriLabel}
                        </div>
                      </div>

                      <div className="px-3.5 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-100 dark:border-stone-800">
                        <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                          التاريخ الميلادي
                        </div>
                        <div className="text-sm font-bold text-stone-900 dark:text-stone-100 mt-0.5 tabular-nums">
                          {item.gregorianLabel}
                          {item.gregorianEndLabel ? ` — ${item.gregorianEndLabel}` : ''}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                      <span className="font-bold text-emerald-800 dark:text-emerald-400">
                        صلة الرحم:{' '}
                      </span>
                      {item.kinshipTip}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-stretch gap-2 shrink-0 lg:min-w-[180px]">
                    <button
                      type="button"
                      onClick={() => onOpenGreetings(item.greetingCategory)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>رسائل التهنئة</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleOccasionMute(item.id)}
                      className={`min-h-[42px] px-4 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                        alertSettings.enabled &&
                        !alertSettings.mutedKeys.includes(getOccasionBaseKey(item.id))
                          ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-300'
                          : 'border-stone-200 dark:border-stone-700 text-stone-500 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
                      }`}
                    >
                      {alertSettings.enabled &&
                      !alertSettings.mutedKeys.includes(getOccasionBaseKey(item.id)) ? (
                        <>
                          <Bell className="w-4 h-4" />
                          <span>التنبيه مفعّل</span>
                        </>
                      ) : (
                        <>
                          <BellOff className="w-4 h-4" />
                          <span>التنبيه متوقف</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleExportIcs(item)}
                      className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      {isSaved ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                          <span>تم تنزيل التذكير</span>
                        </>
                      ) : (
                        <>
                          <CalendarPlus className="w-4 h-4" />
                          <span>حفظ بالتقويم (.ics)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                الجدول الزمني لأيام شهر رمضان {selectedHijriYear} هـ
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                كل يوم من رمضان بالتاريخ الهجري والميلادي مع خطة عملية يومية لصلة الرحم.
              </p>
            </div>
            {ramadanStartOccasion && (
              <button
                type="button"
                onClick={() => handleExportIcs(ramadanStartOccasion)}
                className="min-h-[42px] px-4 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto whitespace-nowrap"
              >
                <CalendarPlus className="w-4 h-4 text-emerald-800 dark:text-emerald-400" />
                <span>
                  {savedIcsId === ramadanStartOccasion.id
                    ? 'تم تنزيل تذكير رمضان'
                    : 'حفظ موعد رمضان بالتقويم'}
                </span>
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-semibold text-stone-500 dark:text-stone-400">
                  <th className="py-3.5 px-4 whitespace-nowrap">اليوم الهجري</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">اليوم</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">التاريخ الميلادي</th>
                  <th className="py-3.5 px-4 min-w-[260px]">مقترح صلة الرحم اليومي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800 text-sm">
                {ramadanDays.map((entry) => (
                  <tr
                    key={entry.dayNumber}
                    className={
                      entry.isToday
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/40'
                        : entry.isLastTen
                          ? 'bg-amber-50/40 dark:bg-amber-950/15'
                          : 'hover:bg-stone-50/70 dark:hover:bg-stone-800/30'
                    }
                  >
                    <td className="py-3 px-4 font-bold text-stone-900 dark:text-stone-100 whitespace-nowrap tabular-nums">
                      <span>{entry.hijriLabel}</span>
                      {entry.isOddLastTen && (
                        <span className="mr-2 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                          (وتر العشر)
                        </span>
                      )}
                      {entry.isToday && (
                        <span className="mr-2 text-[11px] font-semibold text-emerald-800 dark:text-emerald-400">
                          (اليوم)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-stone-600 dark:text-stone-300 whitespace-nowrap">
                      {entry.weekdayLabel}
                    </td>
                    <td className="py-3 px-4 font-medium text-stone-800 dark:text-stone-200 whitespace-nowrap tabular-nums">
                      {entry.gregorianLabel}
                    </td>
                    <td className="py-3 px-4 text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                      {entry.kinshipPrompt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
