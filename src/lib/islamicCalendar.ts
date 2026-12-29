import { GreetingCategoryId } from '../data/greetingsLibrary';

export type OccasionCategory = 'ramadan' | 'eid' | 'season';

export interface IslamicOccasion {
  id: string;
  title: string;
  subtitle: string;
  category: OccasionCategory;
  hijriYear: number;
  hijriMonth: number;
  hijriDay: number;
  hijriLabel: string;
  hijriRangeLabel?: string;
  gregorianDate: Date;
  gregorianEndDate?: Date;
  gregorianLabel: string;
  gregorianEndLabel?: string;
  daysDiff: number;
  kinshipTip: string;
  greetingCategory: GreetingCategoryId;
}

export interface RamadanDayEntry {
  dayNumber: number;
  hijriLabel: string;
  gregorianDate: Date;
  gregorianLabel: string;
  weekdayLabel: string;
  isLastTen: boolean;
  isOddLastTen: boolean;
  isToday: boolean;
  kinshipPrompt: string;
}

export const HIJRI_MONTH_NAMES = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
] as const;

export const GREGORIAN_MONTH_NAMES = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
] as const;

export const ARABIC_WEEKDAYS = [
  'الأحد',
  'الاثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
] as const;

const hijriPartsFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

export function getHijriPartsFromUtcDate(date: Date): {
  year: number;
  month: number;
  day: number;
} {
  const parts = hijriPartsFormatter.formatToParts(date);
  return {
    year: Number(parts.find((p) => p.type === 'year')?.value || 1448),
    month: Number(parts.find((p) => p.type === 'month')?.value || 1),
    day: Number(parts.find((p) => p.type === 'day')?.value || 1),
  };
}

export function getLocalMidnightUtcNoon(date: Date): Date {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0));
}

export function findGregorianDateForHijri(
  targetYear: number,
  targetMonth: number,
  targetDay: number
): Date | null {
  const anchorMs = Date.UTC(2026, 5, 16, 12, 0, 0); // ~ 1 Muharram 1448 AH
  const estDays = Math.round(
    (targetYear - 1448) * 354.367 + (targetMonth - 1) * 29.5306 + (targetDay - 1)
  );
  let curMs = anchorMs + estDays * 86400000;

  for (let i = 0; i < 24; i++) {
    const p = getHijriPartsFromUtcDate(new Date(curMs));
    if (p.year === targetYear && p.month === targetMonth && p.day === targetDay) {
      return new Date(curMs);
    }
    const diff =
      (targetYear - p.year) * 354 +
      (targetMonth - p.month) * 29.5 +
      (targetDay - p.day);
    let step = Math.round(diff);
    if (step === 0) {
      step = targetDay > p.day ? 1 : -1;
    }
    curMs += step * 86400000;
  }

  return null;
}

export function formatArabicGregorianDate(date: Date, includeWeekday = true): string {
  const day = date.getUTCDate();
  const monthName = GREGORIAN_MONTH_NAMES[date.getUTCMonth()];
  const year = date.getUTCFullYear();
  if (!includeWeekday) {
    return `${day} ${monthName} ${year} م`;
  }
  const weekday = ARABIC_WEEKDAYS[date.getUTCDay()];
  return `${weekday}، ${day} ${monthName} ${year} م`;
}

export function formatArabicHijriDate(year: number, month: number, day: number): string {
  const monthName = HIJRI_MONTH_NAMES[month - 1] || '';
  return `${day} ${monthName} ${year} هـ`;
}

export function getTodayDualDates(now: Date = new Date()): {
  hijriYear: number;
  hijriMonth: number;
  hijriDay: number;
  hijriFormatted: string;
  gregorianFormatted: string;
  utcNoonToday: Date;
} {
  const utcNoonToday = getLocalMidnightUtcNoon(now);
  const h = getHijriPartsFromUtcDate(utcNoonToday);
  return {
    hijriYear: h.year,
    hijriMonth: h.month,
    hijriDay: h.day,
    hijriFormatted: formatArabicHijriDate(h.year, h.month, h.day),
    gregorianFormatted: formatArabicGregorianDate(utcNoonToday, true),
    utcNoonToday,
  };
}

function diffInDays(targetUtcNoon: Date, todayUtcNoon: Date): number {
  return Math.round((targetUtcNoon.getTime() - todayUtcNoon.getTime()) / 86400000);
}

export function getRamadanLength(hijriYear: number): 29 | 30 {
  return findGregorianDateForHijri(hijriYear, 9, 30) ? 30 : 29;
}

export function getIslamicOccasionsForYear(
  hijriYear: number,
  now: Date = new Date()
): IslamicOccasion[] {
  const todayUtcNoon = getLocalMidnightUtcNoon(now);
  const ramadanLength = getRamadanLength(hijriYear);

  const specs: Array<{
    id: string;
    title: string;
    subtitle: string;
    category: OccasionCategory;
    month: number;
    day: number;
    endMonth?: number;
    endDay?: number;
    hijriRangeLabel?: string;
    kinshipTip: string;
    greetingCategory: GreetingCategoryId;
  }> = [
    {
      id: `hijri-new-year-${hijriYear}`,
      title: 'رأس السنة الهجرية',
      subtitle: 'بداية العام الهجري الجديد',
      category: 'season',
      month: 1,
      day: 1,
      kinshipTip: 'ابدأ عامك الهجري الجديد بالاتصال بالوالدين وكبار العائلة والدعاء لهم بالبركة.',
      greetingCategory: 'checkin',
    },
    {
      id: `ashura-${hijriYear}`,
      title: 'يوم عاشوراء',
      subtitle: 'العاشر من شهر الله المحرم',
      category: 'season',
      month: 1,
      day: 10,
      kinshipTip: 'شارك أهلك وأقاربك التذكير بصيام عاشوراء وصلةً طيبة في هذا اليوم المبارك.',
      greetingCategory: 'checkin',
    },
    {
      id: `rajab-${hijriYear}`,
      title: 'غرة شهر رجب',
      subtitle: 'أول الأشهر الحرم المؤهّلة لرمضان',
      category: 'season',
      month: 7,
      day: 1,
      kinshipTip: 'تفقد أحوال الأرحام وأصلح أي جفاء قبل دخول مواسم الطاعات الكبرى.',
      greetingCategory: 'reconcile',
    },
    {
      id: `shaban-mid-${hijriYear}`,
      title: 'النصف من شعبان',
      subtitle: 'الاستعداد القلبي والاجتماعي لرمضان',
      category: 'season',
      month: 8,
      day: 15,
      kinshipTip: 'بادر بتصفية القلوب وطلب المسامحة من الأقارب قبل حلول شهر رمضان.',
      greetingCategory: 'reconcile',
    },
    {
      id: `ramadan-start-${hijriYear}`,
      title: 'شهر رمضان المبارك',
      subtitle: `شهر الصيام والقرآن (${ramadanLength} يوماً)`,
      category: 'ramadan',
      month: 9,
      day: 1,
      endMonth: 9,
      endDay: ramadanLength,
      hijriRangeLabel: `1 – ${ramadanLength} رمضان ${hijriYear} هـ`,
      kinshipTip: 'هنّئ جميع أقاربك بحلول الشهر الفضيل، ورتّب زيارات عائلية وموائد إفطار للأرحام.',
      greetingCategory: 'eid_friday',
    },
    {
      id: `ramadan-last-ten-${hijriYear}`,
      title: 'العشر الأواخر من رمضان',
      subtitle: 'ليالي العتق وتحري ليلة القدر',
      category: 'ramadan',
      month: 9,
      day: 21,
      endMonth: 9,
      endDay: ramadanLength,
      hijriRangeLabel: `21 – ${ramadanLength} رمضان ${hijriYear} هـ`,
      kinshipTip: 'أكثر من الدعاء لوالديك وأهلك، ولا تنسَ تفقد المحتاجين من ذوي القربى.',
      greetingCategory: 'eid_friday',
    },
    {
      id: `eid-fitr-${hijriYear}`,
      title: 'عيد الفطر المبارك',
      subtitle: 'فرحة إتمام الصيام وتبادل التهاني',
      category: 'eid',
      month: 10,
      day: 1,
      endMonth: 10,
      endDay: 3,
      hijriRangeLabel: `1 – 3 شوال ${hijriYear} هـ`,
      kinshipTip: 'بادر بزيارة الأرحام ومعايدتهم صباح العيد، وأدخل السرور على قلوب الصغار والكبار.',
      greetingCategory: 'eid_friday',
    },
    {
      id: `arafah-${hijriYear}`,
      title: 'يوم عرفة',
      subtitle: 'خير يوم طلعت عليه الشمس (9 ذو الحجة)',
      category: 'eid',
      month: 12,
      day: 9,
      kinshipTip: 'اذكر أقاربك في دعائك عشية عرفة وأرسل لهم رسالة دعاء صادقة بظهر الغيب.',
      greetingCategory: 'eid_friday',
    },
    {
      id: `eid-adha-${hijriYear}`,
      title: 'عيد الأضحى المبارك',
      subtitle: 'أيام النحر والتشريق (10 – 13 ذو الحجة)',
      category: 'eid',
      month: 12,
      day: 10,
      endMonth: 12,
      endDay: 13,
      hijriRangeLabel: `10 – 13 ذو الحجة ${hijriYear} هـ`,
      kinshipTip: 'أهدِ أقاربك من الأضحية، واحرص على زيارة الأعمام والأخوال والأرحام في أيام العيد.',
      greetingCategory: 'eid_friday',
    },
  ];

  const items: IslamicOccasion[] = [];

  for (const spec of specs) {
    const startDate = findGregorianDateForHijri(hijriYear, spec.month, spec.day);
    if (!startDate) continue;

    let endDate: Date | undefined;
    if (spec.endMonth && spec.endDay) {
      endDate = findGregorianDateForHijri(hijriYear, spec.endMonth, spec.endDay) || undefined;
    }

    items.push({
      id: spec.id,
      title: spec.title,
      subtitle: spec.subtitle,
      category: spec.category,
      hijriYear,
      hijriMonth: spec.month,
      hijriDay: spec.day,
      hijriLabel: formatArabicHijriDate(hijriYear, spec.month, spec.day),
      hijriRangeLabel: spec.hijriRangeLabel,
      gregorianDate: startDate,
      gregorianEndDate: endDate,
      gregorianLabel: formatArabicGregorianDate(startDate, true),
      gregorianEndLabel: endDate ? formatArabicGregorianDate(endDate, false) : undefined,
      daysDiff: diffInDays(startDate, todayUtcNoon),
      kinshipTip: spec.kinshipTip,
      greetingCategory: spec.greetingCategory,
    });
  }

  return items;
}

export function getNextUpcomingMajorOccasion(now: Date = new Date()): IslamicOccasion | null {
  const { hijriYear } = getTodayDualDates(now);
  const candidates = [
    ...getIslamicOccasionsForYear(hijriYear, now),
    ...getIslamicOccasionsForYear(hijriYear + 1, now),
  ].filter((item) => item.daysDiff >= 0);

  candidates.sort((a, b) => a.daysDiff - b.daysDiff);
  return candidates[0] || null;
}

const RAMADAN_KINSHIP_PROMPTS: string[] = [
  'أرسل تهنئة قدوم رمضان لجميع أقاربك وأرحامك.',
  'اتصل بوالديك أو كبار العائلة للاطمئنان على صحتهم.',
  'تواصل مع أعمامك وعماتك واسأل عن أحوالهم.',
  'تواصل مع أخوالك وخالاتك وجدّد معهم الود.',
  'ادعُ قريباً أو عائلةً من الأرحام إلى مائدة الإفطار.',
  'تفقد قريباً مريضاً أو منقطعاً وادعُ له بالشفاء.',
  'أرسل رسالة محبة لإخوتك وأخواتك.',
  'أصلح بين قريبين أو بادر بالتواصل مع من طال غيابك عنه.',
  'أهدِ طعاماً أو هديةً بسيطة لأحد الجيران أو الأقارب.',
  'خصص وقتاً للاستماع لكبار السن في العائلة.',
  'تفقّد الأرامل والأيتام من ذوي القربى.',
  'ادعُ بالبركة لأبناء وبنات إخوتك وأخواتك.',
  'شارك قريباً آيةً أو حديثاً نبوياً مؤثراً في صلة الرحم.',
  'اطمئن على قريبٍ مسافر أو مغترب بمكالمة دافئة.',
  'جدّد العهد مع الأرحام في منتصف الشهر الكريم.',
  'أفطر مع والديك أو أرسل لهما طعاماً يحبانه.',
  'اسأل عن أقاربك من جهة الأم وادعُ لهم.',
  'اسأل عن أقاربك من جهة الأب وادعُ لهم.',
  'تصدق عن والديك الأحياء أو المتوفين.',
  'رتّب لقاءً عائلياً مختصراً يجمع القلوب قبل العشر الأواخر.',
  'بداية العشر الأواخر: خصّ أهلك بدعاءٍ صادق في قيام الليل.',
  'ذكّر إخوتك بفضل الصدقة وصلة الرحم في العشر الأواخر.',
  'تحرّ ليلة القدر وادعُ لجميع أرحامك بالمغفرة والرحمة.',
  'تفقّد قريباً يمرّ بضائقة مالية أو نفسية وواسِه.',
  'أدخل السرور على أطفال العائلة بهديةٍ أو تشجيع.',
  'احرص على صلة الرحم التي قد تظنها بعيدة النسب.',
  'في ليلة السابع والعشرين: اجمع دعاءك لوالديك وأهلك وذريتك.',
  'استعد لعيد الفطر بتجهيز زيارات المعايدة والصلات.',
  'جهّز معايدات العيد وابدأ بالتواصل مع كبار السن أولاً.',
  'أتمم الشهر بشكر الله وتهنئة جميع أقاربك بحلول العيد.',
];

export function getRamadanScheduleForYear(
  hijriYear: number,
  now: Date = new Date()
): RamadanDayEntry[] {
  const ramadanLength = getRamadanLength(hijriYear);
  const todayUtcNoon = getLocalMidnightUtcNoon(now);
  const startDate = findGregorianDateForHijri(hijriYear, 9, 1);
  if (!startDate) return [];

  const entries: RamadanDayEntry[] = [];
  for (let d = 1; d <= ramadanLength; d++) {
    const gDate = new Date(startDate.getTime() + (d - 1) * 86400000);
    const isLastTen = d >= 21;
    const isOddLastTen = isLastTen && d % 2 === 1;
    entries.push({
      dayNumber: d,
      hijriLabel: `${d} رمضان ${hijriYear} هـ`,
      gregorianDate: gDate,
      gregorianLabel: formatArabicGregorianDate(gDate, false),
      weekdayLabel: ARABIC_WEEKDAYS[gDate.getUTCDay()],
      isLastTen,
      isOddLastTen,
      isToday: gDate.getTime() === todayUtcNoon.getTime(),
      kinshipPrompt: RAMADAN_KINSHIP_PROMPTS[(d - 1) % RAMADAN_KINSHIP_PROMPTS.length],
    });
  }
  return entries;
}

export function formatCountdownArabic(daysDiff: number): string {
  if (daysDiff === 0) return 'اليوم';
  if (daysDiff === 1) return 'غداً';
  if (daysDiff === -1) return 'أمس';
  if (daysDiff > 1) {
    if (daysDiff === 2) return 'بعد يومين';
    if (daysDiff <= 10) return `بعد ${daysDiff} أيام`;
    return `بعد ${daysDiff} يوماً`;
  }
  const abs = Math.abs(daysDiff);
  if (abs === 2) return 'منذ يومين';
  if (abs <= 10) return `منذ ${abs} أيام`;
  return `منذ ${abs} يوماً`;
}

export function downloadOccasionIcs(occasion: IslamicOccasion): void {
  const pad = (n: number) => String(n).padStart(2, '0');
  const formatIcsDate = (date: Date) =>
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}`;

  const startStr = formatIcsDate(occasion.gregorianDate);
  const endTarget = occasion.gregorianEndDate || occasion.gregorianDate;
  const exclusiveEnd = new Date(endTarget.getTime() + 86400000);
  const endStr = formatIcsDate(exclusiveEnd);

  const summary = `${occasion.title} (${occasion.hijriLabel})`;
  const description = `${occasion.subtitle}\\nتوصية صلة الرحم: ${occasion.kinshipTip}`;

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MISHKAT//Islamic Calendar//AR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${occasion.id}@mishkat.ma`,
    `DTSTAMP:${formatIcsDate(new Date())}T080000Z`,
    `DTSTART;VALUE=DATE:${startStr}`,
    `DTEND;VALUE=DATE:${endStr}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    `DESCRIPTION:تذكير غداً: ${occasion.title}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${occasion.id}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}
