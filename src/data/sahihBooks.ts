export type SahihBookId = 'bukhari' | 'muslim';

export interface SahihSectionMeta {
  section: number;
  titleAr: string;
  hadithFrom: number;
  hadithTo: number;
  featured?: boolean;
}

export interface SahihCollectionInfo {
  id: SahihBookId;
  name: string;
  shortName: string;
  author: string;
  totalBooks: number;
  totalHadiths: number;
  description: string;
  defaultSection: number;
  sections: SahihSectionMeta[];
}

export const BUKHARI_SECTIONS: SahihSectionMeta[] = [
  { section: 1, titleAr: 'كتاب بدء الوحي', hadithFrom: 1, hadithTo: 7, featured: true },
  { section: 2, titleAr: 'كتاب الإيمان', hadithFrom: 8, hadithTo: 58, featured: true },
  { section: 3, titleAr: 'كتاب العلم', hadithFrom: 59, hadithTo: 134 },
  { section: 4, titleAr: 'كتاب الوضوء', hadithFrom: 135, hadithTo: 247 },
  { section: 5, titleAr: 'كتاب الغسل', hadithFrom: 248, hadithTo: 293 },
  { section: 6, titleAr: 'كتاب الحيض', hadithFrom: 294, hadithTo: 333 },
  { section: 7, titleAr: 'كتاب التيمم', hadithFrom: 334, hadithTo: 348 },
  { section: 8, titleAr: 'كتاب الصلاة', hadithFrom: 349, hadithTo: 520 },
  { section: 9, titleAr: 'كتاب مواقيت الصلاة', hadithFrom: 522, hadithTo: 602 },
  { section: 10, titleAr: 'كتاب الأذان', hadithFrom: 603, hadithTo: 875 },
  { section: 11, titleAr: 'كتاب الجمعة', hadithFrom: 876, hadithTo: 941 },
  { section: 12, titleAr: 'كتاب صلاة الخوف', hadithFrom: 942, hadithTo: 947 },
  { section: 13, titleAr: 'كتاب العيدين', hadithFrom: 948, hadithTo: 989 },
  { section: 14, titleAr: 'كتاب الوتر', hadithFrom: 990, hadithTo: 1004 },
  { section: 15, titleAr: 'كتاب الاستسقاء', hadithFrom: 1005, hadithTo: 1039 },
  { section: 16, titleAr: 'كتاب الكسوف', hadithFrom: 1040, hadithTo: 1066 },
  { section: 17, titleAr: 'كتاب سجود القرآن', hadithFrom: 1067, hadithTo: 1079 },
  { section: 18, titleAr: 'كتاب التقصير', hadithFrom: 1080, hadithTo: 1119 },
  { section: 19, titleAr: 'كتاب التهجد', hadithFrom: 1120, hadithTo: 1187 },
  { section: 20, titleAr: 'كتاب فضل الصلاة في مسجد مكة والمدينة', hadithFrom: 1188, hadithTo: 1197 },
  { section: 21, titleAr: 'كتاب العمل في الصلاة', hadithFrom: 1198, hadithTo: 1223 },
  { section: 22, titleAr: 'كتاب السهو', hadithFrom: 1224, hadithTo: 1236 },
  { section: 23, titleAr: 'كتاب الجنائز', hadithFrom: 1237, hadithTo: 1394 },
  { section: 24, titleAr: 'كتاب الزكاة', hadithFrom: 1395, hadithTo: 1512 },
  { section: 25, titleAr: 'كتاب الحج', hadithFrom: 1513, hadithTo: 1772 },
  { section: 26, titleAr: 'كتاب العمرة', hadithFrom: 1773, hadithTo: 1805 },
  { section: 27, titleAr: 'كتاب المحصر', hadithFrom: 1806, hadithTo: 1820 },
  { section: 28, titleAr: 'كتاب جزاء الصيد', hadithFrom: 1821, hadithTo: 1866 },
  { section: 29, titleAr: 'كتاب فضائل المدينة', hadithFrom: 1867, hadithTo: 1890 },
  { section: 30, titleAr: 'كتاب الصوم', hadithFrom: 1891, hadithTo: 2007 },
  { section: 31, titleAr: 'كتاب صلاة التراويح', hadithFrom: 2008, hadithTo: 2013 },
  { section: 32, titleAr: 'كتاب فضل ليلة القدر', hadithFrom: 2014, hadithTo: 2024 },
  { section: 33, titleAr: 'كتاب الاعتكاف', hadithFrom: 2025, hadithTo: 2046 },
  { section: 34, titleAr: 'كتاب البيوع', hadithFrom: 2047, hadithTo: 2238 },
  { section: 35, titleAr: 'كتاب السلم', hadithFrom: 2239, hadithTo: 2256 },
  { section: 36, titleAr: 'كتاب الشفعة', hadithFrom: 2257, hadithTo: 2259 },
  { section: 37, titleAr: 'كتاب الإجارة', hadithFrom: 2260, hadithTo: 2286 },
  { section: 38, titleAr: 'كتاب الحوالات', hadithFrom: 2287, hadithTo: 2289 },
  { section: 39, titleAr: 'كتاب الكفالة', hadithFrom: 2290, hadithTo: 2298 },
  { section: 40, titleAr: 'كتاب الوكالة', hadithFrom: 2299, hadithTo: 2319 },
  { section: 41, titleAr: 'كتاب المزارعة', hadithFrom: 2320, hadithTo: 2350 },
  { section: 42, titleAr: 'كتاب المساقاة والشرب', hadithFrom: 2351, hadithTo: 2383 },
  { section: 43, titleAr: 'كتاب الاستقراض وأداء الديون', hadithFrom: 2385, hadithTo: 2409 },
  { section: 44, titleAr: 'كتاب الخصومات', hadithFrom: 2410, hadithTo: 2425 },
  { section: 45, titleAr: 'كتاب اللقطة', hadithFrom: 2426, hadithTo: 2439 },
  { section: 46, titleAr: 'كتاب المظالم', hadithFrom: 2440, hadithTo: 2482 },
  { section: 47, titleAr: 'كتاب الشركة', hadithFrom: 2483, hadithTo: 2507 },
  { section: 48, titleAr: 'كتاب الرهن', hadithFrom: 2508, hadithTo: 2515 },
  { section: 49, titleAr: 'كتاب العتق', hadithFrom: 2517, hadithTo: 2559 },
  { section: 50, titleAr: 'كتاب المكاتب', hadithFrom: 2560, hadithTo: 2565 },
  { section: 51, titleAr: 'كتاب الهبة وفضلها', hadithFrom: 2566, hadithTo: 2636 },
  { section: 52, titleAr: 'كتاب الشهادات', hadithFrom: 2637, hadithTo: 2689 },
  { section: 53, titleAr: 'كتاب الصلح', hadithFrom: 2690, hadithTo: 2710 },
  { section: 54, titleAr: 'كتاب الشروط', hadithFrom: 2712, hadithTo: 2737 },
  { section: 55, titleAr: 'كتاب الوصايا', hadithFrom: 2738, hadithTo: 2781 },
  { section: 56, titleAr: 'كتاب الجهاد والسير', hadithFrom: 2782, hadithTo: 3090 },
  { section: 57, titleAr: 'كتاب فرض الخمس', hadithFrom: 3091, hadithTo: 3155 },
  { section: 58, titleAr: 'كتاب الجزية والموادعة', hadithFrom: 3157, hadithTo: 3189 },
  { section: 59, titleAr: 'كتاب بدء الخلق', hadithFrom: 3190, hadithTo: 3325 },
  { section: 60, titleAr: 'كتاب أحاديث الأنبياء', hadithFrom: 3326, hadithTo: 3488 },
  { section: 61, titleAr: 'كتاب المناقب', hadithFrom: 3489, hadithTo: 3648 },
  { section: 62, titleAr: 'كتاب فضائل الصحابة', hadithFrom: 3649, hadithTo: 3775 },
  { section: 63, titleAr: 'كتاب مناقب الأنصار', hadithFrom: 3776, hadithTo: 3948 },
  { section: 64, titleAr: 'كتاب المغازي', hadithFrom: 3949, hadithTo: 4473 },
  { section: 65, titleAr: 'كتاب التفسير', hadithFrom: 4474, hadithTo: 4977 },
  { section: 66, titleAr: 'كتاب فضائل القرآن', hadithFrom: 4979, hadithTo: 5062, featured: true },
  { section: 67, titleAr: 'كتاب النكاح', hadithFrom: 5063, hadithTo: 5250 },
  { section: 68, titleAr: 'كتاب الطلاق', hadithFrom: 5251, hadithTo: 5350 },
  { section: 69, titleAr: 'كتاب النفقات', hadithFrom: 5351, hadithTo: 5372 },
  { section: 70, titleAr: 'كتاب الأطعمة', hadithFrom: 5373, hadithTo: 5466 },
  { section: 71, titleAr: 'كتاب العقيقة', hadithFrom: 5467, hadithTo: 5474 },
  { section: 72, titleAr: 'كتاب الذبائح والصيد', hadithFrom: 5475, hadithTo: 5544 },
  { section: 73, titleAr: 'كتاب الأضاحي', hadithFrom: 5545, hadithTo: 5574 },
  { section: 74, titleAr: 'كتاب الأشربة', hadithFrom: 5575, hadithTo: 5639 },
  { section: 75, titleAr: 'كتاب المرضى', hadithFrom: 5640, hadithTo: 5677 },
  { section: 76, titleAr: 'كتاب الطب', hadithFrom: 5678, hadithTo: 5782 },
  { section: 77, titleAr: 'كتاب اللباس', hadithFrom: 5783, hadithTo: 5969 },
  { section: 78, titleAr: 'كتاب الأدب (وبر الوالدين وصلة الرحم)', hadithFrom: 5970, hadithTo: 6226, featured: true },
  { section: 79, titleAr: 'كتاب الاستئذان', hadithFrom: 6227, hadithTo: 6303 },
  { section: 80, titleAr: 'كتاب الدعوات', hadithFrom: 6304, hadithTo: 6411, featured: true },
  { section: 81, titleAr: 'كتاب الرقاق', hadithFrom: 6412, hadithTo: 6593, featured: true },
  { section: 82, titleAr: 'كتاب القدر', hadithFrom: 6594, hadithTo: 6620 },
  { section: 83, titleAr: 'كتاب الأيمان والنذور', hadithFrom: 6621, hadithTo: 6707 },
  { section: 84, titleAr: 'كتاب كفارات الأيمان', hadithFrom: 6708, hadithTo: 6722 },
  { section: 85, titleAr: 'كتاب الفرائض', hadithFrom: 6723, hadithTo: 6771 },
  { section: 86, titleAr: 'كتاب الحدود', hadithFrom: 6772, hadithTo: 6860 },
  { section: 87, titleAr: 'كتاب الديات', hadithFrom: 6861, hadithTo: 6917 },
  { section: 88, titleAr: 'كتاب استتابة المرتدين', hadithFrom: 6918, hadithTo: 6939 },
  { section: 89, titleAr: 'كتاب الإكراه', hadithFrom: 6940, hadithTo: 6952 },
  { section: 90, titleAr: 'كتاب الحيل', hadithFrom: 6953, hadithTo: 6981 },
  { section: 91, titleAr: 'كتاب التعبير', hadithFrom: 6982, hadithTo: 7047 },
  { section: 92, titleAr: 'كتاب الفتن', hadithFrom: 7048, hadithTo: 7136 },
  { section: 93, titleAr: 'كتاب الأحكام', hadithFrom: 7137, hadithTo: 7225 },
  { section: 94, titleAr: 'كتاب التمني', hadithFrom: 7226, hadithTo: 7245 },
  { section: 95, titleAr: 'كتاب أخبار الآحاد', hadithFrom: 7246, hadithTo: 7267 },
  { section: 96, titleAr: 'كتاب الاعتصام بالكتاب والسنة', hadithFrom: 7268, hadithTo: 7370 },
  { section: 97, titleAr: 'كتاب التوحيد', hadithFrom: 7371, hadithTo: 7563, featured: true },
];

export const MUSLIM_SECTIONS: SahihSectionMeta[] = [
  { section: 0, titleAr: 'المقدمة', hadithFrom: 1, hadithTo: 92 },
  { section: 1, titleAr: 'كتاب الإيمان', hadithFrom: 93, hadithTo: 533, featured: true },
  { section: 2, titleAr: 'كتاب الطهارة', hadithFrom: 534, hadithTo: 678 },
  { section: 3, titleAr: 'كتاب الحيض', hadithFrom: 679, hadithTo: 836 },
  { section: 4, titleAr: 'كتاب الصلاة', hadithFrom: 837, hadithTo: 1160 },
  { section: 5, titleAr: 'كتاب المساجد ومواضع الصلاة', hadithFrom: 1161, hadithTo: 1569 },
  { section: 6, titleAr: 'كتاب صلاة المسافرين وقصرها', hadithFrom: 1570, hadithTo: 1950 },
  { section: 7, titleAr: 'كتاب الجمعة', hadithFrom: 1951, hadithTo: 2043 },
  { section: 8, titleAr: 'كتاب صلاة العيدين', hadithFrom: 2044, hadithTo: 2069 },
  { section: 9, titleAr: 'كتاب صلاة الاستسقاء', hadithFrom: 2070, hadithTo: 2088 },
  { section: 10, titleAr: 'كتاب الكسوف', hadithFrom: 2089, hadithTo: 2122 },
  { section: 11, titleAr: 'كتاب الجنائز', hadithFrom: 2123, hadithTo: 2262 },
  { section: 12, titleAr: 'كتاب الزكاة', hadithFrom: 2263, hadithTo: 2494 },
  { section: 13, titleAr: 'كتاب الصيام', hadithFrom: 2495, hadithTo: 2779 },
  { section: 14, titleAr: 'كتاب الاعتكاف', hadithFrom: 2780, hadithTo: 2790 },
  { section: 15, titleAr: 'كتاب الحج', hadithFrom: 2791, hadithTo: 3397 },
  { section: 16, titleAr: 'كتاب النكاح', hadithFrom: 3398, hadithTo: 3567 },
  { section: 17, titleAr: 'كتاب الرضاع', hadithFrom: 3568, hadithTo: 3651 },
  { section: 18, titleAr: 'كتاب الطلاق', hadithFrom: 3652, hadithTo: 3742 },
  { section: 19, titleAr: 'كتاب اللعان', hadithFrom: 3743, hadithTo: 3769 },
  { section: 20, titleAr: 'كتاب العتق', hadithFrom: 3770, hadithTo: 3800 },
  { section: 21, titleAr: 'كتاب البيوع', hadithFrom: 3801, hadithTo: 3961 },
  { section: 22, titleAr: 'كتاب المساقاة', hadithFrom: 3962, hadithTo: 4139 },
  { section: 23, titleAr: 'كتاب الفرائض', hadithFrom: 4140, hadithTo: 4162 },
  { section: 24, titleAr: 'كتاب الهبات', hadithFrom: 4163, hadithTo: 4203 },
  { section: 25, titleAr: 'كتاب الوصية', hadithFrom: 4204, hadithTo: 4234 },
  { section: 26, titleAr: 'كتاب النذر', hadithFrom: 4235, hadithTo: 4253 },
  { section: 27, titleAr: 'كتاب الأيمان', hadithFrom: 4254, hadithTo: 4341 },
  { section: 28, titleAr: 'كتاب القسامة والمحاربين والقصاص والديات', hadithFrom: 4342, hadithTo: 4397 },
  { section: 29, titleAr: 'كتاب الحدود', hadithFrom: 4398, hadithTo: 4469 },
  { section: 30, titleAr: 'كتاب الأقضية', hadithFrom: 4470, hadithTo: 4497 },
  { section: 31, titleAr: 'كتاب اللقطة', hadithFrom: 4498, hadithTo: 4518 },
  { section: 32, titleAr: 'كتاب الجهاد والسير', hadithFrom: 4519, hadithTo: 4700 },
  { section: 33, titleAr: 'كتاب الإمارة', hadithFrom: 4701, hadithTo: 4967 },
  { section: 34, titleAr: 'كتاب الصيد والذبائح وما يؤكل من الحيوان', hadithFrom: 4972, hadithTo: 5063 },
  { section: 35, titleAr: 'كتاب الأضاحي', hadithFrom: 5064, hadithTo: 5126 },
  { section: 36, titleAr: 'كتاب الأشربة', hadithFrom: 5114, hadithTo: 5383 },
  { section: 37, titleAr: 'كتاب اللباس والزينة', hadithFrom: 5385, hadithTo: 5585 },
  { section: 38, titleAr: 'كتاب الآداب', hadithFrom: 5586, hadithTo: 5645 },
  { section: 39, titleAr: 'كتاب السلام', hadithFrom: 5646, hadithTo: 5861 },
  { section: 40, titleAr: 'كتاب الألفاظ من الأدب وغيرها', hadithFrom: 5862, hadithTo: 5884 },
  { section: 41, titleAr: 'كتاب الشعر', hadithFrom: 5887, hadithTo: 5896 },
  { section: 42, titleAr: 'كتاب الرؤيا', hadithFrom: 5897, hadithTo: 5937 },
  { section: 43, titleAr: 'كتاب الفضائل', hadithFrom: 5938, hadithTo: 6168 },
  { section: 44, titleAr: 'كتاب فضائل الصحابة', hadithFrom: 6169, hadithTo: 6499 },
  { section: 45, titleAr: 'كتاب البر والصلة والآداب', hadithFrom: 6500, hadithTo: 6722, featured: true },
  { section: 46, titleAr: 'كتاب القدر', hadithFrom: 6723, hadithTo: 6774 },
  { section: 47, titleAr: 'كتاب العلم', hadithFrom: 6775, hadithTo: 6804, featured: true },
  { section: 48, titleAr: 'كتاب الذكر والدعاء والتوبة والاستغفار', hadithFrom: 6805, hadithTo: 6936, featured: true },
  { section: 49, titleAr: 'كتاب الرقاق', hadithFrom: 6937, hadithTo: 6951 },
  { section: 50, titleAr: 'كتاب التوبة', hadithFrom: 6952, hadithTo: 7023, featured: true },
  { section: 51, titleAr: 'كتاب صفات المنافقين وأحكامهم', hadithFrom: 7024, hadithTo: 7044 },
  { section: 52, titleAr: 'كتاب صفة القيامة والجنة والنار', hadithFrom: 7045, hadithTo: 7129 },
  { section: 53, titleAr: 'كتاب الجنة وصفة نعيمها وأهلها', hadithFrom: 7130, hadithTo: 7234 },
  { section: 54, titleAr: 'كتاب الفتن وأشراط الساعة', hadithFrom: 7235, hadithTo: 7416 },
  { section: 55, titleAr: 'كتاب الزهد والرقائق', hadithFrom: 7417, hadithTo: 7522, featured: true },
  { section: 56, titleAr: 'كتاب التفسير', hadithFrom: 7523, hadithTo: 7563 },
];

export const SAHIH_COLLECTIONS: Record<SahihBookId, SahihCollectionInfo> = {
  bukhari: {
    id: 'bukhari',
    name: 'صحيح البخاري',
    shortName: 'البخاري',
    author: 'الإمام محمد بن إسماعيل البخاري (ت ٢٥٦ هـ)',
    totalBooks: BUKHARI_SECTIONS.length,
    totalHadiths: 7563,
    description: 'الجامع المسند الصحيح المختصر من أمور رسول الله ﷺ وسننه وأيامه — أصح كتب الحديث النبوي.',
    defaultSection: 78,
    sections: BUKHARI_SECTIONS,
  },
  muslim: {
    id: 'muslim',
    name: 'صحيح مسلم',
    shortName: 'مسلم',
    author: 'الإمام مسلم بن الحجاج النيسابوري (ت ٢٦١ هـ)',
    totalBooks: MUSLIM_SECTIONS.length,
    totalHadiths: 7563,
    description: 'المسند الصحيح المختصر بنقل العدل عن العدل إلى رسول الله ﷺ — كامل الكتب والأبواب.',
    defaultSection: 45,
    sections: MUSLIM_SECTIONS,
  },
};

const ARABIC_DIACRITICS_REGEX = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;

export function normalizeArabicForSearch(input: string): string {
  return input
    .replace(ARABIC_DIACRITICS_REGEX, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ـ/g, '')
    .trim()
    .toLowerCase();
}

export function findSectionByHadithNumber(
  bookId: SahihBookId,
  hadithNum: number
): SahihSectionMeta | undefined {
  if (!Number.isFinite(hadithNum) || hadithNum < 1) return undefined;
  const sections = SAHIH_COLLECTIONS[bookId].sections;
  const exact = sections.find(
    (s) => hadithNum >= s.hadithFrom && hadithNum <= s.hadithTo
  );
  if (exact) return exact;

  // Fallback to closest section whose hadithFrom is <= hadithNum
  let candidate: SahihSectionMeta | undefined;
  for (const s of sections) {
    if (s.hadithFrom <= hadithNum) {
      candidate = s;
    }
  }
  return candidate;
}
