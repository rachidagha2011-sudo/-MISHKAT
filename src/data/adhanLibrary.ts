export interface AdhanTrack {
  id: string;
  name: { ar: string; fr: string; en: string };
  location: { ar: string; fr: string; en: string };
  isFajr?: boolean;
  url: string;
}

const JSDELIVR_BASE = 'https://cdn.jsdelivr.net/gh/Kiwifu/adhan-mp3@main/';

function adhanUrl(filename: string): string {
  return `${JSDELIVR_BASE}${encodeURIComponent(filename)}`;
}

export const ADHAN_TRACKS: AdhanTrack[] = [
  {
    id: 'makkah_ali_mulla',
    name: { ar: 'علي بن أحمد ملا', fr: 'Ali ibn Ahmad Mulla', en: 'Ali ibn Ahmad Mulla' },
    location: { ar: 'المسجد الحرام · مكة المكرمة', fr: 'Masjid al-Haram · La Mecque', en: 'Masjid al-Haram · Makkah' },
    url: adhanUrl('Ali_Ibn_Ahmad_Mala_1_-_Al_Haram_Al_Maki_(علي_بن_أحمد_ملا_-_الحرم_المكي).mp3'),
  },
  {
    id: 'madinah_haram',
    name: { ar: 'الحرم المدني الشريف', fr: 'Mosquée du Prophète', en: 'Al-Masjid an-Nabawi' },
    location: { ar: 'المدينة المنورة', fr: 'Médine', en: 'Madinah' },
    url: adhanUrl('Adhan_Al_Haram_Al_Madani_-_Al_Madinah_1_(أذان_الحرم_المدني_-_المدينة_المنورة).mp3'),
  },
  {
    id: 'aqsa_jerusalem',
    name: { ar: 'المسجد الأقصى المبارك', fr: 'Mosquée Al-Aqsa', en: 'Al-Aqsa Mosque' },
    location: { ar: 'القدس الشريف · فلسطين', fr: 'Jérusalem · Palestine', en: 'Jerusalem · Palestine' },
    url: adhanUrl('Adhan_Al_Aqsa_-_Jerusalem_(أذان_المسجد_الأقصى_-_القدس).mp3'),
  },
  {
    id: 'alafasy_hq',
    name: { ar: 'مشاري راشد العفاسي', fr: 'Mishary Rashid Alafasy', en: 'Mishary Rashid Alafasy' },
    location: { ar: 'الكويت', fr: 'Koweït', en: 'Kuwait' },
    url: adhanUrl('Mishary_Al_Afasy_-_HQ_(مشاري_العفاسي).mp3'),
  },
  {
    id: 'morocco_marush',
    name: { ar: 'كمال محمد المرعوش', fr: 'Kamal Muhammad Al-Marush', en: 'Kamal Muhammad Al-Marush' },
    location: { ar: 'المغرب', fr: 'Maroc', en: 'Morocco' },
    url: adhanUrl('Kamal_Muhammad_Al_Marush_2_-_Morocco_(كمال_محمد_المرعوش_-_المغرب).mp3'),
  },
  {
    id: 'algeria_sulaiman',
    name: { ar: 'الحاج سليمان مختار', fr: 'Haj Sulaiman Mukhtar', en: 'Haj Sulaiman Mukhtar' },
    location: { ar: 'الجزائر', fr: 'Algérie', en: 'Algeria' },
    url: adhanUrl('Haj_Sulaiman_Mukhtar_-_Algeria_(حاج_سليمان_مختار_-_الجزائر).mp3'),
  },
  {
    id: 'tunisia_adhan',
    name: { ar: 'الأذان التونسي', fr: 'Adhan de Tunisie', en: 'Tunisian Adhan' },
    location: { ar: 'تونس', fr: 'Tunisie', en: 'Tunisia' },
    url: adhanUrl('Adhan_Tunisia_(أذان_تونس).mp3'),
  },
  {
    id: 'abdulbasit_egypt',
    name: { ar: 'عبد الباسط عبد الصمد', fr: 'Abdulbasit Abdusamad', en: 'Abdulbasit Abdusamad' },
    location: { ar: 'مصر', fr: 'Égypte', en: 'Egypt' },
    url: adhanUrl('Abdulbasit_Abdusamad_1_-_Egypt_(عبد_الباسط_عبد_الصمد_-_مصر).mp3'),
  },
  {
    id: 'qatami_hq',
    name: { ar: 'ناصر القطامي', fr: 'Nasser Al-Qatami', en: 'Nasser Al-Qatami' },
    location: { ar: 'المملكة العربية السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
    url: adhanUrl('Nasser_Al_Qatami_-_HQ_(ناصر_القطامي).mp3'),
  },
  {
    id: 'minshawi_egypt',
    name: { ar: 'محمد صديق المنشاوي', fr: 'Mohamed Siddiq El-Minshawi', en: 'Mohamed Siddiq El-Minshawi' },
    location: { ar: 'مصر', fr: 'Égypte', en: 'Egypt' },
    url: adhanUrl('Mohamed_Siddiq_El-Minshawi_-_Egypt_1_(محمد_صديق_المنشاوي_-_مصر).mp3'),
  },
  {
    id: 'fajr_makkah',
    name: { ar: 'أذان الفجر — الحرم المكي', fr: 'Adhan du Fajr · La Mecque', en: 'Fajr Adhan · Makkah' },
    location: { ar: 'المسجد الحرام (الصلاة خير من النوم)', fr: 'Masjid al-Haram (Fajr)', en: 'Masjid al-Haram (Fajr)' },
    isFajr: true,
    url: adhanUrl('Adhan_Fajr_Al_Haram_Al_Maki_(أذان_الفجر_الحرم_المكي).mp3'),
  },
  {
    id: 'fajr_madinah',
    name: { ar: 'أذان الفجر — الحرم المدني', fr: 'Adhan du Fajr · Médine', en: 'Fajr Adhan · Madinah' },
    location: { ar: 'المدينة المنورة (الصلاة خير من النوم)', fr: 'Al-Masjid an-Nabawi (Fajr)', en: 'Al-Masjid an-Nabawi (Fajr)' },
    isFajr: true,
    url: adhanUrl('Adhan_Fajr_Al_Haram_Al_Madani_(أذان_الفجر_الحرم_المدني).mp3'),
  },
  {
    id: 'fajr_algeria',
    name: { ar: 'أذان الفجر — الجزائر', fr: 'Adhan du Fajr · Algérie', en: 'Fajr Adhan · Algeria' },
    location: { ar: 'الجزائر (الصلاة خير من النوم)', fr: 'Algérie (Fajr)', en: 'Algeria (Fajr)' },
    isFajr: true,
    url: adhanUrl('Adhan_Fajr_Algeria_(أذان_الفجر_الجزائر).mp3'),
  },
];

export const DEFAULT_ADHAN_ID = 'makkah_ali_mulla';
export const DEFAULT_FAJR_ADHAN_ID = 'fajr_makkah';

export function getAdhanById(id: string): AdhanTrack {
  return ADHAN_TRACKS.find((t) => t.id === id) || ADHAN_TRACKS[0];
}

export interface AdhanPhrase {
  ar: string;
  count: string;
  fr: string;
  en: string;
}

export const ADHAN_PHRASES_STANDARD: AdhanPhrase[] = [
  { ar: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ', count: '×2', fr: 'Allah est le Plus Grand', en: 'God is the Greatest' },
  { ar: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ', count: '×2', fr: 'J’atteste qu’il n’y a de divinité qu’Allah', en: 'I bear witness that there is no deity except God' },
  { ar: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', count: '×2', fr: 'J’atteste que Muhammad est le Messager d’Allah', en: 'I bear witness that Muhammad is the Messenger of God' },
  { ar: 'حَيَّ عَلَى الصَّلَاةِ', count: '×2', fr: 'Venez à la prière', en: 'Come to prayer' },
  { ar: 'حَيَّ عَلَى الْفَلَاحِ', count: '×2', fr: 'Venez au succès', en: 'Come to success' },
  { ar: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ', count: '×1', fr: 'Allah est le Plus Grand', en: 'God is the Greatest' },
  { ar: 'لَا إِلَهَ إِلَّا اللَّهُ', count: '×1', fr: 'Il n’y a de divinité qu’Allah', en: 'There is no deity except God' },
];

export const ADHAN_FAJR_ADDITION: AdhanPhrase = {
  ar: 'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
  count: '×2',
  fr: 'La prière est meilleure que le sommeil (au Fajr)',
  en: 'Prayer is better than sleep (at Fajr)',
};

export const ADHAN_AFTER_DUA = {
  ar: 'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ.',
  source: { ar: 'صحيح البخاري', fr: 'Sahih al-Bukhari', en: 'Sahih al-Bukhari' },
  fr: 'Ô Allah, Seigneur de cet appel parfait et de la prière qui va s’accomplir, accorde à Muhammad la Wasilah et la supériorité, et ressuscite-le dans le rang loué que Tu lui as promis.',
  en: 'O God, Lord of this perfect call and established prayer, grant Muhammad the means of intercession and virtue, and raise him to the praised station that You have promised him.',
};

// Shared singleton HTMLAudioElement so only one Adhan plays across the app
export interface AdhanPlaybackState {
  playingTrackId: string | null;
  loading: boolean;
  error: boolean;
  currentTime: number;
  duration: number;
  volume: number;
}

type Listener = (state: AdhanPlaybackState) => void;

const listeners = new Set<Listener>();
let sharedAudio: HTMLAudioElement | null = null;
let state: AdhanPlaybackState = {
  playingTrackId: null,
  loading: false,
  error: false,
  currentTime: 0,
  duration: 0,
  volume: 0.9,
};

function emit() {
  for (const l of listeners) l({ ...state });
}

function getAudio(): HTMLAudioElement {
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'none';
    sharedAudio.volume = state.volume;
    sharedAudio.addEventListener('timeupdate', () => {
      state = { ...state, currentTime: sharedAudio?.currentTime || 0, duration: sharedAudio?.duration || 0 };
      emit();
    });
    sharedAudio.addEventListener('loadedmetadata', () => {
      state = { ...state, duration: sharedAudio?.duration || 0 };
      emit();
    });
    sharedAudio.addEventListener('playing', () => {
      state = { ...state, loading: false, error: false };
      emit();
    });
    sharedAudio.addEventListener('ended', () => {
      state = { ...state, playingTrackId: null, loading: false, currentTime: 0 };
      emit();
    });
    sharedAudio.addEventListener('error', () => {
      state = { ...state, playingTrackId: null, loading: false, error: true };
      emit();
    });
  }
  return sharedAudio;
}

export function subscribeAdhanState(listener: Listener): () => void {
  listeners.add(listener);
  listener({ ...state });
  return () => {
    listeners.delete(listener);
  };
}

export async function playAdhanById(trackId: string): Promise<boolean> {
  const track = getAdhanById(trackId);
  const audio = getAudio();
  try {
    if (audio.src !== track.url) {
      audio.src = track.url;
    }
    audio.currentTime = 0;
    audio.volume = state.volume;
    state = { ...state, playingTrackId: track.id, loading: true, error: false, currentTime: 0 };
    emit();
    await audio.play();
    state = { ...state, loading: false, error: false };
    emit();
    return true;
  } catch {
    state = { ...state, playingTrackId: null, loading: false, error: true };
    emit();
    return false;
  }
}

export function stopAdhanAudio(): void {
  if (sharedAudio) {
    try {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }
  state = { ...state, playingTrackId: null, loading: false, currentTime: 0 };
  emit();
}

export function seekAdhanAudio(sec: number): void {
  if (sharedAudio && Number.isFinite(sec)) {
    sharedAudio.currentTime = Math.max(0, sec);
  }
}

export function setAdhanVolume(vol: number): void {
  const clamped = Math.max(0, Math.min(1, vol));
  state = { ...state, volume: clamped };
  if (sharedAudio) sharedAudio.volume = clamped;
  emit();
}
