export interface QuranReciter {
  id: string;
  name: string;
  shortName: string;
  style: 'مرتل' | 'مجود';
  bitrate: 128 | 64;
}

export const QURAN_RECITERS: QuranReciter[] = [
  {
    id: 'ar.alafasy',
    name: 'مشاري راشد العفاسي',
    shortName: 'العفاسي',
    style: 'مرتل',
    bitrate: 128,
  },
  {
    id: 'ar.mahermuaiqly',
    name: 'ماهر بن حمد المعيقلي',
    shortName: 'ماهر المعيقلي',
    style: 'مرتل',
    bitrate: 128,
  },
  {
    id: 'ar.abdulbasitmurattal',
    name: 'عبد الباسط عبد الصمد',
    shortName: 'عبد الباسط',
    style: 'مرتل',
    bitrate: 64,
  },
  {
    id: 'ar.abdulsamad',
    name: 'عبد الباسط عبد الصمد',
    shortName: 'عبد الباسط',
    style: 'مجود',
    bitrate: 64,
  },
  {
    id: 'ar.minshawi',
    name: 'محمد صديق المنشاوي',
    shortName: 'المنشاوي',
    style: 'مرتل',
    bitrate: 128,
  },
  {
    id: 'ar.minshawimujawwad',
    name: 'محمد صديق المنشاوي',
    shortName: 'المنشاوي',
    style: 'مجود',
    bitrate: 64,
  },
  {
    id: 'ar.husary',
    name: 'محمود خليل الحصري',
    shortName: 'الحصري',
    style: 'مرتل',
    bitrate: 128,
  },
  {
    id: 'ar.husarymujawwad',
    name: 'محمود خليل الحصري',
    shortName: 'الحصري',
    style: 'مجود',
    bitrate: 128,
  },
  {
    id: 'ar.saoodshuraym',
    name: 'سعود بن إبراهيم الشريم',
    shortName: 'الشريم',
    style: 'مرتل',
    bitrate: 64,
  },
  {
    id: 'ar.shaatree',
    name: 'أبو بكر الشاطري',
    shortName: 'الشاطري',
    style: 'مرتل',
    bitrate: 128,
  },
  {
    id: 'ar.ahmedajamy',
    name: 'أحمد بن علي العجمي',
    shortName: 'العجمي',
    style: 'مرتل',
    bitrate: 128,
  },
  {
    id: 'ar.hudhaify',
    name: 'علي بن عبد الرحمن الحذيفي',
    shortName: 'الحذيفي',
    style: 'مرتل',
    bitrate: 128,
  },
  {
    id: 'ar.muhammadayyoub',
    name: 'محمد أيوب',
    shortName: 'محمد أيوب',
    style: 'مرتل',
    bitrate: 128,
  },
  {
    id: 'ar.hanirifai',
    name: 'هاني الرفاعي',
    shortName: 'هاني الرفاعي',
    style: 'مرتل',
    bitrate: 64,
  },
];

export function getAyahAudioUrl(reciter: QuranReciter, globalAyahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio/${reciter.bitrate}/${reciter.id}/${globalAyahNumber}.mp3`;
}
