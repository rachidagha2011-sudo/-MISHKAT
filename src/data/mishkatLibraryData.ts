import { Language } from '../i18n/translations';

export type DhikrCategory = 'morning' | 'evening' | 'after_prayer' | 'sleep' | 'dua';

export interface DailyDhikrItem {
  id: string;
  category: DhikrCategory;
  target: number;
  arabic: string;
  translation: Record<Language, string>;
  source: Record<Language, string>;
}

export const DAILY_ADHKAR_ITEMS: DailyDhikrItem[] = [
  {
    id: 'dh1',
    category: 'morning',
    target: 3,
    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    translation: {
      ar: 'ذكر دخول الصباح بالتوحيد والحمد لله رب العالمين.',
      fr: 'Nous voici au matin et la royauté appartient à Allah. Louange à Allah, nul n’est digne d’adoration sauf Lui.',
      en: 'We have reached the morning and all sovereignty belongs to Allah. All praise is due to Allah; none is worthy of worship except Him.',
    },
    source: { ar: 'صحيح مسلم', fr: 'Sahih Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'dh2',
    category: 'morning',
    target: 3,
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا',
    translation: {
      ar: 'إقرار بالرضا بالله رباً وبالإسلام ديناً وبمحمد ﷺ نبياً ورسولاً.',
      fr: 'Je suis satisfait d’Allah comme Seigneur, de l’Islam comme religion et de Muhammad ﷺ comme Prophète.',
      en: 'I am pleased with Allah as Lord, with Islam as religion, and with Muhammad ﷺ as Prophet.',
    },
    source: { ar: 'أبو داود · صحيح', fr: 'Abu Dawud', en: 'Abu Dawud' },
  },
  {
    id: 'dh3',
    category: 'evening',
    target: 3,
    arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، رَبِّ أَسْأَلُكَ خَيْرَ هَٰذِهِ اللَّيْلَةِ',
    translation: {
      ar: 'سؤال الله خير الليلة وبركتها والاستعاذة به من شرها.',
      fr: 'Nous voici au soir et le royaume appartient à Allah. Seigneur, je Te demande le bien de cette nuit.',
      en: 'We have reached the evening and all dominion belongs to Allah. Lord, I ask You for the good of this night.',
    },
    source: { ar: 'صحيح مسلم', fr: 'Sahih Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'dh4',
    category: 'evening',
    target: 3,
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    translation: {
      ar: 'حصنٌ نبويّ كريم صباحاً ومساءً للحفظ والسكينة.',
      fr: 'Au nom d’Allah, avec Lequel rien sur terre ni dans les cieux ne peut nuire. Il est l’Audient, l’Omniscient.',
      en: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm; He is the All-Hearing, All-Knowing.',
    },
    source: { ar: 'الترمذي وأبو داود', fr: 'At-Tirmidhi & Abu Dawud', en: 'At-Tirmidhi & Abu Dawud' },
  },
  {
    id: 'dh5',
    category: 'after_prayer',
    target: 33,
    arabic: 'سُبْحَانَ اللَّهِ · الْحَمْدُ لِلَّهِ · اللَّهُ أَكْبَرُ',
    translation: {
      ar: 'التسبيح والتحميد والتكبير دبر كل صلاة مكتوبة.',
      fr: 'Glorifier, louer et magnifier Allah après chaque prière obligatoire (33 fois).',
      en: 'Glorify, praise, and magnify Allah after every obligatory prayer (33 times).',
    },
    source: { ar: 'صحيح مسلم', fr: 'Sahih Muslim', en: 'Sahih Muslim' },
  },
  {
    id: 'dh6',
    category: 'sleep',
    target: 1,
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    translation: {
      ar: 'يُقال عند النوم استسلاماً وطمأنينة بذكر الله.',
      fr: 'En Ton nom, ô Allah, je meurs (m’endors) et je vis (me réveille).',
      en: 'In Your name, O Allah, I die (sleep) and I live (wake).',
    },
    source: { ar: 'صحيح البخاري', fr: 'Sahih al-Bukhari', en: 'Sahih al-Bukhari' },
  },
  {
    id: 'dh7',
    category: 'dua',
    target: 7,
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ',
    translation: {
      ar: 'الاستغفار والتوبة مفتاح للطمأنينة والبركة والفرج.',
      fr: 'Je demande pardon à Allah le Très-Grand et je me repens vers Lui.',
      en: 'I seek forgiveness from Allah the Almighty and turn to Him in repentance.',
    },
    source: { ar: 'صحيح البخاري', fr: 'Sahih al-Bukhari', en: 'Sahih al-Bukhari' },
  },
  {
    id: 'dh8',
    category: 'dua',
    target: 1,
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    translation: {
      ar: 'من أكثر أدعية النبي ﷺ جامعاً لخيري الدنيا والآخرة.',
      fr: 'Seigneur, accorde-nous un bien en ce monde et un bien dans l’au-delà, et préserve-nous du châtiment du Feu.',
      en: 'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
    },
    source: { ar: 'البقرة ٢٠١ · متفق عليه', fr: 'Al-Baqarah 201 · Muttafaq alayh', en: 'Al-Baqarah 201 · Agreed Upon' },
  },
];

export interface LibraryShelfItem {
  id: string;
  audience: 'kids' | 'adults';
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  takeaway: Record<Language, string>;
  targetTab: 'quran' | 'stories' | 'prayers' | 'videos';
}

export const LIBRARY_SHELF_ITEMS: LibraryShelfItem[] = [
  {
    id: 'lib-k1',
    audience: 'kids',
    title: { ar: 'الوضوء والصلاة خطوة بخطوة', fr: 'Prières & Ablutions pas à pas', en: 'Prayer & Wudu Step-by-Step' },
    subtitle: { ar: 'رسوم توضيحية مبسّطة وأدعية قصيرة للصغار.', fr: 'Illustrations simples et courtes invocations.', en: 'Simple visual steps and short invocations for kids.' },
    takeaway: { ar: 'يتعلّم الطفل الطهارة والخشوع بأسلوب محبّب.', fr: 'Apprendre la pureté et la prière avec douceur.', en: 'Builds love and confidence in daily prayer.' },
    targetTab: 'prayers',
  },
  {
    id: 'lib-k2',
    audience: 'kids',
    title: { ar: 'حكايات الأنبياء للصغار', fr: 'Histoires des Prophètes pour enfants', en: 'Prophet Stories for Young Readers' },
    subtitle: { ar: 'قصص هادفة عن الصدق والصبر وبرّ الوالدين.', fr: 'Récits lumineux sur la patience et l’honnêteté.', en: 'Warm moral tales of patience, kindness, and honesty.' },
    takeaway: { ar: 'قيم إيمانية تُغرس بمتعة وقرب من القلب.', fr: 'Des valeurs durables racontées avec simplicité.', en: 'Timeless Islamic values taught with gentle warmth.' },
    targetTab: 'stories',
  },
  {
    id: 'lib-k3',
    audience: 'kids',
    title: { ar: 'أحاديث الأخلاق الحميدة', fr: 'Hadiths des belles manières', en: 'Hadiths on Good Character' },
    subtitle: { ar: 'الابتسامة، الكلمة الطيبة، وإكرام الجار والأهل.', fr: 'Sourire, parole douce et respect des proches.', en: 'Smiling, kind speech, and caring for family.' },
    takeaway: { ar: 'مقاطع قصيرة سهلة الفهم والحفظ.', fr: 'Facile à lire, comprendre et mémoriser.', en: 'Short, memorable lessons for everyday kindness.' },
    targetTab: 'stories',
  },
  {
    id: 'lib-a1',
    audience: 'adults',
    title: { ar: 'المصحف المرتّل والتفسير الميسّر', fr: 'Saint Coran & Tafsir simplifié', en: 'Illuminated Mushaf & Tafsir' },
    subtitle: { ar: '١١٤ سورة كاملة مع التفسير والترجمة والتلاوات.', fr: '114 sourates avec exégèse, traduction et audio.', en: 'All 114 Surahs with tafsir, translations, and audio.' },
    takeaway: { ar: 'مرجع يومي للتدبر والفهم العميق لكتاب الله.', fr: 'Un compagnon quotidien de méditation coranique.', en: 'A serene daily companion for reflection and study.' },
    targetTab: 'quran',
  },
  {
    id: 'lib-a2',
    audience: 'adults',
    title: { ar: 'الكتب السماوية والعقيدة الميسّرة', fr: 'Les Livres Célestes & croyance', en: 'The Heavenly Books & Creed' },
    subtitle: { ar: 'سلسلة معرفية عن الصحف والتوراة والزبور والإنجيل والقرآن.', fr: 'Série éducative sur la révélation divine.', en: 'Educational series exploring divine revelations.' },
    takeaway: { ar: 'ترسيخ الفهم الصحيح للإيمان بالكتب ورسل الله.', fr: 'Une compréhension claire et apaisée des Écritures.', en: 'Clear understanding of faith in all revealed books.' },
    targetTab: 'videos',
  },
  {
    id: 'lib-a3',
    audience: 'adults',
    title: { ar: 'سِيَر الصالحين والعلماء', fr: 'Biographies des Pieux & savants', en: 'Lives of Righteous Scholars' },
    subtitle: { ar: 'مواقف موثّقة من العدل والرحمة وطلب العلم.', fr: 'Modèles vérifiés de sagesse, justice et savoir.', en: 'Verified accounts of mercy, justice, and scholarship.' },
    takeaway: { ar: 'إلهام عملي لبناء حياة متوازنة ونافعة.', fr: 'Une source d’inspiration pour le quotidien.', en: 'Practical inspiration for purposeful living.' },
    targetTab: 'stories',
  },
];

export interface HifzSurahItem {
  number: number;
  nameAr: string;
  nameLatin: string;
  ayahs: number;
  group: 'essential' | 'juz_amma';
}

export const HIFZ_SURAHS: HifzSurahItem[] = [
  { number: 1, nameAr: 'الفاتحة', nameLatin: 'Al-Fatiha', ayahs: 7, group: 'essential' },
  { number: 18, nameAr: 'الكهف', nameLatin: 'Al-Kahf', ayahs: 110, group: 'essential' },
  { number: 36, nameAr: 'يس', nameLatin: 'Ya-Sin', ayahs: 83, group: 'essential' },
  { number: 55, nameAr: 'الرحمن', nameLatin: 'Ar-Rahman', ayahs: 78, group: 'essential' },
  { number: 56, nameAr: 'الواقعة', nameLatin: 'Al-Waqi’ah', ayahs: 96, group: 'essential' },
  { number: 67, nameAr: 'الملك', nameLatin: 'Al-Mulk', ayahs: 30, group: 'essential' },
  { number: 78, nameAr: 'النبأ', nameLatin: 'An-Naba', ayahs: 40, group: 'juz_amma' },
  { number: 87, nameAr: 'الأعلى', nameLatin: 'Al-A’la', ayahs: 19, group: 'juz_amma' },
  { number: 88, nameAr: 'الغاشية', nameLatin: 'Al-Ghashiyah', ayahs: 26, group: 'juz_amma' },
  { number: 89, nameAr: 'الفجر', nameLatin: 'Al-Fajr', ayahs: 30, group: 'juz_amma' },
  { number: 91, nameAr: 'الشمس', nameLatin: 'Ash-Shams', ayahs: 15, group: 'juz_amma' },
  { number: 93, nameAr: 'الضحى', nameLatin: 'Ad-Duha', ayahs: 11, group: 'juz_amma' },
  { number: 94, nameAr: 'الشرح', nameLatin: 'Ash-Sharh', ayahs: 8, group: 'juz_amma' },
  { number: 95, nameAr: 'التين', nameLatin: 'At-Tin', ayahs: 8, group: 'juz_amma' },
  { number: 97, nameAr: 'القدر', nameLatin: 'Al-Qadr', ayahs: 5, group: 'juz_amma' },
  { number: 99, nameAr: 'الزلزلة', nameLatin: 'Az-Zalzalah', ayahs: 8, group: 'juz_amma' },
  { number: 102, nameAr: 'التكاثر', nameLatin: 'At-Takathur', ayahs: 8, group: 'juz_amma' },
  { number: 103, nameAr: 'العصر', nameLatin: 'Al-Asr', ayahs: 3, group: 'juz_amma' },
  { number: 105, nameAr: 'الفيل', nameLatin: 'Al-Fil', ayahs: 5, group: 'juz_amma' },
  { number: 106, nameAr: 'قريش', nameLatin: 'Quraysh', ayahs: 4, group: 'juz_amma' },
  { number: 107, nameAr: 'الماعون', nameLatin: 'Al-Ma’un', ayahs: 7, group: 'juz_amma' },
  { number: 108, nameAr: 'الكوثر', nameLatin: 'Al-Kawthar', ayahs: 3, group: 'juz_amma' },
  { number: 109, nameAr: 'الكافرون', nameLatin: 'Al-Kafirun', ayahs: 6, group: 'juz_amma' },
  { number: 110, nameAr: 'النصر', nameLatin: 'An-Nasr', ayahs: 3, group: 'juz_amma' },
  { number: 111, nameAr: 'المسد', nameLatin: 'Al-Masad', ayahs: 5, group: 'juz_amma' },
  { number: 112, nameAr: 'الإخلاص', nameLatin: 'Al-Ikhlas', ayahs: 4, group: 'juz_amma' },
  { number: 113, nameAr: 'الفلق', nameLatin: 'Al-Falaq', ayahs: 5, group: 'juz_amma' },
  { number: 114, nameAr: 'الناس', nameLatin: 'An-Nas', ayahs: 6, group: 'juz_amma' },
];
