import { Language } from '../i18n/translations';

export type TarteelStyle = 'murattal' | 'mujawwad';

export interface TarteelReciter {
  id: string;
  serverBaseUrl: string;
  name: Record<Language, string>;
  shortName: Record<Language, string>;
  style: TarteelStyle;
  riwayah: Record<Language, string>;
  country: Record<Language, string>;
}

const RIWAYAH_HAFS: Record<Language, string> = {
  ar: 'حفص عن عاصم',
  fr: 'Hafs d’après Asim',
  en: 'Hafs from Asim',
};

export const TARTEEL_RECITERS: TarteelReciter[] = [
  {
    id: 'alafasy',
    serverBaseUrl: 'https://server8.mp3quran.net/afs',
    name: {
      ar: 'مشاري راشد العفاسي',
      fr: 'Mishary Rashid Alafasy',
      en: 'Mishary Rashid Alafasy',
    },
    shortName: { ar: 'العفاسي', fr: 'Alafasy', en: 'Alafasy' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'الكويت', fr: 'Koweït', en: 'Kuwait' },
  },
  {
    id: 'maher',
    serverBaseUrl: 'https://server12.mp3quran.net/maher',
    name: {
      ar: 'ماهر بن حمد المعيقلي',
      fr: 'Maher Al-Muaiqly',
      en: 'Maher Al-Muaiqly',
    },
    shortName: { ar: 'المعيقلي', fr: 'Al-Muaiqly', en: 'Al-Muaiqly' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'yasser',
    serverBaseUrl: 'https://server11.mp3quran.net/yasser',
    name: {
      ar: 'ياسر الدوسري',
      fr: 'Yasser Al-Dosari',
      en: 'Yasser Al-Dosari',
    },
    shortName: { ar: 'الدوسري', fr: 'Al-Dosari', en: 'Al-Dosari' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'qatami',
    serverBaseUrl: 'https://server6.mp3quran.net/qtm',
    name: {
      ar: 'ناصر القطامي',
      fr: 'Nasser Al-Qatami',
      en: 'Nasser Al-Qatami',
    },
    shortName: { ar: 'القطامي', fr: 'Al-Qatami', en: 'Al-Qatami' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'sudais',
    serverBaseUrl: 'https://server11.mp3quran.net/sds',
    name: {
      ar: 'عبد الرحمن السديس',
      fr: 'Abdul Rahman Al-Sudais',
      en: 'Abdul Rahman Al-Sudais',
    },
    shortName: { ar: 'السديس', fr: 'Al-Sudais', en: 'Al-Sudais' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'shuraim',
    serverBaseUrl: 'https://server7.mp3quran.net/shur',
    name: {
      ar: 'سعود الشريم',
      fr: 'Saud Al-Shuraim',
      en: 'Saud Al-Shuraim',
    },
    shortName: { ar: 'الشريم', fr: 'Al-Shuraim', en: 'Al-Shuraim' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'ghamdi',
    serverBaseUrl: 'https://server7.mp3quran.net/s_gmd',
    name: {
      ar: 'سعد الغامدي',
      fr: 'Saad Al-Ghamdi',
      en: 'Saad Al-Ghamdi',
    },
    shortName: { ar: 'الغامدي', fr: 'Al-Ghamdi', en: 'Al-Ghamdi' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'fares',
    serverBaseUrl: 'https://server8.mp3quran.net/frs_a',
    name: {
      ar: 'فارس عباد',
      fr: 'Fares Abbad',
      en: 'Fares Abbad',
    },
    shortName: { ar: 'فارس عباد', fr: 'Fares Abbad', en: 'Fares Abbad' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'اليمن', fr: 'Yémen', en: 'Yemen' },
  },
  {
    id: 'abkar',
    serverBaseUrl: 'https://server6.mp3quran.net/abkr',
    name: {
      ar: 'إدريس أبكر',
      fr: 'Idris Abkar',
      en: 'Idris Abkar',
    },
    shortName: { ar: 'إدريس أبكر', fr: 'Idris Abkar', en: 'Idris Abkar' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'اليمن', fr: 'Yémen', en: 'Yemen' },
  },
  {
    id: 'jleel',
    serverBaseUrl: 'https://server10.mp3quran.net/jleel',
    name: {
      ar: 'خالد الجليل',
      fr: 'Khalid Al-Jalil',
      en: 'Khalid Al-Jalil',
    },
    shortName: { ar: 'خالد الجليل', fr: 'Al-Jalil', en: 'Al-Jalil' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'minshawi',
    serverBaseUrl: 'https://server10.mp3quran.net/minsh',
    name: {
      ar: 'محمد صديق المنشاوي',
      fr: 'Muhammad Siddiq Al-Minshawi',
      en: 'Muhammad Siddiq Al-Minshawi',
    },
    shortName: { ar: 'المنشاوي', fr: 'Al-Minshawi', en: 'Al-Minshawi' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'مصر', fr: 'Égypte', en: 'Egypt' },
  },
  {
    id: 'husary',
    serverBaseUrl: 'https://server13.mp3quran.net/husr',
    name: {
      ar: 'محمود خليل الحصري',
      fr: 'Mahmoud Khalil Al-Husary',
      en: 'Mahmoud Khalil Al-Husary',
    },
    shortName: { ar: 'الحصري', fr: 'Al-Husary', en: 'Al-Husary' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'مصر', fr: 'Égypte', en: 'Egypt' },
  },
  {
    id: 'abdulbasit',
    serverBaseUrl: 'https://server7.mp3quran.net/basit',
    name: {
      ar: 'عبد الباسط عبد الصمد',
      fr: 'Abdul Basit Abdus Samad',
      en: 'Abdul Basit Abdus Samad',
    },
    shortName: { ar: 'عبد الباسط', fr: 'Abdul Basit', en: 'Abdul Basit' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'مصر', fr: 'Égypte', en: 'Egypt' },
  },
  {
    id: 'shatri',
    serverBaseUrl: 'https://server11.mp3quran.net/shatri',
    name: {
      ar: 'أبو بكر الشاطري',
      fr: 'Abu Bakr Al-Shatri',
      en: 'Abu Bakr Al-Shatri',
    },
    shortName: { ar: 'الشاطري', fr: 'Al-Shatri', en: 'Al-Shatri' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'ajamy',
    serverBaseUrl: 'https://server10.mp3quran.net/ajm',
    name: {
      ar: 'أحمد بن علي العجمي',
      fr: 'Ahmed Al-Ajmy',
      en: 'Ahmed Al-Ajmy',
    },
    shortName: { ar: 'العجمي', fr: 'Al-Ajmy', en: 'Al-Ajmy' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'hudhaify',
    serverBaseUrl: 'https://server9.mp3quran.net/hthfi',
    name: {
      ar: 'علي بن عبد الرحمن الحذيفي',
      fr: 'Ali Al-Hudhaify',
      en: 'Ali Al-Hudhaify',
    },
    shortName: { ar: 'الحذيفي', fr: 'Al-Hudhaify', en: 'Al-Hudhaify' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'ayyoub',
    serverBaseUrl: 'https://server8.mp3quran.net/ayyub',
    name: {
      ar: 'محمد أيوب',
      fr: 'Muhammad Ayyub',
      en: 'Muhammad Ayyub',
    },
    shortName: { ar: 'محمد أيوب', fr: 'M. Ayyub', en: 'M. Ayyub' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'hanirifai',
    serverBaseUrl: 'https://server8.mp3quran.net/hani',
    name: {
      ar: 'هاني الرفاعي',
      fr: 'Hani Ar-Rifai',
      en: 'Hani Ar-Rifai',
    },
    shortName: { ar: 'هاني الرفاعي', fr: 'Ar-Rifai', en: 'Ar-Rifai' },
    style: 'murattal',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
  },
  {
    id: 'abdulbasit_mujawwad',
    serverBaseUrl: 'https://server7.mp3quran.net/basit/Almusshaf-Al-Mojawwad',
    name: {
      ar: 'عبد الباسط عبد الصمد (مجود)',
      fr: 'Abdul Basit (Mujawwad)',
      en: 'Abdul Basit (Mujawwad)',
    },
    shortName: { ar: 'عبد الباسط مجود', fr: 'Abdul Basit (M.)', en: 'Abdul Basit (M.)' },
    style: 'mujawwad',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'مصر', fr: 'Égypte', en: 'Egypt' },
  },
  {
    id: 'minshawi_mujawwad',
    serverBaseUrl: 'https://server10.mp3quran.net/minsh/Almusshaf-Al-Mojawwad',
    name: {
      ar: 'محمد صديق المنشاوي (مجود)',
      fr: 'Al-Minshawi (Mujawwad)',
      en: 'Al-Minshawi (Mujawwad)',
    },
    shortName: { ar: 'المنشاوي مجود', fr: 'Al-Minshawi (M.)', en: 'Al-Minshawi (M.)' },
    style: 'mujawwad',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'مصر', fr: 'Égypte', en: 'Egypt' },
  },
  {
    id: 'husary_mujawwad',
    serverBaseUrl: 'https://server13.mp3quran.net/husr/Almusshaf-Al-Mojawwad',
    name: {
      ar: 'محمود خليل الحصري (مجود)',
      fr: 'Al-Husary (Mujawwad)',
      en: 'Al-Husary (Mujawwad)',
    },
    shortName: { ar: 'الحصري مجود', fr: 'Al-Husary (M.)', en: 'Al-Husary (M.)' },
    style: 'mujawwad',
    riwayah: RIWAYAH_HAFS,
    country: { ar: 'مصر', fr: 'Égypte', en: 'Egypt' },
  },
];

export const FEATURED_SURAH_NUMBERS = [1, 2, 18, 36, 55, 56, 67, 112];

export interface TarteelSurahMeta {
  number: number;
  name: string;
  englishName: string;
  revelationType: 'Meccan' | 'Medinan';
  numberOfAyahs: number;
}

export function getFullSurahAudioUrl(reciter: TarteelReciter, surahNumber: number): string {
  const padded = String(Math.min(114, Math.max(1, Math.floor(surahNumber)))).padStart(3, '0');
  return `${reciter.serverBaseUrl}/${padded}.mp3`;
}

export function normalizeSearchDigits(input: string): string {
  return input
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .trim()
    .toLowerCase();
}
