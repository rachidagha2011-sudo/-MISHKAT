import { Language } from '../i18n/translations';

export type ImamId = 'bukhari' | 'muslim' | 'abudawud' | 'tirmidhi' | 'nasai' | 'ibnmajah';

export interface JourneyCity {
  id: string;
  name: Record<Language, string>;
  modernCountry: Record<Language, string>;
  lat: number;
  lng: number;
  whereToday: Record<Language, string>;
}

export interface JourneyStop {
  order: number;
  cityId: string;
  title: Record<Language, string>;
  dateLabel?: Record<Language, string>;
  note: Record<Language, string>;
  source: Record<Language, string>;
  certainty: 'textual' | 'probable';
}

export interface HadithImamJourney {
  id: ImamId;
  shortName: Record<Language, string>;
  fullName: Record<Language, string>;
  lifespan: string;
  routeColor: string;
  summary: Record<Language, string>;
  stops: JourneyStop[];
}

export const MAP_COUNTRY_LABELS: Array<{
  id: string;
  name: Record<Language, string>;
  lat: number;
  lng: number;
}> = [
  { id: 'kazakhstan', name: { ar: 'كازاخستان', fr: 'Kazakhstan', en: 'Kazakhstan' }, lat: 45.0, lng: 62.5 },
  { id: 'uzbekistan', name: { ar: 'أوزبكستان', fr: 'Ouzbékistan', en: 'Uzbekistan' }, lat: 41.6, lng: 63.8 },
  { id: 'turkmenistan', name: { ar: 'تركمانستان', fr: 'Turkménistan', en: 'Turkmenistan' }, lat: 39.2, lng: 59.0 },
  { id: 'afghanistan', name: { ar: 'أفغانستان', fr: 'Afghanistan', en: 'Afghanistan' }, lat: 34.0, lng: 66.2 },
  { id: 'pakistan', name: { ar: 'باكستان', fr: 'Pakistan', en: 'Pakistan' }, lat: 29.8, lng: 69.0 },
  { id: 'iran', name: { ar: 'إيران', fr: 'Iran', en: 'Iran' }, lat: 32.8, lng: 54.5 },
  { id: 'iraq', name: { ar: 'العراق', fr: 'Irak', en: 'Iraq' }, lat: 33.4, lng: 43.0 },
  { id: 'turkey', name: { ar: 'تركيا', fr: 'Turquie', en: 'Turkey' }, lat: 39.2, lng: 34.8 },
  { id: 'syria', name: { ar: 'سوريا', fr: 'Syrie', en: 'Syria' }, lat: 35.2, lng: 38.6 },
  { id: 'jordan', name: { ar: 'الأردن', fr: 'Jordanie', en: 'Jordan' }, lat: 31.2, lng: 36.8 },
  { id: 'egypt', name: { ar: 'مصر', fr: 'Égypte', en: 'Egypt' }, lat: 26.8, lng: 30.2 },
  { id: 'saudi', name: { ar: 'السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' }, lat: 24.4, lng: 45.2 },
  { id: 'kuwait', name: { ar: 'الكويت', fr: 'Koweït', en: 'Kuwait' }, lat: 29.4, lng: 47.4 },
  { id: 'oman', name: { ar: 'عُمان', fr: 'Oman', en: 'Oman' }, lat: 21.6, lng: 56.5 },
  { id: 'yemen', name: { ar: 'اليمن', fr: 'Yémen', en: 'Yemen' }, lat: 16.0, lng: 47.6 },
];

export const JOURNEY_CITIES: Record<string, JourneyCity> = {
  bukhara: {
    id: 'bukhara',
    name: { ar: 'بخارى', fr: 'Boukhara', en: 'Bukhara' },
    modernCountry: { ar: 'أوزبكستان اليوم', fr: 'Ouzbékistan', en: 'Uzbekistan' },
    lat: 39.77,
    lng: 64.42,
    whereToday: {
      ar: 'مدينة تاريخية وسط أوزبكستان، تبعد عن القاهرة نحو 3,150 كم.',
      fr: 'Ville historique d’Ouzbékistan, à ~3 150 km du Caire.',
      en: 'Historic city in central Uzbekistan, ~3,150 km from Cairo.',
    },
  },
  khartank: {
    id: 'khartank',
    name: { ar: 'خرتنك', fr: 'Khartank', en: 'Khartank' },
    modernCountry: { ar: 'أوزبكستان اليوم', fr: 'Ouzbékistan', en: 'Uzbekistan' },
    lat: 39.78,
    lng: 66.95,
    whereToday: {
      ar: 'قرية قرب سمرقند في أوزبكستان، تبعد عن القاهرة نحو 3,400 كم.',
      fr: 'Village près de Samarcande en Ouzbékistan, à ~3 400 km du Caire.',
      en: 'Village near Samarkand in Uzbekistan, ~3,400 km from Cairo.',
    },
  },
  balkh: {
    id: 'balkh',
    name: { ar: 'بلخ', fr: 'Balkh', en: 'Balkh' },
    modernCountry: { ar: 'أفغانستان اليوم', fr: 'Afghanistan', en: 'Afghanistan' },
    lat: 36.76,
    lng: 66.90,
    whereToday: {
      ar: 'شمال أفغانستان قرب مزار شريف، من أعظم حواضر خراسان القديمة.',
      fr: 'Nord de l’Afghanistan près de Mazar-i-Charif.',
      en: 'Northern Afghanistan near Mazar-i-Sharif, a historic hub of Khorasan.',
    },
  },
  merv: {
    id: 'merv',
    name: { ar: 'مرو', fr: 'Merv', en: 'Merv' },
    modernCountry: { ar: 'تركمانستان اليوم', fr: 'Turkménistan', en: 'Turkmenistan' },
    lat: 37.66,
    lng: 62.19,
    whereToday: {
      ar: 'شرق تركمانستان قرب مدينة ماري، على طريق الحرير التاريخي.',
      fr: 'Est du Turkménistan près de Mary, sur la Route de la Soie.',
      en: 'Eastern Turkmenistan near Mary, along the historic Silk Road.',
    },
  },
  nishapur: {
    id: 'nishapur',
    name: { ar: 'نيسابور', fr: 'Nichapour', en: 'Nishapur' },
    modernCountry: { ar: 'إيران اليوم', fr: 'Iran', en: 'Iran' },
    lat: 36.21,
    lng: 58.79,
    whereToday: {
      ar: 'شمال شرق إيران قرب مشهد، وكانت عاصمة علمية كبرى للحديث.',
      fr: 'Nord-est de l’Iran près de Machhad, haut lieu du hadith.',
      en: 'Northeastern Iran near Mashhad, a major classical center of hadith.',
    },
  },
  tirmidh: {
    id: 'tirmidh',
    name: { ar: 'ترمذ', fr: 'Termez', en: 'Tirmidh' },
    modernCountry: { ar: 'أوزبكستان اليوم', fr: 'Ouzbékistan', en: 'Uzbekistan' },
    lat: 37.22,
    lng: 67.28,
    whereToday: {
      ar: 'جنوب أوزبكستان على ضفاف نهر جيحون قرب حدود أفغانستان.',
      fr: 'Sud de l’Ouzbékistan, sur l’Amou-Daria.',
      en: 'Southern Uzbekistan on the Amu Darya River near the Afghan border.',
    },
  },
  nasa: {
    id: 'nasa',
    name: { ar: 'نَسا', fr: 'Nisa (Nasa)', en: 'Nasa' },
    modernCountry: { ar: 'تركمانستان اليوم', fr: 'Turkménistan', en: 'Turkmenistan' },
    lat: 37.97,
    lng: 58.19,
    whereToday: {
      ar: 'جنوب تركمانستان قرب العاصمة عشق آباد.',
      fr: 'Sud du Turkménistan près d’Achgabat.',
      en: 'Southern Turkmenistan near Ashgabat.',
    },
  },
  sistan: {
    id: 'sistan',
    name: { ar: 'سجستان', fr: 'Sistan', en: 'Sistan' },
    modernCountry: { ar: 'أفغانستان / إيران اليوم', fr: 'Afghanistan / Iran', en: 'Afghanistan / Iran' },
    lat: 30.96,
    lng: 61.86,
    whereToday: {
      ar: 'إقليم تاريخي بين جنوب غرب أفغانستان وشرق إيران (قرب زرنج).',
      fr: 'Région historique entre le sud-ouest de l’Afghanistan et l’Iran.',
      en: 'Historic region straddling southwestern Afghanistan and eastern Iran.',
    },
  },
  rayy: {
    id: 'rayy',
    name: { ar: 'الري', fr: 'Rayy', en: 'Rayy' },
    modernCountry: { ar: 'إيران اليوم', fr: 'Iran', en: 'Iran' },
    lat: 35.60,
    lng: 51.43,
    whereToday: {
      ar: 'جنوب طهران الكبرى اليوم في شمال وسط إيران.',
      fr: 'Banlieue sud de Téhéran en Iran.',
      en: 'Modern southern outskirts of Tehran in Iran.',
    },
  },
  qazvin: {
    id: 'qazvin',
    name: { ar: 'قزوين', fr: 'Qazvin', en: 'Qazvin' },
    modernCountry: { ar: 'إيران اليوم', fr: 'Iran', en: 'Iran' },
    lat: 36.27,
    lng: 50.00,
    whereToday: {
      ar: 'شمال غرب طهران في إيران، بنحو 150 كم.',
      fr: 'Nord-ouest de Téhéran en Iran (~150 km).',
      en: 'Northwestern Iran, roughly 150 km northwest of Tehran.',
    },
  },
  baghdad: {
    id: 'baghdad',
    name: { ar: 'بغداد', fr: 'Bagdad', en: 'Baghdad' },
    modernCountry: { ar: 'العراق اليوم', fr: 'Irak', en: 'Iraq' },
    lat: 33.31,
    lng: 44.36,
    whereToday: {
      ar: 'عاصمة العراق اليوم على ضفاف دجلة، وكانت حاضرة الخلافة العباسية.',
      fr: 'Capitale de l’Irak sur le Tigre, cœur abbasside.',
      en: 'Capital of Iraq on the Tigris, historic Abbasid metropolis.',
    },
  },
  basra: {
    id: 'basra',
    name: { ar: 'البصرة', fr: 'Bassora', en: 'Basra' },
    modernCountry: { ar: 'العراق اليوم', fr: 'Irak', en: 'Iraq' },
    lat: 30.51,
    lng: 47.78,
    whereToday: {
      ar: 'جنوب العراق قرب شط العرب، من أقدم مدارس الحديث والنحو.',
      fr: 'Sud de l’Irak, grande école classique du hadith et de la grammaire.',
      en: 'Southern Iraq, one of the earliest schools of hadith and Arabic grammar.',
    },
  },
  kufa: {
    id: 'kufa',
    name: { ar: 'الكوفة', fr: 'Koufa', en: 'Kufa' },
    modernCountry: { ar: 'العراق اليوم', fr: 'Irak', en: 'Iraq' },
    lat: 32.03,
    lng: 44.40,
    whereToday: {
      ar: 'وسط جنوب العراق قرب النجف على نهر الفرات.',
      fr: 'Centre-sud de l’Irak, près de Najaf sur l’Euphrate.',
      en: 'South-central Iraq on the Euphrates near Najaf.',
    },
  },
  tarsus: {
    id: 'tarsus',
    name: { ar: 'طرسوس', fr: 'Tarse', en: 'Tarsus' },
    modernCountry: { ar: 'تركيا اليوم', fr: 'Turquie', en: 'Turkey' },
    lat: 36.92,
    lng: 34.89,
    whereToday: {
      ar: 'جنوب تركيا في ولاية مرسين قرب الساحل المتوسطي.',
      fr: 'Sud de la Turquie (province de Mersin).',
      en: 'Southern Turkey in Mersin Province near the Mediterranean coast.',
    },
  },
  homs: {
    id: 'homs',
    name: { ar: 'حمص', fr: 'Homs', en: 'Homs' },
    modernCountry: { ar: 'سوريا اليوم', fr: 'Syrie', en: 'Syria' },
    lat: 34.73,
    lng: 36.72,
    whereToday: {
      ar: 'وسط سوريا على نهر العاصي، من أهم مراكز الرواية في الشام.',
      fr: 'Centre de la Syrie, grand centre de transmission du Levant.',
      en: 'Central Syria, a major historical hub of narration in the Levant.',
    },
  },
  damascus: {
    id: 'damascus',
    name: { ar: 'دمشق', fr: 'Damas', en: 'Damascus' },
    modernCountry: { ar: 'سوريا اليوم', fr: 'Syrie', en: 'Syria' },
    lat: 33.51,
    lng: 36.29,
    whereToday: {
      ar: 'عاصمة سوريا اليوم، من أعرق مدن العلم والحديث في العالم.',
      fr: 'Capitale de la Syrie, l’une des plus anciennes cités savantes.',
      en: 'Capital of Syria, among the world’s oldest continuous cities of learning.',
    },
  },
  ashkelon: {
    id: 'ashkelon',
    name: { ar: 'عسقلان', fr: 'Ascalon', en: 'Ashkelon' },
    modernCountry: { ar: 'فلسطين اليوم', fr: 'Palestine', en: 'Palestine' },
    lat: 31.67,
    lng: 34.57,
    whereToday: {
      ar: 'على ساحل البحر المتوسط في فلسطين التاريخية.',
      fr: 'Côte méditerranéenne de la Palestine historique.',
      en: 'On the Mediterranean coast of historic Palestine.',
    },
  },
  ramla: {
    id: 'ramla',
    name: { ar: 'الرملة', fr: 'Ramla', en: 'Ramla' },
    modernCountry: { ar: 'فلسطين اليوم', fr: 'Palestine', en: 'Palestine' },
    lat: 31.93,
    lng: 34.87,
    whereToday: {
      ar: 'مدينة تاريخية وسط فلسطين قرب القدس الشريف.',
      fr: 'Ville historique au centre de la Palestine, proche de Jérusalem.',
      en: 'Historic town in central Palestine near Jerusalem.',
    },
  },
  egypt: {
    id: 'egypt',
    name: { ar: 'مصر (الفسطاط)', fr: 'Égypte (Fostat)', en: 'Egypt (Fustat)' },
    modernCountry: { ar: 'مصر اليوم', fr: 'Égypte', en: 'Egypt' },
    lat: 30.01,
    lng: 31.23,
    whereToday: {
      ar: 'موضعها اليوم حي مصر القديمة في القاهرة الكبرى.',
      fr: 'Correspond aujourd’hui au Vieux-Caire en Égypte.',
      en: 'Today part of Old Cairo in Egypt.',
    },
  },
  madinah: {
    id: 'madinah',
    name: { ar: 'المدينة المنورة', fr: 'Médine', en: 'Madinah' },
    modernCountry: { ar: 'السعودية اليوم', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
    lat: 24.47,
    lng: 39.61,
    whereToday: {
      ar: 'غرب المملكة العربية السعودية، مهبط الوحي ومدينة رسول الله ﷺ.',
      fr: 'Ouest de l’Arabie saoudite, ville du Prophète ﷺ.',
      en: 'Western Saudi Arabia, city of the Prophet ﷺ.',
    },
  },
  makkah: {
    id: 'makkah',
    name: { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Makkah' },
    modernCountry: { ar: 'السعودية اليوم', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
    lat: 21.42,
    lng: 39.83,
    whereToday: {
      ar: 'غرب المملكة العربية السعودية، قبلة المسلمين وموعد الحج ولقاء العلماء.',
      fr: 'Ouest de l’Arabie saoudite, lieu saint et carrefour des savants.',
      en: 'Western Saudi Arabia, sacred sanctuary and global gathering of scholars.',
    },
  },
};

export const HADITH_IMAM_JOURNEYS: HadithImamJourney[] = [
  {
    id: 'bukhari',
    shortName: { ar: 'البخاري', fr: 'Al-Bukhari', en: 'Al-Bukhari' },
    fullName: {
      ar: 'الإمام محمد بن إسماعيل البخاري',
      fr: 'Imam Muhammad ibn Ismail al-Bukhari',
      en: 'Imam Muhammad ibn Ismail al-Bukhari',
    },
    lifespan: '194 – 256 هـ',
    routeColor: '#E5BC32',
    summary: {
      ar: 'رحلة الإمام البخاري المحتملة — مدن رحلته مذكورة في المصادر وترتيب أكثرها اجتهاد تقريبي.',
      fr: 'Itinéraire probable de l’imam al-Bukhari d’après les sources classiques.',
      en: 'Probable journey of Imam al-Bukhari based on classical biographical sources.',
    },
    stops: [
      {
        order: 1,
        cityId: 'bukhara',
        title: { ar: 'بخارى: المولد والنشأة', fr: 'Boukhara : Naissance', en: 'Bukhara: Birth & Youth' },
        dateLabel: { ar: '194 هـ', fr: '194 H', en: '194 AH' },
        note: {
          ar: 'وُلد الإمام البخاري في بخارى وبدأ طلب الحديث صغيراً وحفظ كتب ابن المبارك ووكيع قبل بلوغ السادسة عشرة.',
          fr: 'Né à Boukhara, il mémorisa tôt les recueils majeurs avant ses seize ans.',
          en: 'Born in Bukhara, mastering early hadith collections before turning sixteen.',
        },
        source: { ar: 'سير أعلام النبلاء، ج 12', fr: 'Siyar A‘lam an-Nubala, t. 12', en: 'Siyar A‘lam al-Nubala, Vol. 12' },
        certainty: 'textual',
      },
      {
        order: 2,
        cityId: 'balkh',
        title: { ar: 'بلخ: بداية الرحلة العلمية', fr: 'Balkh : Premiers maîtres', en: 'Balkh: Early Teachers' },
        note: {
          ar: 'ارتحل إلى بلخ وسمع من كبار محدّثي خراسان في مطلع رحلته المباركة.',
          fr: 'Il se rendit à Balkh pour écouter les grands maîtres du Khorasan.',
          en: 'Traveled to Balkh to learn from prominent scholars of Khorasan.',
        },
        source: { ar: 'تاريخ بغداد للخطيب', fr: 'Tarikh Baghdad', en: 'Tarikh Baghdad' },
        certainty: 'probable',
      },
      {
        order: 3,
        cityId: 'merv',
        title: { ar: 'مرو: لقاء المحدّثين', fr: 'Merv : Étape savante', en: 'Merv: Scholarly Circle' },
        note: {
          ar: 'أخذ الحديث في مرو عن شيوخها وتردّد عليها ذهاباً وإياباً.',
          fr: 'Il y recueillit des traditions auprès des maîtres de Merv.',
          en: 'Studied under Merv’s scholars during his outward and return journeys.',
        },
        source: { ar: 'تهذيب الكمال للمزي', fr: 'Tahdhib al-Kamal', en: 'Tahdhib al-Kamal' },
        certainty: 'probable',
      },
      {
        order: 4,
        cityId: 'nishapur',
        title: { ar: 'نيسابور: حلقة إسحاق بن راهويه', fr: 'Nichapour : Cercle d’Ishaq', en: 'Nishapur: Ishaq ibn Rahawayh' },
        note: {
          ar: 'فيها أشار عليه شيخه إسحاق بن راهويه بجمع كتاب مختصر صحيح فكان ذلك إلهام «صحيح البخاري».',
          fr: 'C’est là que son maître Ishaq lui inspira la compilation de son Sahih.',
          en: 'Where Ishaq ibn Rahawayh inspired him to compile an authentic Sahih collection.',
        },
        source: { ar: 'مقدمة فتح الباري', fr: 'Muqaddimat Fath al-Bari', en: 'Introduction to Fath al-Bari' },
        certainty: 'probable',
      },
      {
        order: 5,
        cityId: 'rayy',
        title: { ar: 'الري: على طريق العراق', fr: 'Rayy : Route d’Irak', en: 'Rayy: En route to Iraq' },
        note: {
          ar: 'مرّ بالري وسمع من علمائها في طريقه إلى بغداد والحجاز.',
          fr: 'Étape importante entre le Khorasan et l’Irak.',
          en: 'Key scholarly stop linking Khorasan and Iraq.',
        },
        source: { ar: 'سير أعلام النبلاء، ج 12', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'probable',
      },
      {
        order: 6,
        cityId: 'baghdad',
        title: { ar: 'بغداد: لقاء الإمام أحمد', fr: 'Bagdad : Rencontre d’Ahmad', en: 'Baghdad: Imam Ahmad' },
        note: {
          ar: 'زار بغداد مراراً وناظر علماءها، وأشاد به الإمام أحمد بن حنبل ثناءً عظيماً.',
          fr: 'Il visita plusieurs fois Bagdad où l’imam Ahmad lui rendit hommage.',
          en: 'Visited Baghdad multiple times, earning high praise from Imam Ahmad.',
        },
        source: { ar: 'تاريخ بغداد، ج 2', fr: 'Tarikh Baghdad, t. 2', en: 'Tarikh Baghdad, Vol. 2' },
        certainty: 'textual',
      },
      {
        order: 7,
        cityId: 'basra',
        title: { ar: 'البصرة: رحلات متكررة', fr: 'Bassora : Séjours répétés', en: 'Basra: Multiple Visits' },
        note: {
          ar: 'دخل البصرة أربع مرات وكتب فيها ألوف الأحاديث عن أئمتها.',
          fr: 'Il entra à Bassora quatre fois pour recueillir des milliers de hadiths.',
          en: 'Entered Basra four times, recording thousands of narrations.',
        },
        source: { ar: 'سير أعلام النبلاء، ج 12', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'probable',
      },
      {
        order: 8,
        cityId: 'kufa',
        title: { ar: 'الكوفة: لا يُحصى كم دخلها', fr: 'Koufa : Visites innombrables', en: 'Kufa: Frequent Hub' },
        note: {
          ar: 'قال البخاري: «دخلت الكوفة لا أحصي كم مرة» طلباً للأسانيد العالية.',
          fr: 'Al-Bukhari disait être venu à Koufa un nombre incalculable de fois.',
          en: 'Al-Bukhari remarked he entered Kufa “more times than I can count.”',
        },
        source: { ar: 'فتح الباري لابن حجر', fr: 'Fath al-Bari', en: 'Fath al-Bari' },
        certainty: 'probable',
      },
      {
        order: 9,
        cityId: 'makkah',
        title: { ar: 'مكة المكرمة: الحج والتدوين', fr: 'La Mecque : Pèlerinage', en: 'Makkah: Pilgrimage' },
        dateLabel: { ar: '210 هـ', fr: '210 H', en: '210 AH' },
        note: {
          ar: 'حجّ مع أمه وأخيه ثم بقي مجاوراً في مكة يسمع من محدّثي العالم الإسلامي الوافدين.',
          fr: 'Il fit le pèlerinage et demeura à La Mecque pour apprendre des savants du monde entier.',
          en: 'Performed Hajj with family and stayed to learn from global visiting scholars.',
        },
        source: { ar: 'سير أعلام النبلاء، ج 12', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'textual',
      },
      {
        order: 10,
        cityId: 'madinah',
        title: { ar: 'المدينة المنورة: التاريخ الكبير', fr: 'Médine : At-Tarikh al-Kabir', en: 'Madinah: Al-Tarikh al-Kabir' },
        dateLabel: { ar: '212 هـ', fr: '212 H', en: '212 AH' },
        note: {
          ar: 'صنّف كتابه العظيم «التاريخ الكبير» عند قبر النبي ﷺ في الليالي المقمرة.',
          fr: 'Il y rédigea At-Tarikh al-Kabir durant les nuits éclairées par la lune.',
          en: 'Composed his monumental biographical work Al-Tarikh al-Kabir by moonlight.',
        },
        source: { ar: 'سير أعلام النبلاء، ج 12', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'textual',
      },
      {
        order: 11,
        cityId: 'egypt',
        title: { ar: 'مصر: السماع من شيوخ الفسطاط', fr: 'Égypte : Maîtres de Fostat', en: 'Egypt: Fustat Scholars' },
        note: {
          ar: 'ارتحل إلى مصر وسمع من سعيد بن أبي مريم وغيره من أعلامها.',
          fr: 'Il y étudia auprès des grands savants de Fostat.',
          en: 'Studied with senior hadith authorities in Fustat.',
        },
        source: { ar: 'تهذيب التهذيب', fr: 'Tahdhib at-Tahdhib', en: 'Tahdhib al-Tahdhib' },
        certainty: 'probable',
      },
      {
        order: 12,
        cityId: 'ashkelon',
        title: { ar: 'الشام: عسقلان', fr: 'Levant : Ascalon', en: 'Levant: Ashkelon' },
        note: {
          ar: 'توجّه إلى الساحل الشامي وسمع من محدّثي عسقلان.',
          fr: 'Il poursuivit sa quête sur le littoral levantin à Ascalon.',
          en: 'Continued along the Levantine coast studying in Ashkelon.',
        },
        source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'probable',
      },
      {
        order: 13,
        cityId: 'homs',
        title: { ar: 'الشام: حمص', fr: 'Levant : Homs', en: 'Levant: Homs' },
        note: {
          ar: 'سمع من شيوخ حمص ووثّق رواياتهم الشامية.',
          fr: 'Recueillit les chaînes de transmission de Homs.',
          en: 'Recorded Levantine narration chains from Homs scholars.',
        },
        source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'probable',
      },
      {
        order: 14,
        cityId: 'baghdad',
        title: { ar: 'بغداد: وداع الإمام أحمد', fr: 'Bagdad : Dernière rencontre', en: 'Baghdad: Farewell Visit' },
        note: {
          ar: 'من أواخر زياراته لبغداد قبل عودته نهائياً إلى المشرق وخراسان.',
          fr: 'Dernier passage majeur à Bagdad avant son retour vers l’Orient.',
          en: 'Final visit to Baghdad before returning east toward Khorasan.',
        },
        source: { ar: 'تاريخ بغداد', fr: 'Tarikh Baghdad', en: 'Tarikh Baghdad' },
        certainty: 'probable',
      },
      {
        order: 15,
        cityId: 'rayy',
        title: { ar: 'الري: المرة الأخيرة', fr: 'Rayy : Passage de retour', en: 'Rayy: Return Passage' },
        note: {
          ar: 'توقف فيها في طريق عودته إلى نيسابور وبخارى.',
          fr: 'Halte sur le chemin du retour vers Nichapour.',
          en: 'Stopped on the return journey toward Nishapur.',
        },
        source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'probable',
      },
      {
        order: 16,
        cityId: 'nishapur',
        title: { ar: 'نيسابور: الإقامة الطويلة', fr: 'Nichapour : Grand enseignement', en: 'Nishapur: Teaching Years' },
        note: {
          ar: 'استقبل فيها استقبالاً عظيماً والتفّ حوله طلاب الحديث وعلى رأسهم الإمام مسلم.',
          fr: 'Accueilli avec ferveur ; l’imam Muslim compta parmi ses élèves assidus.',
          en: 'Warmly welcomed; taught crowds of students including Imam Muslim.',
        },
        source: { ar: 'سير أعلام النبلاء، ج 12', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'textual',
      },
      {
        order: 17,
        cityId: 'merv',
        title: { ar: 'مرو: في طريق العودة', fr: 'Merv : Sur le retour', en: 'Merv: Homeward Leg' },
        note: {
          ar: 'مرّ بمرو متجهاً إلى وطنه بخارى.',
          fr: 'Traversa Merv en regagnant Boukhara.',
          en: 'Passed through Merv heading home to Bukhara.',
        },
        source: { ar: 'تاريخ الإسلام للذهبي', fr: 'Tarikh al-Islam', en: 'Tarikh al-Islam' },
        certainty: 'probable',
      },
      {
        order: 18,
        cityId: 'bukhara',
        title: { ar: 'بخارى: العودة الأخيرة', fr: 'Boukhara : Dernier retour', en: 'Bukhara: Final Return' },
        note: {
          ar: 'عاد إلى وطنه بعزه وعلمه، ورفض أن يخصّ الأمراء بمجلس خاص ذلّاً للعلم.',
          fr: 'Revenu honoré, il refusa de réserver son enseignement aux seuls gouvernants.',
          en: 'Returned in honor, steadfastly refusing to reserve knowledge solely for rulers.',
        },
        source: { ar: 'سير أعلام النبلاء، ج 12', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'textual',
      },
      {
        order: 19,
        cityId: 'khartank',
        title: { ar: 'خرتنك: الوفاة', fr: 'Khartank : Décès', en: 'Khartank: Passing' },
        dateLabel: { ar: 'ليلة الفطر 256 هـ', fr: 'Veille de l’Aïd 256 H', en: 'Eve of Eid al-Fitr 256 AH' },
        note: {
          ar: 'قرية قرب سمرقند نزل فيها الإمام البخاري عند أقربائه، وتوفي بها وعمره اثنتان وستون سنة.',
          fr: 'Village près de Samarcande où l’imam al-Bukhari s’éteignit à l’âge de 62 ans.',
          en: 'Village near Samarkand where Imam al-Bukhari passed away at age 62.',
        },
        source: { ar: 'سير أعلام النبلاء، ج 12، ص 466–468', fr: 'Siyar A‘lam an-Nubala, t. 12, p. 466', en: 'Siyar A‘lam al-Nubala, Vol. 12, pp. 466–468' },
        certainty: 'textual',
      },
    ],
  },
  {
    id: 'muslim',
    shortName: { ar: 'مسلم', fr: 'Muslim', en: 'Muslim' },
    fullName: {
      ar: 'الإمام مسلم بن الحجاج النيسابوري',
      fr: 'Imam Muslim ibn al-Hajjaj',
      en: 'Imam Muslim ibn al-Hajjaj',
    },
    lifespan: '204 – 261 هـ',
    routeColor: '#5EEAD4',
    summary: {
      ar: 'رحلة الإمام مسلم في طلب الحديث من نيسابور إلى الحجاز والعراق ومصر.',
      fr: 'Itinéraire de l’imam Muslim de Nichapour vers l’Irak, le Hedjaz et l’Égypte.',
      en: 'Imam Muslim’s journey across Khorasan, Iraq, the Hijaz, and Egypt.',
    },
    stops: [
      {
        order: 1,
        cityId: 'nishapur',
        title: { ar: 'نيسابور: النشأة والبداية', fr: 'Nichapour : Débuts', en: 'Nishapur: Origins' },
        dateLabel: { ar: '204 هـ', fr: '204 H', en: '204 AH' },
        note: {
          ar: 'وُلد في نيسابور وتتلمذ على يد يحيى بن يحيى وإسحاق بن راهويه.',
          fr: 'Né à Nichapour, élève d’Ishaq ibn Rahawayh.',
          en: 'Born in Nishapur, studying under leading scholars of Khorasan.',
        },
        source: { ar: 'سير أعلام النبلاء، ج 12', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'textual',
      },
      {
        order: 2,
        cityId: 'rayy',
        title: { ar: 'الري: السماع والجمع', fr: 'Rayy : Collecte', en: 'Rayy: Study Stop' },
        note: {
          ar: 'أخذ الحديث في الري عن محمد بن مهران وغيره.',
          fr: 'Recueillit des traditions auprès des maîtres de Rayy.',
          en: 'Learned from prominent narrators in Rayy.',
        },
        source: { ar: 'تاريخ بغداد', fr: 'Tarikh Baghdad', en: 'Tarikh Baghdad' },
        certainty: 'probable',
      },
      {
        order: 3,
        cityId: 'baghdad',
        title: { ar: 'بغداد: حلقات العلم', fr: 'Bagdad : Enseignement', en: 'Baghdad: Circles' },
        note: {
          ar: 'زار بغداد غير مرة وسمع من الإمام أحمد بن حنبل.',
          fr: 'Séjourna à Bagdad et écouta l’imam Ahmad.',
          en: 'Visited Baghdad repeatedly, learning from Imam Ahmad.',
        },
        source: { ar: 'تاريخ بغداد', fr: 'Tarikh Baghdad', en: 'Tarikh Baghdad' },
        certainty: 'textual',
      },
      {
        order: 4,
        cityId: 'kufa',
        title: { ar: 'الكوفة: الأسانيد العالية', fr: 'Koufa : Chaînes élevées', en: 'Kufa: Narrations' },
        note: {
          ar: 'كتب الحديث عن أعلام الكوفة.',
          fr: 'Collecta les récits des maîtres de Koufa.',
          en: 'Collected chains of transmission from Kufa scholars.',
        },
        source: { ar: 'تهذيب الكمال', fr: 'Tahdhib al-Kamal', en: 'Tahdhib al-Kamal' },
        certainty: 'probable',
      },
      {
        order: 5,
        cityId: 'basra',
        title: { ar: 'البصرة: مدارسة العلماء', fr: 'Bassora : Maîtres', en: 'Basra: Hadith Masters' },
        note: {
          ar: 'أخذ عن علماء البصرة وتعمّق في علم علل الحديث.',
          fr: 'Approfondit l’analyse critique des chaînes de transmission.',
          en: 'Deepened his mastery of subtle hadith criticism.',
        },
        source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'probable',
      },
      {
        order: 6,
        cityId: 'makkah',
        title: { ar: 'مكة المكرمة: الحج والسماع', fr: 'La Mecque : Pèlerinage', en: 'Makkah: Pilgrimage' },
        note: {
          ar: 'أدى فريضة الحج وسمع من محدّثي الحرم المكي.',
          fr: 'Fit le pèlerinage et rencontra de nombreux savants.',
          en: 'Performed Hajj and studied with Makkah’s scholars.',
        },
        source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'textual',
      },
      {
        order: 7,
        cityId: 'madinah',
        title: { ar: 'المدينة المنورة: مدينة الرسول ﷺ', fr: 'Médine : Séjour savant', en: 'Madinah: City of the Prophet ﷺ' },
        note: {
          ar: 'زار المسجد النبوي وسمع من شيوخ المدينة.',
          fr: 'Visite et étude à Médine.',
          en: 'Studied prophetic narrations in Madinah.',
        },
        source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'probable',
      },
      {
        order: 8,
        cityId: 'egypt',
        title: { ar: 'مصر: لقاء شيوخ الفسطاط', fr: 'Égypte : Fostat', en: 'Egypt: Fustat' },
        note: {
          ar: 'سمع من حرملة بن يحيى وغيره في مصر.',
          fr: 'Étudia auprès des disciples de Chafi‘i en Égypte.',
          en: 'Studied with Egyptian hadith authorities including Harmalah.',
        },
        source: { ar: 'سير أعلام النبلاء، ج 12', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' },
        certainty: 'textual',
      },
      {
        order: 9,
        cityId: 'nishapur',
        title: { ar: 'نيسابور: تأليف الصحيح والوفاة', fr: 'Nichapour : Le Sahih & décès', en: 'Nishapur: Sahih & Passing' },
        dateLabel: { ar: '261 هـ', fr: '261 H', en: '261 AH' },
        note: {
          ar: 'انتقى كتابه «صحيح مسلم» من ثلاثمائة ألف حديث مسموعة وتوفي بنيسابور.',
          fr: 'Il composa le Sahih Muslim et décéda à Nichapour.',
          en: 'Distilled Sahih Muslim from 300,000 narrations and passed away in Nishapur.',
        },
        source: { ar: 'سير أعلام النبلاء، ج 12، ص 557', fr: 'Siyar A‘lam an-Nubala, t. 12', en: 'Siyar A‘lam al-Nubala, Vol. 12' },
        certainty: 'textual',
      },
    ],
  },
  {
    id: 'abudawud',
    shortName: { ar: 'أبو داود', fr: 'Abou Dawoud', en: 'Abu Dawud' },
    fullName: {
      ar: 'الإمام سليمان بن الأشعث أبو داود السجستاني',
      fr: 'Imam Abou Dawoud as-Sijistani',
      en: 'Imam Abu Dawud al-Sijistani',
    },
    lifespan: '202 – 275 هـ',
    routeColor: '#60A5FA',
    summary: {
      ar: 'صاحب السنن، طاف سجستان وخراسان والعراق والحجاز ومصر والشام وطرسوس واستقر بالبصرة.',
      fr: 'Auteur des Sunan, grand voyageur du Sistan à Bassora via l’Égypte et Tarse.',
      en: 'Compiler of Sunan Abi Dawud who traveled from Sistan through Egypt, Levant, and Iraq.',
    },
    stops: [
      { order: 1, cityId: 'sistan', title: { ar: 'سجستان: المولد', fr: 'Sistan : Naissance', en: 'Sistan: Birthplace' }, dateLabel: { ar: '202 هـ', fr: '202 H', en: '202 AH' }, note: { ar: 'وُلد في سجستان وانطلق منها لجمع أحاديث الأحكام.', fr: 'Né au Sistan avant ses longs voyages savants.', en: 'Born in Sistan before embarking on vast travels.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 2, cityId: 'baghdad', title: { ar: 'بغداد: ملازمة الإمام أحمد', fr: 'Bagdad : Ahmad ibn Hanbal', en: 'Baghdad: Imam Ahmad' }, note: { ar: 'لازم الإمام أحمد بن حنبل وعرض عليه كتابه «السنن».', fr: 'Il présenta son recueil des Sunan à l’imam Ahmad.', en: 'Studied closely under Imam Ahmad and presented his Sunan to him.' }, source: { ar: 'تاريخ بغداد', fr: 'Tarikh Baghdad', en: 'Tarikh Baghdad' }, certainty: 'textual' },
      { order: 3, cityId: 'makkah', title: { ar: 'مكة المكرمة: الحج', fr: 'La Mecque : Pèlerinage', en: 'Makkah: Pilgrimage' }, note: { ar: 'سمع من أعلام الحجاز خلال رحلته للحج.', fr: 'Étude auprès des savants du Hedjaz.', en: 'Studied under Hijazi scholars during Hajj.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'probable' },
      { order: 4, cityId: 'egypt', title: { ar: 'مصر: الفسطاط', fr: 'Égypte : Fostat', en: 'Egypt: Fustat' }, note: { ar: 'أخذ عن كبار محدّثي مصر.', fr: 'Rencontra les grands maîtres égyptiens.', en: 'Learned from eminent Egyptian narrators.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 5, cityId: 'damascus', title: { ar: 'دمشق: الشام', fr: 'Damas : Levant', en: 'Damascus: Levant' }, note: { ar: 'جمع من روايات أهل الشام.', fr: 'Recueillit les hadiths du Levant.', en: 'Gathered authentic Levantine narrations.' }, source: { ar: 'تهذيب الكمال', fr: 'Tahdhib al-Kamal', en: 'Tahdhib al-Kamal' }, certainty: 'probable' },
      { order: 6, cityId: 'tarsus', title: { ar: 'طرسوس: الثغر العلمي', fr: 'Tarse : Long séjour', en: 'Tarsus: Frontier Hub' }, note: { ar: 'أقام بطرسوس قرابة عشرين عاماً يعلّم الحديث.', fr: 'Y résida près de vingt ans pour enseigner.', en: 'Resided in Tarsus for nearly twenty years teaching hadith.' }, source: { ar: 'سير أعلام النبلاء، ج 13', fr: 'Siyar A‘lam an-Nubala, t. 13', en: 'Siyar A‘lam al-Nubala, Vol. 13' }, certainty: 'textual' },
      { order: 7, cityId: 'basra', title: { ar: 'البصرة: الاستقرار والوفاة', fr: 'Bassora : Dernières années', en: 'Basra: Final Years' }, dateLabel: { ar: '275 هـ', fr: '275 H', en: '275 AH' }, note: { ar: 'نزل البصرة لنشر العلم بعد أحداثها وتوفي بها سنة 275 هـ.', fr: 'S’établit à Bassora pour y relancer l’enseignement et y mourut.', en: 'Settled in Basra to revive scholarship and passed away in 275 AH.' }, source: { ar: 'سير أعلام النبلاء، ج 13', fr: 'Siyar A‘lam an-Nubala, t. 13', en: 'Siyar A‘lam al-Nubala, Vol. 13' }, certainty: 'textual' },
    ],
  },
  {
    id: 'tirmidhi',
    shortName: { ar: 'الترمذي', fr: 'At-Tirmidhi', en: 'Al-Tirmidhi' },
    fullName: {
      ar: 'الإمام محمد بن عيسى الترمذي',
      fr: 'Imam Abou Issa at-Tirmidhi',
      en: 'Imam Abu Isa al-Tirmidhi',
    },
    lifespan: '209 – 279 هـ',
    routeColor: '#F472B6',
    summary: {
      ar: 'تلميذ البخاري الوفي، جال في خراسان والعراق والحجاز واستقر في ترمذ.',
      fr: 'Disciple fidèle d’al-Bukhari, il voyagea du Khorasan au Hedjaz puis retourna à Termez.',
      en: 'Devoted student of al-Bukhari who traveled across Khorasan, Iraq, and the Hijaz.',
    },
    stops: [
      { order: 1, cityId: 'tirmidh', title: { ar: 'ترمذ: النشأة', fr: 'Termez : Naissance', en: 'Tirmidh: Birthplace' }, dateLabel: { ar: '209 هـ', fr: '209 H', en: '209 AH' }, note: { ar: 'وُلد في ترمذ على نهر جيحون.', fr: 'Né à Termez en Transoxiane.', en: 'Born in Tirmidh along the Oxus River.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 2, cityId: 'nishapur', title: { ar: 'نيسابور: ملازمة البخاري', fr: 'Nichapour : Maître al-Bukhari', en: 'Nishapur: With al-Bukhari' }, note: { ar: 'أخذ علم العلل عن الإمام البخاري وتأثّر بمنهجه كثيراً.', fr: 'Se forma intensément auprès d’al-Bukhari.', en: 'Trained closely under Imam al-Bukhari.' }, source: { ar: 'سير أعلام النبلاء، ج 13', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 3, cityId: 'rayy', title: { ar: 'الري: طريق العراق', fr: 'Rayy : Passage', en: 'Rayy: Transit' }, note: { ar: 'مرّ بالري متجهاً إلى العراق.', fr: 'Étape vers les grandes écoles irakiennes.', en: 'Passed through on his journey to Iraq.' }, source: { ar: 'تهذيب الكمال', fr: 'Tahdhib al-Kamal', en: 'Tahdhib al-Kamal' }, certainty: 'probable' },
      { order: 4, cityId: 'kufa', title: { ar: 'الكوفة: طلب الحديث', fr: 'Koufa : Étude', en: 'Kufa: Hadith Circles' }, note: { ar: 'أخذ عن علماء الكوفة وبحث أسانيدها.', fr: 'Recueillit de nombreuses traditions koufiennes.', en: 'Collected traditions from Kufa’s masters.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 5, cityId: 'basra', title: { ar: 'البصرة: السماع', fr: 'Bassora : Collecte', en: 'Basra: Learning' }, note: { ar: 'جلس في حلقات البصرة ووثّق المذاهب الفقهية.', fr: 'Y nota les avis juridiques des compagnons et successeurs.', en: 'Recorded early legal opinions alongside hadiths.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 6, cityId: 'makkah', title: { ar: 'الحجاز: الحج', fr: 'Hedjaz : Pèlerinage', en: 'Hijaz: Pilgrimage' }, note: { ar: 'أدى الحج وسمع من علماء الحرمين.', fr: 'Fit le pèlerinage à La Mecque.', en: 'Performed Hajj and studied in the sanctuaries.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'probable' },
      { order: 7, cityId: 'tirmidh', title: { ar: 'ترمذ: الجامع والوفاة', fr: 'Termez : Le Jami & décès', en: 'Tirmidh: Passing' }, dateLabel: { ar: '279 هـ', fr: '279 H', en: '279 AH' }, note: { ar: 'ألّف «الجامع» و«الشمائل المحمدية» وتوفي في ترمذ سنة 279 هـ.', fr: 'Rédigea son célèbre Jami et les Chamail avant de s’éteindre à Termez.', en: 'Authored Jami at-Tirmidhi and Ash-Shama’il before passing in 279 AH.' }, source: { ar: 'سير أعلام النبلاء، ج 13', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
    ],
  },
  {
    id: 'nasai',
    shortName: { ar: 'النسائي', fr: 'An-Nasa’i', en: 'Al-Nasa’i' },
    fullName: {
      ar: 'الإمام أحمد بن شعيب النسائي',
      fr: 'Imam Ahmad ibn Chou‘ayb an-Nasa’i',
      en: 'Imam Ahmad ibn Shu‘ayb al-Nasa’i',
    },
    lifespan: '215 – 303 هـ',
    routeColor: '#FB923C',
    summary: {
      ar: 'ارتحل من نَسا في خراسان إلى العراق والحجاز واستقر طويلاً بمصر ثم الشام.',
      fr: 'De Nasa au Khorasan vers l’Égypte où il vécut longtemps, puis Damas et Ramla.',
      en: 'Traveled from Nasa across Iraq and the Hijaz, settling in Egypt before Damascus and Ramla.',
    },
    stops: [
      { order: 1, cityId: 'nasa', title: { ar: 'نَسا: المولد', fr: 'Nasa : Naissance', en: 'Nasa: Birthplace' }, dateLabel: { ar: '215 هـ', fr: '215 H', en: '215 AH' }, note: { ar: 'وُلد في بلدة نسا بخراسان وبدأ الرحلة وهو شاب يافع.', fr: 'Né à Nasa dans le Khorasan.', en: 'Born in Nasa in Khorasan, beginning travels early.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 2, cityId: 'baghdad', title: { ar: 'بغداد: السماع', fr: 'Bagdad : Études', en: 'Baghdad: Studies' }, note: { ar: 'زار العراق وسمع من علمائها.', fr: 'Étudia en Irak.', en: 'Studied in Iraq’s foremost circles.' }, source: { ar: 'تاريخ بغداد', fr: 'Tarikh Baghdad', en: 'Tarikh Baghdad' }, certainty: 'probable' },
      { order: 3, cityId: 'makkah', title: { ar: 'مكة المكرمة: الحج', fr: 'La Mecque : Pèlerinage', en: 'Makkah: Pilgrimage' }, note: { ar: 'حجّ وسمع من شيوخ الحجاز.', fr: 'Pèlerinage et rencontre des savants.', en: 'Performed Hajj and studied in the Hijaz.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 4, cityId: 'egypt', title: { ar: 'مصر: الإقامة والتأليف', fr: 'Égypte : Long séjour', en: 'Egypt: Teaching & Sunan' }, note: { ar: 'استقر في الفسطاط وصار إمام أهل مصر في الحديث.', fr: 'Devint la grande référence du hadith en Égypte.', en: 'Became the foremost hadith authority in Egypt.' }, source: { ar: 'سير أعلام النبلاء، ج 14', fr: 'Siyar A‘lam an-Nubala, t. 14', en: 'Siyar A‘lam al-Nubala, Vol. 14' }, certainty: 'textual' },
      { order: 5, cityId: 'damascus', title: { ar: 'دمشق: الزيارة الأخيرة', fr: 'Damas : Dernier voyage', en: 'Damascus: Final Visit' }, note: { ar: 'خرج من مصر إلى دمشق في أواخر عمره.', fr: 'Se rendit à Damas à la fin de sa vie.', en: 'Traveled to Damascus late in life.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 6, cityId: 'ramla', title: { ar: 'الرملة: الوفاة', fr: 'Ramla : Décès', en: 'Ramla: Passing' }, dateLabel: { ar: '303 هـ', fr: '303 H', en: '303 AH' }, note: { ar: 'توفي في الرملة بفلسطين سنة 303 هـ.', fr: 'S’éteignit à Ramla en Palestine en 303 H.', en: 'Passed away in Ramla, Palestine, in 303 AH.' }, source: { ar: 'سير أعلام النبلاء، ج 14', fr: 'Siyar A‘lam an-Nubala, t. 14', en: 'Siyar A‘lam al-Nubala, Vol. 14' }, certainty: 'textual' },
    ],
  },
  {
    id: 'ibnmajah',
    shortName: { ar: 'ابن ماجه', fr: 'Ibn Majah', en: 'Ibn Majah' },
    fullName: {
      ar: 'الإمام محمد بن يزيد ابن ماجه القزويني',
      fr: 'Imam Ibn Majah al-Qazwini',
      en: 'Imam Ibn Majah al-Qazwini',
    },
    lifespan: '209 – 273 هـ',
    routeColor: '#A78BFA',
    summary: {
      ar: 'صاحب السنن، رحل من قزوين إلى الري والعراق والشام والحجاز ومصر ثم عاد لقزوين.',
      fr: 'Originaire de Qazvin, il parcourut l’Irak, le Levant, l’Égypte et le Hedjaz.',
      en: 'From Qazvin, traveling through Iraq, Syria, Egypt, and the Hijaz before returning home.',
    },
    stops: [
      { order: 1, cityId: 'qazvin', title: { ar: 'قزوين: المولد والنشأة', fr: 'Qazvin : Naissance', en: 'Qazvin: Origins' }, dateLabel: { ar: '209 هـ', fr: '209 H', en: '209 AH' }, note: { ar: 'وُلد في قزوين في شمال غرب إيران اليوم.', fr: 'Né à Qazvin en Iran actuel.', en: 'Born in Qazvin in northwestern Iran.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 2, cityId: 'rayy', title: { ar: 'الري: بداية السماع', fr: 'Rayy : Premiers cours', en: 'Rayy: Early Study' }, note: { ar: 'أخذ الحديث عن شيوخ الري القريبة من بلده.', fr: 'Étudia auprès des savants voisins de Rayy.', en: 'Studied under nearby masters in Rayy.' }, source: { ar: 'تهذيب الكمال', fr: 'Tahdhib al-Kamal', en: 'Tahdhib al-Kamal' }, certainty: 'probable' },
      { order: 3, cityId: 'baghdad', title: { ar: 'بغداد: حاضرة العلم', fr: 'Bagdad : Études', en: 'Baghdad: Studies' }, note: { ar: 'استفاد من حلقات بغداد وكبار علمائها.', fr: 'Fréquenta les grands cercles de Bagdad.', en: 'Attended prominent scholarly sessions in Baghdad.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 4, cityId: 'kufa', title: { ar: 'الكوفة: الجمع والتدوين', fr: 'Koufa : Collecte', en: 'Kufa: Collection' }, note: { ar: 'سمع من ابن أبي شيبة وغيره من حفاظ الكوفة.', fr: 'Écouta notamment Ibn Abi Chayba.', en: 'Learned from eminent masters including Ibn Abi Shaybah.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 5, cityId: 'basra', title: { ar: 'البصرة: مدرسة الحديث', fr: 'Bassora : École', en: 'Basra: School' }, note: { ar: 'كتب فيها كثيراً من أسانيد «سنن ابن ماجه».', fr: 'Recueillit nombre de chaînes de ses Sunan.', en: 'Recorded numerous chains included in his Sunan.' }, source: { ar: 'تهذيب الكمال', fr: 'Tahdhib al-Kamal', en: 'Tahdhib al-Kamal' }, certainty: 'probable' },
      { order: 6, cityId: 'damascus', title: { ar: 'دمشق وحمص: رحلة الشام', fr: 'Damas : Levant', en: 'Damascus: Levant' }, note: { ar: 'أخذ الحديث عن أعلام الشام.', fr: 'Étudia auprès des savants syriens.', en: 'Studied with Levantine authorities.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 7, cityId: 'egypt', title: { ar: 'مصر: الفسطاط', fr: 'Égypte : Fostat', en: 'Egypt: Fustat' }, note: { ar: 'ارتحل إلى مصر واستفاد من شيوخها.', fr: 'Séjour savant en Égypte.', en: 'Learned from Egyptian hadith masters.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
      { order: 8, cityId: 'makkah', title: { ar: 'مكة المكرمة: الحج', fr: 'La Mecque : Pèlerinage', en: 'Makkah: Pilgrimage' }, note: { ar: 'حجّ والتقى علماء الأقطار.', fr: 'Fit le pèlerinage à La Mecque.', en: 'Performed Hajj and met scholars from across the world.' }, source: { ar: 'سير أعلام النبلاء', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'probable' },
      { order: 9, cityId: 'qazvin', title: { ar: 'قزوين: العودة والوفاة', fr: 'Qazvin : Retour & décès', en: 'Qazvin: Return & Passing' }, dateLabel: { ar: '273 هـ', fr: '273 H', en: '273 AH' }, note: { ar: 'عاد إلى قزوين وصنّف السنن والتاريخ وتوفي بها سنة 273 هـ.', fr: 'Revenu à Qazvin, il y acheva ses œuvres et décéda en 273 H.', en: 'Returned to Qazvin, completed his works, and passed away in 273 AH.' }, source: { ar: 'سير أعلام النبلاء، ج 13', fr: 'Siyar A‘lam an-Nubala', en: 'Siyar A‘lam al-Nubala' }, certainty: 'textual' },
    ],
  },
];
