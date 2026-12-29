export type CalculationMethodId = 'umm_al_qura' | 'mwl' | 'egypt' | 'maghreb' | 'isna';

export interface CityPreset {
  id: string;
  name: { ar: string; fr: string; en: string };
  country: { ar: string; fr: string; en: string };
  lat: number;
  lng: number;
  defaultMethod: CalculationMethodId;
}

export interface CalculationMethodSpec {
  id: CalculationMethodId;
  name: { ar: string; fr: string; en: string };
  fajrAngle: number;
  ishaAngle?: number;
  ishaOffsetMinutes?: number;
}

export interface PrayerTimesResult {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

export type PrayerKey = keyof PrayerTimesResult;

export const KAABA_LAT = 21.422487;
export const KAABA_LNG = 39.826206;

export const CALCULATION_METHODS: CalculationMethodSpec[] = [
  {
    id: 'umm_al_qura',
    name: { ar: 'أم القرى (مكة المكرمة)', fr: 'Umm al-Qura (La Mecque)', en: 'Umm al-Qura (Makkah)' },
    fajrAngle: 18.5,
    ishaOffsetMinutes: 90,
  },
  {
    id: 'mwl',
    name: { ar: 'رابطة العالم الإسلامي', fr: 'Ligue islamique mondiale', en: 'Muslim World League' },
    fajrAngle: 18,
    ishaAngle: 17,
  },
  {
    id: 'maghreb',
    name: { ar: 'الجزائر / المغرب العربي', fr: 'Algérie / Maghreb', en: 'Algeria / Maghreb' },
    fajrAngle: 18,
    ishaAngle: 17,
  },
  {
    id: 'egypt',
    name: { ar: 'الهيئة المصرية للمساحة', fr: 'Autorité égyptienne', en: 'Egyptian General Authority' },
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
  {
    id: 'isna',
    name: { ar: 'أمريكا الشمالية (ISNA)', fr: 'ISNA (Amérique du Nord)', en: 'ISNA (North America)' },
    fajrAngle: 15,
    ishaAngle: 15,
  },
];

export const CITY_PRESETS: CityPreset[] = [
  { id: 'makkah', name: { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Makkah' }, country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' }, lat: 21.4225, lng: 39.8262, defaultMethod: 'umm_al_qura' },
  { id: 'madinah', name: { ar: 'المدينة المنورة', fr: 'Médine', en: 'Madinah' }, country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' }, lat: 24.4672, lng: 39.6112, defaultMethod: 'umm_al_qura' },
  { id: 'algiers', name: { ar: 'الجزائر العاصمة', fr: 'Alger', en: 'Algiers' }, country: { ar: 'الجزائر', fr: 'Algérie', en: 'Algeria' }, lat: 36.7538, lng: 3.0588, defaultMethod: 'maghreb' },
  { id: 'oran', name: { ar: 'وهران', fr: 'Oran', en: 'Oran' }, country: { ar: 'الجزائر', fr: 'Algérie', en: 'Algeria' }, lat: 35.6971, lng: -0.6308, defaultMethod: 'maghreb' },
  { id: 'constantine', name: { ar: 'قسنطينة', fr: 'Constantine', en: 'Constantine' }, country: { ar: 'الجزائر', fr: 'Algérie', en: 'Algeria' }, lat: 36.365, lng: 6.6147, defaultMethod: 'maghreb' },
  { id: 'casablanca', name: { ar: 'الدار البيضاء', fr: 'Casablanca', en: 'Casablanca' }, country: { ar: 'المغرب', fr: 'Maroc', en: 'Morocco' }, lat: 33.5731, lng: -7.5898, defaultMethod: 'maghreb' },
  { id: 'rabat', name: { ar: 'الرباط', fr: 'Rabat', en: 'Rabat' }, country: { ar: 'المغرب', fr: 'Maroc', en: 'Morocco' }, lat: 34.0209, lng: -6.8416, defaultMethod: 'maghreb' },
  { id: 'tunis', name: { ar: 'تونس العاصمة', fr: 'Tunis', en: 'Tunis' }, country: { ar: 'تونس', fr: 'Tunisie', en: 'Tunisia' }, lat: 36.8065, lng: 10.1815, defaultMethod: 'maghreb' },
  { id: 'cairo', name: { ar: 'القاهرة', fr: 'Le Caire', en: 'Cairo' }, country: { ar: 'مصر', fr: 'Égypte', en: 'Egypt' }, lat: 30.0444, lng: 31.2357, defaultMethod: 'egypt' },
  { id: 'riyadh', name: { ar: 'الرياض', fr: 'Riyad', en: 'Riyadh' }, country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' }, lat: 24.7136, lng: 46.6753, defaultMethod: 'umm_al_qura' },
  { id: 'jeddah', name: { ar: 'جدة', fr: 'Djeddah', en: 'Jeddah' }, country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' }, lat: 21.4858, lng: 39.1925, defaultMethod: 'umm_al_qura' },
  { id: 'jerusalem', name: { ar: 'القدس', fr: 'Jérusalem', en: 'Jerusalem' }, country: { ar: 'فلسطين', fr: 'Palestine', en: 'Palestine' }, lat: 31.7683, lng: 35.2137, defaultMethod: 'mwl' },
  { id: 'amman', name: { ar: 'عمّان', fr: 'Amman', en: 'Amman' }, country: { ar: 'الأردن', fr: 'Jordanie', en: 'Jordan' }, lat: 31.9454, lng: 35.9284, defaultMethod: 'mwl' },
  { id: 'dubai', name: { ar: 'دبي', fr: 'Dubaï', en: 'Dubai' }, country: { ar: 'الإمارات', fr: 'Émirats', en: 'UAE' }, lat: 25.2048, lng: 55.2708, defaultMethod: 'umm_al_qura' },
  { id: 'doha', name: { ar: 'الدوحة', fr: 'Doha', en: 'Doha' }, country: { ar: 'قطر', fr: 'Qatar', en: 'Qatar' }, lat: 25.2854, lng: 51.531, defaultMethod: 'umm_al_qura' },
  { id: 'kuwait', name: { ar: 'الكويت', fr: 'Koweït', en: 'Kuwait City' }, country: { ar: 'الكويت', fr: 'Koweït', en: 'Kuwait' }, lat: 29.3759, lng: 47.9774, defaultMethod: 'umm_al_qura' },
  { id: 'baghdad', name: { ar: 'بغداد', fr: 'Bagdad', en: 'Baghdad' }, country: { ar: 'العراق', fr: 'Irak', en: 'Iraq' }, lat: 33.3152, lng: 44.3661, defaultMethod: 'mwl' },
  { id: 'khartoum', name: { ar: 'الخرطوم', fr: 'Khartoum', en: 'Khartoum' }, country: { ar: 'السودان', fr: 'Soudan', en: 'Sudan' }, lat: 15.5007, lng: 32.5599, defaultMethod: 'egypt' },
  { id: 'istanbul', name: { ar: 'إسطنبول', fr: 'Istanbul', en: 'Istanbul' }, country: { ar: 'تركيا', fr: 'Turquie', en: 'Turkey' }, lat: 41.0082, lng: 28.9784, defaultMethod: 'mwl' },
  { id: 'paris', name: { ar: 'باريس', fr: 'Paris', en: 'Paris' }, country: { ar: 'فرنسا', fr: 'France', en: 'France' }, lat: 48.8566, lng: 2.3522, defaultMethod: 'mwl' },
  { id: 'marseille', name: { ar: 'مارسيليا', fr: 'Marseille', en: 'Marseille' }, country: { ar: 'فرنسا', fr: 'France', en: 'France' }, lat: 43.2965, lng: 5.3698, defaultMethod: 'mwl' },
  { id: 'london', name: { ar: 'لندن', fr: 'Londres', en: 'London' }, country: { ar: 'المملكة المتحدة', fr: 'Royaume-Uni', en: 'UK' }, lat: 51.5072, lng: -0.1276, defaultMethod: 'mwl' },
  { id: 'berlin', name: { ar: 'برلين', fr: 'Berlin', en: 'Berlin' }, country: { ar: 'ألمانيا', fr: 'Allemagne', en: 'Germany' }, lat: 52.52, lng: 13.405, defaultMethod: 'mwl' },
  { id: 'madrid', name: { ar: 'مدريد', fr: 'Madrid', en: 'Madrid' }, country: { ar: 'إسبانيا', fr: 'Espagne', en: 'Spain' }, lat: 40.4168, lng: -3.7038, defaultMethod: 'mwl' },
  { id: 'new_york', name: { ar: 'نيويورك', fr: 'New York', en: 'New York' }, country: { ar: 'أمريكا', fr: 'États-Unis', en: 'USA' }, lat: 40.7128, lng: -74.006, defaultMethod: 'isna' },
  { id: 'toronto', name: { ar: 'تورونتو', fr: 'Toronto', en: 'Toronto' }, country: { ar: 'كندا', fr: 'Canada', en: 'Canada' }, lat: 43.6532, lng: -79.3832, defaultMethod: 'isna' },
  { id: 'jakarta', name: { ar: 'جاكرتا', fr: 'Jakarta', en: 'Jakarta' }, country: { ar: 'إندونيسيا', fr: 'Indonésie', en: 'Indonesia' }, lat: -6.2088, lng: 106.8456, defaultMethod: 'mwl' },
  { id: 'kuala_lumpur', name: { ar: 'كوالالمبور', fr: 'Kuala Lumpur', en: 'Kuala Lumpur' }, country: { ar: 'ماليزيا', fr: 'Malaisie', en: 'Malaysia' }, lat: 3.139, lng: 101.6869, defaultMethod: 'mwl' },
];

const degToRad = (d: number) => (d * Math.PI) / 180;
const radToDeg = (r: number) => (r * 180) / Math.PI;
const fixAngle = (a: number) => ((a % 360) + 360) % 360;
const fixHour = (h: number) => ((h % 24) + 24) % 24;

/** Calculates exact Qibla bearing (clockwise degrees from True North). */
export function calculateQiblaBearing(lat: number, lng: number): number {
  const phi1 = degToRad(lat);
  const phi2 = degToRad(KAABA_LAT);
  const dLambda = degToRad(KAABA_LNG - lng);

  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  return fixAngle(radToDeg(Math.atan2(y, x)));
}

/** Great-circle distance to the Kaaba in kilometers (Haversine). */
export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = degToRad(KAABA_LAT - lat);
  const dLng = degToRad(KAABA_LNG - lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(degToRad(lat)) *
      Math.cos(degToRad(KAABA_LAT)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

const COMPASS_LABELS = {
  ar: ['الشمال', 'شمال شمال شرق', 'شمال شرق', 'شرق شمال شرق', 'الشرق', 'شرق جنوب شرق', 'جنوب شرق', 'جنوب جنوب شرق', 'الجنوب', 'جنوب جنوب غرب', 'جنوب غرب', 'غرب جنوب غرب', 'الغرب', 'غرب شمال غرب', 'شمال غرب', 'شمال شمال غرب'],
  fr: ['Nord', 'NNE', 'Nord-Est', 'ENE', 'Est', 'ESE', 'Sud-Est', 'SSE', 'Sud', 'SSO', 'Sud-Ouest', 'OSO', 'Ouest', 'ONO', 'Nord-Ouest', 'NNO'],
  en: ['North', 'NNE', 'Northeast', 'ENE', 'East', 'ESE', 'Southeast', 'SSE', 'South', 'SSW', 'Southwest', 'WSW', 'West', 'WNW', 'Northwest', 'NNW'],
} as const;

export function getCompassDirectionLabel(degrees: number, lang: 'ar' | 'fr' | 'en'): string {
  const idx = Math.round(fixAngle(degrees) / 22.5) % 16;
  return COMPASS_LABELS[lang][idx];
}

function getJulianDate(year: number, month: number, day: number): number {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number): { declination: number; eqTime: number } {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(degToRad(g)) + 0.02 * Math.sin(degToRad(2 * g)));
  const e = 23.439 - 0.00000036 * D;
  const RA = radToDeg(Math.atan2(Math.cos(degToRad(e)) * Math.sin(degToRad(L)), Math.cos(degToRad(L)))) / 15;
  const eqTime = q / 15 - fixHour(RA);
  const declination = radToDeg(Math.asin(Math.sin(degToRad(e)) * Math.sin(degToRad(L))));
  return { declination, eqTime };
}

function hourAngleForAltitude(lat: number, declination: number, altitudeDeg: number): number {
  const latR = degToRad(lat);
  const decR = degToRad(declination);
  const altR = degToRad(altitudeDeg);
  const cosH = (Math.sin(altR) - Math.sin(latR) * Math.sin(decR)) / (Math.cos(latR) * Math.cos(decR));
  const clamped = Math.max(-1, Math.min(1, cosH));
  return radToDeg(Math.acos(clamped)) / 15;
}

/**
 * Computes accurate local prayer times for a given Date and coordinates.
 * Works completely offline using standard astronomical solar equations.
 */
export function calculatePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  methodId: CalculationMethodId
): PrayerTimesResult {
  const method = CALCULATION_METHODS.find((m) => m.id === methodId) || CALCULATION_METHODS[0];
  const tzOffsetHours = -date.getTimezoneOffset() / 60;
  const jd = getJulianDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const { declination, eqTime } = sunPosition(jd + 0.5);

  const dhuhrHour = 12 + tzOffsetHours - lng / 15 - eqTime;
  const sunriseDiff = hourAngleForAltitude(lat, declination, -0.833);
  const fajrDiff = hourAngleForAltitude(lat, declination, -method.fajrAngle);

  // Shafi/standard Asr (shadow factor = 1)
  const asrAltRad = Math.atan(1 / (1 + Math.tan(degToRad(Math.abs(lat - declination)))));
  const asrDiff = hourAngleForAltitude(lat, declination, radToDeg(asrAltRad));

  const sunriseHour = dhuhrHour - sunriseDiff;
  const maghribHour = dhuhrHour + sunriseDiff;
  const fajrHour = dhuhrHour - fajrDiff;
  const asrHour = dhuhrHour + asrDiff;
  const ishaHour =
    method.ishaOffsetMinutes !== undefined
      ? maghribHour + method.ishaOffsetMinutes / 60
      : dhuhrHour + hourAngleForAltitude(lat, declination, -(method.ishaAngle || 17));

  const toDate = (hoursFloat: number) => {
    const base = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
    base.setMilliseconds(Math.round(hoursFloat * 3600 * 1000));
    return base;
  };

  return {
    fajr: toDate(fajrHour),
    sunrise: toDate(sunriseHour),
    dhuhr: toDate(dhuhrHour),
    asr: toDate(asrHour),
    maghrib: toDate(maghribHour),
    isha: toDate(ishaHour),
  };
}

export function getNextPrayer(
  now: Date,
  times: PrayerTimesResult,
  tomorrowFajr: Date
): { key: PrayerKey; time: Date; remainingMs: number } {
  const order: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  for (const key of order) {
    if (times[key].getTime() > now.getTime()) {
      return { key, time: times[key], remainingMs: times[key].getTime() - now.getTime() };
    }
  }
  return {
    key: 'fajr',
    time: tomorrowFajr,
    remainingMs: Math.max(0, tomorrowFajr.getTime() - now.getTime()),
  };
}

export function formatRemainingDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
