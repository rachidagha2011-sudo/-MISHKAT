import React, { useEffect, useState } from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  Calendar,
  Clock,
  Loader2,
  Moon,
  Play,
  Sparkles,
  Square,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ADHAN_TRACKS,
  AdhanPlaybackState,
  playAdhanById,
  stopAdhanAudio,
  subscribeAdhanState,
} from '../data/adhanLibrary';
import { useLanguage } from '../i18n/LanguageContext';
import {
  AlertPrayerKey,
  playGentleChime,
  PrayerSoundMode,
  RemindersPrefs,
} from '../lib/mishkatReminders';

interface RemindersModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefs: RemindersPrefs;
  onChangePrefs: (next: RemindersPrefs) => void;
  notificationsEnabled: boolean;
  onEnableNotifications: () => void;
  onTestAlert: () => void;
}

const COPY = {
  ar: {
    title: 'تنبيهات مِشْكَاة والتذكيرات',
    subtitle: 'اضبط تنبيهات الصلوات، أذكار الصباح والمساء، الجمعة، والأيام البيض',
    masterLabel: 'تفعيل التنبيهات داخل التطبيق',
    masterOn: 'التذكيرات نشطة وستصلك في مواعيدها',
    masterOff: 'جميع التذكيرات متوقفة مؤقتاً',
    browserTitle: 'إشعارات المتصفح / الهاتف',
    browserGranted: 'مفعّلة — ستصلك التنبيهات حتى في الخلفية',
    browserOff: 'غير مفعّلة بعد — فعّلها لاستلام الإشعارات خارج الصفحة',
    enableBtn: 'تفعيل الإشعارات',
    testBtn: 'تجربة تنبيه',
    soundTitle: 'نغمة تنبيه هادئة',
    soundDesc: 'صوت لطيف ومريح عند حلول وقت التذكير',
    previewSound: 'سماع',
    prayersTitle: 'تنبيهات الصلوات الخمس',
    leadLabel: 'وقت التنبيه:',
    leadOptions: [
      { value: 0, label: 'عند الأذان' },
      { value: 5, label: 'قبل 5 د' },
      { value: 10, label: 'قبل 10 د' },
      { value: 15, label: 'قبل 15 د' },
    ],
    prayerNames: {
      fajr: 'الفجر',
      dhuhr: 'الظهر',
      asr: 'العصر',
      maghrib: 'المغرب',
      isha: 'العشاء',
    },
    dailyTitle: 'الأذكار والتذكيرات الإيمانية',
    morningAdhkar: 'أذكار الصباح',
    eveningAdhkar: 'أذكار المساء',
    fridayKahf: 'تذكير يوم الجمعة (سورة الكهف والصلاة على النبي ﷺ)',
    whiteDays: 'تذكير صيام الأيام البيض (13، 14، 15 هجري)',
    occasions: 'تنبيهات الأعياد والمناسبات الإسلامية',
    cityHint: 'مواقيت التنبيهات مرتبطة تلقائياً بمدينتك المحددة في قسم «التقويم والقبلة».',
    adhanModeLabel: 'صوت تنبيه الصلاة',
    modeAdhan: 'أذان كامل',
    modeChime: 'نغمة هادئة',
    modeSilent: 'صامت',
    defaultAdhanLabel: 'مؤذن الصلوات (الظهر – العشاء)',
    fajrAdhanLabel: 'مؤذن صلاة الفجر',
    previewPlay: 'استماع',
    previewStop: 'إيقاف',
    savedNote: 'تُحفظ تفضيلاتك تلقائياً على هذا الجهاز.',
  },
  fr: {
    title: 'Rappels & Notifications MISHKAT',
    subtitle: 'Configurez vos rappels de prière, adhkar, vendredi et jours blancs',
    masterLabel: 'Activer les rappels dans l’application',
    masterOn: 'Les rappels sont actifs',
    masterOff: 'Tous les rappels sont en pause',
    browserTitle: 'Notifications navigateur / mobile',
    browserGranted: 'Activées — vous recevrez les alertes en arrière-plan',
    browserOff: 'Désactivées — activez-les pour recevoir les alertes système',
    enableBtn: 'Activer',
    testBtn: 'Tester',
    soundTitle: 'Carillon doux',
    soundDesc: 'Son apaisant lors d’un rappel',
    previewSound: 'Écouter',
    prayersTitle: 'Rappels des 5 prières',
    leadLabel: 'Délai :',
    leadOptions: [
      { value: 0, label: 'À l’heure' },
      { value: 5, label: '5 min avant' },
      { value: 10, label: '10 min avant' },
      { value: 15, label: '15 min avant' },
    ],
    prayerNames: {
      fajr: 'Fajr',
      dhuhr: 'Dhouhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
    },
    dailyTitle: 'Rappels quotidiens & hebdomadaires',
    morningAdhkar: 'Adhkar du matin',
    eveningAdhkar: 'Adhkar du soir',
    fridayKahf: 'Vendredi (Sourate Al-Kahf & salawat)',
    whiteDays: 'Jours blancs (13, 14, 15 hégirien)',
    occasions: 'Fêtes et occasions islamiques',
    cityHint: 'Synchronisé automatiquement avec la ville choisie dans « Calendrier & Qibla ».',
    adhanModeLabel: 'Son d’alerte de prière',
    modeAdhan: 'Adhan complet',
    modeChime: 'Carillon doux',
    modeSilent: 'Silencieux',
    defaultAdhanLabel: 'Muezzin (Dhouhr – Isha)',
    fajrAdhanLabel: 'Muezzin du Fajr',
    previewPlay: 'Écouter',
    previewStop: 'Arrêter',
    savedNote: 'Préférences enregistrées localement sur cet appareil.',
  },
  en: {
    title: 'MISHKAT Reminders & Alerts',
    subtitle: 'Customize prayer alerts, morning/evening adhkar, Friday, and White Days',
    masterLabel: 'Enable in-app reminders',
    masterOn: 'Reminders are active and scheduled',
    masterOff: 'All reminders are currently paused',
    browserTitle: 'Browser / Device Notifications',
    browserGranted: 'Enabled — you will receive alerts in the background',
    browserOff: 'Not enabled yet — enable to receive system alerts',
    enableBtn: 'Enable Alerts',
    testBtn: 'Test Alert',
    soundTitle: 'Gentle chime sound',
    soundDesc: 'A calm tone when a reminder arrives',
    previewSound: 'Preview',
    prayersTitle: 'Five Daily Prayer Alerts',
    leadLabel: 'Notify:',
    leadOptions: [
      { value: 0, label: 'At time' },
      { value: 5, label: '5m before' },
      { value: 10, label: '10m before' },
      { value: 15, label: '15m before' },
    ],
    prayerNames: {
      fajr: 'Fajr',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha',
    },
    dailyTitle: 'Daily & Weekly Reminders',
    morningAdhkar: 'Morning Adhkar',
    eveningAdhkar: 'Evening Adhkar',
    fridayKahf: 'Friday Reminder (Surah Al-Kahf & Salawat)',
    whiteDays: 'White Days fasting (13, 14, 15 Hijri)',
    occasions: 'Major Islamic occasions & Eid',
    cityHint: 'Automatically synced with your city in “Calendar & Qibla”.',
    adhanModeLabel: 'Prayer alert sound',
    modeAdhan: 'Full Adhan',
    modeChime: 'Gentle chime',
    modeSilent: 'Silent',
    defaultAdhanLabel: 'Regular Mu’adhin (Dhuhr – Isha)',
    fajrAdhanLabel: 'Fajr Mu’adhin',
    previewPlay: 'Play',
    previewStop: 'Stop',
    savedNote: 'Preferences are saved locally on this device.',
  },
} as const;

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
}> = ({ checked, onChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={() => onChange(!checked)}
    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
      checked ? 'bg-[#046A50]' : 'bg-stone-300 dark:bg-stone-700'
    }`}
  >
    <span
      className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-all ${
        checked ? 'end-0.5' : 'start-0.5'
      }`}
    />
  </button>
);

export const RemindersModal: React.FC<RemindersModalProps> = ({
  isOpen,
  onClose,
  prefs,
  onChangePrefs,
  notificationsEnabled,
  onEnableNotifications,
  onTestAlert,
}) => {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const [playback, setPlayback] = useState<AdhanPlaybackState>({
    playingTrackId: null,
    loading: false,
    error: false,
    currentTime: 0,
    duration: 0,
    volume: 0.9,
  });

  useEffect(() => subscribeAdhanState(setPlayback), []);

  if (!isOpen) return null;

  const standardTracks = ADHAN_TRACKS.filter((t) => !t.isFajr);
  const fajrTracks = ADHAN_TRACKS.filter((t) => Boolean(t.isFajr));
  const toggleAdhanPreview = (id: string) => {
    if (playback.playingTrackId === id) {
      stopAdhanAudio();
    } else {
      void playAdhanById(id);
    }
  };

  const prayerKeys: AlertPrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  const togglePrayer = (key: AlertPrayerKey) => {
    onChangePrefs({
      ...prefs,
      prayers: { ...prefs.prayers, [key]: !prefs.prayers[key] },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-3xl bg-[#F8F7F4] dark:bg-[#0B1512] border border-[#C9A227]/40 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#046A50] to-[#034736] text-white flex items-start justify-between gap-3 border-b border-[#C9A227]/40">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#C9A227]/20 border border-[#C9A227]/50 flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5 text-[#F3D77A]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold leading-tight">{c.title}</h2>
              <p className="text-[11px] sm:text-xs text-emerald-100/85 mt-0.5">{c.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 p-4 sm:p-5 flex flex-col gap-4">
          {/* Master Toggle */}
          <div className="rounded-2xl bg-white dark:bg-[#0E1915] border border-stone-200 dark:border-[#C9A227]/20 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {prefs.enabled ? (
                <Bell className="w-5 h-5 text-[#046A50] dark:text-[#E7CA67] shrink-0" />
              ) : (
                <BellOff className="w-5 h-5 text-stone-400 shrink-0" />
              )}
              <div>
                <div className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {c.masterLabel}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400">
                  {prefs.enabled ? c.masterOn : c.masterOff}
                </div>
              </div>
            </div>
            <ToggleSwitch
              checked={prefs.enabled}
              onChange={(enabled) => onChangePrefs({ ...prefs, enabled })}
              ariaLabel={c.masterLabel}
            />
          </div>

          {/* Browser Permission + Test Alert */}
          <div className="rounded-2xl bg-white dark:bg-[#0E1915] border border-stone-200 dark:border-[#C9A227]/20 p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {c.browserTitle}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  {notificationsEnabled ? c.browserGranted : c.browserOff}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!notificationsEnabled && (
                  <button
                    type="button"
                    onClick={onEnableNotifications}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-xs font-bold transition-colors"
                  >
                    {c.enableBtn}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onTestAlert}
                  className="min-h-[36px] px-3.5 py-1.5 rounded-xl border border-[#C9A227]/60 text-[#046A50] dark:text-[#F3D77A] hover:bg-[#C9A227]/15 text-xs font-bold transition-colors"
                >
                  {c.testBtn}
                </button>
              </div>
            </div>

            {/* Gentle Sound Chime */}
            <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {prefs.soundChime ? (
                  <Volume2 className="w-4 h-4 text-[#046A50] dark:text-[#E7CA67]" />
                ) : (
                  <VolumeX className="w-4 h-4 text-stone-400" />
                )}
                <div>
                  <div className="text-xs font-bold text-stone-800 dark:text-stone-100">
                    {c.soundTitle}
                  </div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400">
                    {c.soundDesc}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={playGentleChime}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200"
                >
                  {c.previewSound}
                </button>
                <ToggleSwitch
                  checked={prefs.soundChime}
                  onChange={(soundChime) => onChangePrefs({ ...prefs, soundChime })}
                  ariaLabel={c.soundTitle}
                />
              </div>
            </div>
          </div>

          {/* Prayer Alerts */}
          <div className="rounded-2xl bg-white dark:bg-[#0E1915] border border-stone-200 dark:border-[#C9A227]/20 p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#046A50] dark:text-[#E7CA67] flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{c.prayersTitle}</span>
              </h3>
              <label className="inline-flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-stone-400">
                <span>{c.leadLabel}</span>
                <select
                  value={prefs.prayerLeadMinutes}
                  onChange={(e) =>
                    onChangePrefs({
                      ...prefs,
                      prayerLeadMinutes: Number(e.target.value) as 0 | 5 | 10 | 15,
                    })
                  }
                  className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#071A13] px-2 py-1 text-xs font-semibold text-stone-800 dark:text-stone-100"
                >
                  {c.leadOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {prayerKeys.map((key) => {
                const active = prefs.prayers[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => togglePrayer(key)}
                    className={`min-h-[42px] px-2 py-2 rounded-xl border text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#046A50] text-white border-[#C9A227]'
                        : 'bg-stone-50 dark:bg-[#071A13] text-stone-500 dark:text-stone-400 border-stone-200 dark:border-stone-800'
                    }`}
                  >
                    {c.prayerNames[key]}
                  </button>
                );
              })}
            </div>

            {/* Adhan Sound Mode & Mu'adhin Pickers */}
            <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-stone-700 dark:text-stone-200 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-[#C9A227]" />
                  <span>{c.adhanModeLabel}</span>
                </span>
                <div className="inline-flex rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#071A13] p-0.5 gap-0.5">
                  {(
                    [
                      { id: 'adhan', label: c.modeAdhan },
                      { id: 'chime', label: c.modeChime },
                      { id: 'silent', label: c.modeSilent },
                    ] as Array<{ id: PrayerSoundMode; label: string }>
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => onChangePrefs({ ...prefs, prayerSoundMode: mode.id })}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap ${
                        prefs.prayerSoundMode === mode.id
                          ? 'bg-[#046A50] text-white shadow-xs'
                          : 'text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800/60'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {prefs.prayerSoundMode === 'adhan' && (
                <div className="flex flex-col gap-2.5">
                  {/* Regular Adhan Picker */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                      {c.defaultAdhanLabel}
                    </label>
                    <div className="flex items-center gap-2">
                      <select
                        value={prefs.adhanVoiceId}
                        onChange={(e) =>
                          onChangePrefs({ ...prefs, adhanVoiceId: e.target.value })
                        }
                        className="flex-1 min-w-0 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#071A13] px-2.5 py-2 text-xs font-semibold text-stone-800 dark:text-stone-100"
                      >
                        {standardTracks.map((track) => (
                          <option key={track.id} value={track.id}>
                            {track.name[lang]} — {track.location[lang]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleAdhanPreview(prefs.adhanVoiceId)}
                        className={`min-h-[36px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 border shrink-0 transition-colors ${
                          playback.playingTrackId === prefs.adhanVoiceId
                            ? 'bg-[#C9A227] text-[#052319] border-[#C9A227]'
                            : 'bg-[#046A50] hover:bg-[#035440] text-white border-[#046A50]'
                        }`}
                      >
                        {playback.playingTrackId === prefs.adhanVoiceId && playback.loading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : playback.playingTrackId === prefs.adhanVoiceId ? (
                          <Square className="w-3 h-3 fill-current" />
                        ) : (
                          <Play className="w-3 h-3 fill-current" />
                        )}
                        <span>
                          {playback.playingTrackId === prefs.adhanVoiceId
                            ? c.previewStop
                            : c.previewPlay}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Fajr Adhan Picker */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                      {c.fajrAdhanLabel}
                    </label>
                    <div className="flex items-center gap-2">
                      <select
                        value={prefs.fajrAdhanVoiceId}
                        onChange={(e) =>
                          onChangePrefs({ ...prefs, fajrAdhanVoiceId: e.target.value })
                        }
                        className="flex-1 min-w-0 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#071A13] px-2.5 py-2 text-xs font-semibold text-stone-800 dark:text-stone-100"
                      >
                        {fajrTracks.map((track) => (
                          <option key={track.id} value={track.id}>
                            {track.name[lang]}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => toggleAdhanPreview(prefs.fajrAdhanVoiceId)}
                        className={`min-h-[36px] px-3 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 border shrink-0 transition-colors ${
                          playback.playingTrackId === prefs.fajrAdhanVoiceId
                            ? 'bg-[#C9A227] text-[#052319] border-[#C9A227]'
                            : 'bg-[#046A50] hover:bg-[#035440] text-white border-[#046A50]'
                        }`}
                      >
                        {playback.playingTrackId === prefs.fajrAdhanVoiceId && playback.loading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : playback.playingTrackId === prefs.fajrAdhanVoiceId ? (
                          <Square className="w-3 h-3 fill-current" />
                        ) : (
                          <Play className="w-3 h-3 fill-current" />
                        )}
                        <span>
                          {playback.playingTrackId === prefs.fajrAdhanVoiceId
                            ? c.previewStop
                            : c.previewPlay}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <p className="text-[11px] text-stone-400 dark:text-stone-500">{c.cityHint}</p>
          </div>

          {/* Daily & Seasonal Reminders */}
          <div className="rounded-2xl bg-white dark:bg-[#0E1915] border border-stone-200 dark:border-[#C9A227]/20 p-4 flex flex-col divide-y divide-stone-100 dark:divide-stone-800">
            <h3 className="text-sm font-bold text-[#046A50] dark:text-[#E7CA67] flex items-center gap-2 pb-3">
              <Sparkles className="w-4 h-4 text-[#C9A227]" />
              <span>{c.dailyTitle}</span>
            </h3>

            {/* Morning Adhkar */}
            <div className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-stone-800 dark:text-stone-100">
                <Sun className="w-4 h-4 text-amber-500" />
                <span>{c.morningAdhkar}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={prefs.morningAdhkar.time}
                  onChange={(e) =>
                    onChangePrefs({
                      ...prefs,
                      morningAdhkar: { ...prefs.morningAdhkar, time: e.target.value },
                    })
                  }
                  className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#071A13] px-2 py-1 text-xs font-mono tabular-nums"
                />
                <ToggleSwitch
                  checked={prefs.morningAdhkar.enabled}
                  onChange={(enabled) =>
                    onChangePrefs({
                      ...prefs,
                      morningAdhkar: { ...prefs.morningAdhkar, enabled },
                    })
                  }
                  ariaLabel={c.morningAdhkar}
                />
              </div>
            </div>

            {/* Evening Adhkar */}
            <div className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-stone-800 dark:text-stone-100">
                <Moon className="w-4 h-4 text-[#046A50] dark:text-[#E7CA67]" />
                <span>{c.eveningAdhkar}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={prefs.eveningAdhkar.time}
                  onChange={(e) =>
                    onChangePrefs({
                      ...prefs,
                      eveningAdhkar: { ...prefs.eveningAdhkar, time: e.target.value },
                    })
                  }
                  className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#071A13] px-2 py-1 text-xs font-mono tabular-nums"
                />
                <ToggleSwitch
                  checked={prefs.eveningAdhkar.enabled}
                  onChange={(enabled) =>
                    onChangePrefs({
                      ...prefs,
                      eveningAdhkar: { ...prefs.eveningAdhkar, enabled },
                    })
                  }
                  ariaLabel={c.eveningAdhkar}
                />
              </div>
            </div>

            {/* Friday Reminder */}
            <div className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-100 max-w-[260px]">
                <Sparkles className="w-4 h-4 text-[#C9A227] shrink-0" />
                <span>{c.fridayKahf}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={prefs.fridayKahf.time}
                  onChange={(e) =>
                    onChangePrefs({
                      ...prefs,
                      fridayKahf: { ...prefs.fridayKahf, time: e.target.value },
                    })
                  }
                  className="rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#071A13] px-2 py-1 text-xs font-mono tabular-nums"
                />
                <ToggleSwitch
                  checked={prefs.fridayKahf.enabled}
                  onChange={(enabled) =>
                    onChangePrefs({
                      ...prefs,
                      fridayKahf: { ...prefs.fridayKahf, enabled },
                    })
                  }
                  ariaLabel={c.fridayKahf}
                />
              </div>
            </div>

            {/* White Days */}
            <div className="py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-100">
                <Moon className="w-4 h-4 text-[#C9A227] shrink-0" />
                <span>{c.whiteDays}</span>
              </div>
              <ToggleSwitch
                checked={prefs.whiteDays}
                onChange={(whiteDays) => onChangePrefs({ ...prefs, whiteDays })}
                ariaLabel={c.whiteDays}
              />
            </div>

            {/* Occasions */}
            <div className="pt-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-stone-800 dark:text-stone-100">
                <Calendar className="w-4 h-4 text-[#046A50] dark:text-[#E7CA67] shrink-0" />
                <span>{c.occasions}</span>
              </div>
              <ToggleSwitch
                checked={prefs.occasions}
                onChange={(occasions) => onChangePrefs({ ...prefs, occasions })}
                ariaLabel={c.occasions}
              />
            </div>
          </div>

          <p className="text-[11px] text-center text-stone-400 dark:text-stone-500">
            {c.savedNote}
          </p>
        </div>
      </div>
    </div>
  );
};
