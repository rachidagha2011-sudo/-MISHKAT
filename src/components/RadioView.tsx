import React, { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  Loader2,
  Play,
  Radio,
  Search,
  SkipBack,
  SkipForward,
  Square,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  getStationById,
  loadRadioFavorites,
  playRadioStation,
  RADIO_STATIONS,
  RadioCategory,
  RadioPlaybackState,
  saveRadioFavorites,
  setRadioSleepTimer,
  setRadioVolume,
  stopRadioStream,
  subscribeRadioState,
  toggleRadioMute,
} from '../data/radioStations';
import { useLanguage } from '../i18n/LanguageContext';

type FilterTab = 'all' | 'favorites' | RadioCategory;

function fmtCountdown(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const COPY = {
  ar: {
    kicker: 'بث إذاعي مباشر 24/7 · بدون انقطاع',
    title: 'إذاعة مِشْكَاة | RADIO',
    subtitle: 'استمع مباشرة إلى إذاعات القرآن الكريم، أشهر القراء، التفسير، الصحيحين، قصص الأنبياء، والأذكار',
    live: 'مباشر الآن',
    connecting: 'جارٍ الاتصال بالبث...',
    ready: 'جاهز للتشغيل المباشر',
    play: 'تشغيل البث',
    stop: 'إيقاف البث',
    prev: 'الإذاعة السابقة',
    next: 'الإذاعة التالية',
    searchPlaceholder: 'ابحث عن قارئ أو إذاعة (مثلاً: السديس، ورش، التفسير)...',
    sleepLabel: 'مؤقت النوم',
    sleepOff: 'إيقاف',
    tabs: {
      all: 'الكل',
      favorites: 'المفضلة',
      quran: 'القرآن والسور',
      reciters: 'أشهر القراء',
      knowledge: 'التفسير والحديث',
      adhkar: 'الأذكار والرقية',
      translations: 'الترجمات',
    },
    emptyFavs: 'لم تضف أي إذاعة إلى المفضلة بعد. اضغط على أيقونة القلب لحفظ إذاعتك المفضلة.',
    emptySearch: 'لم نجد إذاعة مطابقة لبحثك.',
    errMsg: 'تعذّر الاتصال بهذا البث حالياً. تأكد من اتصالك بالإنترنت أو اختر إذاعة أخرى.',
    addFav: 'إضافة للمفضلة',
    removeFav: 'إزالة من المفضلة',
    countUnit: 'إذاعة مباشرة',
  },
  fr: {
    kicker: 'Diffusion en direct 24h/24',
    title: 'Radio MISHKAT',
    subtitle: 'Écoutez en direct les radios du Saint Coran, grands récitateurs, Tafsir, Sahih, Sira et Adhkar',
    live: 'En direct',
    connecting: 'Connexion au flux...',
    ready: 'Prêt à écouter',
    play: 'Écouter',
    stop: 'Arrêter',
    prev: 'Station précédente',
    next: 'Station suivante',
    searchPlaceholder: 'Rechercher une station ou un récitateur...',
    sleepLabel: 'Minuterie',
    sleepOff: 'Désactiver',
    tabs: {
      all: 'Toutes',
      favorites: 'Favoris',
      quran: 'Coran & Sourates',
      reciters: 'Récitateurs',
      knowledge: 'Tafsir & Hadith',
      adhkar: 'Adhkar & Roqya',
      translations: 'Traductions',
    },
    emptyFavs: 'Aucune station favorite pour le moment. Touchez le cœur pour enregistrer vos radios préférées.',
    emptySearch: 'Aucune station ne correspond à votre recherche.',
    errMsg: 'Impossible de se connecter à ce flux actuellement. Vérifiez votre connexion ou essayez une autre station.',
    addFav: 'Ajouter aux favoris',
    removeFav: 'Retirer des favoris',
    countUnit: 'stations en direct',
  },
  en: {
    kicker: 'Live Streaming 24/7',
    title: 'MISHKAT Radio',
    subtitle: 'Listen live to Holy Quran stations, renowned reciters, Tafseer, Sahih Hadith, Seerah, and Adhkar',
    live: 'Live Now',
    connecting: 'Connecting to stream...',
    ready: 'Ready to stream',
    play: 'Listen Live',
    stop: 'Stop',
    prev: 'Previous station',
    next: 'Next station',
    searchPlaceholder: 'Search a station or reciter...',
    sleepLabel: 'Sleep Timer',
    sleepOff: 'Off',
    tabs: {
      all: 'All',
      favorites: 'Favorites',
      quran: 'Quran & Surahs',
      reciters: 'Reciters',
      knowledge: 'Tafseer & Hadith',
      adhkar: 'Adhkar & Ruqyah',
      translations: 'Translations',
    },
    emptyFavs: 'No favorite stations yet. Tap the heart icon to save your preferred live channels.',
    emptySearch: 'No stations match your search.',
    errMsg: 'Could not connect to this live stream right now. Check your connection or try another station.',
    addFav: 'Add to favorites',
    removeFav: 'Remove from favorites',
    countUnit: 'live stations',
  },
} as const;

export const RadioView: React.FC = () => {
  const { lang, dir } = useLanguage();
  const c = COPY[lang];
  const isRtl = dir === 'rtl';

  const [playback, setPlayback] = useState<RadioPlaybackState>({
    stationId: RADIO_STATIONS[0].id,
    isPlaying: false,
    loading: false,
    error: false,
    volume: 0.9,
    muted: false,
    sleepRemainingSec: 0,
  });
  const [favorites, setFavorites] = useState<string[]>(loadRadioFavorites);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');
  const [sleepMenuOpen, setSleepMenuOpen] = useState(false);

  useEffect(() => subscribeRadioState(setPlayback), []);

  const currentStation = useMemo(
    () => getStationById(playback.stationId),
    [playback.stationId]
  );

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      saveRadioFavorites(next);
      return next;
    });
  };

  const handleToggleStation = (id: string) => {
    if (playback.stationId === id && playback.isPlaying) {
      stopRadioStream();
    } else {
      void playRadioStation(id);
    }
  };

  const handleStep = (delta: number) => {
    const idx = RADIO_STATIONS.findIndex((s) => s.id === playback.stationId);
    const nextIdx = (idx + delta + RADIO_STATIONS.length) % RADIO_STATIONS.length;
    void playRadioStation(RADIO_STATIONS[nextIdx].id);
  };

  const filteredStations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return RADIO_STATIONS.filter((st) => {
      if (filter === 'favorites' && !favorites.includes(st.id)) return false;
      if (filter !== 'all' && filter !== 'favorites' && st.category !== filter) return false;
      if (!q) return true;
      return (
        st.name.ar.toLowerCase().includes(q) ||
        st.name.fr.toLowerCase().includes(q) ||
        st.name.en.toLowerCase().includes(q) ||
        st.subtitle.ar.toLowerCase().includes(q) ||
        st.subtitle.fr.toLowerCase().includes(q) ||
        st.subtitle.en.toLowerCase().includes(q)
      );
    });
  }, [filter, query, favorites]);

  const filterTabs: FilterTab[] = [
    'all',
    'favorites',
    'quran',
    'reciters',
    'knowledge',
    'adhkar',
    'translations',
  ];

  const isCurrentFav = favorites.includes(currentStation.id);

  return (
    <div className="flex flex-col gap-6">
      {/* Live Studio Hero Player */}
      <section className="relative overflow-hidden rounded-3xl bg-[#043628] text-white border border-[#C9A227]/45 shadow-lg">
        <img
          src="/src/assets/images/mishkat_splash_backdrop_1798290717432.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#046A50]/90 via-[#043D2D]/90 to-[#021E16]/95 pointer-events-none" />

        <div className="relative z-10 p-5 sm:p-8 flex flex-col gap-6">
          {/* Header Row */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-bold text-[#F3D77A] tracking-wide">
                <Radio className="w-3.5 h-3.5" />
                <span>{c.kicker}</span>
                <span>·</span>
                <span className="tabular-nums">
                  {RADIO_STATIONS.length} {c.countUnit}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-1.5">
                {c.title}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/85 mt-1 max-w-2xl">
                {c.subtitle}
              </p>
            </div>

            {/* Live Status Indicator */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/30 border border-[#C9A227]/40 text-xs font-bold">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  playback.loading
                    ? 'bg-amber-400 animate-ping'
                    : playback.isPlaying
                    ? 'bg-emerald-400 animate-pulse'
                    : 'bg-stone-400'
                }`}
              />
              <span className={playback.isPlaying ? 'text-[#F3D77A]' : 'text-emerald-100/80'}>
                {playback.loading ? c.connecting : playback.isPlaying ? c.live : c.ready}
              </span>
            </div>
          </div>

          {/* Active Station Display + Controls */}
          <div className="rounded-2xl bg-black/25 border border-[#C9A227]/35 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              {/* Animated Emblem / Equalizer */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#046A50] to-[#022A1F] border border-[#C9A227]/60 flex items-center justify-center shrink-0 shadow-inner">
                {playback.isPlaying && !playback.loading ? (
                  <div className="flex items-end gap-1 h-7" aria-hidden="true">
                    <span className="w-1.5 h-4 bg-[#F3D77A] rounded-full animate-pulse" />
                    <span className="w-1.5 h-7 bg-[#C9A227] rounded-full animate-bounce" />
                    <span className="w-1.5 h-5 bg-[#F3D77A] rounded-full animate-pulse" />
                    <span className="w-1.5 h-6 bg-[#5EEAD4] rounded-full animate-bounce" />
                  </div>
                ) : (
                  <Radio className="w-7 h-7 text-[#F3D77A]" />
                )}
              </div>

              <div className="min-w-0">
                <div className="text-[11px] font-bold text-[#F3D77A]/90">
                  {c.tabs[currentStation.category]}
                  {currentStation.tag ? ` · ${currentStation.tag[lang]}` : ''}
                </div>
                <div className="text-lg sm:text-xl font-extrabold text-white truncate">
                  {currentStation.name[lang]}
                </div>
                <div className="text-xs text-emerald-100/80 truncate mt-0.5">
                  {currentStation.subtitle[lang]}
                </div>
              </div>
            </div>

            {/* Playback Buttons */}
            <div className="flex items-center justify-between md:justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => toggleFavorite(currentStation.id)}
                aria-label={isCurrentFav ? c.removeFav : c.addFav}
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
                  isCurrentFav
                    ? 'bg-[#C9A227]/20 border-[#C9A227] text-[#F3D77A]'
                    : 'bg-white/10 border-white/15 text-emerald-50 hover:bg-white/20'
                }`}
              >
                <Heart className={`w-4 h-4 ${isCurrentFav ? 'fill-current' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label={c.prev}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center transition-colors"
              >
                {isRtl ? <SkipForward className="w-4 h-4" /> : <SkipBack className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => handleToggleStation(currentStation.id)}
                className={`min-h-[46px] px-5 rounded-2xl font-extrabold text-sm inline-flex items-center gap-2 transition-colors shadow-sm ${
                  playback.isPlaying
                    ? 'bg-[#C9A227] hover:bg-[#d6af34] text-[#04241B]'
                    : 'bg-white hover:bg-emerald-50 text-[#046A50]'
                }`}
              >
                {playback.loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : playback.isPlaying ? (
                  <Square className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ms-0.5" />
                )}
                <span>{playback.isPlaying ? c.stop : c.play}</span>
              </button>

              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label={c.next}
                className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center transition-colors"
              >
                {isRtl ? <SkipBack className="w-4 h-4" /> : <SkipForward className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Volume + Sleep Timer Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleRadioMute}
                aria-label="Mute"
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                {playback.muted || playback.volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-emerald-100" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#F3D77A]" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={playback.muted ? 0 : playback.volume}
                onChange={(e) => setRadioVolume(Number(e.target.value))}
                aria-label="Volume"
                className="w-28 sm:w-36 accent-[#C9A227] cursor-pointer"
              />
            </div>

            {/* Sleep Timer */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSleepMenuOpen((o) => !o)}
                className={`min-h-[36px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  playback.sleepRemainingSec > 0
                    ? 'bg-[#C9A227] text-[#052319] border-[#C9A227]'
                    : 'bg-white/10 hover:bg-white/20 text-emerald-50 border-white/15'
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>
                  {playback.sleepRemainingSec > 0
                    ? fmtCountdown(playback.sleepRemainingSec)
                    : c.sleepLabel}
                </span>
              </button>

              {sleepMenuOpen && (
                <div className="absolute end-0 bottom-11 z-20 rounded-2xl bg-[#072920] border border-[#C9A227]/50 shadow-xl p-1.5 flex items-center gap-1">
                  {[15, 30, 60].map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => {
                        setRadioSleepTimer(min);
                        setSleepMenuOpen(false);
                      }}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-white hover:bg-[#046A50] whitespace-nowrap"
                    >
                      {min}m
                    </button>
                  ))}
                  {playback.sleepRemainingSec > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setRadioSleepTimer(0);
                        setSleepMenuOpen(false);
                      }}
                      className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-[#F3D77A] hover:bg-white/10 whitespace-nowrap"
                    >
                      {c.sleepOff}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {playback.error && (
            <p className="text-xs text-amber-200 bg-amber-950/50 border border-amber-500/40 rounded-xl px-3.5 py-2">
              {c.errMsg}
            </p>
          )}
        </div>
      </section>

      {/* Search + Category Filters */}
      <section className="flex flex-col gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={c.searchPlaceholder}
            className="w-full min-h-[44px] ps-10 pe-4 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#0E1915] text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#046A50]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {filterTabs.map((tab) => {
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#046A50] text-white border-[#C9A227]'
                    : 'bg-white dark:bg-[#0E1915] text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-[#C9A227]/50'
                }`}
              >
                {c.tabs[tab]}
                {tab === 'favorites' && favorites.length > 0 && (
                  <span className="ms-1.5 opacity-80 tabular-nums">({favorites.length})</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Station Grid */}
      {filteredStations.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0E1915] border border-stone-200 dark:border-stone-800 p-10 text-center text-sm text-stone-500 dark:text-stone-400">
          {filter === 'favorites' ? c.emptyFavs : c.emptySearch}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredStations.map((station) => {
            const isSelected = playback.stationId === station.id;
            const isActive = isSelected && playback.isPlaying;
            const isLoading = isSelected && playback.loading;
            const isFav = favorites.includes(station.id);

            return (
              <article
                key={station.id}
                className={`rounded-2xl border p-4 flex items-center justify-between gap-3 transition-all ${
                  isActive
                    ? 'bg-[#046A50]/10 dark:bg-[#046A50]/25 border-[#C9A227] shadow-sm'
                    : 'bg-white dark:bg-[#0E1915] border-stone-200/80 dark:border-stone-800 hover:border-[#C9A227]/55'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => handleToggleStation(station.id)}
                    aria-label={isActive ? c.stop : c.play}
                    className={`w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-[#C9A227] text-[#052319]'
                        : 'bg-[#046A50] hover:bg-[#035440] text-white'
                    }`}
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : isActive ? (
                      <Square className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-5 h-5 fill-current ms-0.5" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100 leading-snug truncate">
                        {station.name[lang]}
                      </h2>
                    </div>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 truncate">
                      {station.subtitle[lang]}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] font-bold">
                      <span className="text-[#046A50] dark:text-[#E7CA67]">
                        {c.tabs[station.category]}
                      </span>
                      {station.tag && (
                        <>
                          <span className="text-stone-300 dark:text-stone-700">·</span>
                          <span className="text-[#9E7C14] dark:text-[#F3D77A]">
                            {station.tag[lang]}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFavorite(station.id)}
                  aria-label={isFav ? c.removeFav : c.addFav}
                  className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center transition-colors ${
                    isFav
                      ? 'text-[#C9A227] bg-[#C9A227]/12'
                      : 'text-stone-400 hover:text-[#C9A227] hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
