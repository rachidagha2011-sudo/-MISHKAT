import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Loader2,
  Pause,
  Play,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ADHAN_AFTER_DUA,
  ADHAN_FAJR_ADDITION,
  ADHAN_PHRASES_STANDARD,
  ADHAN_TRACKS,
  AdhanPlaybackState,
  playAdhanById,
  seekAdhanAudio,
  setAdhanVolume,
  stopAdhanAudio,
  subscribeAdhanState,
} from '../data/adhanLibrary';
import { stopRadioStream } from '../data/radioStations';
import { useLanguage } from '../i18n/LanguageContext';

interface AdhanPlayerCardProps {
  selectedDefaultId?: string;
  selectedFajrId?: string;
  onSelectDefaultAdhan?: (id: string) => void;
  onSelectFajrAdhan?: (id: string) => void;
}

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const COPY = {
  ar: {
    title: 'الأذان المبارك بأصوات الحرمين والعالم الإسلامي',
    subtitle: 'استمع إلى الأذان كاملاً، واختر مؤذنك المفضّل لتنبيهات الصلوات الخمس والفجر',
    filterAll: 'الكل',
    filterStandard: 'الأذان العادي',
    filterFajr: 'أذان الفجر',
    setAlert: 'اعتماد للتنبيه',
    activeAlert: 'معتمد للتنبيه',
    play: 'تشغيل',
    stop: 'إيقاف',
    wordsTitle: 'ألفاظ الأذان ومعانيها',
    duaTitle: 'الدعاء المأثور بعد الأذان',
    copyDua: 'نسخ الدعاء',
    copied: 'تم النسخ',
    loadErr: 'تعذّر تحميل الصوت مؤقتاً، تأكد من اتصال الإنترنت وحاول مجدداً.',
  },
  fr: {
    title: 'L’Adhan — Voix de La Mecque, Médine et du monde musulman',
    subtitle: 'Écoutez l’appel à la prière complet et choisissez votre muezzin préféré',
    filterAll: 'Tous',
    filterStandard: 'Standard',
    filterFajr: 'Adhan du Fajr',
    setAlert: 'Utiliser pour l’alerte',
    activeAlert: 'Sélectionné',
    play: 'Écouter',
    stop: 'Arrêter',
    wordsTitle: 'Paroles de l’Adhan',
    duaTitle: 'Invocation après l’Adhan',
    copyDua: 'Copier',
    copied: 'Copié',
    loadErr: 'Impossible de charger l’audio pour le moment. Vérifiez votre connexion.',
  },
  en: {
    title: 'The Adhan — Makkah, Madinah & Renowned Mu’adhins',
    subtitle: 'Listen to the complete call to prayer and set your preferred alert voice',
    filterAll: 'All',
    filterStandard: 'Standard',
    filterFajr: 'Fajr Adhan',
    setAlert: 'Set for Alerts',
    activeAlert: 'Alert Voice',
    play: 'Play',
    stop: 'Stop',
    wordsTitle: 'Words of the Adhan',
    duaTitle: 'Supplication After the Adhan',
    copyDua: 'Copy Dua',
    copied: 'Copied',
    loadErr: 'Could not load audio right now. Please check your connection and retry.',
  },
} as const;

export const AdhanPlayerCard: React.FC<AdhanPlayerCardProps> = ({
  selectedDefaultId,
  selectedFajrId,
  onSelectDefaultAdhan,
  onSelectFajrAdhan,
}) => {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const [filter, setFilter] = useState<'all' | 'standard' | 'fajr'>('all');
  const [playback, setPlayback] = useState<AdhanPlaybackState>({
    playingTrackId: null,
    loading: false,
    error: false,
    currentTime: 0,
    duration: 0,
    volume: 0.9,
  });
  const [copiedDua, setCopiedDua] = useState(false);

  useEffect(() => subscribeAdhanState(setPlayback), []);

  const filtered = ADHAN_TRACKS.filter((t) => {
    if (filter === 'standard') return !t.isFajr;
    if (filter === 'fajr') return Boolean(t.isFajr);
    return true;
  });

  const activeTrack = ADHAN_TRACKS.find((t) => t.id === playback.playingTrackId);

  const handleToggle = (id: string) => {
    if (playback.playingTrackId === id) {
      stopAdhanAudio();
    } else {
      stopRadioStream();
      void playAdhanById(id);
    }
  };

  const handleCopyDua = async () => {
    try {
      await navigator.clipboard.writeText(
        lang === 'ar' ? ADHAN_AFTER_DUA.ar : `${ADHAN_AFTER_DUA.ar}\n\n${ADHAN_AFTER_DUA[lang]}`
      );
      setCopiedDua(true);
      window.setTimeout(() => setCopiedDua(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-3xl bg-white dark:bg-[#0E1915] border border-stone-200/80 dark:border-[#C9A227]/25 p-5 sm:p-6 shadow-xs flex flex-col gap-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#046A50] dark:text-[#E7CA67] flex items-center gap-2">
              <Volume2 className="w-5 h-5 shrink-0 text-[#C9A227]" />
              <span>{c.title}</span>
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">{c.subtitle}</p>
          </div>

          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            {(
              [
                { id: 'all', label: c.filterAll },
                { id: 'standard', label: c.filterStandard },
                { id: 'fajr', label: c.filterFajr },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-[#046A50] text-white border-[#C9A227]'
                    : 'bg-stone-50 dark:bg-[#071A13] text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-[#C9A227]/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Now Playing Strip */}
        {activeTrack && (
          <div className="rounded-2xl bg-gradient-to-r from-[#046A50] to-[#033F30] text-white border border-[#C9A227]/60 p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-[#F3D77A] truncate">
                  {activeTrack.name[lang]}
                </div>
                <div className="text-[11px] text-emerald-100/85 truncate">
                  {activeTrack.location[lang]}
                </div>
              </div>
              <button
                type="button"
                onClick={stopAdhanAudio}
                className="min-h-[36px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>{c.stop}</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono tabular-nums text-emerald-100 w-9">
                {fmtTime(playback.currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={Math.max(1, playback.duration || 180)}
                step={0.5}
                value={Math.min(playback.currentTime, playback.duration || 180)}
                onChange={(e) => seekAdhanAudio(Number(e.target.value))}
                className="flex-1 accent-[#C9A227] cursor-pointer"
                aria-label="Adhan progress"
              />
              <span className="text-[11px] font-mono tabular-nums text-emerald-100 w-9 text-end">
                {fmtTime(playback.duration)}
              </span>
            </div>

            <div className="flex items-center justify-end gap-2">
              {playback.volume === 0 ? (
                <VolumeX className="w-4 h-4 text-emerald-100" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#F3D77A]" />
              )}
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={playback.volume}
                onChange={(e) => setAdhanVolume(Number(e.target.value))}
                className="w-24 accent-[#C9A227] cursor-pointer"
                aria-label="Volume"
              />
            </div>
          </div>
        )}

        {playback.error && (
          <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 rounded-xl px-3 py-2">
            {c.loadErr}
          </p>
        )}

        {/* Track Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((track) => {
            const isPlaying = playback.playingTrackId === track.id;
            const isDefault = track.isFajr
              ? selectedFajrId === track.id
              : selectedDefaultId === track.id;

            return (
              <div
                key={track.id}
                className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                  isPlaying
                    ? 'bg-[#046A50]/10 dark:bg-[#046A50]/25 border-[#C9A227]'
                    : 'bg-stone-50/75 dark:bg-[#071A13]/80 border-stone-200/80 dark:border-stone-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggle(track.id)}
                    aria-label={isPlaying ? c.stop : c.play}
                    className={`w-11 h-11 rounded-2xl shrink-0 flex items-center justify-center transition-colors ${
                      isPlaying
                        ? 'bg-[#C9A227] text-[#052319]'
                        : 'bg-[#046A50] hover:bg-[#035440] text-white'
                    }`}
                  >
                    {isPlaying && playback.loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ms-0.5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-stone-900 dark:text-stone-100 leading-snug">
                      {track.name[lang]}
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                      {track.location[lang]}
                    </div>
                  </div>
                </div>

                {(onSelectDefaultAdhan || onSelectFajrAdhan) && (
                  <button
                    type="button"
                    onClick={() =>
                      track.isFajr
                        ? onSelectFajrAdhan?.(track.id)
                        : onSelectDefaultAdhan?.(track.id)
                    }
                    className={`w-full min-h-[32px] rounded-xl text-[11px] font-bold inline-flex items-center justify-center gap-1.5 border transition-colors ${
                      isDefault
                        ? 'bg-[#046A50]/15 dark:bg-[#C9A227]/15 text-[#046A50] dark:text-[#F3D77A] border-[#C9A227]/60'
                        : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:border-[#C9A227]/60'
                    }`}
                  >
                    {isDefault && <Check className="w-3.5 h-3.5 text-[#C9A227]" />}
                    <span>{isDefault ? c.activeAlert : c.setAlert}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Adhan Words & Post-Adhan Dua */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#0E1915] border border-stone-200/80 dark:border-[#C9A227]/20 p-5 sm:p-6 flex flex-col gap-3">
          <h3 className="text-base font-bold text-[#046A50] dark:text-[#E7CA67]">{c.wordsTitle}</h3>
          <div className="divide-y divide-stone-100 dark:divide-stone-800">
            {[
              ...ADHAN_PHRASES_STANDARD.slice(0, 5),
              ADHAN_FAJR_ADDITION,
              ...ADHAN_PHRASES_STANDARD.slice(5),
            ].map((phrase, idx) => (
              <div
                key={idx}
                className={`py-2.5 flex flex-wrap items-center justify-between gap-2 ${
                  phrase === ADHAN_FAJR_ADDITION
                    ? 'bg-[#C9A227]/10 -mx-2 px-2 rounded-xl border border-[#C9A227]/30 my-1'
                    : ''
                }`}
              >
                <div>
                  <div className="font-serif text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100">
                    {phrase.ar}
                  </div>
                  {lang !== 'ar' && (
                    <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                      {phrase[lang]}
                    </div>
                  )}
                </div>
                <span className="text-xs font-mono font-bold text-[#046A50] dark:text-[#E7CA67] bg-[#046A50]/10 dark:bg-[#C9A227]/15 px-2 py-0.5 rounded-lg shrink-0">
                  {phrase.count}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#046A50] to-[#032E23] text-white border border-[#C9A227]/50 p-5 sm:p-6 flex flex-col gap-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-[#F3D77A]">{c.duaTitle}</h3>
            <button
              type="button"
              onClick={() => void handleCopyDua()}
              className="text-xs font-bold px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 inline-flex items-center gap-1.5 transition-colors"
            >
              {copiedDua ? <Check className="w-3.5 h-3.5 text-[#F3D77A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedDua ? c.copied : c.copyDua}</span>
            </button>
          </div>
          <p className="font-serif text-lg sm:text-xl leading-loose text-white">
            {ADHAN_AFTER_DUA.ar}
          </p>
          {lang !== 'ar' && (
            <p className="text-xs text-emerald-50/90 leading-relaxed border-t border-white/15 pt-3">
              {ADHAN_AFTER_DUA[lang]}
            </p>
          )}
          <div className="text-[11px] text-[#F3D77A]/85 font-semibold">
            {ADHAN_AFTER_DUA.source[lang]}
          </div>
        </section>
      </div>
    </div>
  );
};
