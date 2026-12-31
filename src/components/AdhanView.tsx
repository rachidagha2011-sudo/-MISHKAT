import React, { useEffect, useMemo, useState } from 'react';
import { Bell, CalendarClock, Loader2, MapPin, Pause, Play, Volume2 } from 'lucide-react';
import {
  AdhanPlaybackState,
  getAdhanById,
  playAdhanById,
  stopAdhanAudio,
  subscribeAdhanState,
} from '../data/adhanLibrary';
import { stopRadioStream } from '../data/radioStations';
import { useLanguage } from '../i18n/LanguageContext';
import { RemindersPrefs } from '../lib/mishkatReminders';
import {
  CALCULATION_METHODS,
  calculatePrayerTimes,
  CalculationMethodId,
  CITY_PRESETS,
  formatRemainingDuration,
  getNextPrayer,
  PrayerKey,
} from '../lib/qiblaAndTimes';
import { AdhanPlayerCard } from './AdhanPlayerCard';

interface AdhanViewProps {
  remindersPrefs: RemindersPrefs;
  onChangeRemindersPrefs: (next: RemindersPrefs) => void;
  onOpenRemindersModal: () => void;
  onOpenCalendar: () => void;
}

const TIME_QIBLA_PREFS_KEY = 'mishkat_time_qibla_prefs_v1';

interface SavedLocation {
  label: string;
  lat: number;
  lng: number;
  methodId: CalculationMethodId;
}

const PRAYER_NAMES: Record<Exclude<PrayerKey, 'sunrise'>, { ar: string; fr: string; en: string }> = {
  fajr: { ar: 'الفجر', fr: 'Fajr', en: 'Fajr' },
  dhuhr: { ar: 'الظهر', fr: 'Dhouhr', en: 'Dhuhr' },
  asr: { ar: 'العصر', fr: 'Asr', en: 'Asr' },
  maghrib: { ar: 'المغرب', fr: 'Maghrib', en: 'Maghrib' },
  isha: { ar: 'العشاء', fr: 'Isha', en: 'Isha' },
};

const PRAYER_ORDER: Array<Exclude<PrayerKey, 'sunrise'>> = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

const COPY = {
  ar: {
    badge: 'الأذان المبارك ومواقيت الصلاة',
    title: 'الأذان بأصوات الحرمين والعالم الإسلامي',
    subtitle: 'استمع إلى الأذان كاملاً بأجمل الأصوات، وتابع الصلاة القادمة، وفعّل الأذان التلقائي عند دخول الوقت.',
    nextPrayer: 'الصلاة القادمة',
    remaining: 'المتبقي',
    listenNow: 'تشغيل الأذان المختار',
    stopNow: 'إيقاف الأذان',
    autoAdhan: 'الأذان التلقائي عند الوقت',
    autoOn: 'مفعّل',
    autoOff: 'متوقف',
    remindersBtn: 'إعدادات التنبيهات',
    changeCity: 'تغيير المدينة',
    activeVoice: 'المؤذن المعتمد',
    fajrVoice: 'أذان الفجر',
    customLocation: 'موقع مخصّص',
    sunrise: 'الشروق',
  },
  fr: {
    badge: 'Adhan & Horaires de prière',
    title: 'L’Adhan — Voix des Lieux Saints et du monde',
    subtitle: 'Écoutez l’appel à la prière complet, suivez la prochaine prière et activez l’alerte automatique.',
    nextPrayer: 'Prochaine prière',
    remaining: 'Temps restant',
    listenNow: 'Écouter l’Adhan choisi',
    stopNow: 'Arrêter l’Adhan',
    autoAdhan: 'Adhan automatique à l’heure',
    autoOn: 'Activé',
    autoOff: 'Désactivé',
    remindersBtn: 'Réglages des alertes',
    changeCity: 'Changer de ville',
    activeVoice: 'Voix sélectionnée',
    fajrVoice: 'Adhan du Fajr',
    customLocation: 'Position GPS',
    sunrise: 'Lever du soleil',
  },
  en: {
    badge: 'The Adhan & Prayer Times',
    title: 'Call to Prayer — Makkah, Madinah & Global Voices',
    subtitle: 'Listen to the complete Adhan, track the upcoming prayer countdown, and enable automatic prayer alerts.',
    nextPrayer: 'Next prayer',
    remaining: 'Remaining',
    listenNow: 'Play Selected Adhan',
    stopNow: 'Stop Adhan',
    autoAdhan: 'Auto Adhan at prayer time',
    autoOn: 'On',
    autoOff: 'Off',
    remindersBtn: 'Alert Settings',
    changeCity: 'Change City',
    activeVoice: 'Selected Voice',
    fajrVoice: 'Fajr Adhan',
    customLocation: 'Custom Location',
    sunrise: 'Sunrise',
  },
} as const;

function readSavedLocation(lang: 'ar' | 'fr' | 'en', customLabel: string): SavedLocation {
  try {
    const raw = localStorage.getItem(TIME_QIBLA_PREFS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as {
        cityId?: string;
        customCoords?: { lat?: number; lng?: number; name?: string } | null;
        methodId?: string;
      };
      const methodId: CalculationMethodId =
        p.methodId && CALCULATION_METHODS.some((m) => m.id === p.methodId)
          ? (p.methodId as CalculationMethodId)
          : 'maghreb';
      if (
        p.customCoords &&
        typeof p.customCoords.lat === 'number' &&
        typeof p.customCoords.lng === 'number'
      ) {
        return {
          label: p.customCoords.name || customLabel,
          lat: p.customCoords.lat,
          lng: p.customCoords.lng,
          methodId,
        };
      }
      const city = CITY_PRESETS.find((c) => c.id === p.cityId) || CITY_PRESETS[2];
      return { label: city.name[lang], lat: city.lat, lng: city.lng, methodId };
    }
  } catch {
    // ignore invalid localStorage data
  }
  const fallback = CITY_PRESETS[2];
  return { label: fallback.name[lang], lat: fallback.lat, lng: fallback.lng, methodId: 'maghreb' };
}

function formatClock(date: Date, lang: 'ar' | 'fr' | 'en'): string {
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-DZ-u-nu-latn' : lang === 'fr' ? 'fr-FR' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
}

export const AdhanView: React.FC<AdhanViewProps> = ({
  remindersPrefs,
  onChangeRemindersPrefs,
  onOpenRemindersModal,
  onOpenCalendar,
}) => {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const [now, setNow] = useState<Date>(() => new Date());
  const [playback, setPlayback] = useState<AdhanPlaybackState>({
    playingTrackId: null,
    loading: false,
    error: false,
    currentTime: 0,
    duration: 0,
    volume: 0.9,
  });

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => subscribeAdhanState(setPlayback), []);

  const location = useMemo(
    () => readSavedLocation(lang, c.customLocation),
    [lang, c.customLocation]
  );

  const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const { todayTimes, tomorrowFajr } = useMemo(() => {
    const today = calculatePrayerTimes(now, location.lat, location.lng, location.methodId);
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12, 0, 0);
    const tomTimes = calculatePrayerTimes(tomorrow, location.lat, location.lng, location.methodId);
    return { todayTimes: today, tomorrowFajr: tomTimes.fajr };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayKey, location.lat, location.lng, location.methodId]);

  const nextPrayer = useMemo(
    () => getNextPrayer(now, todayTimes, tomorrowFajr),
    [now, todayTimes, tomorrowFajr]
  );

  const nextPrayerLabel =
    nextPrayer.key === 'sunrise' ? c.sunrise : PRAYER_NAMES[nextPrayer.key][lang];
  const defaultVoice = getAdhanById(remindersPrefs.adhanVoiceId);
  const fajrVoice = getAdhanById(remindersPrefs.fajrAdhanVoiceId);
  const isDefaultPlaying = playback.playingTrackId === defaultVoice.id;
  const autoAdhanEnabled = remindersPrefs.enabled && remindersPrefs.prayerSoundMode === 'adhan';

  const handleToggleDefault = () => {
    if (isDefaultPlaying) {
      stopAdhanAudio();
    } else {
      stopRadioStream();
      void playAdhanById(defaultVoice.id);
    }
  };

  const handleToggleAutoAdhan = () => {
    if (autoAdhanEnabled) {
      onChangeRemindersPrefs({ ...remindersPrefs, prayerSoundMode: 'chime' });
    } else {
      onChangeRemindersPrefs({ ...remindersPrefs, enabled: true, prayerSoundMode: 'adhan' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Sanctuary Hero Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#046A50] via-[#034C39] to-[#022D22] text-white border border-[#C9A227]/55 p-6 sm:p-8 shadow-lg">
        {/* Subtle decorative Islamic arch & lattice */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
          <svg
            viewBox="0 0 360 220"
            className="hidden sm:block absolute top-0 ltr:right-0 rtl:left-0 w-80 h-52 opacity-15 text-[#F0D57A]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
          >
            <path d="M180 18 C240 60 270 110 270 220 L90 220 C90 110 120 60 180 18 Z" />
            <path d="M180 42 C226 78 248 118 248 220 L112 220 C112 118 134 78 180 42 Z" />
            <circle cx="180" cy="88" r="18" />
            <path d="M180 58 L180 118 M150 88 L210 88" strokeOpacity="0.6" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-semibold text-[#F0D57A] inline-flex items-center gap-2">
              <Volume2 className="w-4 h-4" />
              <span>{c.badge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F3D97E] [text-wrap:balance]">
              {c.title}
            </h1>
            <p className="text-sm text-emerald-50/90 leading-relaxed">{c.subtitle}</p>

            {/* Action buttons */}
            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleDefault}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#E5BC32] hover:bg-[#D4AB24] text-[#052319] text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap"
              >
                {isDefaultPlaying && playback.loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isDefaultPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
                <span>{isDefaultPlaying ? c.stopNow : c.listenNow}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleAutoAdhan}
                aria-pressed={autoAdhanEnabled}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-xs font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                  autoAdhanEnabled
                    ? 'bg-emerald-500/20 border-[#E5BC32]/70 text-[#F3D97E]'
                    : 'bg-black/20 border-white/20 text-emerald-50/85 hover:bg-white/10'
                }`}
              >
                <Bell className="w-4 h-4" />
                <span>
                  {c.autoAdhan}: {autoAdhanEnabled ? c.autoOn : c.autoOff}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenRemindersModal}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <span>{c.remindersBtn}</span>
              </button>
            </div>
          </div>

          {/* Next Prayer Countdown Card */}
          <div className="rounded-2xl bg-[#02291F]/80 border border-[#C9A227]/45 p-4 sm:p-5 min-w-[230px] shrink-0 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 text-[11px] text-emerald-100/80">
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-[#F0D57A] shrink-0" />
                <span className="truncate">{location.label}</span>
              </span>
              <button
                type="button"
                onClick={onOpenCalendar}
                className="text-[#F0D57A] hover:underline font-semibold whitespace-nowrap inline-flex items-center gap-1"
              >
                <CalendarClock className="w-3 h-3" />
                <span>{c.changeCity}</span>
              </button>
            </div>
            <div className="text-xs text-emerald-100/75">{c.nextPrayer}</div>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-xl font-extrabold text-[#F3D97E]">{nextPrayerLabel}</span>
              <span className="text-lg font-mono font-bold tabular-nums text-white">
                {formatClock(nextPrayer.time, lang)}
              </span>
            </div>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
              <span className="text-[11px] text-emerald-100/75">{c.remaining}</span>
              <span className="font-mono text-base font-extrabold tabular-nums text-[#5EEAD4]">
                {formatRemainingDuration(nextPrayer.remainingMs)}
              </span>
            </div>
          </div>
        </div>

        {/* Today's 5 Prayers Strip */}
        <div className="relative z-10 mt-6 pt-5 border-t border-[#E5BC32]/25 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {PRAYER_ORDER.map((key) => {
            const isNext = nextPrayer.key === key;
            return (
              <div
                key={key}
                className={`rounded-2xl px-3 py-2.5 border flex items-center justify-between gap-2 ${
                  isNext
                    ? 'bg-[#E5BC32] text-[#052319] border-[#F6DD86]'
                    : 'bg-black/20 text-white border-white/10'
                }`}
              >
                <span className="text-xs font-bold">{PRAYER_NAMES[key][lang]}</span>
                <span className="font-mono text-xs font-extrabold tabular-nums">
                  {formatClock(todayTimes[key], lang)}
                </span>
              </div>
            );
          })}
        </div>

        {/* Selected Voices Summary */}
        <div className="relative z-10 mt-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-[11px] text-emerald-100/85">
          <span>
            {c.activeVoice}: <strong className="text-[#F3D97E]">{defaultVoice.name[lang]}</strong>
          </span>
          <span>
            {c.fajrVoice}: <strong className="text-[#F3D97E]">{fajrVoice.name[lang]}</strong>
          </span>
        </div>
      </section>

      {/* Complete 13-Track Adhan Library, Phrases & Post-Adhan Dua */}
      <AdhanPlayerCard
        selectedDefaultId={remindersPrefs.adhanVoiceId}
        selectedFajrId={remindersPrefs.fajrAdhanVoiceId}
        onSelectDefaultAdhan={(adhanVoiceId) =>
          onChangeRemindersPrefs({ ...remindersPrefs, adhanVoiceId, prayerSoundMode: 'adhan' })
        }
        onSelectFajrAdhan={(fajrAdhanVoiceId) =>
          onChangeRemindersPrefs({ ...remindersPrefs, fajrAdhanVoiceId, prayerSoundMode: 'adhan' })
        }
      />
    </div>
  );
};
