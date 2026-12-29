import { Language } from '../i18n/translations';

export type StoryCategory =
  | 'prophets'
  | 'quranic_righteous'
  | 'companions'
  | 'scholars'
  | 'values';

export type StoryStatus = 'draft' | 'review' | 'published';

export type FactLevel = 'established' | 'historical';

export interface LocalizedText {
  ar: string;
  fr: string;
  en: string;
}

export type StoryFilmMood =
  | 'dawn'
  | 'rain'
  | 'water'
  | 'stars'
  | 'embers'
  | 'petals'
  | 'sunset';

export type StoryLifeStage =
  | 'origin'
  | 'youth'
  | 'mission'
  | 'trial'
  | 'triumph'
  | 'legacy';

export interface StoryEvent {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  factLevel: FactLevel;
  note?: LocalizedText;
  stage?: StoryLifeStage;
  imageUrl?: string;
  camera?: StoryCameraMotion;
  mood?: StoryFilmMood;
}

export interface StoryVerseRef {
  arabicText: string;
  surahRef: LocalizedText;
  translation: {
    fr: string;
    en: string;
  };
  kind: 'quran' | 'hadith';
}

export interface StoryGlossaryItem {
  term: LocalizedText;
  definition: LocalizedText;
}

export interface StoryQuizQuestion {
  id: string;
  question: LocalizedText;
  options: [LocalizedText, LocalizedText, LocalizedText, LocalizedText];
  correctIndex: number;
  explanation: LocalizedText;
}

export type StoryCameraMotion =
  | 'zoomIn'
  | 'zoomOut'
  | 'panLeft'
  | 'panRight'
  | 'pushRight'
  | 'pushLeft';

export interface StoryVideoScene {
  kicker: LocalizedText;
  headline: LocalizedText;
  subline: LocalizedText;
  durationSec: number;
  imageUrl?: string;
  camera?: StoryCameraMotion;
  mood?: StoryFilmMood;
  stage?: StoryLifeStage;
}

export type StorySymbolKey =
  | 'oasis'
  | 'tree'
  | 'ark'
  | 'sanctuary'
  | 'wheat'
  | 'sea'
  | 'lantern'
  | 'scales'
  | 'scroll'
  | 'crescent'
  | 'compass'
  | 'mountain';

export interface StoryRecord {
  id: string;
  category: StoryCategory;
  status: StoryStatus;
  order: number;
  isProphet: boolean;
  /** Optional generated 3D image path or admin-provided URL (no depiction of prophets). */
  imageUrl?: string;
  /** Optional custom audio narration URL (falls back to warm male /api/tts). */
  audioUrl?: string;
  /** Optional custom video URL (falls back to built-in symbolic Canvas educational video). */
  videoUrl?: string;
  symbol: StorySymbolKey;
  palette: {
    bgTop: string;
    bgBottom: string;
    accent: string;
    glow: string;
  };
  title: LocalizedText;
  subtitle: LocalizedText;
  summary: LocalizedText;
  eraLabel: LocalizedText;
  readingMinutes: number;
  events: StoryEvent[];
  verses: StoryVerseRef[];
  lessons: LocalizedText[];
  glossary: StoryGlossaryItem[];
  quiz: StoryQuizQuestion[];
  sources: LocalizedText[];
  authenticityNote: LocalizedText;
  videoScenes: StoryVideoScene[];
  updatedAt?: number;
  createdBy?: string;
}

export interface StoryProgressRecord {
  storyId: string;
  favorite: boolean;
  completed: boolean;
  quizScore: number;
  quizTotal: number;
  updatedAt: number;
}

export interface ProphetIndexEntry {
  order: number;
  name: LocalizedText;
  storyId?: string;
}

export const STORIES_HERO_IMAGE = '/src/assets/images/stories_hero_oasis_3d_1797770983951.jpg';
export const PROPHET_NUH_IMAGE = '/src/assets/images/prophet_nuh_ark_3d_1797770982665.jpg';
export const PROPHET_IBRAHIM_IMAGE = '/src/assets/images/prophet_ibrahim_valley_3d_1797770983129.jpg';
export const PROPHET_MUSA_IMAGE = '/src/assets/images/prophet_musa_sea_3d_1797770982868.jpg';
export const PROPHET_YUSUF_IMAGE = '/src/assets/images/prophet_yusuf_wheat_3d_1797770983198.jpg';
export const RIGHTEOUS_LIBRARY_IMAGE = '/src/assets/images/righteous_library_3d_1797770982750.jpg';

/** Cinematic 2D cel-shaded anime storyboard frames (strictly without depicting prophets' faces). */
export const ANIME_ADAM_IMAGE = '/src/assets/images/anime_adam_horizon_1798225122735.jpg';
export const ANIME_NUH_IMAGE = '/src/assets/images/anime_nuh_ark_1798225121958.jpg';
export const ANIME_IBRAHIM_IMAGE = '/src/assets/images/anime_ibrahim_arch_1798225123047.jpg';
export const ANIME_YUSUF_IMAGE = '/src/assets/images/anime_yusuf_courtyard_1798225123879.jpg';
export const ANIME_MUSA_IMAGE = '/src/assets/images/anime_musa_sea_1798225123279.jpg';
export const ANIME_COURTYARD_IMAGE = '/src/assets/images/anime_courtyard_scrolls_1798225125965.jpg';
export const ANIME_MAKKAH_DAWN_IMAGE = '/src/assets/images/anime_makkah_dawn_1798409483224.jpg';
export const ANIME_HIRA_STARS_IMAGE = '/src/assets/images/anime_hira_stars_1798409483384.jpg';
export const ANIME_MADINAH_PALMS_IMAGE = '/src/assets/images/anime_madinah_palms_1798409483748.jpg';
export const ANIME_KAABA_DUSK_IMAGE = '/src/assets/images/anime_kaaba_dusk_1798409484565.jpg';
export const ANIME_NILE_REEDS_IMAGE = '/src/assets/images/anime_nile_reeds_1798409485058.jpg';
export const ANIME_SINAI_GLOW_IMAGE = '/src/assets/images/anime_sinai_glow_1798409485231.jpg';
export const ANIME_BABYLON_FIRE_IMAGE = '/src/assets/images/anime_babylon_fire_1798409500638.jpg';
export const ANIME_WELL_STARS_IMAGE = '/src/assets/images/anime_well_stars_1798409501206.jpg';
export const ANIME_EGYPT_GRANARY_IMAGE = '/src/assets/images/anime_egypt_granary_1798409502090.jpg';
export const ANIME_NOAH_OLIVE_IMAGE = '/src/assets/images/anime_noah_olive_1798409502700.jpg';
export const ANIME_SCHOLAR_LANTERN_IMAGE = '/src/assets/images/anime_scholar_lantern_1798409504175.jpg';
export const ANIME_FAREWELL_SUNSET_IMAGE = '/src/assets/images/anime_farewell_sunset_1798409502444.jpg';

export interface StoryCinematicFrame {
  imageUrl: string;
  camera: StoryCameraMotion;
  mood: StoryFilmMood;
}

const DEFAULT_STORYBOARD_BY_ID: Record<string, StoryCinematicFrame[]> = {
  'prophet-adam': [
    { imageUrl: ANIME_ADAM_IMAGE, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: ANIME_COURTYARD_IMAGE, camera: 'panLeft', mood: 'petals' },
    { imageUrl: STORIES_HERO_IMAGE, camera: 'zoomOut', mood: 'dawn' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'panRight', mood: 'sunset' },
  ],
  'prophet-nuh': [
    { imageUrl: ANIME_NUH_IMAGE, camera: 'zoomIn', mood: 'rain' },
    { imageUrl: PROPHET_NUH_IMAGE, camera: 'panLeft', mood: 'rain' },
    { imageUrl: ANIME_NOAH_OLIVE_IMAGE, camera: 'zoomOut', mood: 'dawn' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'pushRight', mood: 'sunset' },
  ],
  'prophet-ibrahim': [
    { imageUrl: ANIME_IBRAHIM_IMAGE, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: ANIME_BABYLON_FIRE_IMAGE, camera: 'panLeft', mood: 'embers' },
    { imageUrl: ANIME_KAABA_DUSK_IMAGE, camera: 'zoomOut', mood: 'dawn' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'panRight', mood: 'sunset' },
  ],
  'prophet-yusuf': [
    { imageUrl: ANIME_WELL_STARS_IMAGE, camera: 'zoomIn', mood: 'stars' },
    { imageUrl: ANIME_YUSUF_IMAGE, camera: 'panRight', mood: 'dawn' },
    { imageUrl: ANIME_EGYPT_GRANARY_IMAGE, camera: 'panLeft', mood: 'petals' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'zoomOut', mood: 'sunset' },
  ],
  'prophet-musa': [
    { imageUrl: ANIME_NILE_REEDS_IMAGE, camera: 'zoomIn', mood: 'water' },
    { imageUrl: ANIME_MUSA_IMAGE, camera: 'zoomOut', mood: 'water' },
    { imageUrl: ANIME_SINAI_GLOW_IMAGE, camera: 'pushRight', mood: 'dawn' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'panLeft', mood: 'sunset' },
  ],
  'prophet-muhammad': [
    { imageUrl: ANIME_MAKKAH_DAWN_IMAGE, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: ANIME_HIRA_STARS_IMAGE, camera: 'panLeft', mood: 'stars' },
    { imageUrl: ANIME_MADINAH_PALMS_IMAGE, camera: 'zoomOut', mood: 'petals' },
    { imageUrl: ANIME_KAABA_DUSK_IMAGE, camera: 'panRight', mood: 'dawn' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'zoomIn', mood: 'sunset' },
  ],
  'righteous-luqman': [
    { imageUrl: ANIME_SCHOLAR_LANTERN_IMAGE, camera: 'zoomIn', mood: 'stars' },
    { imageUrl: ANIME_COURTYARD_IMAGE, camera: 'panLeft', mood: 'petals' },
    { imageUrl: RIGHTEOUS_LIBRARY_IMAGE, camera: 'zoomOut', mood: 'dawn' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'panRight', mood: 'sunset' },
  ],
  'righteous-dhul-qarnayn': [
    { imageUrl: ANIME_ADAM_IMAGE, camera: 'panLeft', mood: 'dawn' },
    { imageUrl: ANIME_SINAI_GLOW_IMAGE, camera: 'zoomIn', mood: 'embers' },
    { imageUrl: ANIME_MADINAH_PALMS_IMAGE, camera: 'zoomOut', mood: 'petals' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'panRight', mood: 'sunset' },
  ],
  'companion-abu-bakr': [
    { imageUrl: ANIME_MAKKAH_DAWN_IMAGE, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: ANIME_HIRA_STARS_IMAGE, camera: 'panRight', mood: 'stars' },
    { imageUrl: ANIME_MADINAH_PALMS_IMAGE, camera: 'panLeft', mood: 'petals' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'zoomOut', mood: 'sunset' },
  ],
  'companion-khadijah': [
    { imageUrl: ANIME_MAKKAH_DAWN_IMAGE, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: ANIME_COURTYARD_IMAGE, camera: 'zoomOut', mood: 'petals' },
    { imageUrl: ANIME_HIRA_STARS_IMAGE, camera: 'panLeft', mood: 'stars' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'panRight', mood: 'sunset' },
  ],
  'scholar-bukhari': [
    { imageUrl: ANIME_SCHOLAR_LANTERN_IMAGE, camera: 'zoomIn', mood: 'stars' },
    { imageUrl: ANIME_COURTYARD_IMAGE, camera: 'panRight', mood: 'petals' },
    { imageUrl: RIGHTEOUS_LIBRARY_IMAGE, camera: 'panLeft', mood: 'dawn' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'zoomOut', mood: 'sunset' },
  ],
  'values-three-cave': [
    { imageUrl: ANIME_HIRA_STARS_IMAGE, camera: 'zoomIn', mood: 'stars' },
    { imageUrl: ANIME_ADAM_IMAGE, camera: 'panLeft', mood: 'dawn' },
    { imageUrl: ANIME_MADINAH_PALMS_IMAGE, camera: 'zoomOut', mood: 'petals' },
    { imageUrl: ANIME_FAREWELL_SUNSET_IMAGE, camera: 'pushLeft', mood: 'sunset' },
  ],
};

const CAMERA_CYCLE: StoryCameraMotion[] = ['zoomIn', 'panLeft', 'zoomOut', 'panRight', 'pushRight', 'pushLeft'];
const MOOD_CYCLE: StoryFilmMood[] = ['dawn', 'petals', 'stars', 'water', 'sunset'];

/** Returns a safe, non-depictive cinematic anime storyboard frame per video scene. */
export function getStoryCinematicFrame(
  story: StoryRecord,
  sceneIndex: number
): StoryCinematicFrame {
  const scene = story.videoScenes?.[sceneIndex];
  if (scene?.imageUrl) {
    return {
      imageUrl: scene.imageUrl,
      camera: scene.camera || CAMERA_CYCLE[sceneIndex % CAMERA_CYCLE.length],
      mood: scene.mood || MOOD_CYCLE[sceneIndex % MOOD_CYCLE.length],
    };
  }
  const mapped = DEFAULT_STORYBOARD_BY_ID[story.id];
  if (mapped && mapped.length > 0) {
    return mapped[sceneIndex % mapped.length];
  }
  const fallbackImg = story.imageUrl?.trim() || ANIME_COURTYARD_IMAGE;
  return {
    imageUrl: sceneIndex % 2 === 0 ? fallbackImg : ANIME_COURTYARD_IMAGE,
    camera: CAMERA_CYCLE[sceneIndex % CAMERA_CYCLE.length],
    mood: MOOD_CYCLE[sceneIndex % MOOD_CYCLE.length],
  };
}

/** All 25 Prophets explicitly named in the Noble Quran (chronological order of mention in Islamic heritage). */
export const QURANIC_PROPHETS_INDEX: ProphetIndexEntry[] = [
  { order: 1, name: { ar: 'آدم عليه السلام', fr: 'Adam (paix sur lui)', en: 'Adam (peace be upon him)' }, storyId: 'prophet-adam' },
  { order: 2, name: { ar: 'إدريس عليه السلام', fr: 'Idris', en: 'Idris' } },
  { order: 3, name: { ar: 'نوح عليه السلام', fr: 'Noé (Nouh)', en: 'Noah (Nuh)' }, storyId: 'prophet-nuh' },
  { order: 4, name: { ar: 'هود عليه السلام', fr: 'Houd', en: 'Hud' } },
  { order: 5, name: { ar: 'صالح عليه السلام', fr: 'Salih', en: 'Salih' } },
  { order: 6, name: { ar: 'إبراهيم عليه السلام', fr: 'Abraham (Ibrahim)', en: 'Abraham (Ibrahim)' }, storyId: 'prophet-ibrahim' },
  { order: 7, name: { ar: 'لوط عليه السلام', fr: 'Loth (Lout)', en: 'Lot (Lut)' } },
  { order: 8, name: { ar: 'إسماعيل عليه السلام', fr: 'Ismaël (Ismaïl)', en: 'Ishmael (Ismail)' } },
  { order: 9, name: { ar: 'إسحاق عليه السلام', fr: 'Isaac (Ishaq)', en: 'Isaac (Ishaq)' } },
  { order: 10, name: { ar: 'يعقوب عليه السلام', fr: 'Jacob (Yaqoub)', en: 'Jacob (Yaqub)' } },
  { order: 11, name: { ar: 'يوسف عليه السلام', fr: 'Joseph (Youssouf)', en: 'Joseph (Yusuf)' }, storyId: 'prophet-yusuf' },
  { order: 12, name: { ar: 'أيوب عليه السلام', fr: 'Job (Ayoub)', en: 'Job (Ayyub)' } },
  { order: 13, name: { ar: 'شعيب عليه السلام', fr: 'Chouaïb', en: 'Shuayb' } },
  { order: 14, name: { ar: 'موسى عليه السلام', fr: 'Moïse (Moussa)', en: 'Moses (Musa)' }, storyId: 'prophet-musa' },
  { order: 15, name: { ar: 'هارون عليه السلام', fr: 'Aaron (Haroun)', en: 'Aaron (Harun)' } },
  { order: 16, name: { ar: 'ذو الكفل عليه السلام', fr: 'Dhoul-Kifl', en: 'Dhul-Kifl' } },
  { order: 17, name: { ar: 'داود عليه السلام', fr: 'David (Daoud)', en: 'David (Dawud)' } },
  { order: 18, name: { ar: 'سليمان عليه السلام', fr: 'Salomon (Soulayman)', en: 'Solomon (Sulayman)' } },
  { order: 19, name: { ar: 'إلياس عليه السلام', fr: 'Élie (Ilyas)', en: 'Elijah (Ilyas)' } },
  { order: 20, name: { ar: 'اليسع عليه السلام', fr: 'Élisée (Al-Yasa)', en: 'Elisha (Al-Yasa)' } },
  { order: 21, name: { ar: 'يونس عليه السلام', fr: 'Jonas (Younous)', en: 'Jonah (Yunus)' } },
  { order: 22, name: { ar: 'زكريا عليه السلام', fr: 'Zacharie (Zakariya)', en: 'Zechariah (Zakariya)' } },
  { order: 23, name: { ar: 'يحيى عليه السلام', fr: 'Jean (Yahya)', en: 'John (Yahya)' } },
  { order: 24, name: { ar: 'عيسى عليه السلام', fr: 'Jésus (Îssa)', en: 'Jesus (Isa)' } },
  { order: 25, name: { ar: 'محمد ﷺ', fr: 'Mouhammad ﷺ', en: 'Muhammad ﷺ' }, storyId: 'prophet-muhammad' },
];

export function pickText(text: LocalizedText | undefined, lang: Language): string {
  if (!text) return '';
  return text[lang] || text.ar || text.en || text.fr || '';
}

export const DEFAULT_STORY_PALETTES: Record<StoryCategory, StoryRecord['palette']> = {
  prophets: { bgTop: '#0B3A29', bgBottom: '#051F16', accent: '#D9B65B', glow: '#2E8B63' },
  quranic_righteous: { bgTop: '#0F3F34', bgBottom: '#07221C', accent: '#E0C068', glow: '#368F78' },
  companions: { bgTop: '#103D2D', bgBottom: '#072017', accent: '#D4AF37', glow: '#2F7D5C' },
  scholars: { bgTop: '#123A32', bgBottom: '#081D19', accent: '#E2C375', glow: '#3B7E71' },
  values: { bgTop: '#0E422F', bgBottom: '#062017', accent: '#DFBE64', glow: '#2D9169' },
};
