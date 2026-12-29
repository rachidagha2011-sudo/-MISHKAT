import {
  ADHAN_TRACKS,
  DEFAULT_ADHAN_ID,
  DEFAULT_FAJR_ADHAN_ID,
} from '../data/adhanLibrary';
import {
  getHijriPartsFromUtcDate,
  getIslamicOccasionsForYear,
  getLocalMidnightUtcNoon,
} from './islamicCalendar';
import {
  CALCULATION_METHODS,
  calculatePrayerTimes,
  CalculationMethodId,
  CITY_PRESETS,
  PrayerKey,
} from './qiblaAndTimes';

export type AlertPrayerKey = Exclude<PrayerKey, 'sunrise'>;
export type PrayerSoundMode = 'adhan' | 'chime' | 'silent';

export interface RemindersPrefs {
  enabled: boolean;
  soundChime: boolean;
  prayerSoundMode: PrayerSoundMode;
  adhanVoiceId: string;
  fajrAdhanVoiceId: string;
  prayerLeadMinutes: 0 | 5 | 10 | 15;
  prayers: Record<AlertPrayerKey, boolean>;
  morningAdhkar: { enabled: boolean; time: string };
  eveningAdhkar: { enabled: boolean; time: string };
  fridayKahf: { enabled: boolean; time: string };
  whiteDays: boolean;
  occasions: boolean;
}

export interface ActiveReminderAlert {
  id: string;
  category: 'prayer' | 'adhkar' | 'friday' | 'fasting' | 'occasion' | 'test';
  prayerKey?: AlertPrayerKey;
  title: string;
  body: string;
  createdAt: number;
}

const REMINDERS_STORAGE_KEY = 'mishkat_reminders_v1';
const FIRED_ALERTS_KEY = 'mishkat_reminders_fired_v1';
const TIME_QIBLA_PREFS_KEY = 'mishkat_time_qibla_prefs_v1';

export const DEFAULT_REMINDERS_PREFS: RemindersPrefs = {
  enabled: true,
  soundChime: true,
  prayerSoundMode: 'adhan',
  adhanVoiceId: DEFAULT_ADHAN_ID,
  fajrAdhanVoiceId: DEFAULT_FAJR_ADHAN_ID,
  prayerLeadMinutes: 0,
  prayers: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  morningAdhkar: { enabled: true, time: '06:00' },
  eveningAdhkar: { enabled: true, time: '17:30' },
  fridayKahf: { enabled: true, time: '10:00' },
  whiteDays: true,
  occasions: true,
};

export function loadRemindersPrefs(): RemindersPrefs {
  try {
    const raw = localStorage.getItem(REMINDERS_STORAGE_KEY);
    if (!raw) return DEFAULT_REMINDERS_PREFS;
    const parsed = JSON.parse(raw) as Partial<RemindersPrefs>;
    const lead = parsed.prayerLeadMinutes;
    const soundMode: PrayerSoundMode =
      parsed.prayerSoundMode === 'chime' || parsed.prayerSoundMode === 'silent'
        ? parsed.prayerSoundMode
        : 'adhan';
    const adhanVoiceId =
      typeof parsed.adhanVoiceId === 'string' &&
      ADHAN_TRACKS.some((t) => t.id === parsed.adhanVoiceId && !t.isFajr)
        ? parsed.adhanVoiceId
        : DEFAULT_ADHAN_ID;
    const fajrAdhanVoiceId =
      typeof parsed.fajrAdhanVoiceId === 'string' &&
      ADHAN_TRACKS.some((t) => t.id === parsed.fajrAdhanVoiceId && Boolean(t.isFajr))
        ? parsed.fajrAdhanVoiceId
        : DEFAULT_FAJR_ADHAN_ID;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      soundChime: typeof parsed.soundChime === 'boolean' ? parsed.soundChime : true,
      prayerSoundMode: soundMode,
      adhanVoiceId,
      fajrAdhanVoiceId,
      prayerLeadMinutes: lead === 5 || lead === 10 || lead === 15 ? lead : 0,
      prayers: {
        fajr: parsed.prayers?.fajr ?? true,
        dhuhr: parsed.prayers?.dhuhr ?? true,
        asr: parsed.prayers?.asr ?? true,
        maghrib: parsed.prayers?.maghrib ?? true,
        isha: parsed.prayers?.isha ?? true,
      },
      morningAdhkar: {
        enabled: parsed.morningAdhkar?.enabled ?? true,
        time:
          typeof parsed.morningAdhkar?.time === 'string' && /^\d{2}:\d{2}$/.test(parsed.morningAdhkar.time)
            ? parsed.morningAdhkar.time
            : '06:00',
      },
      eveningAdhkar: {
        enabled: parsed.eveningAdhkar?.enabled ?? true,
        time:
          typeof parsed.eveningAdhkar?.time === 'string' && /^\d{2}:\d{2}$/.test(parsed.eveningAdhkar.time)
            ? parsed.eveningAdhkar.time
            : '17:30',
      },
      fridayKahf: {
        enabled: parsed.fridayKahf?.enabled ?? true,
        time:
          typeof parsed.fridayKahf?.time === 'string' && /^\d{2}:\d{2}$/.test(parsed.fridayKahf.time)
            ? parsed.fridayKahf.time
            : '10:00',
      },
      whiteDays: typeof parsed.whiteDays === 'boolean' ? parsed.whiteDays : true,
      occasions: typeof parsed.occasions === 'boolean' ? parsed.occasions : true,
    };
  } catch {
    return DEFAULT_REMINDERS_PREFS;
  }
}

export function saveRemindersPrefs(prefs: RemindersPrefs): void {
  try {
    localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

function getTodayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function loadFiredIds(todayKey: string): Set<string> {
  try {
    const raw = localStorage.getItem(FIRED_ALERTS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as { date?: string; ids?: string[] };
    if (parsed.date !== todayKey || !Array.isArray(parsed.ids)) return new Set();
    return new Set(parsed.ids);
  } catch {
    return new Set();
  }
}

function markFiredId(todayKey: string, id: string): void {
  try {
    const set = loadFiredIds(todayKey);
    set.add(id);
    localStorage.setItem(FIRED_ALERTS_KEY, JSON.stringify({ date: todayKey, ids: Array.from(set) }));
  } catch {
    // ignore
  }
}

function getConfiguredLocation(): {
  lat: number;
  lng: number;
  methodId: CalculationMethodId;
  hijriAdjust: number;
} {
  try {
    const raw = localStorage.getItem(TIME_QIBLA_PREFS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as {
        cityId?: string;
        customCoords?: { lat?: number; lng?: number } | null;
        methodId?: string;
        hijriAdjust?: number;
      };
      const methodId: CalculationMethodId =
        p.methodId && CALCULATION_METHODS.some((m) => m.id === p.methodId)
          ? (p.methodId as CalculationMethodId)
          : 'maghreb';
      const hijriAdjust =
        typeof p.hijriAdjust === 'number' ? Math.max(-2, Math.min(2, Math.round(p.hijriAdjust))) : 0;

      if (p.customCoords && typeof p.customCoords.lat === 'number' && typeof p.customCoords.lng === 'number') {
        return { lat: p.customCoords.lat, lng: p.customCoords.lng, methodId, hijriAdjust };
      }
      const city = CITY_PRESETS.find((c) => c.id === p.cityId) || CITY_PRESETS[2];
      return { lat: city.lat, lng: city.lng, methodId, hijriAdjust };
    }
  } catch {
    // fallback below
  }
  const fallback = CITY_PRESETS[2]; // Algiers
  return { lat: fallback.lat, lng: fallback.lng, methodId: 'maghreb', hijriAdjust: 0 };
}

/** Plays a calm 3-note Islamic-inspired chime synthesized via Web Audio API. */
export function playGentleChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 soft triad
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.16;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.15);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => undefined);
    }, 2000);
  } catch {
    // audio context may be blocked before user gesture
  }
}

export function sendBrowserNotification(title: string, body: string): void {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  try {
    new Notification(title, {
      body,
      icon: '/mishkat-logo.png',
      badge: '/mishkat-logo.png',
      tag: `mishkat-${Date.now()}`,
    });
  } catch {
    // browsers inside sandboxed iframes may throw even when granted
  }
}

const PRAYER_ALERT_TEXT: Record<
  AlertPrayerKey,
  { ar: string; fr: string; en: string }
> = {
  fajr: { ar: 'صلاة الفجر', fr: 'Prière du Fajr', en: 'Fajr Prayer' },
  dhuhr: { ar: 'صلاة الظهر', fr: 'Prière du Dhouhr', en: 'Dhuhr Prayer' },
  asr: { ar: 'صلاة العصر', fr: 'Prière de l’Asr', en: 'Asr Prayer' },
  maghrib: { ar: 'صلاة المغرب', fr: 'Prière du Maghrib', en: 'Maghrib Prayer' },
  isha: { ar: 'صلاة العشاء', fr: 'Prière de l’Isha', en: 'Isha Prayer' },
};

function matchesTimeWindow(now: Date, hhmm: string): boolean {
  const [hh, mm] = hhmm.split(':').map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return false;
  return now.getHours() === hh && now.getMinutes() === mm;
}

/**
 * Checks whether any configured Mishkat reminder is due right now.
 * Returns at most one new alert per check and marks it fired for today.
 */
export function checkDueReminder(
  prefs: RemindersPrefs,
  lang: 'ar' | 'fr' | 'en',
  now: Date = new Date()
): ActiveReminderAlert | null {
  if (!prefs.enabled) return null;

  const todayKey = getTodayKey(now);
  const fired = loadFiredIds(todayKey);
  const loc = getConfiguredLocation();

  // 1. Check prayer time alerts
  const times = calculatePrayerTimes(now, loc.lat, loc.lng, loc.methodId);
  const prayerOrder: AlertPrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  for (const key of prayerOrder) {
    if (!prefs.prayers[key]) continue;
    const targetMs = times[key].getTime() - prefs.prayerLeadMinutes * 60000;
    const diffMs = now.getTime() - targetMs;
    const id = `prayer-${key}-${prefs.prayerLeadMinutes}`;
    if (diffMs >= 0 && diffMs < 60000 && !fired.has(id)) {
      markFiredId(todayKey, id);
      const name = PRAYER_ALERT_TEXT[key][lang];
      const lead = prefs.prayerLeadMinutes;
      const title =
        lang === 'ar'
          ? lead > 0
            ? `اقترب وقت ${name}`
            : `حان وقت ${name}`
          : lang === 'fr'
          ? lead > 0
            ? `${name} approche`
            : `C’est l’heure de ${name}`
          : lead > 0
          ? `${name} is approaching`
          : `Time for ${name}`;
      const body =
        lang === 'ar'
          ? lead > 0
            ? `تبقّى ${lead} دقائق على أذان ${name}. استعد للوضوء والخشوع.`
            : `الله أكبر — حان الآن موعد ${name} حسب مدينتك.`
          : lang === 'fr'
          ? lead > 0
            ? `Il reste ${lead} min avant ${name}. Préparez-vous avec sérénité.`
            : `Il est temps d’accomplir ${name}.`
          : lead > 0
          ? `${lead} minutes until ${name}. Prepare calmly for prayer.`
          : `It is now time for ${name}.`;
      return { id, category: 'prayer', prayerKey: key, title, body, createdAt: Date.now() };
    }
  }

  // 2. Morning Adhkar
  if (prefs.morningAdhkar.enabled && matchesTimeWindow(now, prefs.morningAdhkar.time)) {
    const id = 'adhkar-morning';
    if (!fired.has(id)) {
      markFiredId(todayKey, id);
      return {
        id,
        category: 'adhkar',
        title: lang === 'ar' ? 'تذكير أذكار الصباح' : lang === 'fr' ? 'Rappel : Adhkar du matin' : 'Morning Adhkar Reminder',
        body:
          lang === 'ar'
            ? 'ابدأ يومك بذكر الله وآية الكرسي والمعوذات لسكينة القلب وحفظ الله.'
            : lang === 'fr'
            ? 'Commencez la journée par le rappel d’Allah pour la sérénité et la protection.'
            : 'Begin your day with morning remembrance for peace and protection.',
        createdAt: Date.now(),
      };
    }
  }

  // 3. Evening Adhkar
  if (prefs.eveningAdhkar.enabled && matchesTimeWindow(now, prefs.eveningAdhkar.time)) {
    const id = 'adhkar-evening';
    if (!fired.has(id)) {
      markFiredId(todayKey, id);
      return {
        id,
        category: 'adhkar',
        title: lang === 'ar' ? 'تذكير أذكار المساء' : lang === 'fr' ? 'Rappel : Adhkar du soir' : 'Evening Adhkar Reminder',
        body:
          lang === 'ar'
            ? 'حصّن نفسك وأهلك بأذكار المساء وسورة الإخلاص والمعوذتين.'
            : lang === 'fr'
            ? 'Protégez-vous ainsi que vos proches par les invocations du soir.'
            : 'Recite your evening adhkar for tranquility and blessings.',
        createdAt: Date.now(),
      };
    }
  }

  // 4. Friday Reminder (Surah Al-Kahf & Salawat)
  if (
    prefs.fridayKahf.enabled &&
    now.getDay() === 5 &&
    matchesTimeWindow(now, prefs.fridayKahf.time)
  ) {
    const id = 'friday-kahf';
    if (!fired.has(id)) {
      markFiredId(todayKey, id);
      return {
        id,
        category: 'friday',
        title: lang === 'ar' ? 'نور يوم الجمعة' : lang === 'fr' ? 'Lumière du vendredi' : 'Blessed Friday Reminder',
        body:
          lang === 'ar'
            ? 'لا تنسَ قراءة سورة الكهف والإكثار من الصلاة على النبي ﷺ وتحري ساعة الاستجابة.'
            : lang === 'fr'
            ? 'Pensez à réciter la sourate Al-Kahf et à multiplier les prières sur le Prophète ﷺ.'
            : 'Remember to read Surah Al-Kahf and send abundant blessings upon the Prophet ﷺ.',
        createdAt: Date.now(),
      };
    }
  }

  // 5. White Days (Hijri 12 evening or 13/14/15 morning at 09:00..21:00 once per day)
  if (prefs.whiteDays && now.getHours() >= 9 && now.getHours() <= 21) {
    const adjusted = new Date(getLocalMidnightUtcNoon(now).getTime() + loc.hijriAdjust * 86400000);
    const hijri = getHijriPartsFromUtcDate(adjusted);
    if (hijri.day === 12 || hijri.day === 13 || hijri.day === 14 || hijri.day === 15) {
      const id = `white-day-${hijri.day}`;
      if (!fired.has(id)) {
        markFiredId(todayKey, id);
        return {
          id,
          category: 'fasting',
          title:
            lang === 'ar'
              ? hijri.day === 12
                ? 'غداً بداية الأيام البيض'
                : `اليوم ${hijri.day} من الأيام البيض`
              : lang === 'fr'
              ? hijri.day === 12
                ? 'Demain débutent les Jours Blancs'
                : `Jour blanc (${hijri.day})`
              : hijri.day === 12
              ? 'White Days start tomorrow'
              : `White Day (${hijri.day} Hijri)`,
          body:
            lang === 'ar'
              ? 'يُستحب صيام الأيام البيض (13 و14 و15) من كل شهر هجري.'
              : lang === 'fr'
              ? 'Il est recommandé de jeûner les 13, 14 et 15 du mois hégirien.'
              : 'Fasting the 13th, 14th, and 15th of the Hijri month is a blessed Sunnah.',
          createdAt: Date.now(),
        };
      }
    }
  }

  // 6. Major Islamic Occasions (day before or same day)
  if (prefs.occasions && now.getHours() >= 8 && now.getHours() <= 21) {
    const adjusted = new Date(getLocalMidnightUtcNoon(now).getTime() + loc.hijriAdjust * 86400000);
    const hijri = getHijriPartsFromUtcDate(adjusted);
    const occasions = [
      ...getIslamicOccasionsForYear(hijri.year, now),
      ...getIslamicOccasionsForYear(hijri.year + 1, now),
    ];
    for (const occ of occasions) {
      const adjDiff = occ.daysDiff - loc.hijriAdjust;
      if (adjDiff === 0 || adjDiff === 1) {
        const id = `occ-${occ.id}-${adjDiff}`;
        if (!fired.has(id)) {
          markFiredId(todayKey, id);
          return {
            id,
            category: 'occasion',
            title:
              lang === 'ar'
                ? adjDiff === 0
                  ? `اليوم: ${occ.title}`
                  : `غداً: ${occ.title}`
                : occ.title,
            body: occ.subtitle,
            createdAt: Date.now(),
          };
        }
      }
    }
  }

  return null;
}
