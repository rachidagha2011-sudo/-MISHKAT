import { stopAdhanAudio } from './adhanLibrary';

export type RadioCategory =
  | 'quran'
  | 'reciters'
  | 'knowledge'
  | 'adhkar'
  | 'translations';

export interface RadioStation {
  id: string;
  category: RadioCategory;
  name: { ar: string; fr: string; en: string };
  subtitle: { ar: string; fr: string; en: string };
  url: string;
  featured?: boolean;
  tag?: { ar: string; fr: string; en: string };
}

const Q = 'https://backup.qurango.net/radio/';

// All stream URLs verified HTTP 200 | audio/mpeg | Access-Control-Allow-Origin: *
export const RADIO_STATIONS: RadioStation[] = [
  // General Quran & Surahs
  {
    id: 'mix',
    category: 'quran',
    name: { ar: 'إذاعة القرآن الكريم العامة', fr: 'Radio Coran — Sélection variée', en: 'General Holy Quran Radio' },
    subtitle: { ar: 'تلاوات متنوعة لمختلف القراء على مدار الساعة', fr: 'Récitations variées 24h/24', en: 'Diverse recitations around the clock' },
    url: `${Q}mix`,
    featured: true,
  },
  {
    id: 'tarateel',
    category: 'quran',
    name: { ar: 'تراتيل قصيرة متميزة', fr: 'Courtes récitations choisies', en: 'Featured Short Recitations' },
    subtitle: { ar: 'مقاطع قرآنية خاشعة وقصيرة', fr: 'Passages brefs et apaisants', en: 'Short tranquil Quran passages' },
    url: `${Q}tarateel`,
    featured: true,
  },
  {
    id: 'sakeenah',
    category: 'quran',
    name: { ar: 'آيات السكينة والطمأنينة', fr: 'Versets de sérénité', en: 'Verses of Tranquility' },
    subtitle: { ar: 'تلاوات تبعث الهدوء وانشراح الصدر', fr: 'Récitations pour la paix du cœur', en: 'Soothing verses for peace of heart' },
    url: `${Q}sakeenah`,
    featured: true,
  },
  {
    id: 'albaqarah',
    category: 'quran',
    name: { ar: 'إذاعة سورة البقرة', fr: 'Sourate Al-Baqarah en continu', en: 'Surah Al-Baqarah Radio' },
    subtitle: { ar: 'سورة البقرة كاملة لعدد من القراء', fr: 'Al-Baqarah par divers récitateurs', en: 'Complete Surah Al-Baqarah by various reciters' },
    url: `${Q}albaqarah`,
  },
  {
    id: 'mulk',
    category: 'quran',
    name: { ar: 'إذاعة سورة الملك', fr: 'Sourate Al-Mulk en continu', en: 'Surah Al-Mulk Radio' },
    subtitle: { ar: 'تلاوات خاشعة لسورة الملك', fr: 'Récitations de Sourate Al-Mulk', en: 'Continuous recitation of Surah Al-Mulk' },
    url: `${Q}Surah_Al-Mulk`,
  },

  // Famous Reciters
  {
    id: 'sudais',
    category: 'reciters',
    name: { ar: 'عبد الرحمن السديس', fr: 'Abdurrahman As-Sudais', en: 'Abdurrahman As-Sudais' },
    subtitle: { ar: 'إمام الحرم المكي الشريف', fr: 'Imam de la Mosquée Sacrée · La Mecque', en: 'Imam of Masjid al-Haram · Makkah' },
    url: `${Q}abdulrahman_alsudaes`,
    featured: true,
  },
  {
    id: 'shuraim',
    category: 'reciters',
    name: { ar: 'سعود الشريم', fr: 'Saud Ash-Shuraim', en: 'Saud Ash-Shuraim' },
    subtitle: { ar: 'إمام الحرم المكي الشريف', fr: 'Mosquée Sacrée · La Mecque', en: 'Masjid al-Haram · Makkah' },
    url: `${Q}saud_alshuraim`,
  },
  {
    id: 'maher',
    category: 'reciters',
    name: { ar: 'ماهر المعيقلي', fr: 'Maher Al-Muaiqly', en: 'Maher Al-Muaiqly' },
    subtitle: { ar: 'إمام الحرم المكي الشريف', fr: 'Imam de la Mosquée Sacrée · La Mecque', en: 'Imam of Masjid al-Haram · Makkah' },
    url: `${Q}maher`,
    featured: true,
  },
  {
    id: 'huthaifi',
    category: 'reciters',
    name: { ar: 'علي بن عبد الرحمن الحذيفي', fr: 'Ali Al-Hudhaify', en: 'Ali Al-Hudhaify' },
    subtitle: { ar: 'إمام المسجد النبوي الشريف', fr: 'Imam de la Mosquée du Prophète · Médine', en: 'Imam of Al-Masjid an-Nabawi · Madinah' },
    url: `${Q}ali_alhuthaifi`,
  },
  {
    id: 'bandar',
    category: 'reciters',
    name: { ar: 'بندر بليلة', fr: 'Bandar Baleelah', en: 'Bandar Baleelah' },
    subtitle: { ar: 'إمام الحرم المكي الشريف', fr: 'Imam de la Mosquée Sacrée · La Mecque', en: 'Imam of Masjid al-Haram · Makkah' },
    url: `${Q}bandar_balilah`,
  },
  {
    id: 'alafasy',
    category: 'reciters',
    name: { ar: 'مشاري راشد العفاسي', fr: 'Mishary Rashid Alafasy', en: 'Mishary Rashid Alafasy' },
    subtitle: { ar: 'المصحف المرتل · الكويت', fr: 'Récitation murattal · Koweït', en: 'Murattal recitation · Kuwait' },
    url: `${Q}mishary_alafasi`,
    featured: true,
  },
  {
    id: 'qazabri',
    category: 'reciters',
    name: { ar: 'عمر القزابري', fr: 'Omar Al-Qazabri', en: 'Omar Al-Qazabri' },
    subtitle: { ar: 'المغرب · تلاوة ندية خاشعة', fr: 'Maroc · Récitation émouvante', en: 'Morocco · Heartfelt recitation' },
    url: `${Q}omar_alqazabri`,
    featured: true,
    tag: { ar: 'ورش عن نافع', fr: 'Warsh', en: 'Warsh' },
  },
  {
    id: 'koshi',
    category: 'reciters',
    name: { ar: 'العيون الكوشي', fr: 'Al-Uyoun Al-Koshi', en: 'Al-Uyoun Al-Koshi' },
    subtitle: { ar: 'المغرب · رواية ورش عن نافع', fr: 'Maroc · Lecture Warsh', en: 'Morocco · Warsh narration' },
    url: `${Q}aloyoon_alkoshi`,
    tag: { ar: 'ورش عن نافع', fr: 'Warsh', en: 'Warsh' },
  },
  {
    id: 'yassen',
    category: 'reciters',
    name: { ar: 'القارئ ياسين الجزائري', fr: 'Yassine Al-Jazairi', en: 'Yassine Al-Jazairi' },
    subtitle: { ar: 'الجزائر · رواية ورش عن نافع', fr: 'Algérie · Lecture Warsh', en: 'Algeria · Warsh narration' },
    url: `${Q}alqaria_yassen`,
    tag: { ar: 'ورش عن نافع', fr: 'Warsh', en: 'Warsh' },
  },
  {
    id: 'abdulbasit_mojawwad',
    category: 'reciters',
    name: { ar: 'عبد الباسط عبد الصمد', fr: 'Abdulbasit Abdusamad', en: 'Abdulbasit Abdusamad' },
    subtitle: { ar: 'مصر · المصحف المجود الخالد', fr: 'Égypte · Style mujawwad', en: 'Egypt · Classic mujawwad' },
    url: `${Q}abdulbasit_abdulsamad_mojawwad`,
    tag: { ar: 'مجود', fr: 'Mujawwad', en: 'Mujawwad' },
  },
  {
    id: 'abdulbasit_warsh',
    category: 'reciters',
    name: { ar: 'عبد الباسط عبد الصمد (ورش)', fr: 'Abdulbasit Abdusamad (Warsh)', en: 'Abdulbasit Abdusamad (Warsh)' },
    subtitle: { ar: 'مصر · برواية ورش عن نافع', fr: 'Égypte · Lecture Warsh', en: 'Egypt · Warsh narration' },
    url: `${Q}abdulbasit_abdulsamad_warsh`,
    tag: { ar: 'ورش عن نافع', fr: 'Warsh', en: 'Warsh' },
  },
  {
    id: 'minshawi',
    category: 'reciters',
    name: { ar: 'محمد صديق المنشاوي', fr: 'Mohamed Siddiq El-Minshawi', en: 'Mohamed Siddiq El-Minshawi' },
    subtitle: { ar: 'مصر · صوت الخشوع والصفاء', fr: 'Égypte · Voix de recueillement', en: 'Egypt · Voice of humility' },
    url: `${Q}mohammed_siddiq_alminshawi`,
  },
  {
    id: 'husary',
    category: 'reciters',
    name: { ar: 'محمود خليل الحصري', fr: 'Mahmoud Khalil Al-Husary', en: 'Mahmoud Khalil Al-Husary' },
    subtitle: { ar: 'مصر · المصحف المرتل المتقن', fr: 'Égypte · Récitation de référence', en: 'Egypt · Master Murattal' },
    url: `${Q}mahmoud_khalil_alhussary`,
  },
  {
    id: 'husary_warsh',
    category: 'reciters',
    name: { ar: 'محمود خليل الحصري (ورش)', fr: 'Mahmoud Khalil Al-Husary (Warsh)', en: 'Mahmoud Khalil Al-Husary (Warsh)' },
    subtitle: { ar: 'مصر · برواية ورش عن نافع', fr: 'Égypte · Lecture Warsh', en: 'Egypt · Warsh narration' },
    url: `${Q}mahmoud_khalil_alhussary_warsh`,
    tag: { ar: 'ورش عن نافع', fr: 'Warsh', en: 'Warsh' },
  },
  {
    id: 'ghamdi',
    category: 'reciters',
    name: { ar: 'سعد الغامدي', fr: 'Saad Al-Ghamdi', en: 'Saad Al-Ghamdi' },
    subtitle: { ar: 'تلاوة عذبة ومتقنة', fr: 'Récitation douce et claire', en: 'Clear and melodious recitation' },
    url: `${Q}saad_alghamdi`,
  },
  {
    id: 'dosari',
    category: 'reciters',
    name: { ar: 'ياسر الدوسري', fr: 'Yasser Al-Dosari', en: 'Yasser Al-Dosari' },
    subtitle: { ar: 'إمام الحرم المكي الشريف', fr: 'Imam de la Mosquée Sacrée', en: 'Imam of Masjid al-Haram' },
    url: `${Q}yasser_aldosari`,
  },
  {
    id: 'qatami',
    category: 'reciters',
    name: { ar: 'ناصر القطامي', fr: 'Nasser Al-Qatami', en: 'Nasser Al-Qatami' },
    subtitle: { ar: 'تلاوات مؤثرة وخاشعة', fr: 'Récitations émouvantes', en: 'Moving heartfelt recitations' },
    url: `${Q}nasser_alqatami`,
  },
  {
    id: 'jileel',
    category: 'reciters',
    name: { ar: 'خالد الجليل', fr: 'Khalid Al-Jileel', en: 'Khalid Al-Jileel' },
    subtitle: { ar: 'صوت خاشع ومميز', fr: 'Voix profonde et émouvante', en: 'Deep and moving voice' },
    url: `${Q}khalid_aljileel`,
  },
  {
    id: 'hazza',
    category: 'reciters',
    name: { ar: 'هزاع البلوشي', fr: 'Hazza Al-Balushi', en: 'Hazza Al-Balushi' },
    subtitle: { ar: 'تلاوات هادئة ومريحة للقلب', fr: 'Récitation calme et apaisante', en: 'Calm and soothing recitation' },
    url: `${Q}hazza`,
  },

  // Tafseer, Hadith, Seerah & Islamic Knowledge
  {
    id: 'tafseer',
    category: 'knowledge',
    name: { ar: 'تفسير القرآن الكريم', fr: 'Exégèse du Saint Coran (Tafsir)', en: 'Holy Quran Tafseer' },
    subtitle: { ar: 'شرح الآيات وتدبر معانيها', fr: 'Explication et méditation des versets', en: 'Explanation and reflection on verses' },
    url: `${Q}tafseer`,
    featured: true,
  },
  {
    id: 'mukhtasar_tafsir',
    category: 'knowledge',
    name: { ar: 'المختصر في تفسير القرآن', fr: 'Al-Mukhtasar en Tafsir', en: 'Al-Mukhtasar Quran Tafseer' },
    subtitle: { ar: 'تفسير ميسّر ومختصر للسور', fr: 'Exégèse simplifiée des sourates', en: 'Concise and accessible Tafseer' },
    url: `${Q}mukhtasartafsir`,
  },
  {
    id: 'bukhari',
    category: 'knowledge',
    name: { ar: 'إذاعة صحيح البخاري', fr: 'Sahih al-Bukhari Radio', en: 'Sahih al-Bukhari Radio' },
    subtitle: { ar: 'قراءة مستمرة لأحاديث صحيح البخاري', fr: 'Lecture audio continue des hadiths', en: 'Continuous audio of Sahih al-Bukhari' },
    url: `${Q}saheh-bokharee`,
  },
  {
    id: 'muslim',
    category: 'knowledge',
    name: { ar: 'إذاعة صحيح مسلم', fr: 'Sahih Muslim Radio', en: 'Sahih Muslim Radio' },
    subtitle: { ar: 'قراءة مستمرة لأحاديث صحيح مسلم', fr: 'Lecture audio continue de Sahih Muslim', en: 'Continuous audio of Sahih Muslim' },
    url: `${Q}saheh-muslim`,
  },
  {
    id: 'riyad',
    category: 'knowledge',
    name: { ar: 'رياض الصالحين', fr: 'Riyad as-Salihin', en: 'Riyad as-Salihin' },
    subtitle: { ar: 'جواهر الحديث في الأخلاق والآداب', fr: 'Les jardins des vertueux', en: 'Gardens of the Righteous' },
    url: `${Q}riyad`,
  },
  {
    id: 'alanbiya',
    category: 'knowledge',
    name: { ar: 'إذاعة قصص الأنبياء', fr: 'Histoires des Prophètes', en: 'Stories of the Prophets' },
    subtitle: { ar: 'سِيَر وعِبر من قصص الرسل عليهم السلام', fr: 'Récits et leçons des Prophètes', en: 'Lessons from the lives of the Prophets' },
    url: `${Q}alanbiya`,
  },
  {
    id: 'sahabah',
    category: 'knowledge',
    name: { ar: 'صور من حياة الصحابة والتابعين', fr: 'Vie des Compagnons (Sahaba)', en: 'Lives of the Companions' },
    subtitle: { ar: 'مواقف مضيئة من السلف الصالح', fr: 'Portraits inspirants des Compagnons', en: 'Inspiring stories of the Companions' },
    url: `${Q}sahabah`,
  },
  {
    id: 'seerah',
    category: 'knowledge',
    name: { ar: 'في ظلال السيرة النبوية', fr: 'À l’ombre de la Sira', en: 'In the Shade of the Seerah' },
    subtitle: { ar: 'سيرة النبي ﷺ في 400 حلقة مسموعة', fr: '400 épisodes sur la vie du Prophète ﷺ', en: '400 episodes on the Prophet’s life ﷺ' },
    url: `${Q}fi_zilal_alsiyra`,
  },
  {
    id: 'shmaeel',
    category: 'knowledge',
    name: { ar: 'الشمائل المحمدية', fr: 'Les qualités du Prophète ﷺ', en: 'Prophetic Characteristics' },
    subtitle: { ar: 'وصف أخلاق النبي ﷺ وهديه الكريم', fr: 'Portrait moral et prophétique ﷺ', en: 'Character and guidance of the Prophet ﷺ' },
    url: `${Q}shmaeel`,
  },
  {
    id: 'fatwa',
    category: 'knowledge',
    name: { ar: 'إذاعة الفتاوى العامة', fr: 'Radio Fatawa & Jurisprudence', en: 'General Fatwa Radio' },
    subtitle: { ar: 'إجابات فقهية ميسرة في العبادات والمعاملات', fr: 'Réponses fiqh sur la vie quotidienne', en: 'Practical Islamic rulings & Q&A' },
    url: `${Q}fatwa`,
  },

  // Adhkar & Ruqyah
  {
    id: 'athkar_sabah',
    category: 'adhkar',
    name: { ar: 'أذكار الصباح', fr: 'Adhkar du matin', en: 'Morning Adhkar' },
    subtitle: { ar: 'حصن المسلم لبداية يوم مبارك', fr: 'Invocations matinales de protection', en: 'Morning remembrance & protection' },
    url: `${Q}athkar_sabah`,
    featured: true,
  },
  {
    id: 'athkar_masa',
    category: 'adhkar',
    name: { ar: 'أذكار المساء', fr: 'Adhkar du soir', en: 'Evening Adhkar' },
    subtitle: { ar: 'طمأنينة وحفظ في المساء والليل', fr: 'Invocations du soir et de la nuit', en: 'Evening remembrance & tranquility' },
    url: `${Q}athkar_masa`,
  },
  {
    id: 'roqiah',
    category: 'adhkar',
    name: { ar: 'الرقية الشرعية', fr: 'Roqya légiférée', en: 'Ruqyah Shari‘ah' },
    subtitle: { ar: 'آيات وأدعية الرقية الشرعية الصحيحة', fr: 'Versets et invocations de guérison', en: 'Authentic healing verses & supplications' },
    url: `${Q}roqiah`,
  },

  // Translations
  {
    id: 'tr_fr',
    category: 'translations',
    name: { ar: 'ترجمة معاني القرآن — الفرنسية', fr: 'Traduction du Coran · Français', en: 'Quran Translation · French' },
    subtitle: { ar: 'تلاوة عربية مع ترجمة المعاني بالفرنسية', fr: 'Récitation arabe avec sens en français', en: 'Arabic recitation with French meaning' },
    url: `${Q}translation_quran_french`,
    tag: { ar: 'FR', fr: 'FR', en: 'FR' },
  },
  {
    id: 'tr_en',
    category: 'translations',
    name: { ar: 'ترجمة معاني القرآن — الإنجليزية', fr: 'Traduction du Coran · Anglais', en: 'Quran Translation · English' },
    subtitle: { ar: 'تلاوة عربية مع ترجمة المعاني بالإنجليزية', fr: 'Récitation arabe avec sens en anglais', en: 'Arabic recitation with English meaning' },
    url: `${Q}translation_quran_english_basit`,
    tag: { ar: 'EN', fr: 'EN', en: 'EN' },
  },
  {
    id: 'tr_tz',
    category: 'translations',
    name: { ar: 'ترجمة معاني القرآن — الأمازيغية', fr: 'Traduction du Coran · Tamazight', en: 'Quran Translation · Tamazight' },
    subtitle: { ar: 'تلاوة عربية مع ترجمة المعاني بالأمازيغية', fr: 'Récitation arabe avec sens en tamazight', en: 'Arabic recitation with Tamazight meaning' },
    url: `${Q}translation_quran_tamazight`,
    tag: { ar: 'ⵜⴰⵎⴰⵣⵉⵖⵜ', fr: 'Tamazight', en: 'Tamazight' },
  },
];

export const RADIO_FAVORITES_KEY = 'mishkat_radio_favorites_v1';
export const RADIO_LAST_KEY = 'mishkat_radio_last_v1';

export function getStationById(id: string): RadioStation {
  return RADIO_STATIONS.find((s) => s.id === id) || RADIO_STATIONS[0];
}

export function loadRadioFavorites(): string[] {
  try {
    const raw = localStorage.getItem(RADIO_FAVORITES_KEY);
    if (!raw) return ['mix', 'sudais', 'qazabri', 'tafseer'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveRadioFavorites(ids: string[]): void {
  try {
    localStorage.setItem(RADIO_FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

export function loadLastStationId(): string {
  try {
    const id = localStorage.getItem(RADIO_LAST_KEY);
    if (id && RADIO_STATIONS.some((s) => s.id === id)) return id;
  } catch {
    // ignore
  }
  return RADIO_STATIONS[0].id;
}

export function saveLastStationId(id: string): void {
  try {
    localStorage.setItem(RADIO_LAST_KEY, id);
  } catch {
    // ignore
  }
}

// Shared singleton HTMLAudioElement so live radio keeps playing across tabs
export interface RadioPlaybackState {
  stationId: string;
  isPlaying: boolean;
  loading: boolean;
  error: boolean;
  volume: number;
  muted: boolean;
  sleepRemainingSec: number;
}

type RadioListener = (state: RadioPlaybackState) => void;

const listeners = new Set<RadioListener>();
let audioEl: HTMLAudioElement | null = null;
let sleepTimerId: number | null = null;
let sleepEndAt: number | null = null;

let state: RadioPlaybackState = {
  stationId: loadLastStationId(),
  isPlaying: false,
  loading: false,
  error: false,
  volume: 0.9,
  muted: false,
  sleepRemainingSec: 0,
};

function emit() {
  for (const l of listeners) l({ ...state });
}

function getAudio(): HTMLAudioElement {
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.preload = 'none';
    audioEl.volume = state.muted ? 0 : state.volume;
    audioEl.addEventListener('playing', () => {
      state = { ...state, isPlaying: true, loading: false, error: false };
      emit();
    });
    audioEl.addEventListener('waiting', () => {
      if (state.isPlaying) {
        state = { ...state, loading: true };
        emit();
      }
    });
    audioEl.addEventListener('error', () => {
      state = { ...state, isPlaying: false, loading: false, error: true };
      emit();
    });
    audioEl.addEventListener('pause', () => {
      // Only update if not actively switching tracks
      if (!state.loading) {
        state = { ...state, isPlaying: false };
        emit();
      }
    });
  }
  return audioEl;
}

export function subscribeRadioState(listener: RadioListener): () => void {
  listeners.add(listener);
  listener({ ...state });
  return () => {
    listeners.delete(listener);
  };
}

export async function playRadioStation(stationId: string): Promise<boolean> {
  stopAdhanAudio();
  const station = getStationById(stationId);
  saveLastStationId(station.id);
  const audio = getAudio();

  try {
    state = { ...state, stationId: station.id, isPlaying: true, loading: true, error: false };
    emit();

    // Pause and set stream URL freshly so live edge plays reliably
    audio.pause();
    audio.src = station.url;
    audio.volume = state.muted ? 0 : state.volume;
    audio.load();
    await audio.play();

    state = { ...state, stationId: station.id, isPlaying: true, loading: false, error: false };
    emit();
    return true;
  } catch {
    state = { ...state, isPlaying: false, loading: false, error: true };
    emit();
    return false;
  }
}

export function stopRadioStream(): void {
  if (audioEl) {
    try {
      audioEl.pause();
      audioEl.removeAttribute('src');
      audioEl.load();
    } catch {
      // ignore
    }
  }
  state = { ...state, isPlaying: false, loading: false };
  emit();
}

export function setRadioVolume(vol: number): void {
  const clamped = Math.max(0, Math.min(1, vol));
  state = { ...state, volume: clamped, muted: clamped === 0 };
  if (audioEl) audioEl.volume = clamped;
  emit();
}

export function toggleRadioMute(): void {
  const nextMuted = !state.muted;
  state = { ...state, muted: nextMuted };
  if (audioEl) audioEl.volume = nextMuted ? 0 : state.volume;
  emit();
}

export function setRadioSleepTimer(minutes: number): void {
  if (sleepTimerId !== null) {
    window.clearInterval(sleepTimerId);
    sleepTimerId = null;
  }
  if (minutes <= 0) {
    sleepEndAt = null;
    state = { ...state, sleepRemainingSec: 0 };
    emit();
    return;
  }
  sleepEndAt = Date.now() + minutes * 60000;
  state = { ...state, sleepRemainingSec: minutes * 60 };
  emit();
  sleepTimerId = window.setInterval(() => {
    if (!sleepEndAt) return;
    const rem = Math.max(0, Math.round((sleepEndAt - Date.now()) / 1000));
    if (rem <= 0) {
      if (sleepTimerId !== null) {
        window.clearInterval(sleepTimerId);
        sleepTimerId = null;
      }
      sleepEndAt = null;
      stopRadioStream();
      state = { ...state, sleepRemainingSec: 0 };
      emit();
    } else {
      state = { ...state, sleepRemainingSec: rem };
      emit();
    }
  }, 1000);
}
