import {
  IslamicOccasion,
  formatCountdownArabic,
  getIslamicOccasionsForYear,
  getTodayDualDates,
} from './islamicCalendar';

export type AlertLeadDays = 0 | 1 | 3 | 7;

export interface OccasionAlertSettings {
  enabled: boolean;
  leadDays: AlertLeadDays;
  mutedKeys: string[];
  dismissedOccurrenceIds: string[];
}

const SETTINGS_STORAGE_KEY = 'silat_occasion_alerts_v1';
const SENT_BROWSER_ALERTS_KEY = 'silat_sent_occasion_notifications_v1';

const DEFAULT_SETTINGS: OccasionAlertSettings = {
  enabled: true,
  leadDays: 3,
  mutedKeys: [],
  dismissedOccurrenceIds: [],
};

export function getOccasionBaseKey(occasionId: string): string {
  return occasionId.replace(/-\d+$/, '');
}

export function loadOccasionAlertSettings(): OccasionAlertSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<OccasionAlertSettings>;
    const leadDays =
      parsed.leadDays === 0 ||
      parsed.leadDays === 1 ||
      parsed.leadDays === 3 ||
      parsed.leadDays === 7
        ? parsed.leadDays
        : 3;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      leadDays,
      mutedKeys: Array.isArray(parsed.mutedKeys) ? parsed.mutedKeys.map(String) : [],
      dismissedOccurrenceIds: Array.isArray(parsed.dismissedOccurrenceIds)
        ? parsed.dismissedOccurrenceIds.map(String)
        : [],
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveOccasionAlertSettings(settings: OccasionAlertSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function getActiveOccasionAlerts(
  settings: OccasionAlertSettings,
  now: Date = new Date()
): IslamicOccasion[] {
  if (!settings.enabled) return [];

  const { hijriYear } = getTodayDualDates(now);
  const all = [
    ...getIslamicOccasionsForYear(hijriYear, now),
    ...getIslamicOccasionsForYear(hijriYear + 1, now),
  ];

  const seen = new Set<string>();
  return all
    .filter((occ) => {
      if (seen.has(occ.id)) return false;
      seen.add(occ.id);
      if (occ.daysDiff < 0 || occ.daysDiff > settings.leadDays) return false;
      const baseKey = getOccasionBaseKey(occ.id);
      if (settings.mutedKeys.includes(baseKey)) return false;
      return true;
    })
    .sort((a, b) => a.daysDiff - b.daysDiff);
}

export function getVisibleBannerAlerts(
  settings: OccasionAlertSettings,
  now: Date = new Date()
): IslamicOccasion[] {
  return getActiveOccasionAlerts(settings, now).filter(
    (occ) => !settings.dismissedOccurrenceIds.includes(occ.id)
  );
}

export function markBrowserOccasionNotifiedToday(occasionId: string, now: Date = new Date()): boolean {
  const dayKey = now.toISOString().slice(0, 10);
  const compositeKey = `${occasionId}_${dayKey}`;
  try {
    const raw = localStorage.getItem(SENT_BROWSER_ALERTS_KEY);
    const map: Record<string, boolean> = raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    if (map[compositeKey]) return false;
    map[compositeKey] = true;

    // Keep only recent keys (last 30 entries)
    const keys = Object.keys(map);
    if (keys.length > 30) {
      for (const oldKey of keys.slice(0, keys.length - 30)) {
        delete map[oldKey];
      }
    }
    localStorage.setItem(SENT_BROWSER_ALERTS_KEY, JSON.stringify(map));
    return true;
  } catch {
    return true;
  }
}

export function formatOccasionNotificationText(occ: IslamicOccasion): {
  title: string;
  body: string;
} {
  const whenText = formatCountdownArabic(occ.daysDiff);
  return {
    title: `${occ.title} — ${whenText}`,
    body: `${occ.hijriLabel} (${occ.gregorianLabel}). ${occ.kinshipTip}`,
  };
}

export function downloadAllOccasionsIcs(
  occasions: IslamicOccasion[],
  leadDays: AlertLeadDays,
  hijriYear: number
): void {
  const pad = (n: number) => String(n).padStart(2, '0');
  const formatIcsDate = (date: Date) =>
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}`;

  const stamp = `${formatIcsDate(new Date())}T080000Z`;
  const events = occasions.map((occasion) => {
    const startStr = formatIcsDate(occasion.gregorianDate);
    const endTarget = occasion.gregorianEndDate || occasion.gregorianDate;
    const exclusiveEnd = new Date(endTarget.getTime() + 86400000);
    const endStr = formatIcsDate(exclusiveEnd);
    const summary = `${occasion.title} (${occasion.hijriLabel})`;
    const description = `${occasion.subtitle}\\nصلة الرحم: ${occasion.kinshipTip}`;

    const alarms = [
      'BEGIN:VALARM',
      'TRIGGER:PT9H',
      'ACTION:DISPLAY',
      `DESCRIPTION:اليوم: ${occasion.title}`,
      'END:VALARM',
    ];

    if (leadDays > 0) {
      alarms.push(
        'BEGIN:VALARM',
        `TRIGGER:-P${leadDays}D`,
        'ACTION:DISPLAY',
        `DESCRIPTION:تذكير قبل ${occasion.title}`,
        'END:VALARM'
      );
    }

    return [
      'BEGIN:VEVENT',
      `UID:${occasion.id}@mishkat.ma`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${startStr}`,
      `DTEND;VALUE=DATE:${endStr}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${description}`,
      ...alarms,
      'END:VEVENT',
    ].join('\r\n');
  });

  const calendar = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MISHKAT//Islamic Occasions Alerts//AR',
    'CALSCALE:GREGORIAN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([calendar], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `mishkat-occasions-${hijriYear}AH.ics`;
  link.click();
  URL.revokeObjectURL(url);
}
