import {
  ContactType,
  LastContactType,
  RelativeRecord,
  RelativeStatusInfo,
} from '../types';

// Exact schema limits synchronized with firebase-blueprint.json & firestore.rules
export const SCHEMA_LIMITS = {
  ID_MAX: 128,
  DISPLAY_NAME_MIN: 1,
  DISPLAY_NAME_MAX: 80,
  GROUP_NAME_MIN: 2,
  GROUP_NAME_MAX: 80,
  INVITE_CODE_MIN: 4,
  INVITE_CODE_MAX: 20,
  RELATIVE_NAME_MAX: 80,
  RELATION_MAX: 40,
  PHONE_MAX: 30,
  NOTES_MAX: 400,
  LOG_NOTE_MAX: 300,
  FREQ_MIN: 1,
  FREQ_MAX: 365,
} as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const INVITE_CODE_PATTERN = /^[A-Z0-9-]+$/;

export function generateSafeId(prefix = 'id'): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}_${randomPart}`.slice(0, SCHEMA_LIMITS.ID_MAX);
}

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `FAM-${suffix}`;
}

export function clampText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function sanitizePhone(phone: string): string {
  return phone.replace(/[^\d+\s()-]/g, '').trim().slice(0, SCHEMA_LIMITS.PHONE_MAX);
}

export function formatWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  if (!digits) return '';
  if (digits.startsWith('+')) return digits.slice(1);
  if (digits.startsWith('00')) return digits.slice(2);
  return digits;
}

export function clampFrequencyDays(days: number): number {
  if (!Number.isFinite(days)) return 7;
  return Math.min(SCHEMA_LIMITS.FREQ_MAX, Math.max(SCHEMA_LIMITS.FREQ_MIN, Math.round(days)));
}

export function sanitizeRelativeInput(input: {
  name: string;
  relation: string;
  phone: string;
  frequencyDays: number;
  notes: string;
}): {
  name: string;
  relation: string;
  phone: string;
  frequencyDays: number;
  notes: string;
} {
  return {
    name: clampText(input.name, SCHEMA_LIMITS.RELATIVE_NAME_MAX),
    relation: clampText(input.relation, SCHEMA_LIMITS.RELATION_MAX),
    phone: sanitizePhone(input.phone),
    frequencyDays: clampFrequencyDays(input.frequencyDays),
    notes: clampText(input.notes, SCHEMA_LIMITS.NOTES_MAX),
  };
}

export const DAY_MS = 24 * 60 * 60 * 1000;

export function getRelativeStatus(
  relative: RelativeRecord,
  nowMs: number = Date.now()
): RelativeStatusInfo {
  const freq = Math.max(1, relative.frequencyDays || 7);
  if (!relative.lastContactAt || relative.lastContactAt <= 0) {
    return {
      status: 'due_today',
      label: 'مستحق للتواصل',
      daysSinceLast: 0,
      daysUntilDue: 0,
      nextDueAt: nowMs,
    };
  }

  const nextDueAt = relative.lastContactAt + freq * DAY_MS;
  const diffMs = nextDueAt - nowMs;
  const daysUntilDue = Math.ceil(diffMs / DAY_MS);
  const daysSinceLast = Math.max(0, Math.floor((nowMs - relative.lastContactAt) / DAY_MS));

  if (daysUntilDue < 0) {
    return {
      status: 'overdue',
      label: `متأخر ${Math.abs(daysUntilDue)} ${Math.abs(daysUntilDue) === 1 ? 'يوم' : 'أيام'}`,
      daysSinceLast,
      daysUntilDue,
      nextDueAt,
    };
  }

  if (daysUntilDue === 0) {
    return {
      status: 'due_today',
      label: 'مستحق اليوم',
      daysSinceLast,
      daysUntilDue: 0,
      nextDueAt,
    };
  }

  if (daysUntilDue <= 2) {
    return {
      status: 'upcoming',
      label: daysUntilDue === 1 ? 'موعده غداً' : 'موعده خلال يومين',
      daysSinceLast,
      daysUntilDue,
      nextDueAt,
    };
  }

  return {
    status: 'connected',
    label: `الموعد القادم بعد ${daysUntilDue} ${daysUntilDue <= 10 ? 'أيام' : 'يوماً'}`,
    daysSinceLast,
    daysUntilDue,
    nextDueAt,
  };
}

export function formatRelativeTimeArabic(timestampMs: number, nowMs: number = Date.now()): string {
  if (!timestampMs || timestampMs <= 0) {
    return 'لم يُسجّل تواصل بعد';
  }

  const diffSec = Math.max(0, Math.floor((nowMs - timestampMs) / 1000));
  if (diffSec < 60) return 'منذ لحظات';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    if (diffMin === 1) return 'منذ دقيقة';
    if (diffMin === 2) return 'منذ دقيقتين';
    return diffMin <= 10 ? `منذ ${diffMin} دقائق` : `منذ ${diffMin} دقيقة`;
  }
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    if (diffHours === 1) return 'منذ ساعة';
    if (diffHours === 2) return 'منذ ساعتين';
    return diffHours <= 10 ? `منذ ${diffHours} ساعات` : `منذ ${diffHours} ساعة`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'منذ يوم واحد';
  if (diffDays === 2) return 'منذ يومين';
  if (diffDays <= 10) return `منذ ${diffDays} أيام`;
  if (diffDays < 30) return `منذ ${diffDays} يوماً`;

  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(timestampMs));
}

export function getContactTypeLabel(type: LastContactType | ContactType): string {
  switch (type) {
    case 'call':
      return 'مكالمة هاتفية';
    case 'visit':
      return 'زيارة عائلية';
    case 'message':
      return 'رسالة اطمئنان';
    case 'gift':
      return 'هدية أو صلة';
    default:
      return 'لم يُسجّل بعد';
  }
}

export function getFrequencyLabel(days: number): string {
  if (days === 1) return 'يومياً';
  if (days === 2) return 'كل يومين';
  if (days === 3) return 'كل ٣ أيام';
  if (days === 7) return 'أسبوعياً';
  if (days === 14) return 'كل أسبوعين';
  if (days === 30) return 'شهرياً';
  return `كل ${days} يوماً`;
}

export const RELATION_PRESETS = [
  'الأم',
  'الأب',
  'الأخ',
  'الأخت',
  'الجد',
  'الجدة',
  'العم',
  'العمة',
  'الخال',
  'الخالة',
  'الابن',
  'الابنة',
  'ابن العم / الخال',
  'صهر / رحم',
] as const;

export const FREQUENCY_PRESETS = [
  { days: 1, label: 'يومياً' },
  { days: 3, label: 'كل ٣ أيام' },
  { days: 7, label: 'أسبوعياً' },
  { days: 14, label: 'كل أسبوعين' },
  { days: 30, label: 'شهرياً' },
] as const;
