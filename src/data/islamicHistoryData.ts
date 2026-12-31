import { Language } from '../i18n/translations';

export type HistoryEraGroup =
  | 'prophetic'
  | 'rashidun'
  | 'umayyad_abbasid'
  | 'andalus_maghreb'
  | 'ayyubid_ottoman';

export interface IslamicHistoryEra {
  id: string;
  group: HistoryEraGroup;
  title: Record<Language, string>;
  period: Record<Language, string>;
  capital: Record<Language, string>;
  summary: Record<Language, string>;
  highlights: Record<Language, string[]>;
  turningPoint: Record<Language, string>;
}

export interface IslamicLeader {
  id: string;
  group: HistoryEraGroup;
  name: Record<Language, string>;
  epithet: Record<Language, string>;
  lifespan: Record<Language, string>;
  role: Record<Language, string>;
  region: Record<Language, string>;
  summary: Record<Language, string>;
  achievements: Record<Language, string[]>;
  legacyQuote: Record<Language, string>;
}

export interface IslamicBattle {
  id: string;
  group: 'prophetic' | 'early_conquests' | 'decisive_eras';
  name: Record<Language, string>;
  yearHijri: string;
  yearGregorian: string;
  location: Record<Language, string>;
  commanders: Record<Language, string>;
  sides: Record<Language, string>;
  background: Record<Language, string>;
  outcome: Record<Language, string>;
  lesson: Record<Language, string>;
  isPeacefulEntry?: boolean;
}

export interface HistoryQuizQuestion {
  id: string;
  question: Record<Language, string>;
  options: Record<Language, string[]>;
  correctIndex: number;
  explanation: Record<Language, string>;
}

export const ISLAMIC_HISTORY_ERAS: IslamicHistoryEra[] = [
  {
    id: 'era-prophetic',
    group: 'prophetic',
    title: {
      ar: 'العصر النبوي وتأسيس دولة المدينة',
      fr: 'Époque prophétique et État de Médine',
      en: 'Prophetic Era & Founding of Madinah',
    },
    period: { ar: '1 – 11 هـ · 622 – 632 م', fr: '1 – 11 H · 622 – 632', en: '1 – 11 AH · 622 – 632 CE' },
    capital: { ar: 'المدينة المنورة', fr: 'Médine', en: 'Madinah' },
    summary: {
      ar: 'بدأ التاريخ الهجري بهجرة النبي ﷺ إلى المدينة المنورة، حيث أرسى دعائم دولة العدل والمؤاخاة ووثيقة المدينة التي نظّمت العيش المشترك بين مكونات المجتمع.',
      fr: 'L’Hégire marque la fondation à Médine d’une société fondée sur la fraternité, la justice et la Charte de Médine.',
      en: 'The Hijrah initiated a community in Madinah anchored in brotherhood, justice, and the Constitution of Madinah.',
    },
    highlights: {
      ar: [
        'بناء المسجد النبوي والمؤاخاة بين المهاجرين والأنصار.',
        'وضع وثيقة المدينة لتنظيم الحقوق والواجبات وحماية الجوار.',
        'إتمام فتح مكة سلماً والعفو العام وحجة الوداع.',
      ],
      fr: [
        'Construction de la Mosquée du Prophète et fraternité des croyants.',
        'Rédaction de la Constitution de Médine garantissant les droits communs.',
        'Entrée pacifique à La Mecque, pardon général et Pèlerinage d’adieu.',
      ],
      en: [
        'Building the Prophet’s Mosque and pairing Muhajirun with Ansar.',
        'Drafting the Constitution of Madinah establishing mutual civic duties.',
        'Peaceful entry into Makkah, general amnesty, and the Farewell Pilgrimage.',
      ],
    },
    turningPoint: {
      ar: 'صلح الحديبية (6 هـ) وفتح مكة (8 هـ) اللذان رسّخا السلام وانتشار الإسلام في جزيرة العرب.',
      fr: 'Le traité d’Al-Hudaybiyyah (6 H) et la prise pacifique de La Mecque (8 H).',
      en: 'The Treaty of Hudaybiyyah (6 AH) and peaceful entry into Makkah (8 AH).',
    },
  },
  {
    id: 'era-rashidun',
    group: 'rashidun',
    title: {
      ar: 'عصر الخلافة الراشدة',
      fr: 'Califat des Bien-Guidés (Rachidoun)',
      en: 'The Rashidun Caliphate',
    },
    period: { ar: '11 – 40 هـ · 632 – 661 م', fr: '11 – 40 H · 632 – 661', en: '11 – 40 AH · 632 – 661 CE' },
    capital: { ar: 'المدينة المنورة ثم الكوفة', fr: 'Médine puis Koufa', en: 'Madinah, then Kufa' },
    summary: {
      ar: 'مرحلة الشورى والعدل وجمع القرآن الكريم وتأسيس الدواوين والنظام القضائي، مع اتساع الإسلام إلى الشام ومصر والعراق وبلاد فارس.',
      fr: 'Époque de consultation, de justice, de compilation du Coran et de mise en place d’une administration équitable.',
      en: 'An era of consultation, equitable governance, compilation of the Quran, and rapid growth across the Levant, Egypt, Iraq, and Persia.',
    },
    highlights: {
      ar: [
        'جمع القرآن الكريم في عهد أبي بكر ونسخ المصاحف في عهد عثمان.',
        'إنشاء الدواوين، بيت المال، والتقويم الهجري في عهد عمر بن الخطاب.',
        'امتداد العدالة وحماية أهل الذمة ودور العبادة في الأمصار الجديدة.',
      ],
      fr: [
        'Compilation du Coran sous Abou Bakr et diffusion officielle sous Othmane.',
        'Création des registres publics, du Trésor et du calendrier hégirien sous Omar.',
        'Protection des communautés locales et organisation de la justice.',
      ],
      en: [
        'Compilation of the Quran under Abu Bakr and standardization under Uthman.',
        'Establishing public registries, the treasury, and the Hijri calendar under Umar.',
        'Legal protections for diverse communities and civic institutions.',
      ],
    },
    turningPoint: {
      ar: 'انتصارا اليرموك والقادسية (15 هـ) اللذان فتحا أبواب الشام والعراق أمام الحضارة الإسلامية.',
      fr: 'Les batailles de Yarmouk et Qadisiyyah (15 H) ouvrant le Levant et l’Irak.',
      en: 'Yarmouk and Qadisiyyah (15 AH), opening the Levant and Iraq to Islamic civilization.',
    },
  },
  {
    id: 'era-umayyad',
    group: 'umayyad_abbasid',
    title: {
      ar: 'الدولة الأموية وتوحيد الإدارة',
      fr: 'Dynastie omeyyade',
      en: 'The Umayyad Caliphate',
    },
    period: { ar: '41 – 132 هـ · 661 – 750 م', fr: '41 – 132 H · 661 – 750', en: '41 – 132 AH · 661 – 750 CE' },
    capital: { ar: 'دمشق', fr: 'Damas', en: 'Damascus' },
    summary: {
      ar: 'امتدت الدولة من حدود الصين شرقاً إلى الأندلس والمغرب غرباً، وتعريب الدواوين وسكّ العملة الإسلامية الموحّدة وازدهار العمارة كقبة الصخرة والجامع الأموي.',
      fr: 'Expansion de l’Atlantique à l’Indus, arabisation de l’administration, monnaie propre et chefs-d’œuvre architecturaux.',
      en: 'Stretching from Spain to Central Asia, marked by administrative Arabization, unified coinage, and landmarks like the Dome of the Rock.',
    },
    highlights: {
      ar: [
        'تعريب الدواوين وسكّ الدينار الإسلامي في عهد عبد الملك بن مروان.',
        'بناء قبة الصخرة والمسجد الأموي الكبير بدمشق.',
        'وصول الإسلام إلى المغرب والأندلس وبلاد ما وراء النهر والسند.',
      ],
      fr: [
        'Arabisation des bureaux publics et frappe du dinar islamique.',
        'Édification du Dôme du Rocher et de la Grande Mosquée des Omeyyades.',
        'Arrivée de l’islam au Maghreb, en Al-Andalous et en Asie centrale.',
      ],
      en: [
        'Unified Arabic administration and issuance of the Islamic gold dinar.',
        'Construction of the Dome of the Rock and the Umayyad Mosque of Damascus.',
        'Spread of Islam into North Africa, Iberia, Central Asia, and Sindh.',
      ],
    },
    turningPoint: {
      ar: 'فتح الأندلس (92 هـ / 711 م) وتأسيس جسر حضاري بين الشرق وأوروبا.',
      fr: 'L’entrée en Al-Andalous (711) créant un pont culturel vers l’Europe.',
      en: 'Entering Iberia in 711 CE, bridging Mediterranean knowledge traditions.',
    },
  },
  {
    id: 'era-abbasid',
    group: 'umayyad_abbasid',
    title: {
      ar: 'الدولة العباسية والعصر الذهبي للعلوم',
      fr: 'Califat abbasside et Âge d’or',
      en: 'The Abbasid Golden Age',
    },
    period: { ar: '132 – 656 هـ · 750 – 1258 م', fr: '132 – 656 H · 750 – 1258', en: '132 – 656 AH · 750 – 1258 CE' },
    capital: { ar: 'بغداد', fr: 'Bagdad', en: 'Baghdad' },
    summary: {
      ar: 'ازدهرت بغداد كمنارة للعلم العالمي؛ فأنشئ بيت الحكمة وترجمت العلوم وطُوّرت الجبر والبصريات والطب والفلك والفقه الإسلامي وتدوين كتب السنة.',
      fr: 'Bagdad rayonna par la Maison de la Sagesse, les mathématiques, la médecine, l’optique et la codification du hadith.',
      en: 'Baghdad shone as a global center of learning with the House of Wisdom, algebra, optics, medicine, astronomy, and hadith scholarship.',
    },
    highlights: {
      ar: [
        'تأسيس بيت الحكمة في عهد هارون الرشيد والمأمون.',
        'تدوين الصحاح والمذاهب الفقهية وبروز الخوارزمي وابن سينا وابن الهيثم.',
        'انطلاق شبكة المستشفيات (البيمارستانات) والمكتبات العامة.',
      ],
      fr: [
        'Fondation de la Maison de la Sagesse à Bagdad.',
        'Compilation des recueils authentiques et œuvres d’Al-Khwarizmi et Ibn Sina.',
        'Développement des hôpitaux publics et des bibliothèques.',
      ],
      en: [
        'Founding the House of Wisdom under Harun al-Rashid and al-Ma’mun.',
        'Preservation of prophetic traditions and breakthroughs by al-Khwarizmi and Ibn Sina.',
        'Public hospitals (bimaristans), observatories, and libraries.',
      ],
    },
    turningPoint: {
      ar: 'صدّ هجمات المغول لاحقاً في عين جالوت (658 هـ) بعد سقوط بغداد، فاستمرت الحضارة الإسلامية في القاهرة ودمشق.',
      fr: 'Après 1258, la victoire d’Ayn Jalut (1260) préserva le cœur culturel islamique.',
      en: 'After Baghdad fell in 1258, Ayn Jalut (1260) preserved the heartlands of learning.',
    },
  },
  {
    id: 'era-andalus-maghreb',
    group: 'andalus_maghreb',
    title: {
      ar: 'الأندلس ودول المغرب الإسلامي',
      fr: 'Al-Andalous et le Maghreb islamique',
      en: 'Al-Andalus & the Islamic Maghreb',
    },
    period: { ar: '92 – 897 هـ · 711 – 1492 م', fr: '92 – 897 H · 711 – 1492', en: '92 – 897 AH · 711 – 1492 CE' },
    capital: { ar: 'قرطبة · فاس · مراكش · غرناطة', fr: 'Cordoue · Fès · Marrakech · Grenade', en: 'Cordoba · Fez · Marrakesh · Granada' },
    summary: {
      ar: 'أنتجت الأندلس والمغرب حضارة مشرقة جمعت بين العلوم والطب والهندسة والعمارة؛ من جامع قرطبة وقصر الحمراء إلى جامعة القرويين في فاس.',
      fr: 'Une civilisation rayonnante unissant science, architecture et tolérance intellectuelle entre Cordoue, Fès et Grenade.',
      en: 'A flourishing civilization uniting science, architecture, and libraries across Cordoba, Fez, Marrakesh, and Granada.',
    },
    highlights: {
      ar: [
        'تأسيس جامعة القرويين بفاس عام 859 م (أقدم جامعة مستمرة في العالم).',
        'تألق قرطبة بعشرات المكتبات والمدارس والمستشفيات في القرن العاشر.',
        'وحدة المغرب والأندلس في عهد المرابطين والموحدين.',
      ],
      fr: [
        'Fondation de l’université Al-Qarawiyyin à Fès en 859.',
        'Rayonnement scientifique de Cordoue et de l’Alhambra de Grenade.',
        'Unité du Maghreb et d’Al-Andalous sous les Almoravides et Almohades.',
      ],
      en: [
        'Founding of Al-Qarawiyyin University in Fez in 859 CE.',
        'Scholarly flourishing of Cordoba and the Alhambra of Granada.',
        'Unity across the Maghreb and Al-Andalus under the Almoravids and Almohads.',
      ],
    },
    turningPoint: {
      ar: 'معركة الزلاقة (479 هـ / 1086 م) بقيادة يوسف بن تاشفين التي مدّت عمر الأندلس أربعة قرون.',
      fr: 'La victoire de Zallaqa (1086) prolongeant la présence andalouse de quatre siècles.',
      en: 'The victory at Zallaqa (1086 CE) preserving Al-Andalus for four more centuries.',
    },
  },
  {
    id: 'era-ayyubid-mamluk',
    group: 'ayyubid_ottoman',
    title: {
      ar: 'الدولة الأيوبية وعصر المماليك',
      fr: 'Époques ayyoubide et mamelouke',
      en: 'Ayyubid & Mamluk Eras',
    },
    period: { ar: '569 – 922 هـ · 1174 – 1517 م', fr: '569 – 922 H · 1174 – 1517', en: '569 – 922 AH · 1174 – 1517 CE' },
    capital: { ar: 'القاهرة ودمشق', fr: 'Le Caire et Damas', en: 'Cairo & Damascus' },
    summary: {
      ar: 'وحّد الأيوبيون مصر والشام لتحرير القدس واستردادها بالعدل والرحمة، ثم حمل المماليك راية الدفاع عن بلاد الإسلام ووقفوا أمام الزحف المغولي.',
      fr: 'Les Ayyoubides unifièrent Égypte et Levant pour libérer Jérusalem ; les Mamelouks stoppèrent l’avancée mongole.',
      en: 'The Ayyubids united Egypt and Syria to recover Jerusalem with chivalry, while the Mamluks halted the Mongol advance.',
    },
    highlights: {
      ar: [
        'تحرير القدس سنة 583 هـ بعد معركة حطين على يد صلاح الدين الأيوبي.',
        'الانتصار الحاسم في عين جالوت (658 هـ) بقيادة سيف الدين قطز والظاهر بيبرس.',
        'بناء المدارس والمساجد والمستشفيات الكبرى في القاهرة ودمشق والقدس.',
      ],
      fr: [
        'Libération de Jérusalem en 1187 après Hattin par Saladin.',
        'Victoire décisive d’Ayn Jalut (1260) menée par Qutuz et Baybars.',
        'Essor architectural au Caire, à Damas et à Jérusalem.',
      ],
      en: [
        'Recovery of Jerusalem in 1187 after Hattin under Salah al-Din.',
        'Decisive stand at Ayn Jalut (1260) led by Qutuz and Baybars.',
        'Monumental schools, mosques, and hospitals across Cairo and Damascus.',
      ],
    },
    turningPoint: {
      ar: 'حطين (583 هـ) وعين جالوت (658 هـ): محطتان أعادتا التوازن والحماية لقلب العالم الإسلامي.',
      fr: 'Hattin (1187) et Ayn Jalut (1260), tournants majeurs de la sauvegarde du Levant.',
      en: 'Hattin (1187) and Ayn Jalut (1260) reshaped the balance of the medieval world.',
    },
  },
  {
    id: 'era-ottoman',
    group: 'ayyubid_ottoman',
    title: {
      ar: 'الدولة العثمانية',
      fr: 'Empire ottoman',
      en: 'The Ottoman Era',
    },
    period: { ar: '699 – 1342 هـ · 1299 – 1924 م', fr: '699 – 1342 H · 1299 – 1924', en: '699 – 1342 AH · 1299 – 1924 CE' },
    capital: { ar: 'بورصة · أدرنة · إسطنبول', fr: 'Bursa · Edirne · Istanbul', en: 'Bursa · Edirne · Istanbul' },
    summary: {
      ar: 'امتدت لأكثر من ستة قرون وشملت شرق أوروبا والشرق الأوسط وشمال أفريقيا، وتميّزت بالتنظيم المؤسسي والعمارة الفريدة ورعاية الحرمين الشريفين.',
      fr: 'Un État de six siècles entre Europe, Moyen-Orient et Afrique du Nord, célèbre pour son architecture et son administration.',
      en: 'Spanning six centuries across southeastern Europe, the Middle East, and North Africa with iconic architecture and stewardship of the Two Holy Mosques.',
    },
    highlights: {
      ar: [
        'فتح القسطنطينية (857 هـ / 1453 م) على يد السلطان محمد الفاتح.',
        'إنجازات معمارية خالدة للمعماري سنان كجامع السليمانية.',
        'تنظيم القوانين والتعايش الديني عبر نظام الطوائف في عهد سليمان القانوني.',
      ],
      fr: [
        'Prise de Constantinople en 1453 par le sultan Mehmed II.',
        'Chefs-d’œuvre architecturaux de Sinan tels que la mosquée Süleymaniye.',
        'Codification juridique et stabilité administrative au XVIe siècle.',
      ],
      en: [
        'Conquest of Constantinople in 1453 under Sultan Mehmed II.',
        'Architectural masterpieces by Mimar Sinan including the Suleymaniye Mosque.',
        'Legal codification and multicultural administration under Suleiman.',
      ],
    },
    turningPoint: {
      ar: 'تحويل إسطنبول عام 1453 م إلى عاصمة تجمع بين آسيا وأوروبا.',
      fr: 'Istanbul devient en 1453 un carrefour impérial entre Asie et Europe.',
      en: 'Istanbul becoming a crossroads capital uniting Asia and Europe in 1453.',
    },
  },
];

export const ISLAMIC_LEADERS: IslamicLeader[] = [
  {
    id: 'abu-bakr',
    group: 'rashidun',
    name: { ar: 'أبو بكر الصديق', fr: 'Abou Bakr As-Siddiq', en: 'Abu Bakr al-Siddiq' },
    epithet: { ar: 'أول الخلفاء الراشدين', fr: 'Premier Calife bien-guidé', en: 'First Rashidun Caliph' },
    lifespan: { ar: '50 ق.هـ – 13 هـ', fr: '573 – 634', en: '573 – 634 CE' },
    role: { ar: 'خليفة رسول الله ﷺ', fr: 'Successeur du Prophète ﷺ', en: 'Caliph & Statesman' },
    region: { ar: 'المدينة المنورة', fr: 'Médine', en: 'Madinah' },
    summary: {
      ar: 'صاحب النبي ﷺ في الهجرة ورفيقه الأول، حفظ وحدة الأمة بعد وفاة النبي ﷺ وأمر بجمع القرآن الكريم حفاظاً عليه من الضياع.',
      fr: 'Compagnon fidèle de l’Hégire, il préserva l’unité de la communauté et ordonna la première compilation du Coran.',
      en: 'Closest companion during the Hijrah who safeguarded community unity and initiated the compilation of the Quran.',
    },
    achievements: {
      ar: [
        'تثبيت وحدة الدولة وتنظيم الوصايا الأخلاقية الصارمة للجيوش.',
        'المبادرة لجمع القرآن الكريم كاملاً بين دفتين.',
        'ترسيخ مبدأ المساءلة والطاعة في المعروف.',
      ],
      fr: [
        'Maintien de l’unité et règles éthiques strictes pour les armées.',
        'Première compilation intégrale du texte coranique.',
        'Instauration de la responsabilité du dirigeant.',
      ],
      en: [
        'Preserved unity and issued strict ethical codes of conduct for troops.',
        'Commissioned the first complete written compilation of the Quran.',
        'Modeled public accountability from his first address.',
      ],
    },
    legacyQuote: {
      ar: '«أطيعوني ما أطعت الله ورسوله، فإذا عصيت الله ورسوله فلا طاعة لي عليكم.»',
      fr: '« Obéissez-moi tant que j’obéis à Dieu et à Son Messager. »',
      en: '“Obey me so long as I obey God and His Messenger.”',
    },
  },
  {
    id: 'umar',
    group: 'rashidun',
    name: { ar: 'عمر بن الخطاب', fr: 'Omar ibn Al-Khattab', en: 'Umar ibn al-Khattab' },
    epithet: { ar: 'الفاروق', fr: 'Al-Farouq (Le Juste)', en: 'Al-Faruq (The Just)' },
    lifespan: { ar: '40 ق.هـ – 23 هـ', fr: '584 – 644', en: '584 – 644 CE' },
    role: { ar: 'ثاني الخلفاء الراشدين', fr: 'Deuxième Calife bien-guidé', en: 'Second Rashidun Caliph' },
    region: { ar: 'الجزيرة · الشام · العراق · مصر', fr: 'Arabie · Levant · Irak · Égypte', en: 'Arabia · Levant · Iraq · Egypt' },
    summary: {
      ar: 'مضرب المثل في العدل والتواضع والإدارة الحكيمة؛ أسّس مؤسسات الدولة الإسلامية الكبرى وأعطى العهدة العمرية لحماية أهل القدس.',
      fr: 'Symbole de justice et de simplicité, bâtisseur de l’administration et signataire du Pacte d’Omar protégeant Jérusalem.',
      en: 'Renowned for justice and modesty; built state institutions and guaranteed the safety of Jerusalem’s residents.',
    },
    achievements: {
      ar: [
        'إنشاء الدواوين وبيت المال والبريد والتقويم الهجري.',
        'كتابة العهدة العمرية عند تسلّم القدس سلماً.',
        'إرساء قضاء مستقل ورعاية الفقراء والمسنّين من جميع الأديان.',
      ],
      fr: [
        'Création des ministères, du Trésor public et du calendrier hégirien.',
        'Garantie de paix et de liberté religieuse à Jérusalem.',
        'Indépendance judiciaire et soutien aux plus vulnérables.',
      ],
      en: [
        'Established public ministries, treasury, and the Hijri calendar.',
        'Issued the Covenant of Umar assuring civic protection in Jerusalem.',
        'Strengthened judicial independence and welfare for all citizens.',
      ],
    },
    legacyQuote: {
      ar: '«متى استعبدتم الناس وقد ولدتهم أمهاتهم أحراراً!»',
      fr: '« Comment asservir des hommes alors que leurs mères les ont mis au monde libres ? »',
      en: '“Since when have you enslaved people whom their mothers bore free?”',
    },
  },
  {
    id: 'uthman',
    group: 'rashidun',
    name: { ar: 'عثمان بن عفان', fr: 'Othmane ibn Affane', en: 'Uthman ibn Affan' },
    epithet: { ar: 'ذو النورين', fr: 'Dhou-n-Nourayn', en: 'Dhu al-Nurayn' },
    lifespan: { ar: '47 ق.هـ – 35 هـ', fr: '576 – 656', en: '576 – 656 CE' },
    role: { ar: 'ثالث الخلفاء الراشدين', fr: 'Troisième Calife bien-guidé', en: 'Third Rashidun Caliph' },
    region: { ar: 'المدينة المنورة · الأمصار', fr: 'Médine & Provinces', en: 'Madinah & Provinces' },
    summary: {
      ar: 'عُرف بالكرم والحياء، ووُفّق لنسخ المصحف الشريف في نسخة موحّدة وإرسالها للأمصار، وتأسيس أول أسطول بحري إسلامي.',
      fr: 'Célèbre pour sa générosité, il unifia la copie officielle du Coran et dota l’État de sa première flotte maritime.',
      en: 'Famed for generosity; standardized the written mushaf across all provinces and commissioned the first naval fleet.',
    },
    achievements: {
      ar: [
        'توحيد نسخ المصحف الإمام وإرسالها إلى الحواضر الإسلامية.',
        'تأسيس أول أسطول بحري لحماية السواحل الإسلامية.',
        'توسعة المسجد النبوي والمسجد الحرام.',
      ],
      fr: [
        'Standardisation et diffusion officielle du Coran.',
        'Création de la première marine islamique.',
        'Agrandissement des mosquées de La Mecque et Médine.',
      ],
      en: [
        'Standardized the Quranic codex across the growing world.',
        'Built the first Mediterranean naval fleet.',
        'Expanded the sacred mosques of Makkah and Madinah.',
      ],
    },
    legacyQuote: {
      ar: '«ما تغنّيت ولا تمنّيت، ولا مسستُ يميني بعورتي منذ بايعتُ بها رسول الله ﷺ.»',
      fr: '« La retenue et la générosité élèvent le cœur du croyant. »',
      en: 'Remembered for humility, generosity, and safeguarding the Quranic text.',
    },
  },
  {
    id: 'ali',
    group: 'rashidun',
    name: { ar: 'علي بن أبي طالب', fr: 'Ali ibn Abi Talib', en: 'Ali ibn Abi Talib' },
    epithet: { ar: 'باب مدينة العلم', fr: 'Quatrième Calife bien-guidé', en: 'Fourth Rashidun Caliph' },
    lifespan: { ar: '23 ق.هـ – 40 هـ', fr: '600 – 661', en: '600 – 661 CE' },
    role: { ar: 'رابع الخلفاء الراشدين', fr: 'Calife et savant éminent', en: 'Caliph, Jurist & Orator' },
    region: { ar: 'المدينة · الكوفة', fr: 'Médine · Koufa', en: 'Madinah · Kufa' },
    summary: {
      ar: 'ابن عم النبي ﷺ وزوج فاطمة الزهراء، اشتهر بالشجاعة النادرة والبلاغة والحكمة والقضاء العادل والزهد في الدنيا.',
      fr: 'Cousin du Prophète ﷺ, reconnu pour son courage, son éloquence, sa sagesse juridique et son détachement matériel.',
      en: 'Renowned for courage, unmatched eloquence, deep legal insight, and humble stewardship of public trust.',
    },
    achievements: {
      ar: [
        'وضع أسس علم النحو العربي بتوجيه أبي الأسود الدؤلي.',
        'رسالة عهده لمالك الأشتر في فن الحكم والعدل وحقوق الرعية.',
        'مواقف قضائية خالدة في المساواة أمام القانون.',
      ],
      fr: [
        'Impulsion aux bases de la grammaire arabe.',
        'Lettre à Malik al-Ashtar, modèle classique de bonne gouvernance.',
        'Attachement exemplaire à l’égalité devant la loi.',
      ],
      en: [
        'Initiated early Arabic grammatical preservation through Abu al-Aswad al-Du’ali.',
        'Composed enduring counsel on fair governance and citizen rights.',
        'Exemplified equality before the judiciary.',
      ],
    },
    legacyQuote: {
      ar: '«الناس صنفان: إما أخٌ لك في الدين، وإما نظيرٌ لك في الخلق.»',
      fr: '« Les hommes sont de deux sortes : ton frère en foi ou ton égal en humanité. »',
      en: '“People are of two kinds: either your brother in faith or your equal in humanity.”',
    },
  },
  {
    id: 'khalid',
    group: 'rashidun',
    name: { ar: 'خالد بن الوليد', fr: 'Khalid ibn Al-Walid', en: 'Khalid ibn al-Walid' },
    epithet: { ar: 'سيف الله المسلول', fr: 'L’Épée d’Allah', en: 'Sword of God' },
    lifespan: { ar: '30 ق.هـ – 21 هـ', fr: '592 – 642', en: '592 – 642 CE' },
    role: { ar: 'قائد عسكري فذّ', fr: 'Stratège militaire illustre', en: 'Renowned Military Strategist' },
    region: { ar: 'الجزيرة · العراق · الشام', fr: 'Arabie · Irak · Levant', en: 'Arabia · Iraq · Levant' },
    summary: {
      ar: 'من أعظم القادة العسكريين في التاريخ العالمي، قاد معركة اليرموك الفاصلة وعبقرية التحرك السريع والانضباط التام للقيادة.',
      fr: 'L’un des plus grands stratèges de l’histoire, célèbre pour la manœuvre décisive de Yarmouk et sa discipline exemplaire.',
      en: 'One of history’s most accomplished tacticians, celebrated for mobility, unity of command, and victory at Yarmouk.',
    },
    achievements: {
      ar: [
        'تنظيم الجيش الإسلامي وقيادة معركة اليرموك (15 هـ).',
        'العبور التاريخي لبادية الشام لنجدة الجيوش في وقت قياسي.',
        'ضرب مثال في الإخلاص حين استمر جندياً بعد عزله من القيادة.',
      ],
      fr: [
        'Direction stratégique de la bataille de Yarmouk (636).',
        'Traversée légendaire du désert syrien pour réunir les armées.',
        'Modèle de loyauté en continuant à servir avec humilité.',
      ],
      en: [
        'Tactical command leading to victory at Yarmouk (636 CE).',
        'Historic desert march linking Iraq and Syria campaigns.',
        'Remembered for selfless loyalty regardless of rank.',
      ],
    },
    legacyQuote: {
      ar: '«ما قاتلتُ لعمر، وإنما أقاتل لربّ عمر.»',
      fr: '« Je ne combats pas pour un homme, mais pour le Seigneur des mondes. »',
      en: '“I do not fight for Umar; I fight for the Lord of Umar.”',
    },
  },
  {
    id: 'tariq',
    group: 'andalus_maghreb',
    name: { ar: 'طارق بن زياد', fr: 'Tariq ibn Ziyad', en: 'Tariq ibn Ziyad' },
    epithet: { ar: 'فاتح الأندلس', fr: 'Conquérant d’Al-Andalous', en: 'Commander of Al-Andalus' },
    lifespan: { ar: '50 – 102 هـ تقريباً', fr: 'vers 670 – 720', en: 'c. 670 – 720 CE' },
    role: { ar: 'قائد أمازيغي مسلم', fr: 'Commandant berbère musulman', en: 'North African Commander' },
    region: { ar: 'المغرب · جبل طارق · الأندلس', fr: 'Maghreb · Gibraltar · Andalousie', en: 'Maghreb · Gibraltar · Iberia' },
    summary: {
      ar: 'قاد العبور التاريخي لمضيق جبل طارق الذي لا يزال يحمل اسمه حتى اليوم (Gibraltar)، فاتحاً صفحة حضارية كبرى امتدت ثمانية قرون في الأندلس.',
      fr: 'Mena la traversée du détroit de Gibraltar, qui porte encore son nom, ouvrant huit siècles d’épanouissement andalou.',
      en: 'Led the historic crossing of the Strait of Gibraltar—still named after him—opening eight centuries of Andalusian civilization.',
    },
    achievements: {
      ar: [
        'الانتصار في معركة وادي لكة (92 هـ / 711 م).',
        'توحيد القوة المغربية العربية وإرساء الأمان في المدن الأندلسية.',
        'تخليد اسمه في «جبل طارق» (Gibraltar).',
      ],
      fr: [
        'Victoire à Guadalete (711) et stabilisation des cités.',
        'Alliance exemplaire entre Amazighs et Arabes.',
        'Son nom demeure inscrit dans la géographie : Gibraltar.',
      ],
      en: [
        'Victory at Guadalete (711 CE) with swift city treaties.',
        'Bridged North African and Levantine forces in harmony.',
        'Immortalized in the name Gibraltar (Jabal Tariq).',
      ],
    },
    legacyQuote: {
      ar: '«اعلموا أنه لا مفرّ من الثبات والصدق والعزيمة.»',
      fr: '« La constance et la droiture ouvrent les chemins difficiles. »',
      en: 'Remembered for resolve, courage, and discipline.',
    },
  },
  {
    id: 'abd-al-rahman-i',
    group: 'andalus_maghreb',
    name: { ar: 'عبد الرحمن الداخل', fr: 'Abd al-Rahman Ier', en: 'Abd al-Rahman I' },
    epithet: { ar: 'صقر قريش', fr: 'Le Faucon de Quraych', en: 'The Falcon of Quraysh' },
    lifespan: { ar: '113 – 172 هـ', fr: '731 – 788', en: '731 – 788 CE' },
    role: { ar: 'مؤسس إمارة قرطبة', fr: 'Fondateur de l’Émirat de Cordoue', en: 'Founder of the Emirate of Cordoba' },
    region: { ar: 'الشام · المغرب · قرطبة', fr: 'Syrie · Maghreb · Cordoue', en: 'Syria · Maghreb · Cordoba' },
    summary: {
      ar: 'بنى دولة قوية ومستقرة في الأندلس بعد رحلة شاقة من دمشق إلى قرطبة، وأسس مسجد قرطبة الكبير الذي أدهش العالم بجماله.',
      fr: 'Bâtisseur de Cordoue après un long exil, il fonda la Grande Mosquée et posa les bases de l’âge d’or andalou.',
      en: 'Journeyed from Damascus to Iberia to establish a stable Cordoban state and begin the iconic Great Mosque of Cordoba.',
    },
    achievements: {
      ar: [
        'توحيد الأندلس وبناء جهاز إداري وقضائي مستقر.',
        'تأسيس جامع قرطبة الكبير عام 785 م.',
        'رعاية الزراعة وتجديد شبكات الري والحدائق.',
      ],
      fr: [
        'Unification politique et administrative d’Al-Andalous.',
        'Lancement de la Grande Mosquée de Cordoue (785).',
        'Développement de l’irrigation et des jardins.',
      ],
      en: [
        'Unified fractured Iberia under stable civic governance.',
        'Initiated the Great Mosque of Cordoba in 785 CE.',
        'Advanced irrigation systems and botanical gardens.',
      ],
    },
    legacyQuote: {
      ar: '«الهمّة العالية تبني الحضارات ولو بعد عثرة.»',
      fr: '« Une grande ambition relève une civilisation entière. »',
      en: 'A symbol of resilience and visionary statecraft.',
    },
  },
  {
    id: 'yusuf-tashfin',
    group: 'andalus_maghreb',
    name: { ar: 'يوسف بن تاشفين', fr: 'Youssef ibn Tachfine', en: 'Yusuf ibn Tashfin' },
    epithet: { ar: 'أمير المسلمين وزعيم المرابطين', fr: 'Émir des Almoravides', en: 'Leader of the Almoravids' },
    lifespan: { ar: '400 – 500 هـ', fr: '1009 – 1106', en: '1009 – 1106 CE' },
    role: { ar: 'موحّد المغرب والأندلس', fr: 'Unificateur du Maghreb et d’Al-Andalous', en: 'Unifier of Maghreb & Al-Andalus' },
    region: { ar: 'مراكش · فاس · الأندلس', fr: 'Marrakech · Fès · Andalousie', en: 'Marrakesh · Fez · Al-Andalus' },
    summary: {
      ar: 'زعيم زاهد وحازم، بنى مدينة مراكش واستجاب لنداء الأندلس لينتصر في الزلاقة (1086 م) ويعيد للأندلس وحدتها وأمنها.',
      fr: 'Dirigeant sobre et juste, fondateur de Marrakech et vainqueur de Zallaqa qui préserva Al-Andalous.',
      en: 'A modest and resolute statesman who founded Marrakesh and answered Al-Andalus’s call to triumph at Zallaqa.',
    },
    achievements: {
      ar: [
        'تأسيس وتطوير مدينة مراكش كعاصمة كبرى.',
        'الانتصار التاريخي في معركة الزلاقة (479 هـ / 1086 م).',
        'توحيد ضفّتي المتوسط تحت عدالة وتنظيم مشترك.',
      ],
      fr: [
        'Essor de Marrakech comme capitale culturelle.',
        'Victoire décisive de Zallaqa (1086).',
        'Unification des deux rives sous une même justice.',
      ],
      en: [
        'Developed Marrakesh into a major capital.',
        'Secured victory at Zallaqa (1086 CE).',
        'United North Africa and Al-Andalus under shared law.',
      ],
    },
    legacyQuote: {
      ar: 'عُرف بتواضعه وبساطة عيشه ورفضه ألقاب الفخامة المبالغ فيها.',
      fr: 'Connu pour son austérité, sa droiture et son sens du devoir.',
      en: 'Remembered for humility, integrity, and selfless unity.',
    },
  },
  {
    id: 'saladin',
    group: 'ayyubid_ottoman',
    name: { ar: 'صلاح الدين الأيوبي', fr: 'Saladin (Salah al-Din)', en: 'Salah al-Din al-Ayyubi' },
    epithet: { ar: 'محرّر القدس والناصر لصلاح الأمة', fr: 'Libérateur de Jérusalem', en: 'Liberator of Jerusalem' },
    lifespan: { ar: '532 – 589 هـ', fr: '1137 – 1193', en: '1137 – 1193 CE' },
    role: { ar: 'مؤسس الدولة الأيوبية', fr: 'Fondateur des Ayyoubides', en: 'Founder of the Ayyubid Dynasty' },
    region: { ar: 'مصر · الشام · القدس', fr: 'Égypte · Levant · Jérusalem', en: 'Egypt · Levant · Jerusalem' },
    summary: {
      ar: 'وحّد الصفوف وانتصر في حطين (583 هـ) ثم استرد القدس عام 1187 م بعفو ورحمة وأخلاق فروسية شهد بها الأعداء قبل الأصدقاء.',
      fr: 'Il unifia Égypte et Syrie, vainquit à Hattin et reprit Jérusalem en 1187 avec une clémence admirée dans le monde entier.',
      en: 'United Egypt and Syria, triumphed at Hattin, and recovered Jerusalem in 1187 with legendary chivalry and mercy.',
    },
    achievements: {
      ar: [
        'توحيد مصر والشام والجزيرة الفراتية قبل مواجهة الحروب الصليبية.',
        'استرداد القدس مع حماية المدنيين ودور العبادة.',
        'تأسيس المدارس والمستشفيات وتوفيه لا يترك ثروة شخصية.',
      ],
      fr: [
        'Unification préalable des terres du Levant et d’Égypte.',
        'Protection exemplaire des civils lors de la reprise de Jérusalem.',
        'Soutien aux hôpitaux et écoles ; vie d’une grande modestie.',
      ],
      en: [
        'Forged diplomatic and military unity before Hattin.',
        'Safeguarded civilians and places of worship upon entering Jerusalem.',
        'Funded schools and hospitals while leaving virtually no personal wealth.',
      ],
    },
    legacyQuote: {
      ar: '«ما يُحفظ السيف وحده، بل بالعدل والرحمة تُحفظ الديار.»',
      fr: '« La justice et la clémence protègent mieux un royaume que la force. »',
      en: 'Remembered across East and West for honor, mercy, and justice.',
    },
  },
  {
    id: 'mehmed-ii',
    group: 'ayyubid_ottoman',
    name: { ar: 'السلطان محمد الفاتح', fr: 'Sultan Mehmed II (Le Conquérant)', en: 'Sultan Mehmed II' },
    epithet: { ar: 'فاتح القسطنطينية', fr: 'Conquérant de Constantinople', en: 'The Conqueror' },
    lifespan: { ar: '835 – 886 هـ', fr: '1432 – 1481', en: '1432 – 1481 CE' },
    role: { ar: 'سلطان عثماني وعالم مثقّف', fr: 'Sultan ottoman et érudit', en: 'Ottoman Sultan & Scholar' },
    region: { ar: 'إسطنبول · البلقان · الأناضول', fr: 'Istanbul · Balkans · Anatolie', en: 'Istanbul · Balkans · Anatolia' },
    summary: {
      ar: 'جمع بين العلم وإتقان عدة لغات والهندسة العسكرية، ونجح في فتح القسطنطينية عام 1453 م وأمّن حرية العبادة لأهلها جميعاً.',
      fr: 'Souverain polyglotte et stratège, il entra à Constantinople en 1453 et garantit la liberté de culte de ses habitants.',
      en: 'A multilingual scholar and engineer who captured Constantinople in 1453 and guaranteed religious protections for its citizens.',
    },
    achievements: {
      ar: [
        'فتح القسطنطينية (857 هـ / 1453 م) وجعلها عاصمة مزدهرة.',
        'إصدار وثيقة الأمان لحرية الأديان والحقوق المدنية.',
        'بناء جامع الفاتح والمجمع التعليمي والمدارس الثماني.',
      ],
      fr: [
        'Transformation d’Istanbul en métropole culturelle et commerciale.',
        'Charte protégeant les droits et cultes des habitants.',
        'Fondation du grand complexe éducatif de Fatih.',
      ],
      en: [
        'Transformed Istanbul into a thriving global capital.',
        'Granted charters guaranteeing civic and religious liberty.',
        'Built the Fatih Mosque and its renowned scholarly complex.',
      ],
    },
    legacyQuote: {
      ar: '«الأمم لا تنهض بالفتح وحده، بل بالعلم والعدل والعمارة.»',
      fr: '« Une cité rayonne par le savoir, la justice et l’architecture. »',
      en: 'Balanced ambition with scholarship, urban renewal, and civic order.',
    },
  },
];

export const ISLAMIC_BATTLES: IslamicBattle[] = [
  {
    id: 'badr',
    group: 'prophetic',
    name: { ar: 'غزوة بدر الكبرى', fr: 'Bataille de Badr', en: 'Battle of Badr' },
    yearHijri: '2 هـ',
    yearGregorian: '624 م',
    location: { ar: 'وادي بدر · قرب المدينة المنورة', fr: 'Vallée de Badr · près de Médine', en: 'Badr · near Madinah' },
    commanders: { ar: 'النبي محمد ﷺ', fr: 'Le Prophète Muhammad ﷺ', en: 'Prophet Muhammad ﷺ' },
    sides: { ar: 'المسلمون (313 تقريباً) ضد قريش', fr: 'Musulmans (~313) face à Quraych', en: 'Muslims (~313) vs Quraysh' },
    background: {
      ar: 'أول لقاء فاصل بعد الهجرة للدفاع عن دولة المدينة الناشئة وحقوق المهاجرين الذين صودرت أموالهم في مكة.',
      fr: 'Premier affrontement majeur pour défendre Médine et les droits des exilés mecquois.',
      en: 'First decisive encounter defending the newly founded Madinah community.',
    },
    outcome: {
      ar: 'نصر مؤزر للمسلمين ثبّت مكانة المدينة المنورة في الجزيرة العربية.',
      fr: 'Victoire décisive consolidant la sécurité de Médine.',
      en: 'Decisive victory that secured the standing of Madinah across Arabia.',
    },
    lesson: {
      ar: 'الإيمان والشورى (كموقف الحباب بن المنذر) وإنسانية معاملة الأسرى بتعليم القراءة والكتابة.',
      fr: 'Importance de la consultation et du traitement humain des captifs (éducation).',
      en: 'Power of consultation, unity, and humane treatment of captives through literacy.',
    },
  },
  {
    id: 'uhud',
    group: 'prophetic',
    name: { ar: 'غزوة أحد', fr: 'Bataille d’Ouhoud', en: 'Battle of Uhud' },
    yearHijri: '3 هـ',
    yearGregorian: '625 م',
    location: { ar: 'جبل أحد · المدينة المنورة', fr: 'Mont Ouhoud · Médine', en: 'Mount Uhud · Madinah' },
    commanders: { ar: 'النبي محمد ﷺ', fr: 'Le Prophète Muhammad ﷺ', en: 'Prophet Muhammad ﷺ' },
    sides: { ar: 'المسلمون ضد تحالف قريش', fr: 'Musulmans face à Quraych', en: 'Muslims vs Quraysh coalition' },
    background: {
      ar: 'جاءت قريش لاستعادة هيبتها بعد بدر، واتخذ المسلمون موقعهم الاستراتيجي عند جبل أحد لحماية ظهورهم.',
      fr: 'Suite à Badr, Quraych revint attaquer Médine ; le Prophète ﷺ plaça la défense au pied d’Ouhoud.',
      en: 'Quraysh marched to retaliate after Badr, prompting a defensive stance at Mount Uhud.',
    },
    outcome: {
      ar: 'تفوّق المسلمون أولاً، ثم انقلبت الموازين بعد ترك بعض الرماة مواقعهم، وتماسك الجيش في النهاية.',
      fr: 'Avantage initial puis revers tactique lorsque des archers quittèrent leur poste.',
      en: 'Early advantage reversed after archers left their post, ending with disciplined regrouping.',
    },
    lesson: {
      ar: 'الالتزام بالمسؤولية والانضباط الجماعي، والصبر والمراجعة الهادئة بعد الابتلاء.',
      fr: 'La discipline collective et le respect des consignes protègent toute la communauté.',
      en: 'Collective discipline, honoring assigned duties, and resilience after setbacks.',
    },
  },
  {
    id: 'khandaq',
    group: 'prophetic',
    name: { ar: 'غزوة الخندق (الأحزاب)', fr: 'Bataille de la Tranchée', en: 'Battle of the Trench' },
    yearHijri: '5 هـ',
    yearGregorian: '627 م',
    location: { ar: 'أطراف المدينة المنورة', fr: 'Abords de Médine', en: 'Outskirts of Madinah' },
    commanders: { ar: 'النبي ﷺ (بمشورة سلمان الفارسي)', fr: 'Prophète ﷺ (conseil de Salman)', en: 'Prophet ﷺ (strategy by Salman)' },
    sides: { ar: 'أهل المدينة ضد تحالف الأحزاب', fr: 'Médine face à une coalition tribale', en: 'Madinah vs allied tribes' },
    background: {
      ar: 'حشدت قريش وحلفاؤها جيشاً كبيراً لمحاصرة المدينة، فاقترح سلمان الفارسي حفر خندق دفاعي غير مسبوق عند العرب.',
      fr: 'Une vaste coalition assiégea Médine ; Salman al-Farisi proposa de creuser une tranchée défensive.',
      en: 'A large coalition besieged Madinah, leading Salman al-Farisi to propose an innovative defensive trench.',
    },
    outcome: {
      ar: 'فشل الحصار وعادت الأحزاب خائبة دون اقتحام المدينة بعد صمود دام أسابيع.',
      fr: 'Échec du siège et retrait de la coalition sans prise de la ville.',
      en: 'The siege collapsed without a breach after weeks of calm endurance.',
    },
    lesson: {
      ar: 'قيمة الابتكار والانفتاح على خبرات الشعوب الأخرى والتعاون الميداني.',
      fr: 'Valoriser l’intelligence collective et l’ouverture aux savoir-faire d’autrui.',
      en: 'Embracing creative thinking, teamwork, and wisdom from diverse backgrounds.',
    },
  },
  {
    id: 'fath-makkah',
    group: 'prophetic',
    name: { ar: 'فتح مكة (يوم السلام والعفو)', fr: 'Entrée pacifique à La Mecque', en: 'Peaceful Entry into Makkah' },
    yearHijri: '8 هـ',
    yearGregorian: '630 م',
    location: { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Makkah' },
    commanders: { ar: 'النبي محمد ﷺ', fr: 'Le Prophète Muhammad ﷺ', en: 'Prophet Muhammad ﷺ' },
    sides: { ar: 'دخول سلمي بدون قتال شامل', fr: 'Entrée pacifique et pardon général', en: 'Peaceful entry & general amnesty' },
    background: {
      ar: 'بعد خرق بنود صلح الحديبية، دخل النبي ﷺ مكة في عشرة آلاف وهو مطأطئ الرأس تواضعاً وشُكراً لله.',
      fr: 'Après la rupture de la trêve, le Prophète ﷺ entra à La Mecque avec humilité et sans vengeance.',
      en: 'Following the broken truce, the Prophet ﷺ entered Makkah with humility, avoiding bloodshed.',
    },
    outcome: {
      ar: 'أعلن العفو العام بقوله: «اذهبوا فأنتم الطلقاء»، فعمّ السلام ودخل الناس في دين الله أفواجاً.',
      fr: 'Proclamation d’une amnistie générale instaurant une paix durable.',
      en: 'General amnesty declared: “Go, you are free”—ushers in lasting peace.',
    },
    lesson: {
      ar: 'أعظم الانتصارات هو التسامح والعفو عند المقدرة.',
      fr: 'La plus noble des victoires demeure le pardon lorsqu’on a le pouvoir.',
      en: 'The highest victory is forgiveness when one holds the upper hand.',
    },
    isPeacefulEntry: true,
  },
  {
    id: 'yarmouk',
    group: 'early_conquests',
    name: { ar: 'معركة اليرموك', fr: 'Bataille de Yarmouk', en: 'Battle of Yarmouk' },
    yearHijri: '15 هـ',
    yearGregorian: '636 م',
    location: { ar: 'وادي اليرموك · بلاد الشام', fr: 'Vallée de Yarmouk · Levant', en: 'Yarmouk River · Levant' },
    commanders: { ar: 'خالد بن الوليد وأبو عبيدة بن الجراح', fr: 'Khalid ibn Al-Walid & Abou Oubayda', en: 'Khalid ibn al-Walid & Abu Ubaydah' },
    sides: { ar: 'المسلمون ضد الإمبراطورية البيزنطية', fr: 'Musulmans face à l’Empire byzantin', en: 'Muslims vs Byzantine Empire' },
    background: {
      ar: 'مواجهة استراتيجية حاسمة حدّدت مستقبل بلاد الشام ومصر في التاريخ الإسلامي.',
      fr: 'Confrontation stratégique majeure décidant de l’avenir du Levant.',
      en: 'A pivotal strategic encounter determining the future of the Levant.',
    },
    outcome: {
      ar: 'انتصار تاريخي للمسلمين رسّخ استقرار الشام والعدل في مدنها.',
      fr: 'Victoire décisive ouvrant la stabilité de la Syrie et de la Palestine.',
      en: 'Historic victory ushering in stability across Syria and Palestine.',
    },
    lesson: {
      ar: 'وحدة القيادة والتخطيط الميداني والتنازل عن الأنانية لصالح الفريق.',
      fr: 'L’unité du commandement et l’abnégation priment sur les titres personnels.',
      en: 'Unified leadership, tactical agility, and putting the mission above ego.',
    },
  },
  {
    id: 'qadisiyyah',
    group: 'early_conquests',
    name: { ar: 'معركة القادسية', fr: 'Bataille d’Al-Qadisiyyah', en: 'Battle of al-Qadisiyyah' },
    yearHijri: '15 هـ',
    yearGregorian: '636 م',
    location: { ar: 'القادسية · جنوب العراق', fr: 'Qadisiyyah · sud de l’Irak', en: 'Qadisiyyah · southern Iraq' },
    commanders: { ar: 'سعد بن أبي وقاص', fr: 'Sa‘d ibn Abi Waqqas', en: 'Sa’d ibn Abi Waqqas' },
    sides: { ar: 'المسلمون ضد الإمبراطورية الساسانية', fr: 'Musulmans face aux Sassanides', en: 'Muslims vs Sasanian Empire' },
    background: {
      ar: 'إحدى أكبر المعارك الفاصلة في القرن السابع الميلادي، انتقلت بعدها بلاد العراق وفارس إلى العهد الإسلامي.',
      fr: 'Bataille décisive ouvrant la Mésopotamie à la civilisation islamique.',
      en: 'One of the defining encounters of the 7th century, opening Mesopotamia.',
    },
    outcome: {
      ar: 'نصر كبير مهّد لقيام مدن علمية وحضارية كالكوفة والبصرة وبغداد لاحقاً.',
      fr: 'Victoire ouvrant l’essor des grandes cités de Koufa, Bassora et Bagdad.',
      en: 'Set the stage for scholarly centers like Kufa, Basra, and Baghdad.',
    },
    lesson: {
      ar: 'العدل والرسالة السامية (مقولة ربعي بن عامر) هما أساس القوة المعنوية.',
      fr: 'La force morale repose sur la justice et la dignité humaine.',
      en: 'Moral clarity and justice endure far longer than empires built on pride.',
    },
  },
  {
    id: 'guadalete',
    group: 'early_conquests',
    name: { ar: 'معركة وادي لكة (فتح الأندلس)', fr: 'Bataille de Guadalete', en: 'Battle of Guadalete' },
    yearHijri: '92 هـ',
    yearGregorian: '711 م',
    location: { ar: 'جنوب شبه الجزيرة الإيبيرية', fr: 'Sud de la péninsule Ibérique', en: 'Southern Iberia' },
    commanders: { ar: 'طارق بن زياد (بإشراف موسى بن نصير)', fr: 'Tariq ibn Ziyad', en: 'Tariq ibn Ziyad' },
    sides: { ar: 'المسلمون ضد مملكة القوط الغربيين', fr: 'Musulmans face aux Wisigoths', en: 'Muslims vs Visigothic Kingdom' },
    background: {
      ar: 'بداية العصر الأندلسي الذي أصبح لاحقاً جسراً لنقل العلوم والفلسفة والطب إلى أوروبا.',
      fr: 'Début de l’ère d’Al-Andalous, futur pont de transmission scientifique vers l’Europe.',
      en: 'Marked the dawn of Al-Andalus, later a bridge of science and philosophy into Europe.',
    },
    outcome: {
      ar: 'إرساء الأمن وتوقيع معاهدات سلمية مع المدن الإيبيرية.',
      fr: 'Stabilisation rapide par de nombreux traités locaux.',
      en: 'Rapid stabilization through civic treaties with local cities.',
    },
    lesson: {
      ar: 'الشراكة الحضارية بين أبناء المغرب العربي والمسلمين الفاتحين صنعت إشعاعاً دام 800 سنة.',
      fr: 'La coopération culturelle engendre des siècles de prospérité intellectuelle.',
      en: 'Collaboration across cultures gave rise to eight centuries of learning.',
    },
  },
  {
    id: 'zallaqa',
    group: 'decisive_eras',
    name: { ar: 'معركة الزلاقة', fr: 'Bataille de Zallaqa (Sagrajas)', en: 'Battle of Zallaqa' },
    yearHijri: '479 هـ',
    yearGregorian: '1086 م',
    location: { ar: 'قرب بطليوس · الأندلس', fr: 'Près de Badajoz · Al-Andalous', en: 'Near Badajoz · Iberia' },
    commanders: { ar: 'يوسف بن تاشفين والمعتمد بن عباد', fr: 'Youssef ibn Tachfine', en: 'Yusuf ibn Tashfin' },
    sides: { ar: 'المرابطون وأهل الأندلس ضد قشتالة', fr: 'Almoravides et Andalous face à Castille', en: 'Almoravids & Andalusians vs Castile' },
    background: {
      ar: 'جاءت بعد سقوط طليطلة وتفكّك ملوك الطوائف، فاستجاب المرابطون من المغرب لنداء الوحدة والنجدة.',
      fr: 'Après la chute de Tolède, les cités andalouses appelèrent le soutien du Maghreb.',
      en: 'Following Toledo’s fall, fractured Andalusian cities united with the Almoravids.',
    },
    outcome: {
      ar: 'أوقف التراجع وحفظ الحضارة الأندلسية قرابة أربعة قرون أخرى.',
      fr: 'Victoire décisive prolongeant Al-Andalous de quatre siècles.',
      en: 'Halted the retreat and sustained Al-Andalus for nearly four more centuries.',
    },
    lesson: {
      ar: 'الفرقة تُضعف الأمم، بينما التضامن والأخوّة يعيدان الاستقرار.',
      fr: 'La division affaiblit ; la solidarité rétablit l’équilibre.',
      en: 'Division invites decline; principled solidarity restores resilience.',
    },
  },
  {
    id: 'hattin',
    group: 'decisive_eras',
    name: { ar: 'معركة حطين', fr: 'Bataille de Hattin', en: 'Battle of Hattin' },
    yearHijri: '583 هـ',
    yearGregorian: '1187 م',
    location: { ar: 'سهل حطين · قرب طبريا', fr: 'Plaine de Hattin · Galilée', en: 'Horns of Hattin · Galilee' },
    commanders: { ar: 'صلاح الدين الأيوبي', fr: 'Saladin', en: 'Salah al-Din' },
    sides: { ar: 'الدولة الأيوبية ضد مملكة القدس الصليبية', fr: 'Ayyoubides face aux Croisés', en: 'Ayyubids vs Crusader Kingdom' },
    background: {
      ar: 'تتويج لسنوات طويلة من توحيد مصر والشام والتخطيط الاستراتيجي الدقيق واختيار الأرض والموارد.',
      fr: 'Aboutissement d’années d’unification entre Égypte et Syrie et d’une maîtrise du terrain.',
      en: 'Culmination of years uniting Egypt and Syria with careful control of terrain and water.',
    },
    outcome: {
      ar: 'مهدت الطريق لاسترداد القدس الشريف سلمياً وبأخلاق الفروسية في العام نفسه.',
      fr: 'Ouvrit la voie à la reprise clémente de Jérusalem la même année.',
      en: 'Paved the way for the merciful recovery of Jerusalem that same year.',
    },
    lesson: {
      ar: 'النصر يبدأ من بناء الوحدة الداخلية والتخطيط الهادئ وحسن الخلق عند الانتصار.',
      fr: 'Préparer la victoire par l’unité et l’honorer par la clémence.',
      en: 'Lasting success begins with inner unity and is crowned by mercy.',
    },
  },
  {
    id: 'ayn-jalut',
    group: 'decisive_eras',
    name: { ar: 'معركة عين جالوت', fr: 'Bataille d’Ayn Jalut', en: 'Battle of Ayn Jalut' },
    yearHijri: '658 هـ',
    yearGregorian: '1260 م',
    location: { ar: 'سهل عين جالوت · فلسطين', fr: 'Ayn Jalut · Palestine', en: 'Ayn Jalut · Palestine' },
    commanders: { ar: 'سيف الدين قطز والظاهر بيبرس', fr: 'Qutuz et Baybars', en: 'Qutuz & Baybars' },
    sides: { ar: 'المماليك ضد جيش المغول', fr: 'Mamelouks face à l’armée mongole', en: 'Mamluks vs Mongol army' },
    background: {
      ar: 'بعد سقوط بغداد، بدا الزحف المغولي لا يُقهر، فواجهه المماليك بشجاعة وتنظيم محكم.',
      fr: 'Après la chute de Bagdad, l’avancée mongole semblait irrésistible.',
      en: 'Following Baghdad’s fall, the Mongol advance appeared unstoppable.',
    },
    outcome: {
      ar: 'أول هزيمة كبرى توقف التوسع المغولي وتحمي مصر والشام والحرمين والتراث العلمي.',
      fr: 'Premier grand coup d’arrêt protégeant l’Égypte, le Levant et le patrimoine islamique.',
      en: 'First major halt to Mongol expansion, safeguarding Egypt, Syria, and Islamic scholarship.',
    },
    lesson: {
      ar: 'العزيمة الصادقة ووحدة الصف تصنعان التوازن في أحلك الظروف التاريخية.',
      fr: 'Le courage uni renverse le cours de l’histoire dans les moments les plus sombres.',
      en: 'Steadfast courage and unity turn the tide even in history’s darkest hours.',
    },
  },
];

export const HISTORY_QUIZ_QUESTIONS: HistoryQuizQuestion[] = [
  {
    id: 'hq-1',
    question: {
      ar: 'من هو الخليفة الذي أسس الدواوين وبيت المال والتقويم الهجري؟',
      fr: 'Quel calife a institué les registres publics, le Trésor et le calendrier hégirien ?',
      en: 'Which caliph established public ministries, the treasury, and the Hijri calendar?',
    },
    options: {
      ar: ['أبو بكر الصديق', 'عمر بن الخطاب', 'عثمان بن عفان', 'علي بن أبي طالب'],
      fr: ['Abou Bakr', 'Omar ibn Al-Khattab', 'Othmane', 'Ali'],
      en: ['Abu Bakr', 'Umar ibn al-Khattab', 'Uthman', 'Ali'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'عمر بن الخطاب رضي الله عنه هو الذي نظّم الدواوين وبيت المال وأقرّ التقويم الهجري.',
      fr: 'Omar ibn Al-Khattab a structuré l’administration et adopté le calendrier hégirien.',
      en: 'Umar ibn al-Khattab organized public administration and adopted the Hijri calendar.',
    },
  },
  {
    id: 'hq-2',
    question: {
      ar: 'في أي غزوة اقترح سلمان الفارسي حفر الخندق حول المدينة؟',
      fr: 'Lors de quelle bataille Salman al-Farisi a-t-il proposé de creuser une tranchée ?',
      en: 'At which battle did Salman al-Farisi suggest digging a defensive trench?',
    },
    options: {
      ar: ['غزوة بدر', 'غزوة أحد', 'غزوة الخندق (الأحزاب)', 'فتح مكة'],
      fr: ['Badr', 'Ouhoud', 'La Tranchée', 'La Mecque'],
      en: ['Badr', 'Uhud', 'The Trench', 'Entry into Makkah'],
    },
    correctIndex: 2,
    explanation: {
      ar: 'في غزوة الخندق (5 هـ) اقترح سلمان الفارسي حفر الخندق للدفاع عن المدينة المنورة.',
      fr: 'C’est à la bataille de la Tranchée (5 H) que cette stratégie innovante fut adoptée.',
      en: 'The trench strategy protected Madinah during the Battle of the Trench (5 AH).',
    },
  },
  {
    id: 'hq-3',
    question: {
      ar: 'من القائد المسلم الذي يحمل مضيق «جبل طارق» اسمه حتى اليوم؟',
      fr: 'Quel commandant a donné son nom au détroit de Gibraltar ?',
      en: 'Which Muslim commander gave his name to Gibraltar?',
    },
    options: {
      ar: ['خالد بن الوليد', 'طارق بن زياد', 'يوسف بن تاشفين', 'صلاح الدين الأيوبي'],
      fr: ['Khalid ibn Al-Walid', 'Tariq ibn Ziyad', 'Youssef ibn Tachfine', 'Saladin'],
      en: ['Khalid ibn al-Walid', 'Tariq ibn Ziyad', 'Yusuf ibn Tashfin', 'Salah al-Din'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'سُمي مضيق جبل طارق (Gibraltar) نسبةً إلى القائد طارق بن زياد فاتح الأندلس عام 711 م.',
      fr: 'Gibraltar vient de « Jabal Tariq » en mémoire de Tariq ibn Ziyad (711).',
      en: 'Gibraltar derives from Jabal Tariq after Tariq ibn Ziyad’s crossing in 711 CE.',
    },
  },
  {
    id: 'hq-4',
    question: {
      ar: 'أي معركة مهّدت الطريق لاسترداد القدس الشريف على يد صلاح الدين الأيوبي عام 1187 م؟',
      fr: 'Quelle bataille ouvrit la voie à la libération de Jérusalem en 1187 ?',
      en: 'Which battle opened the path for the recovery of Jerusalem in 1187 CE?',
    },
    options: {
      ar: ['معركة اليرموك', 'معركة الزلاقة', 'معركة حطين', 'معركة عين جالوت'],
      fr: ['Yarmouk', 'Zallaqa', 'Hattin', 'Ayn Jalut'],
      en: ['Yarmouk', 'Zallaqa', 'Hattin', 'Ayn Jalut'],
    },
    correctIndex: 2,
    explanation: {
      ar: 'وقعت معركة حطين عام 583 هـ / 1187 م وأفضت إلى استرداد القدس بعفو ورحمة.',
      fr: 'La victoire de Hattin en 1187 permit à Saladin de reprendre Jérusalem.',
      en: 'Hattin in 1187 CE paved the way for Salah al-Din’s peaceful recovery of Jerusalem.',
    },
  },
  {
    id: 'hq-5',
    question: {
      ar: 'ما المعركة التي أوقفت الزحف المغولي بعد سقوط بغداد؟',
      fr: 'Quelle bataille a stoppé l’avancée mongole après la chute de Bagdad ?',
      en: 'Which battle halted the Mongol advance after the fall of Baghdad?',
    },
    options: {
      ar: ['معركة القادسية', 'معركة عين جالوت', 'معركة وادي لكة', 'غزوة بدر'],
      fr: ['Qadisiyyah', 'Ayn Jalut', 'Guadalete', 'Badr'],
      en: ['Qadisiyyah', 'Ayn Jalut', 'Guadalete', 'Badr'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'انتصر المماليك بقيادة قطز وبيبرس في عين جالوت عام 658 هـ / 1260 م.',
      fr: 'Qutuz et Baybars ont arrêté l’expansion mongole à Ayn Jalut en 1260.',
      en: 'Qutuz and Baybars halted Mongol expansion at Ayn Jalut in 1260 CE.',
    },
  },
  {
    id: 'hq-6',
    question: {
      ar: 'من أسس جامع قرطبة الكبير وعُرف بلقب «صقر قريش»؟',
      fr: 'Qui a fondé la Grande Mosquée de Cordoue et fut surnommé le « Faucon de Quraych » ?',
      en: 'Who initiated the Great Mosque of Cordoba and was known as the “Falcon of Quraysh”?',
    },
    options: {
      ar: ['عبد الرحمن الداخل', 'يوسف بن تاشفين', 'محمد الفاتح', 'عثمان بن عفان'],
      fr: ['Abd al-Rahman Ier', 'Youssef ibn Tachfine', 'Mehmed II', 'Othmane'],
      en: ['Abd al-Rahman I', 'Yusuf ibn Tashfin', 'Mehmed II', 'Uthman'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'عبد الرحمن الداخل هو مؤسس إمارة قرطبة وباني جامِعها الكبير عام 785 م.',
      fr: 'Abd al-Rahman Ier fonda l’Émirat et la Grande Mosquée de Cordoue en 785.',
      en: 'Abd al-Rahman I founded the Emirate and Great Mosque of Cordoba in 785 CE.',
    },
  },
  {
    id: 'hq-7',
    question: {
      ar: 'في أي سنة ميلادية تم فتح القسطنطينية على يد السلطان محمد الفاتح؟',
      fr: 'En quelle année le sultan Mehmed II a-t-il pris Constantinople ?',
      en: 'In what year did Sultan Mehmed II capture Constantinople?',
    },
    options: {
      ar: ['1086 م', '1187 م', '1260 م', '1453 م'],
      fr: ['1086', '1187', '1260', '1453'],
      en: ['1086 CE', '1187 CE', '1260 CE', '1453 CE'],
    },
    correctIndex: 3,
    explanation: {
      ar: 'تم فتح القسطنطينية عام 857 هـ / 1453 م وأصبحت إسطنبول عاصمة مزدهرة.',
      fr: 'Constantinople fut prise en 1453 (857 H) et devint la capitale ottomane.',
      en: 'Constantinople was captured in 1453 CE (857 AH).',
    },
  },
  {
    id: 'hq-8',
    question: {
      ar: 'ما المقولة الشهيرة التي أطلقها النبي ﷺ عند فتح مكة؟',
      fr: 'Quelle parole célèbre le Prophète ﷺ a-t-il prononcée lors de l’entrée à La Mecque ?',
      en: 'What famous amnesty did the Prophet ﷺ proclaim upon entering Makkah?',
    },
    options: {
      ar: ['«اذهبوا فأنتم الطلقاء»', '«اطلبوا العلم»', '«المسلم أخو المسلم»', '«الدين المعاملة»'],
      fr: ['« Allez, vous êtes libres »', '« Cherchez la science »', '« Fraternité »', '« Douceur »'],
      en: ['“Go, you are free”', '“Seek knowledge”', '“Faith is brotherhood”', '“Religion is conduct”'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'أعلن النبي ﷺ العفو العام بقوله: «اذهبوا فأنتم الطلقاء»، فكان يوماً للسلام والرحمة.',
      fr: 'Il proclama un pardon général : « Allez, vous êtes libres ».',
      en: 'He declared general amnesty: “Go, you are free.”',
    },
  },
];
