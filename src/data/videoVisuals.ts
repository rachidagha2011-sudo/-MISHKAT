import animeAdamHorizon from '../assets/images/anime_adam_horizon_1798225122735.jpg';
import animeCourtyardScrolls from '../assets/images/anime_courtyard_scrolls_1798225125965.jpg';
import animeEgyptGranary from '../assets/images/anime_egypt_granary_1798409502090.jpg';
import animeFarewellSunset from '../assets/images/anime_farewell_sunset_1798409502444.jpg';
import animeHiraStars from '../assets/images/anime_hira_stars_1798409483384.jpg';
import animeIbrahimArch from '../assets/images/anime_ibrahim_arch_1798225123047.jpg';
import animeKaabaDusk from '../assets/images/anime_kaaba_dusk_1798409484565.jpg';
import animeMadinahPalms from '../assets/images/anime_madinah_palms_1798409483748.jpg';
import animeMakkahDawn from '../assets/images/anime_makkah_dawn_1798409483224.jpg';
import animeMusaSea from '../assets/images/anime_musa_sea_1798225123279.jpg';
import animeNoahOlive from '../assets/images/anime_noah_olive_1798409502700.jpg';
import animeScholarLantern from '../assets/images/anime_scholar_lantern_1798409504175.jpg';
import animeSinaiGlow from '../assets/images/anime_sinai_glow_1798409485231.jpg';
import animeWellStars from '../assets/images/anime_well_stars_1798409501206.jpg';
import animeYusufCourtyard from '../assets/images/anime_yusuf_courtyard_1798225123879.jpg';
import heroIslamicCourtyard from '../assets/images/hero_islamic_courtyard_1797277485740.jpg';
import mishkatBackdrop from '../assets/images/mishkat_splash_backdrop_1798290717432.jpg';
import prophetIbrahimValley from '../assets/images/prophet_ibrahim_valley_3d_1797770983129.jpg';
import prophetYusufWheat from '../assets/images/prophet_yusuf_wheat_3d_1797770983198.jpg';
import quranMushafBanner from '../assets/images/quran_mushaf_banner_1797277483470.jpg';
import righteousLibrary from '../assets/images/righteous_library_3d_1797770982750.jpg';
import storiesHeroOasis from '../assets/images/stories_hero_oasis_3d_1797770983951.jpg';

export type VideoCameraMotion =
  | 'zoomIn'
  | 'zoomOut'
  | 'panLeft'
  | 'panRight'
  | 'pushRight'
  | 'pushLeft';

export type VideoVisualMood =
  | 'dawn'
  | 'stars'
  | 'petals'
  | 'sunset'
  | 'water'
  | 'embers';

export interface VideoSceneVisual {
  imageUrl: string;
  camera: VideoCameraMotion;
  mood: VideoVisualMood;
}

const DEFAULT_FRAMES: VideoSceneVisual[] = [
  { imageUrl: heroIslamicCourtyard, camera: 'zoomIn', mood: 'dawn' },
  { imageUrl: quranMushafBanner, camera: 'panLeft', mood: 'embers' },
  { imageUrl: storiesHeroOasis, camera: 'zoomOut', mood: 'petals' },
  { imageUrl: animeFarewellSunset, camera: 'pushRight', mood: 'sunset' },
];

/**
 * Rich, non-depictive symbolic Islamic artwork storyboard mapped to every
 * Heavenly Books lesson video (7) and every Silat Al-Rahim Hadith video (6).
 */
export const VIDEO_STORYBOARDS: Record<string, VideoSceneVisual[]> = {
  // ===== 7 HEAVENLY BOOKS VIDEOS =====
  'video-heavenly-books-overview': [
    { imageUrl: animeCourtyardScrolls, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: animeIbrahimArch, camera: 'panRight', mood: 'embers' },
    { imageUrl: animeSinaiGlow, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: animeScholarLantern, camera: 'panLeft', mood: 'stars' },
    { imageUrl: animeNoahOlive, camera: 'pushRight', mood: 'petals' },
    { imageUrl: quranMushafBanner, camera: 'zoomIn', mood: 'embers' },
    { imageUrl: animeKaabaDusk, camera: 'zoomOut', mood: 'stars' },
  ],
  'video-suhuf-ibrahim': [
    { imageUrl: animeCourtyardScrolls, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: animeIbrahimArch, camera: 'panRight', mood: 'embers' },
    { imageUrl: prophetIbrahimValley, camera: 'zoomOut', mood: 'sunset' },
    { imageUrl: animeKaabaDusk, camera: 'pushLeft', mood: 'stars' },
  ],
  'video-tawrah-musa': [
    { imageUrl: animeSinaiGlow, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: animeMusaSea, camera: 'panRight', mood: 'water' },
    { imageUrl: animeCourtyardScrolls, camera: 'pushLeft', mood: 'embers' },
    { imageUrl: quranMushafBanner, camera: 'zoomOut', mood: 'stars' },
  ],
  'video-zabur-dawud': [
    { imageUrl: animeScholarLantern, camera: 'zoomIn', mood: 'stars' },
    { imageUrl: animeAdamHorizon, camera: 'panLeft', mood: 'dawn' },
    { imageUrl: righteousLibrary, camera: 'zoomOut', mood: 'embers' },
    { imageUrl: quranMushafBanner, camera: 'pushRight', mood: 'petals' },
  ],
  'video-injil-isa': [
    { imageUrl: animeNoahOlive, camera: 'zoomIn', mood: 'petals' },
    { imageUrl: animeAdamHorizon, camera: 'panRight', mood: 'dawn' },
    { imageUrl: storiesHeroOasis, camera: 'zoomOut', mood: 'sunset' },
    { imageUrl: animeMakkahDawn, camera: 'pushLeft', mood: 'stars' },
  ],
  'video-quran-khatam': [
    { imageUrl: animeHiraStars, camera: 'zoomIn', mood: 'stars' },
    { imageUrl: quranMushafBanner, camera: 'panLeft', mood: 'embers' },
    { imageUrl: animeMakkahDawn, camera: 'zoomOut', mood: 'dawn' },
    { imageUrl: righteousLibrary, camera: 'pushRight', mood: 'embers' },
    { imageUrl: animeKaabaDusk, camera: 'zoomOut', mood: 'stars' },
  ],
  'video-people-of-books': [
    { imageUrl: righteousLibrary, camera: 'zoomIn', mood: 'embers' },
    { imageUrl: animeSinaiGlow, camera: 'panLeft', mood: 'dawn' },
    { imageUrl: animeNoahOlive, camera: 'panRight', mood: 'petals' },
    { imageUrl: animeKaabaDusk, camera: 'zoomIn', mood: 'stars' },
    { imageUrl: mishkatBackdrop, camera: 'zoomOut', mood: 'embers' },
  ],

  // ===== 6 SILAT AL-RAHIM HADITH VIDEOS =====
  'video-rizq': [
    { imageUrl: animeMakkahDawn, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: prophetYusufWheat, camera: 'panRight', mood: 'embers' },
    { imageUrl: animeEgyptGranary, camera: 'pushLeft', mood: 'petals' },
    { imageUrl: heroIslamicCourtyard, camera: 'zoomOut', mood: 'sunset' },
  ],
  'video-arsh': [
    { imageUrl: animeHiraStars, camera: 'zoomIn', mood: 'stars' },
    { imageUrl: animeKaabaDusk, camera: 'panLeft', mood: 'stars' },
    { imageUrl: animeWellStars, camera: 'zoomOut', mood: 'embers' },
    { imageUrl: animeMakkahDawn, camera: 'pushRight', mood: 'dawn' },
  ],
  'video-mukafi': [
    { imageUrl: animeWellStars, camera: 'zoomIn', mood: 'stars' },
    { imageUrl: animeScholarLantern, camera: 'panRight', mood: 'embers' },
    { imageUrl: animeYusufCourtyard, camera: 'pushLeft', mood: 'petals' },
    { imageUrl: animeNoahOlive, camera: 'zoomOut', mood: 'dawn' },
  ],
  'video-salam': [
    { imageUrl: animeMadinahPalms, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: heroIslamicCourtyard, camera: 'panLeft', mood: 'petals' },
    { imageUrl: storiesHeroOasis, camera: 'pushRight', mood: 'embers' },
    { imageUrl: animeFarewellSunset, camera: 'zoomOut', mood: 'sunset' },
  ],
  'video-qati': [
    { imageUrl: animeFarewellSunset, camera: 'zoomIn', mood: 'sunset' },
    { imageUrl: prophetIbrahimValley, camera: 'panRight', mood: 'embers' },
    { imageUrl: animeNoahOlive, camera: 'pushLeft', mood: 'petals' },
    { imageUrl: animeYusufCourtyard, camera: 'zoomOut', mood: 'dawn' },
  ],
  'video-ajjal': [
    { imageUrl: animeYusufCourtyard, camera: 'zoomIn', mood: 'dawn' },
    { imageUrl: prophetYusufWheat, camera: 'panLeft', mood: 'embers' },
    { imageUrl: storiesHeroOasis, camera: 'pushRight', mood: 'petals' },
    { imageUrl: heroIslamicCourtyard, camera: 'zoomOut', mood: 'sunset' },
  ],
};

export function getVideoSceneVisual(storyId: string, sceneIndex: number): VideoSceneVisual {
  const list = VIDEO_STORYBOARDS[storyId] || DEFAULT_FRAMES;
  return list[sceneIndex % list.length];
}

export function getVideoPosterUrl(storyId: string): string {
  return getVideoSceneVisual(storyId, 0).imageUrl;
}
