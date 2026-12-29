import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Crosshair,
  LocateFixed,
  MapPin,
  Moon,
  Navigation,
  Search,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  X,
} from 'lucide-react';
import { AdhanPlayerCard } from './AdhanPlayerCard';
import { useLanguage } from '../i18n/LanguageContext';
import {
  downloadOccasionIcs,
  findGregorianDateForHijri,
  getHijriPartsFromUtcDate,
  getIslamicOccasionsForYear,
  getLocalMidnightUtcNoon,
  IslamicOccasion,
} from '../lib/islamicCalendar';
import {
  CALCULATION_METHODS,
  calculateDistanceToKaabaKm,
  calculatePrayerTimes,
  calculateQiblaBearing,
  CalculationMethodId,
  CITY_PRESETS,
  formatRemainingDuration,
  getCompassDirectionLabel,
  getNextPrayer,
  PrayerKey,
} from '../lib/qiblaAndTimes';

type SubView = 'overview' | 'adhan' | 'qibla' | 'calendar' | 'times';

interface TimeQiblaPrefs {
  cityId: string;
  customCoords: { lat: number; lng: number; label?: string } | null;
  methodId: CalculationMethodId;
  hijriAdjust: number;
  hour12: boolean;
}

const PREFS_STORAGE_KEY = 'mishkat_time_qibla_prefs_v1';

const DEFAULT_PREFS: TimeQiblaPrefs = {
  cityId: 'algiers',
  customCoords: null,
  methodId: 'maghreb',
  hijriAdjust: 0,
  hour12: false,
};

function loadPrefs(): TimeQiblaPrefs {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<TimeQiblaPrefs>;
    return {
      cityId: typeof parsed.cityId === 'string' ? parsed.cityId : DEFAULT_PREFS.cityId,
      customCoords:
        parsed.customCoords &&
        typeof parsed.customCoords.lat === 'number' &&
        typeof parsed.customCoords.lng === 'number'
          ? parsed.customCoords
          : null,
      methodId:
        parsed.methodId && CALCULATION_METHODS.some((m) => m.id === parsed.methodId)
          ? parsed.methodId
          : DEFAULT_PREFS.methodId,
      hijriAdjust:
        typeof parsed.hijriAdjust === 'number'
          ? Math.max(-2, Math.min(2, Math.round(parsed.hijriAdjust)))
          : 0,
      hour12: Boolean(parsed.hour12),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function savePrefs(prefs: TimeQiblaPrefs) {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

const HIJRI_MONTHS_LOC = {
  ar: [
    'محرم',
    'صفر',
    'ربيع الأول',
    'ربيع الآخر',
    'جمادى الأولى',
    'جمادى الآخرة',
    'رجب',
    'شعبان',
    'رمضان',
    'شوال',
    'ذو القعدة',
    'ذو الحجة',
  ],
  fr: [
    'Mouharram',
    'Safar',
    'Rabi‘ al-Awwal',
    'Rabi‘ ath-Thani',
    'Joumada al-Oula',
    'Joumada ath-Thania',
    'Rajab',
    'Cha‘ban',
    'Ramadan',
    'Chawwal',
    'Dhou al-Qa‘da',
    'Dhou al-Hijja',
  ],
  en: [
    'Muharram',
    'Safar',
    'Rabi‘ al-Awwal',
    'Rabi‘ al-Thani',
    'Jumada al-Ula',
    'Jumada al-Thani',
    'Rajab',
    'Sha‘ban',
    'Ramadan',
    'Shawwal',
    'Dhu al-Qi‘dah',
    'Dhu al-Hijjah',
  ],
} as const;

const WEEKDAYS_SHORT = {
  ar: ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'],
  fr: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
} as const;

const GREG_MONTHS_SHORT = {
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  fr: ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
} as const;

const CARDINALS = {
  ar: { N: 'ش', E: 'ق', S: 'ج', W: 'غ' },
  fr: { N: 'N', E: 'E', S: 'S', W: 'O' },
  en: { N: 'N', E: 'E', S: 'S', W: 'W' },
} as const;

const PRAYER_LABELS: Record<PrayerKey, { ar: string; fr: string; en: string }> = {
  fajr: { ar: 'الفجر', fr: 'Fajr', en: 'Fajr' },
  sunrise: { ar: 'الشروق', fr: 'Chourouq', en: 'Sunrise' },
  dhuhr: { ar: 'الظهر', fr: 'Dhouhr', en: 'Dhuhr' },
  asr: { ar: 'العصر', fr: 'Asr', en: 'Asr' },
  maghrib: { ar: 'المغرب', fr: 'Maghrib', en: 'Maghrib' },
  isha: { ar: 'العشاء', fr: 'Isha', en: 'Isha' },
};

const OCCASION_LOC: Record<string, { fr: [string, string]; en: [string, string] }> = {
  'hijri-new-year': {
    fr: ['Nouvel An hégirien', 'Début de la nouvelle année islamique'],
    en: ['Hijri New Year', 'Start of the new Islamic year'],
  },
  ashura: {
    fr: ['Jour de ‘Achoura', '10 Mouharram — jeûne recommandé'],
    en: ['Day of Ashura', '10th of Muharram — recommended fast'],
  },
  rajab: {
    fr: ['Début de Rajab', 'Premier mois sacré vers Ramadan'],
    en: ['Start of Rajab', 'Sacred month preparing for Ramadan'],
  },
  'shaban-mid': {
    fr: ['Mi-Cha‘ban', 'Préparation spirituelle à Ramadan'],
    en: ['Mid-Sha‘ban', 'Spiritual preparation for Ramadan'],
  },
  'ramadan-start': {
    fr: ['Mois de Ramadan', 'Mois du jeûne et du Coran'],
    en: ['Month of Ramadan', 'Month of fasting and the Quran'],
  },
  'ramadan-last-ten': {
    fr: ['Dix dernières nuits', 'Recherche de Laylat al-Qadr'],
    en: ['Last Ten Nights', 'Seeking Laylat al-Qadr'],
  },
  'eid-fitr': {
    fr: ['Aïd al-Fitr', 'Fête de la rupture du jeûne'],
    en: ['Eid al-Fitr', 'Festival of breaking the fast'],
  },
  arafah: {
    fr: ['Jour de ‘Arafat', '9 Dhou al-Hijja — jeûne béni'],
    en: ['Day of Arafah', '9th of Dhu al-Hijjah'],
  },
  'eid-adha': {
    fr: ['Aïd al-Adha', 'Fête du sacrifice (10 – 13 Dhou al-Hijja)'],
    en: ['Eid al-Adha', 'Festival of Sacrifice (10 – 13 Dhu al-Hijjah)'],
  },
};

function getLocalizedOccasion(occ: IslamicOccasion, lang: 'ar' | 'fr' | 'en') {
  if (lang === 'ar') return { title: occ.title, subtitle: occ.subtitle };
  const prefix = occ.id.replace(/-\d+$/, '');
  const entry = OCCASION_LOC[prefix];
  if (!entry) return { title: occ.title, subtitle: occ.subtitle };
  const [title, subtitle] = entry[lang];
  return { title, subtitle };
}

function getSignedDeltaDeg(target: number, current: number): number {
  return ((target - current + 540) % 360) - 180;
}

const COPY = {
  ar: {
    title: 'التقويم الهجري والساعة والقبلة',
    subtitle: 'مواقيت الصلاة الدقيقة، بوصلة القبلة المباشرة، والتقويم الهجري المعدّل حسب رؤية الهلال',
    tabOverview: 'نظرة شاملة',
    tabAdhan: 'الأذان',
    tabQibla: 'اتجاه القبلة',
    tabCalendar: 'التقويم الهجري',
    tabTimes: 'مواقيت الصلاة',
    nextPrayer: 'الصلاة القادمة',
    remaining: 'المتبقي',
    hijriAdjust: 'تعديل الرؤية',
    dayUnit: 'ي',
    useGps: 'تحديد موقعي (GPS)',
    locating: 'جارٍ تحديد الموقع...',
    gpsDenied: 'تعذّر الوصول للموقع. يمكنك اختيار مدينتك من القائمة.',
    gpsUnsupported: 'المتصفح لا يدعم تحديد الموقع التلقائي.',
    chooseCity: 'اختر المدينة',
    searchCity: 'ابحث عن مدينة أو دولة...',
    myLocation: 'موقعي الحالي (GPS)',
    qiblaTitle: 'بوصلة القبلة نحو الكعبة المشرفة',
    qiblaBearing: 'زاوية القبلة',
    distanceToKaaba: 'المسافة إلى الكعبة',
    km: 'كم',
    direction: 'الاتجاه',
    facingQibla: 'أنت الآن متجه نحو القبلة بإذن الله',
    turnRight: 'استدر يميناً بمقدار',
    turnLeft: 'استدر يساراً بمقدار',
    enableCompass: 'تفعيل البوصلة الحية',
    disableCompass: 'إيقاف البوصلة الحية',
    compassActive: 'البوصلة الحية نشطة',
    compassDenied: 'لم يُسمح بالوصول لمستشعر الاتجاه. استخدم المؤشر أدناه.',
    compassManualHint: 'معاينة يدوية للاتجاه (أو فعّل البوصلة على هاتفك)',
    timesTitle: 'مواقيت الصلاة اليوم',
    methodLabel: 'طريقة الحساب',
    calendarTitle: 'التقويم الهجري الشهري',
    todayBtn: 'اليوم',
    whiteDaysLegend: 'الأيام البيض (13، 14، 15)',
    occasionsTitle: 'المناسبات الإسلامية القادمة',
    addToCalendar: 'إضافة للتقويم',
    todayBadge: 'اليوم',
    tomorrowBadge: 'غداً',
    inDays: (n: number) => `بعد ${n} ${n <= 10 ? 'أيام' : 'يوماً'}`,
    hourFormat24: '24س',
    hourFormat12: '12س',
    offlineNote: 'حساب فلكي محلي يعمل بدون إنترنت',
  },
  fr: {
    title: 'Calendrier Hégirien, Horloge & Qibla',
    subtitle: 'Horaires de prière précis, boussole Qibla en direct et calendrier lunaire ajustable',
    tabOverview: 'Vue d’ensemble',
    tabAdhan: 'Adhan',
    tabQibla: 'Qibla',
    tabCalendar: 'Calendrier',
    tabTimes: 'Horaires',
    nextPrayer: 'Prochaine prière',
    remaining: 'Dans',
    hijriAdjust: 'Ajustement',
    dayUnit: 'j',
    useGps: 'Ma position (GPS)',
    locating: 'Localisation...',
    gpsDenied: 'Position inaccessible. Choisissez une ville dans la liste.',
    gpsUnsupported: 'Géolocalisation non prise en charge.',
    chooseCity: 'Choisir une ville',
    searchCity: 'Rechercher une ville ou un pays...',
    myLocation: 'Position actuelle (GPS)',
    qiblaTitle: 'Boussole de la Qibla vers la Kaaba',
    qiblaBearing: 'Angle Qibla',
    distanceToKaaba: 'Distance de la Kaaba',
    km: 'km',
    direction: 'Direction',
    facingQibla: 'Vous êtes aligné vers la Qibla',
    turnRight: 'Tournez à droite de',
    turnLeft: 'Tournez à gauche de',
    enableCompass: 'Activer la boussole',
    disableCompass: 'Arrêter la boussole',
    compassActive: 'Boussole active',
    compassDenied: 'Capteur d’orientation refusé. Utilisez le curseur manuel.',
    compassManualHint: 'Aperçu manuel de l’orientation (ou activez sur mobile)',
    timesTitle: 'Horaires de prière du jour',
    methodLabel: 'Méthode de calcul',
    calendarTitle: 'Calendrier hégirien mensuel',
    todayBtn: 'Aujourd’hui',
    whiteDaysLegend: 'Jours blancs (13, 14, 15)',
    occasionsTitle: 'Événements islamiques à venir',
    addToCalendar: 'Exporter .ics',
    todayBadge: 'Aujourd’hui',
    tomorrowBadge: 'Demain',
    inDays: (n: number) => `Dans ${n} j`,
    hourFormat24: '24h',
    hourFormat12: '12h',
    offlineNote: 'Calcul astronomique local hors ligne',
  },
  en: {
    title: 'Hijri Calendar, Clock & Qibla',
    subtitle: 'Accurate prayer times, live Qibla compass, and crescent-adjustable Hijri calendar',
    tabOverview: 'Overview',
    tabAdhan: 'Adhan',
    tabQibla: 'Qibla Compass',
    tabCalendar: 'Hijri Calendar',
    tabTimes: 'Prayer Times',
    nextPrayer: 'Next Prayer',
    remaining: 'In',
    hijriAdjust: 'Sighting adj.',
    dayUnit: 'd',
    useGps: 'Use GPS',
    locating: 'Locating...',
    gpsDenied: 'Could not access location. Please select a city.',
    gpsUnsupported: 'Geolocation is not supported on this device.',
    chooseCity: 'Select City',
    searchCity: 'Search city or country...',
    myLocation: 'Current GPS Location',
    qiblaTitle: 'Qibla Compass to the Holy Kaaba',
    qiblaBearing: 'Qibla Bearing',
    distanceToKaaba: 'Distance to Kaaba',
    km: 'km',
    direction: 'Direction',
    facingQibla: 'You are aligned with the Qibla',
    turnRight: 'Turn right by',
    turnLeft: 'Turn left by',
    enableCompass: 'Enable Live Compass',
    disableCompass: 'Disable Compass',
    compassActive: 'Live compass active',
    compassDenied: 'Orientation sensor unavailable. Use the manual slider.',
    compassManualHint: 'Manual heading preview (or enable on phone)',
    timesTitle: 'Today’s Prayer Times',
    methodLabel: 'Calculation Method',
    calendarTitle: 'Monthly Hijri Calendar',
    todayBtn: 'Today',
    whiteDaysLegend: 'White Days (13, 14, 15)',
    occasionsTitle: 'Upcoming Islamic Occasions',
    addToCalendar: 'Add .ics',
    todayBadge: 'Today',
    tomorrowBadge: 'Tomorrow',
    inDays: (n: number) => `In ${n} days`,
    hourFormat24: '24h',
    hourFormat12: '12h',
    offlineNote: 'Offline astronomical calculation',
  },
} as const;

interface DeviceOrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface DeviceOrientationEventStatic {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

interface IslamicTimeQiblaViewProps {
  selectedAdhanId?: string;
  selectedFajrAdhanId?: string;
  onSelectDefaultAdhan?: (id: string) => void;
  onSelectFajrAdhan?: (id: string) => void;
}

export const IslamicTimeQiblaView: React.FC<IslamicTimeQiblaViewProps> = ({
  selectedAdhanId,
  selectedFajrAdhanId,
  onSelectDefaultAdhan,
  onSelectFajrAdhan,
}) => {
  const { lang, dir } = useLanguage();
  const c = COPY[lang];

  const [prefs, setPrefs] = useState<TimeQiblaPrefs>(loadPrefs);
  const [subView, setSubView] = useState<SubView>('overview');
  const [now, setNow] = useState<Date>(() => new Date());

  // Location picker modal
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState('');
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [gpsError, setGpsError] = useState('');

  // Compass sensor
  const [compassActive, setCompassActive] = useState(false);
  const [compassError, setCompassError] = useState('');
  const [heading, setHeading] = useState(0);
  const hasVibratedRef = useRef(false);

  // Calendar browsing month (Hijri year/month)
  const adjustedTodayUtc = useMemo(() => {
    const base = getLocalMidnightUtcNoon(now);
    return new Date(base.getTime() + prefs.hijriAdjust * 86400000);
  }, [now.getFullYear(), now.getMonth(), now.getDate(), prefs.hijriAdjust]);

  const todayHijri = useMemo(() => getHijriPartsFromUtcDate(adjustedTodayUtc), [adjustedTodayUtc]);
  const [viewYear, setViewYear] = useState<number>(todayHijri.year);
  const [viewMonth, setViewMonth] = useState<number>(todayHijri.month);

  // Sync preferences to localStorage
  useEffect(() => {
    savePrefs(prefs);
  }, [prefs]);

  // 1-second live clock
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Re-center calendar when hijriAdjust changes
  const prevAdjustRef = useRef(prefs.hijriAdjust);
  useEffect(() => {
    if (prevAdjustRef.current !== prefs.hijriAdjust) {
      prevAdjustRef.current = prefs.hijriAdjust;
      setViewYear(todayHijri.year);
      setViewMonth(todayHijri.month);
    }
  }, [prefs.hijriAdjust, todayHijri.year, todayHijri.month]);

  // Resolve active coordinates & label
  const activeCity = useMemo(
    () => CITY_PRESETS.find((city) => city.id === prefs.cityId) || CITY_PRESETS[2],
    [prefs.cityId]
  );

  const activeCoords = useMemo(() => {
    if (prefs.customCoords) {
      return {
        lat: prefs.customCoords.lat,
        lng: prefs.customCoords.lng,
        label: prefs.customCoords.label || c.myLocation,
        isCustom: true,
      };
    }
    return {
      lat: activeCity.lat,
      lng: activeCity.lng,
      label: `${activeCity.name[lang]} · ${activeCity.country[lang]}`,
      isCustom: false,
    };
  }, [prefs.customCoords, activeCity, lang, c.myLocation]);

  // Qibla geometry
  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(activeCoords.lat, activeCoords.lng),
    [activeCoords.lat, activeCoords.lng]
  );
  const distanceKm = useMemo(
    () => calculateDistanceToKaabaKm(activeCoords.lat, activeCoords.lng),
    [activeCoords.lat, activeCoords.lng]
  );
  const qiblaDirLabel = useMemo(
    () => getCompassDirectionLabel(qiblaBearing, lang),
    [qiblaBearing, lang]
  );

  const deltaDeg = useMemo(() => getSignedDeltaDeg(qiblaBearing, heading), [qiblaBearing, heading]);
  const isAligned = Math.abs(deltaDeg) <= 5;

  // Gentle haptic click when entering alignment on live compass
  useEffect(() => {
    if (compassActive && isAligned && !hasVibratedRef.current) {
      hasVibratedRef.current = true;
      try {
        navigator.vibrate?.(35);
      } catch {
        // ignore
      }
    } else if (!isAligned) {
      hasVibratedRef.current = false;
    }
  }, [compassActive, isAligned]);

  // Device orientation listener
  useEffect(() => {
    if (!compassActive) return;

    const handleOrientation = (ev: Event) => {
      const e = ev as DeviceOrientationEventWithWebkit;
      let nextHeading: number | null = null;
      if (typeof e.webkitCompassHeading === 'number' && !Number.isNaN(e.webkitCompassHeading)) {
        nextHeading = e.webkitCompassHeading;
      } else if (typeof e.alpha === 'number' && !Number.isNaN(e.alpha)) {
        nextHeading = (360 - e.alpha) % 360;
      }
      if (nextHeading !== null) {
        setHeading(Math.round(nextHeading * 10) / 10);
      }
    };

    const win = window as Window & { ondeviceorientationabsolute?: unknown };
    const eventName = 'ondeviceorientationabsolute' in win ? 'deviceorientationabsolute' : 'deviceorientation';
    window.addEventListener(eventName, handleOrientation, true);
    return () => {
      window.removeEventListener(eventName, handleOrientation, true);
    };
  }, [compassActive]);

  const toggleLiveCompass = useCallback(async () => {
    if (compassActive) {
      setCompassActive(false);
      return;
    }
    setCompassError('');
    const DO = typeof DeviceOrientationEvent !== 'undefined'
      ? (DeviceOrientationEvent as unknown as DeviceOrientationEventStatic)
      : null;

    if (!DO) {
      setCompassError(c.compassDenied);
      return;
    }

    if (typeof DO.requestPermission === 'function') {
      try {
        const res = await DO.requestPermission();
        if (res !== 'granted') {
          setCompassError(c.compassDenied);
          return;
        }
      } catch {
        setCompassError(c.compassDenied);
        return;
      }
    }
    setCompassActive(true);
  }, [compassActive, c.compassDenied]);

  const requestGps = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('error');
      setGpsError(c.gpsUnsupported);
      return;
    }
    setGpsStatus('loading');
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPrefs((prev) => ({
          ...prev,
          customCoords: {
            lat: Number(pos.coords.latitude.toFixed(4)),
            lng: Number(pos.coords.longitude.toFixed(4)),
            label: c.myLocation,
          },
        }));
        setGpsStatus('idle');
      },
      () => {
        setGpsStatus('error');
        setGpsError(c.gpsDenied);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [c.gpsDenied, c.gpsUnsupported, c.myLocation]);

  // Prayer times for today + tomorrow's Fajr
  const todayTimes = useMemo(
    () => calculatePrayerTimes(now, activeCoords.lat, activeCoords.lng, prefs.methodId),
    [now.getFullYear(), now.getMonth(), now.getDate(), activeCoords.lat, activeCoords.lng, prefs.methodId]
  );

  const tomorrowTimes = useMemo(() => {
    const tom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return calculatePrayerTimes(tom, activeCoords.lat, activeCoords.lng, prefs.methodId);
  }, [now.getFullYear(), now.getMonth(), now.getDate(), activeCoords.lat, activeCoords.lng, prefs.methodId]);

  const nextPrayer = useMemo(
    () => getNextPrayer(now, todayTimes, tomorrowTimes.fajr),
    [now, todayTimes, tomorrowTimes.fajr]
  );

  const formatTime = useCallback(
    (date: Date, withSeconds = false) => {
      const h24 = date.getHours();
      const m = String(date.getMinutes()).padStart(2, '0');
      const s = String(date.getSeconds()).padStart(2, '0');
      if (prefs.hour12) {
        const suffix = h24 >= 12 ? (lang === 'ar' ? 'م' : 'PM') : lang === 'ar' ? 'ص' : 'AM';
        const h12 = h24 % 12 || 12;
        return withSeconds ? `${String(h12).padStart(2, '0')}:${m}:${s} ${suffix}` : `${h12}:${m} ${suffix}`;
      }
      return withSeconds ? `${String(h24).padStart(2, '0')}:${m}:${s}` : `${String(h24).padStart(2, '0')}:${m}`;
    },
    [prefs.hour12, lang]
  );

  // Gregorian formatted date for hero
  const gregorianFormatted = useMemo(() => {
    const localeMap = { ar: 'ar-DZ', fr: 'fr-FR', en: 'en-US' };
    try {
      return new Intl.DateTimeFormat(localeMap[lang], {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(now);
    } catch {
      return now.toDateString();
    }
  }, [now.getFullYear(), now.getMonth(), now.getDate(), lang]);

  // Build monthly Hijri grid (shifted back by hijriAdjust to get exact real-world Gregorian dates)
  const monthGrid = useMemo(() => {
    const baseFirstUtc = findGregorianDateForHijri(viewYear, viewMonth, 1);
    if (!baseFirstUtc) return { leadingEmpty: 0, days: [] as Array<{ hDay: number; gDate: Date; isToday: boolean; isWhiteDay: boolean }> };

    const realFirstUtc = new Date(baseFirstUtc.getTime() - prefs.hijriAdjust * 86400000);
    const realTodayUtc = getLocalMidnightUtcNoon(now);
    const leadingEmpty = realFirstUtc.getUTCDay();

    const has30 = Boolean(findGregorianDateForHijri(viewYear, viewMonth, 30));
    const totalDays = has30 ? 30 : 29;
    const days = [];
    for (let d = 1; d <= totalDays; d++) {
      const gDate = new Date(realFirstUtc.getTime() + (d - 1) * 86400000);
      days.push({
        hDay: d,
        gDate,
        isToday: gDate.getTime() === realTodayUtc.getTime(),
        isWhiteDay: d === 13 || d === 14 || d === 15,
      });
    }
    return { leadingEmpty, days };
  }, [viewYear, viewMonth, prefs.hijriAdjust, now.getFullYear(), now.getMonth(), now.getDate()]);

  const shiftMonth = (delta: number) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 1) {
      m = 12;
      y -= 1;
    } else if (m > 12) {
      m = 1;
      y += 1;
    }
    setViewYear(y);
    setViewMonth(m);
  };

  // Upcoming Islamic occasions
  const upcomingOccasions = useMemo(() => {
    const all = [
      ...getIslamicOccasionsForYear(todayHijri.year, now),
      ...getIslamicOccasionsForYear(todayHijri.year + 1, now),
    ];
    return all
      .filter((o) => o.daysDiff - prefs.hijriAdjust >= 0)
      .map((o) => ({ ...o, adjDaysDiff: o.daysDiff - prefs.hijriAdjust }))
      .sort((a, b) => a.adjDaysDiff - b.adjDaysDiff)
      .slice(0, 6);
  }, [todayHijri.year, now.getFullYear(), now.getMonth(), now.getDate(), prefs.hijriAdjust]);

  // Filtered cities for picker
  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return CITY_PRESETS;
    return CITY_PRESETS.filter(
      (city) =>
        city.name.ar.toLowerCase().includes(q) ||
        city.name.fr.toLowerCase().includes(q) ||
        city.name.en.toLowerCase().includes(q) ||
        city.country.ar.toLowerCase().includes(q) ||
        city.country.fr.toLowerCase().includes(q) ||
        city.country.en.toLowerCase().includes(q)
    );
  }, [cityQuery]);

  // Analog clock hand angles
  const secAngle = now.getSeconds() * 6;
  const minAngle = now.getMinutes() * 6 + now.getSeconds() * 0.1;
  const hourAngle = (now.getHours() % 12) * 30 + now.getMinutes() * 0.5;

  const prayerIcon = (key: PrayerKey) => {
    switch (key) {
      case 'fajr':
        return <Moon className="w-4 h-4" />;
      case 'sunrise':
        return <Sunrise className="w-4 h-4" />;
      case 'dhuhr':
      case 'asr':
        return <Sun className="w-4 h-4" />;
      case 'maghrib':
        return <Sunset className="w-4 h-4" />;
      case 'isha':
        return <Moon className="w-4 h-4" />;
    }
  };

  const renderQiblaCard = (expanded = false) => {
    const size = expanded ? 320 : 272;
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 20;
    const dialRotation = -heading;
    const needleRotation = qiblaBearing - heading;
    const cards = CARDINALS[lang];

    return (
      <section className="rounded-3xl bg-white dark:bg-[#0E1915] border border-stone-200/80 dark:border-[#C9A227]/20 p-5 sm:p-6 shadow-xs flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#046A50] dark:text-[#E7CA67] flex items-center gap-2">
              <Compass className="w-5 h-5 shrink-0" />
              <span>{c.qiblaTitle}</span>
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C9A227]" />
              <span>{activeCoords.label}</span>
              <span className="font-mono text-[11px] opacity-75">
                ({activeCoords.lat.toFixed(2)}°, {activeCoords.lng.toFixed(2)}°)
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={requestGps}
              disabled={gpsStatus === 'loading'}
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#046A50] hover:bg-[#035440] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>{gpsStatus === 'loading' ? c.locating : c.useGps}</span>
            </button>
            <button
              type="button"
              onClick={() => setCityPickerOpen(true)}
              className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#C9A227]/50 text-[#046A50] dark:text-[#E7CA67] hover:bg-[#C9A227]/10 text-xs font-semibold transition-colors"
            >
              {c.chooseCity}
            </button>
          </div>
        </div>

        {gpsStatus === 'error' && gpsError && (
          <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 rounded-xl px-3 py-2">
            {gpsError}
          </p>
        )}

        {/* Compass Dial */}
        <div className="flex flex-col items-center gap-4 py-2">
          <div
            className={`relative rounded-full transition-shadow duration-500 ${
              isAligned ? 'ring-4 ring-[#C9A227]/60 shadow-[0_0_36px_rgba(201,162,39,0.45)]' : ''
            }`}
          >
            {/* Fixed top reference triangle (device front) */}
            <div
              className="absolute left-1/2 -top-2.5 -translate-x-1/2 z-10 w-0 h-0 border-l-[7px] border-r-[7px] border-b-[11px] border-l-transparent border-r-transparent border-b-[#C9A227]"
              aria-hidden="true"
            />

            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="select-none"
              role="img"
              aria-label={c.qiblaTitle}
            >
              <defs>
                <radialGradient id="mishkatCompassBg" cx="50%" cy="45%" r="55%">
                  <stop offset="0%" stopColor="#075B45" />
                  <stop offset="100%" stopColor="#042C22" />
                </radialGradient>
              </defs>

              {/* Outer ring */}
              <circle cx={cx} cy={cy} r={r + 14} fill="#042C22" stroke="#C9A227" strokeWidth="2.5" strokeOpacity="0.85" />
              <circle cx={cx} cy={cy} r={r + 4} fill="url(#mishkatCompassBg)" stroke="#C9A227" strokeWidth="1" strokeOpacity="0.35" />

              {/* Rotating dial */}
              <g
                style={{
                  transform: `rotate(${dialRotation}deg)`,
                  transformOrigin: `${cx}px ${cy}px`,
                  transition: compassActive ? 'transform 120ms linear' : 'transform 260ms cubic-bezier(0.22,1,0.36,1)',
                }}
              >
                {/* Degree ticks */}
                {Array.from({ length: 72 }, (_, i) => {
                  const deg = i * 5;
                  const major = deg % 30 === 0;
                  const mid = deg % 15 === 0;
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const inner = major ? r - 13 : mid ? r - 8 : r - 4;
                  const outer = r;
                  return (
                    <line
                      key={deg}
                      x1={cx + Math.cos(rad) * inner}
                      y1={cy + Math.sin(rad) * inner}
                      x2={cx + Math.cos(rad) * outer}
                      y2={cy + Math.sin(rad) * outer}
                      stroke={major ? '#E7CA67' : '#C9A227'}
                      strokeOpacity={major ? 0.95 : 0.4}
                      strokeWidth={major ? 2 : 1}
                    />
                  );
                })}

                {/* Cardinal labels */}
                {(['N', 'E', 'S', 'W'] as const).map((card, i) => {
                  const deg = i * 90;
                  const rad = ((deg - 90) * Math.PI) / 180;
                  const lr = r - 28;
                  return (
                    <text
                      key={card}
                      x={cx + Math.cos(rad) * lr}
                      y={cy + Math.sin(rad) * lr}
                      fill={card === 'N' ? '#F3D77A' : '#D5E5DF'}
                      fontSize={card === 'N' ? '14' : '12'}
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {cards[card]}
                    </text>
                  );
                })}

                {/* Decorative inner octagonal star guide */}
                <circle cx={cx} cy={cy} r={r - 48} fill="none" stroke="#C9A227" strokeOpacity="0.18" strokeDasharray="3 5" />
              </g>

              {/* Qibla Needle + Kaaba Icon */}
              <g
                style={{
                  transform: `rotate(${needleRotation}deg)`,
                  transformOrigin: `${cx}px ${cy}px`,
                  transition: compassActive ? 'transform 120ms linear' : 'transform 260ms cubic-bezier(0.22,1,0.36,1)',
                }}
              >
                {/* Needle tail */}
                <line
                  x1={cx}
                  y1={cy + 36}
                  x2={cx}
                  y2={cy}
                  stroke="#E7CA67"
                  strokeOpacity="0.35"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                {/* Main golden pointer */}
                <path
                  d={`M ${cx} ${cy - r + 42} L ${cx + 9} ${cy} L ${cx} ${cy - 10} L ${cx - 9} ${cy} Z`}
                  fill={isAligned ? '#F5DC7E' : '#C9A227'}
                />
                {/* Stylized Kaaba mark at tip */}
                <g transform={`translate(${cx - 12}, ${cy - r + 14})`}>
                  <rect width="24" height="24" rx="4" fill="#111111" stroke="#E7CA67" strokeWidth="1.8" />
                  <line x1="2" y1="8" x2="22" y2="8" stroke="#E7CA67" strokeWidth="2.4" />
                  <rect x="9" y="13" width="6" height="8" rx="0.5" fill="#C9A227" fillOpacity="0.7" />
                </g>
              </g>

              {/* Center hub */}
              <circle cx={cx} cy={cy} r="9" fill="#042C22" stroke="#E7CA67" strokeWidth="2.5" />
              <circle cx={cx} cy={cy} r="3.5" fill="#E7CA67" />
            </svg>
          </div>

          {/* Live guidance text */}
          <div
            className={`text-sm font-bold flex items-center gap-2 px-4 py-2 rounded-2xl border transition-colors ${
              isAligned
                ? 'bg-[#046A50]/10 dark:bg-[#C9A227]/15 text-[#046A50] dark:text-[#F3D77A] border-[#C9A227]/60'
                : 'bg-stone-50 dark:bg-stone-900/60 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-800'
            }`}
          >
            {isAligned ? (
              <>
                <Sparkles className="w-4 h-4 text-[#C9A227]" />
                <span>{c.facingQibla}</span>
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4 text-[#046A50] dark:text-[#C9A227]" />
                <span className="tabular-nums">
                  {deltaDeg > 0 ? c.turnRight : c.turnLeft} {Math.round(Math.abs(deltaDeg))}°
                </span>
              </>
            )}
          </div>

          {/* Compass Controls */}
          <div className="w-full max-w-sm flex flex-col gap-3">
            <button
              type="button"
              onClick={() => void toggleLiveCompass()}
              className={`w-full min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 border transition-colors ${
                compassActive
                  ? 'bg-[#C9A227] text-[#07231A] border-[#C9A227]'
                  : 'bg-[#046A50]/10 dark:bg-[#046A50]/25 text-[#046A50] dark:text-[#E7CA67] border-[#046A50]/25 hover:bg-[#046A50]/15'
              }`}
            >
              <Crosshair className="w-4 h-4" />
              <span>{compassActive ? `${c.compassActive} · ${c.disableCompass}` : c.enableCompass}</span>
            </button>

            {compassError && (
              <p className="text-[11px] text-center text-amber-700 dark:text-amber-300">{compassError}</p>
            )}

            {!compassActive && (
              <label className="flex flex-col gap-1.5 text-[11px] text-stone-500 dark:text-stone-400">
                <div className="flex items-center justify-between">
                  <span>{c.compassManualHint}</span>
                  <span className="font-mono tabular-nums font-semibold text-stone-700 dark:text-stone-200">
                    {Math.round(heading)}°
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={Math.round(heading)}
                  onChange={(e) => setHeading(Number(e.target.value))}
                  className="w-full accent-[#046A50]"
                />
              </label>
            )}
          </div>
        </div>

        {/* Metrics row */}
        <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-stone-100 dark:border-stone-800/80 text-center">
          <div className="rounded-2xl bg-stone-50 dark:bg-[#071A13] p-3">
            <div className="text-[11px] text-stone-500 dark:text-stone-400">{c.qiblaBearing}</div>
            <div className="text-base sm:text-lg font-extrabold text-[#046A50] dark:text-[#E7CA67] tabular-nums mt-0.5">
              {qiblaBearing.toFixed(1)}°
            </div>
          </div>
          <div className="rounded-2xl bg-stone-50 dark:bg-[#071A13] p-3">
            <div className="text-[11px] text-stone-500 dark:text-stone-400">{c.direction}</div>
            <div className="text-sm sm:text-base font-bold text-stone-800 dark:text-stone-100 mt-1 truncate">
              {qiblaDirLabel}
            </div>
          </div>
          <div className="rounded-2xl bg-stone-50 dark:bg-[#071A13] p-3">
            <div className="text-[11px] text-stone-500 dark:text-stone-400">{c.distanceToKaaba}</div>
            <div className="text-base sm:text-lg font-extrabold text-stone-800 dark:text-stone-100 tabular-nums mt-0.5">
              {distanceKm.toLocaleString(lang === 'ar' ? 'en-US' : lang)} <span className="text-xs font-medium">{c.km}</span>
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderPrayerTimesCard = () => {
    const order: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
    return (
      <section className="rounded-3xl bg-white dark:bg-[#0E1915] border border-stone-200/80 dark:border-[#C9A227]/20 p-5 sm:p-6 shadow-xs flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#046A50] dark:text-[#E7CA67] flex items-center gap-2">
            <Clock className="w-5 h-5 shrink-0" />
            <span>{c.timesTitle}</span>
          </h2>
          <label className="inline-flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
            <span className="hidden sm:inline">{c.methodLabel}:</span>
            <select
              value={prefs.methodId}
              onChange={(e) =>
                setPrefs((prev) => ({ ...prev, methodId: e.target.value as CalculationMethodId }))
              }
              className="rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#071A13] text-stone-800 dark:text-stone-100 px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#046A50]"
            >
              {CALCULATION_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name[lang]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-col gap-2">
          {order.map((key) => {
            const isNext = nextPrayer.key === key;
            return (
              <div
                key={key}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl border transition-colors ${
                  isNext
                    ? 'bg-[#046A50] text-white border-[#C9A227] shadow-sm'
                    : 'bg-stone-50/80 dark:bg-[#071A13]/80 text-stone-800 dark:text-stone-100 border-stone-100 dark:border-stone-800/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                      isNext
                        ? 'bg-[#C9A227] text-[#052319]'
                        : 'bg-[#046A50]/10 dark:bg-[#C9A227]/15 text-[#046A50] dark:text-[#E7CA67]'
                    }`}
                  >
                    {prayerIcon(key)}
                  </span>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold">{PRAYER_LABELS[key][lang]}</span>
                    {isNext && (
                      <span className="text-[11px] text-[#F3D77A] font-medium tabular-nums">
                        {c.remaining}: {formatRemainingDuration(nextPrayer.remainingMs)}
                      </span>
                    )}
                  </div>
                </div>
                <span className="font-mono text-base font-extrabold tabular-nums">
                  {formatTime(todayTimes[key])}
                </span>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-stone-400 dark:text-stone-500 text-center pt-1">
          {c.offlineNote}
        </p>
      </section>
    );
  };

  const renderCalendarCard = () => {
    const monthName = HIJRI_MONTHS_LOC[lang][viewMonth - 1];
    const isRtl = dir === 'rtl';

    return (
      <section className="rounded-3xl bg-white dark:bg-[#0E1915] border border-stone-200/80 dark:border-[#C9A227]/20 p-5 sm:p-6 shadow-xs flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#046A50] dark:text-[#E7CA67] flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 shrink-0" />
              <span>{c.calendarTitle}</span>
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 tabular-nums">
              {monthName} {viewYear} {lang === 'ar' ? 'هـ' : 'AH'}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="w-9 h-9 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center transition-colors"
            >
              {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setViewYear(todayHijri.year);
                setViewMonth(todayHijri.month);
              }}
              className="min-h-[36px] px-3 rounded-xl bg-[#046A50]/10 dark:bg-[#C9A227]/15 text-[#046A50] dark:text-[#E7CA67] text-xs font-bold hover:bg-[#046A50]/20 transition-colors"
            >
              {c.todayBtn}
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="w-9 h-9 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center transition-colors"
            >
              {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1.5 text-center">
          {WEEKDAYS_SHORT[lang].map((wd) => (
            <div
              key={wd}
              className="text-[11px] font-bold text-stone-500 dark:text-stone-400 py-1"
            >
              {wd}
            </div>
          ))}

          {/* Empty offsets */}
          {Array.from({ length: monthGrid.leadingEmpty }, (_, i) => (
            <div key={`empty-${i}`} className="h-14 sm:h-16" />
          ))}

          {/* Day cells */}
          {monthGrid.days.map((day) => {
            const gDay = day.gDate.getUTCDate();
            const gMon = GREG_MONTHS_SHORT[lang][day.gDate.getUTCMonth()];
            return (
              <div
                key={day.hDay}
                className={`relative h-14 sm:h-16 rounded-2xl flex flex-col items-center justify-center gap-0.5 border tabular-nums transition-colors ${
                  day.isToday
                    ? 'bg-[#046A50] text-white border-[#C9A227] ring-2 ring-[#C9A227]/40 font-extrabold shadow-xs'
                    : day.isWhiteDay
                    ? 'bg-[#C9A227]/12 dark:bg-[#C9A227]/12 text-stone-900 dark:text-stone-100 border-[#C9A227]/40'
                    : 'bg-stone-50/70 dark:bg-[#071A13]/60 text-stone-800 dark:text-stone-100 border-stone-100 dark:border-stone-800/70'
                }`}
              >
                <span className="text-sm sm:text-base font-bold leading-none">{day.hDay}</span>
                <span
                  className={`text-[9px] sm:text-[10px] leading-none truncate max-w-full px-1 ${
                    day.isToday ? 'text-[#F3D77A]' : 'text-stone-400 dark:text-stone-500'
                  }`}
                >
                  {gDay} {gMon}
                </span>
                {day.isWhiteDay && !day.isToday && (
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#C9A227] absolute top-1.5 end-1.5"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500 dark:text-stone-400 pt-2 border-t border-stone-100 dark:border-stone-800/80">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C9A227]" />
            <span>{c.whiteDaysLegend}</span>
          </div>
          <div className="flex items-center gap-2">
            <span>{c.hijriAdjust}:</span>
            <div className="inline-flex items-center rounded-xl border border-stone-200 dark:border-stone-700 overflow-hidden bg-stone-50 dark:bg-[#071A13]">
              <button
                type="button"
                onClick={() =>
                  setPrefs((p) => ({ ...p, hijriAdjust: Math.max(-2, p.hijriAdjust - 1) }))
                }
                className="px-2.5 py-1 hover:bg-stone-200 dark:hover:bg-stone-800 font-bold"
              >
                -
              </button>
              <span className="px-2.5 py-1 font-mono tabular-nums font-bold text-[#046A50] dark:text-[#E7CA67]">
                {prefs.hijriAdjust > 0 ? `+${prefs.hijriAdjust}` : prefs.hijriAdjust}
                {c.dayUnit}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPrefs((p) => ({ ...p, hijriAdjust: Math.min(2, p.hijriAdjust + 1) }))
                }
                className="px-2.5 py-1 hover:bg-stone-200 dark:hover:bg-stone-800 font-bold"
              >
                +
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  };

  const renderOccasionsCard = () => (
    <section className="rounded-3xl bg-white dark:bg-[#0E1915] border border-stone-200/80 dark:border-[#C9A227]/20 p-5 sm:p-6 shadow-xs flex flex-col gap-4">
      <h2 className="text-lg font-bold text-[#046A50] dark:text-[#E7CA67] flex items-center gap-2">
        <Sparkles className="w-5 h-5 shrink-0 text-[#C9A227]" />
        <span>{c.occasionsTitle}</span>
      </h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {upcomingOccasions.map((occ) => {
          const loc = getLocalizedOccasion(occ, lang);
          const badge =
            occ.adjDaysDiff === 0
              ? c.todayBadge
              : occ.adjDaysDiff === 1
              ? c.tomorrowBadge
              : c.inDays(occ.adjDaysDiff);
          const hMonthName = HIJRI_MONTHS_LOC[lang][occ.hijriMonth - 1];
          return (
            <article
              key={occ.id}
              className="rounded-2xl border border-stone-150 dark:border-stone-800 bg-stone-50/70 dark:bg-[#071A13]/80 p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">{loc.title}</h3>
                  <span className="text-[11px] font-bold text-[#046A50] dark:text-[#E7CA67] bg-[#046A50]/10 dark:bg-[#C9A227]/15 px-2 py-0.5 rounded-lg whitespace-nowrap shrink-0 tabular-nums">
                    {badge}
                  </span>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">{loc.subtitle}</p>
                <p className="text-[11px] font-semibold text-[#046A50] dark:text-[#C9A227] mt-2 tabular-nums">
                  {occ.hijriDay} {hMonthName} {occ.hijriYear} {lang === 'ar' ? 'هـ' : 'AH'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadOccasionIcs(occ)}
                className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 dark:text-stone-300 hover:text-[#046A50] dark:hover:text-[#E7CA67] transition-colors"
              >
                <CalendarPlus className="w-3.5 h-3.5" />
                <span>{c.addToCalendar}</span>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );

  const subTabs: Array<{ id: SubView; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: c.tabOverview, icon: <Sparkles className="w-4 h-4" /> },
    { id: 'adhan', label: c.tabAdhan, icon: <Volume2 className="w-4 h-4" /> },
    { id: 'qibla', label: c.tabQibla, icon: <Compass className="w-4 h-4" /> },
    { id: 'calendar', label: c.tabCalendar, icon: <CalendarIcon className="w-4 h-4" /> },
    { id: 'times', label: c.tabTimes, icon: <Clock className="w-4 h-4" /> },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Sanctuary Band */}
      <section className="relative overflow-hidden rounded-3xl bg-[#043628] text-white border border-[#C9A227]/40 shadow-md">
        <img
          src="/src/assets/images/mishkat_splash_backdrop_1798290717432.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#046A50]/90 via-[#043D2D]/90 to-[#022018]/95 pointer-events-none" />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Titles & Dual Date */}
          <div className="flex-1 text-center lg:text-start flex flex-col gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {c.title}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/85 max-w-xl mx-auto lg:mx-0">
              {c.subtitle}
            </p>

            {/* Dual Date Block */}
            <div className="mt-3 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-2 sm:gap-4">
              <div className="text-lg sm:text-2xl font-extrabold text-[#F3D77A] tabular-nums">
                {todayHijri.day} {HIJRI_MONTHS_LOC[lang][todayHijri.month - 1]} {todayHijri.year}{' '}
                {lang === 'ar' ? 'هـ' : 'AH'}
              </div>
              <span className="hidden sm:inline text-[#C9A227]/60">•</span>
              <div className="text-sm sm:text-base text-emerald-50/90 font-medium">
                {gregorianFormatted}
              </div>
            </div>

            {/* Next Prayer Banner */}
            <div className="mt-3 inline-flex flex-wrap items-center justify-center lg:justify-start gap-3 px-4 py-2.5 rounded-2xl bg-black/25 border border-[#C9A227]/35 self-center lg:self-start">
              <span className="text-xs text-emerald-100/80">{c.nextPrayer}:</span>
              <span className="text-sm font-extrabold text-[#F3D77A]">
                {PRAYER_LABELS[nextPrayer.key][lang]} ({formatTime(nextPrayer.time)})
              </span>
              <span className="text-xs font-mono tabular-nums text-white bg-[#046A50] px-2.5 py-0.5 rounded-lg">
                {formatRemainingDuration(nextPrayer.remainingMs)}
              </span>
            </div>
          </div>

          {/* Live Analog + Digital Clock */}
          <div className="flex flex-col items-center gap-3 shrink-0">
            <div className="relative">
              <svg width="136" height="136" viewBox="0 0 136 136" aria-hidden="true">
                <circle cx="68" cy="68" r="64" fill="#03261C" fillOpacity="0.9" stroke="#C9A227" strokeWidth="2.5" />
                <circle cx="68" cy="68" r="56" fill="none" stroke="#C9A227" strokeOpacity="0.25" strokeWidth="1" />
                {Array.from({ length: 12 }, (_, i) => {
                  const rad = ((i * 30 - 90) * Math.PI) / 180;
                  const major = i % 3 === 0;
                  return (
                    <line
                      key={i}
                      x1={68 + Math.cos(rad) * (major ? 46 : 50)}
                      y1={68 + Math.sin(rad) * (major ? 46 : 50)}
                      x2={68 + Math.cos(rad) * 56}
                      y2={68 + Math.sin(rad) * 56}
                      stroke="#E7CA67"
                      strokeWidth={major ? 2.5 : 1.5}
                      strokeLinecap="round"
                    />
                  );
                })}
                {/* Hour hand */}
                <line
                  x1="68"
                  y1="68"
                  x2="68"
                  y2="38"
                  stroke="#FFFFFF"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  style={{ transform: `rotate(${hourAngle}deg)`, transformOrigin: '68px 68px' }}
                />
                {/* Minute hand */}
                <line
                  x1="68"
                  y1="68"
                  x2="68"
                  y2="24"
                  stroke="#E7CA67"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  style={{ transform: `rotate(${minAngle}deg)`, transformOrigin: '68px 68px' }}
                />
                {/* Second hand */}
                <line
                  x1="68"
                  y1="76"
                  x2="68"
                  y2="20"
                  stroke="#5EEAD4"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  style={{ transform: `rotate(${secAngle}deg)`, transformOrigin: '68px 68px' }}
                />
                <circle cx="68" cy="68" r="4" fill="#E7CA67" />
              </svg>
            </div>

            <div className="flex items-center gap-2">
              <div className="font-mono text-2xl sm:text-3xl font-extrabold tracking-wider tabular-nums text-white">
                {formatTime(now, true)}
              </div>
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, hour12: !p.hour12 }))}
                className="text-[11px] font-bold px-2 py-1 rounded-lg border border-[#C9A227]/50 text-[#F3D77A] hover:bg-[#C9A227]/20 transition-colors"
              >
                {prefs.hour12 ? c.hourFormat12 : c.hourFormat24}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Sub-view Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {subTabs.map((tab) => {
          const active = subView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubView(tab.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 border transition-colors ${
                active
                  ? 'bg-[#046A50] text-white border-[#C9A227]'
                  : 'bg-white dark:bg-[#0E1915] text-stone-600 dark:text-stone-300 border-stone-200 dark:border-stone-800 hover:border-[#C9A227]/50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Views */}
      {subView === 'overview' && (
        <div className="flex flex-col gap-6">
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">{renderQiblaCard(false)}</div>
            <div className="lg:col-span-5">{renderPrayerTimesCard()}</div>
          </div>
          <AdhanPlayerCard
            selectedDefaultId={selectedAdhanId}
            selectedFajrId={selectedFajrAdhanId}
            onSelectDefaultAdhan={onSelectDefaultAdhan}
            onSelectFajrAdhan={onSelectFajrAdhan}
          />
          {renderCalendarCard()}
          {renderOccasionsCard()}
        </div>
      )}

      {subView === 'adhan' && (
        <AdhanPlayerCard
          selectedDefaultId={selectedAdhanId}
          selectedFajrId={selectedFajrAdhanId}
          onSelectDefaultAdhan={onSelectDefaultAdhan}
          onSelectFajrAdhan={onSelectFajrAdhan}
        />
      )}

      {subView === 'qibla' && <div className="max-w-xl mx-auto w-full">{renderQiblaCard(true)}</div>}

      {subView === 'calendar' && (
        <div className="flex flex-col gap-6">
          {renderCalendarCard()}
          {renderOccasionsCard()}
        </div>
      )}

      {subView === 'times' && (
        <div className="flex flex-col gap-6">
          <div className="max-w-2xl mx-auto w-full">{renderPrayerTimesCard()}</div>
          <AdhanPlayerCard
            selectedDefaultId={selectedAdhanId}
            selectedFajrId={selectedFajrAdhanId}
            onSelectDefaultAdhan={onSelectDefaultAdhan}
            onSelectFajrAdhan={onSelectFajrAdhan}
          />
        </div>
      )}

      {/* Searchable City Picker Modal */}
      {cityPickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md max-h-[80vh] flex flex-col rounded-3xl bg-white dark:bg-[#0E1915] border border-[#C9A227]/35 shadow-xl overflow-hidden">
            <div className="p-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-[#046A50] dark:text-[#E7CA67]">
                {c.chooseCity}
              </h3>
              <button
                type="button"
                onClick={() => setCityPickerOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 border-b border-stone-100 dark:border-stone-800">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder={c.searchCity}
                  className="w-full ps-9 pe-3 py-2 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#071A13] text-sm focus:outline-none focus:ring-2 focus:ring-[#046A50]"
                />
              </div>
            </div>
            <div className="overflow-y-auto flex-1 p-2 flex flex-col gap-1">
              {filteredCities.map((city) => {
                const selected = !prefs.customCoords && prefs.cityId === city.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      setPrefs((p) => ({
                        ...p,
                        cityId: city.id,
                        customCoords: null,
                        methodId: city.defaultMethod,
                      }));
                      setCityPickerOpen(false);
                      setCityQuery('');
                    }}
                    className={`w-full text-start px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 transition-colors ${
                      selected
                        ? 'bg-[#046A50] text-white'
                        : 'hover:bg-stone-100 dark:hover:bg-stone-800/70 text-stone-800 dark:text-stone-100'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold">{city.name[lang]}</div>
                      <div
                        className={`text-[11px] ${
                          selected ? 'text-emerald-100/85' : 'text-stone-500 dark:text-stone-400'
                        }`}
                      >
                        {city.country[lang]}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-mono tabular-nums ${
                        selected ? 'text-[#F3D77A]' : 'text-stone-400'
                      }`}
                    >
                      {Math.round(calculateQiblaBearing(city.lat, city.lng))}°
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
