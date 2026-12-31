import { Language } from '../i18n/translations';

export type QuizCategory = 'all' | 'quran' | 'seerah' | 'prayer' | 'prophets';

export interface IslamicQuizQuestion {
  id: string;
  category: Exclude<QuizCategory, 'all'>;
  question: Record<Language, string>;
  options: Record<Language, string[]>;
  correctIndex: number;
  explanation: Record<Language, string>;
}

export const ISLAMIC_QUIZ_QUESTIONS: IslamicQuizQuestion[] = [
  {
    id: 'q1',
    category: 'quran',
    question: {
      ar: 'ما هي أطول سورة في القرآن الكريم؟',
      fr: 'Quelle est la plus longue sourate du Coran ?',
      en: 'Which is the longest Surah in the Holy Quran?',
    },
    options: {
      ar: ['آل عمران', 'البقرة', 'النساء', 'الأنعام'],
      fr: ['Al-Imran', 'Al-Baqarah', 'An-Nisa', 'Al-An’am'],
      en: ['Al-Imran', 'Al-Baqarah', 'An-Nisa', 'Al-An’am'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'سورة البقرة هي أطول سورة في القرآن الكريم وعدد آياتها ٢٨٦ آية.',
      fr: 'La sourate Al-Baqarah compte 286 versets.',
      en: 'Surah Al-Baqarah contains 286 verses.',
    },
  },
  {
    id: 'q2',
    category: 'quran',
    question: {
      ar: 'ما هي السورة التي تُسمّى «قلب القرآن»؟',
      fr: 'Quelle sourate est surnommée « le cœur du Coran » ?',
      en: 'Which Surah is commonly referred to as "the heart of the Quran"?',
    },
    options: {
      ar: ['سورة يس', 'سورة الملك', 'سورة الرحمن', 'سورة الكهف'],
      fr: ['Ya-Sin', 'Al-Mulk', 'Ar-Rahman', 'Al-Kahf'],
      en: ['Ya-Sin', 'Al-Mulk', 'Ar-Rahman', 'Al-Kahf'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'اشتهرت سورة يس بهذا الوصف لما تحويه من معاني التوحيد والبعث والرسالة.',
      fr: 'Ya-Sin est célèbre pour son rappel puissant du monothéisme et de la résurrection.',
      en: 'Surah Ya-Sin is widely cherished for its core message of tawhid and renewal.',
    },
  },
  {
    id: 'q3',
    category: 'quran',
    question: {
      ar: 'كم عدد سور القرآن الكريم؟',
      fr: 'Combien de sourates compte le Coran ?',
      en: 'How many Surahs are in the Holy Quran?',
    },
    options: {
      ar: ['١١٠ سورة', '١١٤ سورة', '١٢٠ سورة', '٩٩ سورة'],
      fr: ['110', '114', '120', '99'],
      en: ['110', '114', '120', '99'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'يضم القرآن الكريم ١١٤ سورة، تبدأ بالفاتحة وتُختم بسورة الناس.',
      fr: 'Le Coran comprend 114 sourates, d’Al-Fatiha à An-Nas.',
      en: 'The Quran has 114 Surahs, opening with Al-Fatiha and closing with An-Nas.',
    },
  },
  {
    id: 'q4',
    category: 'quran',
    question: {
      ar: 'ما هي السورة التي تخلو من البسملة في بدايتها؟',
      fr: 'Quelle sourate ne commence pas par la Basmala ?',
      en: 'Which Surah does not open with the Basmala?',
    },
    options: {
      ar: ['الأنفال', 'التوبة', 'محمد', 'الحجرات'],
      fr: ['Al-Anfal', 'At-Tawbah', 'Muhammad', 'Al-Hujurat'],
      en: ['Al-Anfal', 'At-Tawbah', 'Muhammad', 'Al-Hujurat'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'سورة التوبة هي السورة الوحيدة التي لا تبدأ بالبسملة.',
      fr: 'At-Tawbah est l’unique sourate sans Basmala au début.',
      en: 'Surah At-Tawbah is the only Surah without an opening Basmala.',
    },
  },
  {
    id: 'q5',
    category: 'seerah',
    question: {
      ar: 'في أي غار نزل الوحي لأول مرة على النبي ﷺ؟',
      fr: 'Dans quelle grotte le Prophète ﷺ reçut-il la première révélation ?',
      en: 'In which cave did Prophet Muhammad ﷺ receive the first revelation?',
    },
    options: {
      ar: ['غار ثور', 'غار حراء', 'غار أحد', 'غار سلع'],
      fr: ['Grotte de Thawr', 'Grotte de Hira', 'Mont Uhud', 'Mont Sila'],
      en: ['Cave of Thawr', 'Cave of Hira', 'Mount Uhud', 'Mount Sila'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'نزل أول الوحي في غار حراء بجبل النور قرب مكة المكرمة.',
      fr: 'La révélation débuta dans la grotte de Hira près de La Mecque.',
      en: 'Revelation began in the Cave of Hira on Jabal al-Nour near Makkah.',
    },
  },
  {
    id: 'q6',
    category: 'seerah',
    question: {
      ar: 'من رافق النبي ﷺ في رحلة الهجرة إلى المدينة المنورة؟',
      fr: 'Qui accompagna le Prophète ﷺ lors de l’Hégire ?',
      en: 'Who accompanied Prophet Muhammad ﷺ on the Hijrah to Madinah?',
    },
    options: {
      ar: ['عمر بن الخطاب', 'أبو بكر الصديق', 'عثمان بن عفان', 'علي بن أبي طالب'],
      fr: ['Umar ibn al-Khattab', 'Abu Bakr As-Siddiq', 'Uthman ibn Affan', 'Ali ibn Abi Talib'],
      en: ['Umar ibn al-Khattab', 'Abu Bakr As-Siddiq', 'Uthman ibn Affan', 'Ali ibn Abi Talib'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'رافقه صاحبه أبو بكر الصديق رضي الله عنه طوال رحلة الهجرة المباركة.',
      fr: 'Abu Bakr As-Siddiq accompagna le Prophète ﷺ tout au long du voyage.',
      en: 'Abu Bakr As-Siddiq faithfully accompanied the Prophet ﷺ during the Hijrah.',
    },
  },
  {
    id: 'q7',
    category: 'seerah',
    question: {
      ar: 'ما هي أول قبلة للمسلمين قبل التحول إلى الكعبة؟',
      fr: 'Quelle fut la première Qibla des musulmans ?',
      en: 'What was the first Qibla of Muslims before turning toward the Kaaba?',
    },
    options: {
      ar: ['المسجد النبوي', 'المسجد الأقصى', 'مسجد قباء', 'جبل عرفات'],
      fr: ['La Mosquée du Prophète', 'Al-Aqsa (Jérusalem)', 'Mosquée de Quba', 'Arafat'],
      en: ['The Prophet’s Mosque', 'Al-Aqsa Mosque', 'Quba Mosque', 'Mount Arafat'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'توجّه المسلمون في بداية الصلاة نحو المسجد الأقصى حتى أُمروا بالتوجه إلى الكعبة المشرفة.',
      fr: 'Les musulmans prièrent d’abord vers Al-Aqsa avant le changement vers la Kaaba.',
      en: 'Muslims originally prayed toward Al-Aqsa before receiving the command to face the Kaaba.',
    },
  },
  {
    id: 'q8',
    category: 'seerah',
    question: {
      ar: 'ما هو أول مسجد بُني في الإسلام بعد الهجرة؟',
      fr: 'Quelle est la première mosquée bâtie lors de l’arrivée à Médine ?',
      en: 'Which mosque was the first built upon the Prophet’s arrival in Madinah?',
    },
    options: {
      ar: ['مسجد قباء', 'مسجد القبلتين', 'مسجد الغمامة', 'المسجد الحرام'],
      fr: ['Mosquée de Quba', 'Al-Qiblatayn', 'Al-Ghamama', 'Al-Haram'],
      en: ['Quba Mosque', 'Al-Qiblatayn', 'Al-Ghamama', 'Al-Haram'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'أسس النبي ﷺ مسجد قباء فور وصوله إلى مشارف المدينة المنورة.',
      fr: 'La mosquée de Quba fut fondée dès l’arrivée aux portes de Médine.',
      en: 'Quba Mosque was founded right on the outskirts of Madinah upon arrival.',
    },
  },
  {
    id: 'q9',
    category: 'prayer',
    question: {
      ar: 'كم عدد ركعات صلاة المغرب المفروضة؟',
      fr: 'Combien de raka’at compte la prière obligatoire du Maghrib ?',
      en: 'How many obligatory raka’at are in the Maghrib prayer?',
    },
    options: {
      ar: ['ركعتان', 'ثلاث ركعات', 'أربع ركعات', 'خمس ركعات'],
      fr: ['2', '3', '4', '5'],
      en: ['2', '3', '4', '5'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'صلاة المغرب المفروضة ثلاث ركعات، الجهر في الأوليين والسر في الثالثة.',
      fr: 'Maghrib comprend trois raka’at obligatoires.',
      en: 'Maghrib consists of three obligatory units (raka’at).',
    },
  },
  {
    id: 'q10',
    category: 'prayer',
    question: {
      ar: 'ما هي السورة التي لا تصح الصلاة بدون قراءتها في كل ركعة؟',
      fr: 'Quelle sourate est indispensable dans chaque rak’ah de la prière ?',
      en: 'Which Surah is recited in every rak’ah of prayer?',
    },
    options: {
      ar: ['الإخلاص', 'الفاتحة', 'العصر', 'الكوثر'],
      fr: ['Al-Ikhlas', 'Al-Fatiha', 'Al-Asr', 'Al-Kawthar'],
      en: ['Al-Ikhlas', 'Al-Fatiha', 'Al-Asr', 'Al-Kawthar'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'قال النبي ﷺ: «لا صلاة لمن لم يقرأ بفاتحة الكتاب» (متفق عليه).',
      fr: 'La récitation d’Al-Fatiha est un pilier de chaque rak’ah.',
      en: 'Reciting Al-Fatiha is a pillar of the prayer (Sahih al-Bukhari & Muslim).',
    },
  },
  {
    id: 'q11',
    category: 'prayer',
    question: {
      ar: 'ماذا نقول أثناء السجود؟',
      fr: 'Que dit-on pendant la prosternation (sujud) ?',
      en: 'What phrase is traditionally recited in prostration (sujud)?',
    },
    options: {
      ar: ['سبحان ربي العظيم', 'سبحان ربي الأعلى', 'سمع الله لمن حمده', 'الله أكبر'],
      fr: ['Subhana Rabbiyal-Azim', 'Subhana Rabbiyal-A’la', 'Sami’ Allahu liman hamidah', 'Allahu Akbar'],
      en: ['Subhana Rabbiyal-Azim', 'Subhana Rabbiyal-A’la', 'Sami’ Allahu liman hamidah', 'Allahu Akbar'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'في السجود نقول «سبحان ربي الأعلى» ثلاث مرات أو أكثر.',
      fr: 'En sujud, on dit « Subhana Rabbiyal-A’la » (Gloire à mon Seigneur le Très-Haut).',
      en: 'In sujud, believers say "Subhana Rabbiyal-A’la" (Glory be to my Lord, the Most High).',
    },
  },
  {
    id: 'q12',
    category: 'prophets',
    question: {
      ar: 'من هو النبي الذي بنى السفينة بأمر الله؟',
      fr: 'Quel prophète construisit l’arche sur ordre d’Allah ?',
      en: 'Which prophet built the Ark by Allah’s command?',
    },
    options: {
      ar: ['إبراهيم عليه السلام', 'نوح عليه السلام', 'موسى عليه السلام', 'صالح عليه السلام'],
      fr: ['Ibrahim', 'Nuh (Noé)', 'Musa (Moïse)', 'Salih'],
      en: ['Ibrahim', 'Nuh (Noah)', 'Musa (Moses)', 'Salih'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'بنى نبي الله نوح عليه السلام السفينة طاعةً لله فنجاه الله ومن آمن معه.',
      fr: 'Nuh (Noé) construisit l’arche et fut sauvé avec les croyants.',
      en: 'Prophet Nuh (Noah) built the Ark and Allah saved him and the believers.',
    },
  },
  {
    id: 'q13',
    category: 'prophets',
    question: {
      ar: 'من هو النبي الملقب بـ «خليل الله»؟',
      fr: 'Quel prophète est surnommé « Khalilullah » (l’ami intime d’Allah) ?',
      en: 'Which prophet is honored with the title "Khalilullah" (close friend of Allah)?',
    },
    options: {
      ar: ['يوسف عليه السلام', 'إبراهيم عليه السلام', 'داود عليه السلام', 'يونس عليه السلام'],
      fr: ['Yusuf', 'Ibrahim (Abraham)', 'Dawud', 'Yunus'],
      en: ['Yusuf', 'Ibrahim (Abraham)', 'Dawud', 'Yunus'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'قال الله تعالى: ﴿وَاتَّخَذَ اللَّهُ إِبْرَاهِيمَ خَلِيلًا﴾ (النساء: ١٢٥).',
      fr: 'Allah a pris Ibrahim comme ami intime (Sourate An-Nisa : 125).',
      en: 'The Quran honors Ibrahim as Khalilullah in Surah An-Nisa (4:125).',
    },
  },
  {
    id: 'q14',
    category: 'prophets',
    question: {
      ar: 'من هو النبي الذي أُنزل عليه الزبور؟',
      fr: 'À quel prophète le Zabur (les Psaumes) fut-il révélé ?',
      en: 'To which prophet was the Zabur (Psalms) revealed?',
    },
    options: {
      ar: ['عيسى عليه السلام', 'موسى عليه السلام', 'داود عليه السلام', 'سليمان عليه السلام'],
      fr: ['Isa (Jésus)', 'Musa (Moïse)', 'Dawud (David)', 'Sulayman'],
      en: ['Isa (Jesus)', 'Musa (Moses)', 'Dawud (David)', 'Sulayman'],
    },
    correctIndex: 2,
    explanation: {
      ar: 'قال الله تعالى: ﴿وَآتَيْنَا دَاوُودَ زَبُورًا﴾ (الإسراء: ٥٥).',
      fr: '« Et Nous avons donné à Dawud le Zabur » (Sourate Al-Isra : 55).',
      en: '"And to Dawud We gave the Zabur" (Surah Al-Isra 17:55).',
    },
  },
  {
    id: 'q15',
    category: 'prophets',
    question: {
      ar: 'ما هو الدعاء الذي دعا به يونس عليه السلام في بطن الحوت؟',
      fr: 'Quelle invocation Yunus prononça-t-il dans le ventre de la baleine ?',
      en: 'Which supplication did Prophet Yunus make inside the belly of the whale?',
    },
    options: {
      ar: [
        'رب اشرح لي صدري',
        'لا إله إلا أنت سبحانك إني كنت من الظالمين',
        'رب زدني علماً',
        'رب اغفر لي ولوالدي',
      ],
      fr: [
        'Rabbi ishrah li sadri',
        'La ilaha illa Anta Subhanaka inni kuntu minaz-zalimin',
        'Rabbi zidni ilma',
        'Rabbi ighfir li',
      ],
      en: [
        'Rabbi ishrah li sadri',
        'La ilaha illa Anta Subhanaka inni kuntu minaz-zalimin',
        'Rabbi zidni ilma',
        'Rabbi ighfir li',
      ],
    },
    correctIndex: 1,
    explanation: {
      ar: 'هذه الآية الكريمة من سورة الأنبياء (٨٧)، وقد استجاب الله بها ليونس ونجّاه من الغم.',
      fr: 'Verset de la sourate Al-Anbiya (87), célèbre invocation de soulagement.',
      en: 'From Surah Al-Anbiya (21:87), a beloved supplication for relief in distress.',
    },
  },
];

export interface MatchingPair {
  id: string;
  term: Record<Language, string>;
  match: Record<Language, string>;
}

export const ISLAMIC_MATCHING_PAIRS: MatchingPair[] = [
  {
    id: 'm1',
    term: { ar: 'موسى عليه السلام', fr: 'Musa', en: 'Musa' },
    match: { ar: 'التوراة', fr: 'La Torah', en: 'The Torah' },
  },
  {
    id: 'm2',
    term: { ar: 'داود عليه السلام', fr: 'Dawud', en: 'Dawud' },
    match: { ar: 'الزبور', fr: 'Le Zabur', en: 'The Zabur' },
  },
  {
    id: 'm3',
    term: { ar: 'عيسى عليه السلام', fr: 'Isa', en: 'Isa' },
    match: { ar: 'الإنجيل', fr: "L'Évangile", en: 'The Injil' },
  },
  {
    id: 'm4',
    term: { ar: 'محمد ﷺ', fr: 'Muhammad ﷺ', en: 'Muhammad ﷺ' },
    match: { ar: 'القرآن الكريم', fr: 'Le Saint Coran', en: 'The Holy Quran' },
  },
  {
    id: 'm5',
    term: { ar: 'غار حراء', fr: 'Grotte de Hira', en: 'Cave of Hira' },
    match: { ar: 'بدء الوحي', fr: 'Première révélation', en: 'First revelation' },
  },
  {
    id: 'm6',
    term: { ar: 'الفاتحة', fr: 'Al-Fatiha', en: 'Al-Fatiha' },
    match: { ar: 'السبع المثاني', fr: 'Les sept versets répétés', en: 'The Seven Oft-Repeated' },
  },
];
