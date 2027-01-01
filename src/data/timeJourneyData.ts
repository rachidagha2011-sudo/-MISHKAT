import { Language } from '../i18n/translations';

export type TimeRealm = 'past' | 'present' | 'future';
export type Scene3DPreset = 'ancient' | 'islamic' | 'present' | 'future';

export interface TimeEpoch {
  id: string;
  realm: TimeRealm;
  scene3d: Scene3DPreset;
  year: number;
  yearDisplay: Record<Language, string>;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  summary: Record<Language, string>;
  highlights: Record<Language, string[]>;
  badge: Record<Language, string>;
}

export const TIME_EPOCHS: TimeEpoch[] = [
  {
    id: 'ancient-civilizations',
    realm: 'past',
    scene3d: 'ancient',
    year: -2500,
    yearDisplay: { ar: '٢٥٠٠ ق.م', fr: '2500 av. J.-C.', en: '2500 BCE' },
    title: {
      ar: 'الحضارات القديمة وفجر التاريخ',
      fr: 'Civilisations anciennes & aube de l’histoire',
      en: 'Ancient Civilizations & Dawn of History',
    },
    subtitle: {
      ar: 'مصر القديمة، بلاد الرافدين، وبدايات الكتابة والعمارة',
      fr: 'Égypte antique, Mésopotamie, écriture et architecture',
      en: 'Ancient Egypt, Mesopotamia, early writing & monumental architecture',
    },
    summary: {
      ar: 'بنى الإنسان أولى المدن الكبرى حول أنهار النيل ودجلة والفرات، وابتكر الكتابة الهيروغليفية والمسمارية، وشهدت هذه الحقبة بعثات الأنبياء الأوائل كإدريس ونوح وإبراهيم عليهم السلام.',
      fr: 'Les premières grandes cités naquirent près du Nil, du Tigre et de l’Euphrate, inventant l’écriture et l’architecture monumentale, à l’époque des premiers prophètes.',
      en: 'Humanity built the earliest great cities along the Nile, Tigris, and Euphrates, inventing writing and astronomy during the era of the early Prophets.',
    },
    highlights: {
      ar: [
        'الأهرامات والهندسة الفلكية في مصر القديمة',
        'شرائع حمورابي وحدائق بابل في بلاد الرافدين',
        'بناء الكعبة المشرفة على يد إبراهيم وإسماعيل عليهما السلام',
      ],
      fr: [
        'Les pyramides et l’astronomie de l’Égypte antique',
        'Les lois babyloniennes et la Mésopotamie',
        'La construction de la Kaaba par Ibrahim et Ismail',
      ],
      en: [
        'Pyramids & astronomical alignment in Ancient Egypt',
        'Early codes of law and libraries in Mesopotamia',
        'Raising the foundations of the Kaaba by Ibrahim & Ismail',
      ],
    },
    badge: { ar: 'السفر إلى الماضي', fr: 'Passé', en: 'Past' },
  },
  {
    id: 'prophetic-dawn',
    realm: 'past',
    scene3d: 'islamic',
    year: 622,
    yearDisplay: { ar: '٦٢٢ م · ١ هـ', fr: '622 · 1 H', en: '622 CE · 1 AH' },
    title: {
      ar: 'فجر الرسالة وبناء مجتمع المدينة',
      fr: 'L’aube du message et la cité de Médine',
      en: 'Dawn of the Message & Madinan Society',
    },
    subtitle: {
      ar: 'البعثة النبوية، الهجرة، وثيقة المدينة، والعدل والرحمة',
      fr: 'Révélation, Hégire, Charte de Médine et fraternité',
      en: 'Revelation, Hijrah, Charter of Madinah & brotherhood',
    },
    summary: {
      ar: 'انطلقت من مكة المكرمة والمدينة المنورة رسالة الإسلام الجامعة التي رفعت قيمة العلم والمساواة، وأسّست مجتمعاً قائماً على الأخوة والعدل والتكافل الإنساني.',
      fr: 'Depuis La Mecque et Médine rayonna un message universel de savoir, de miséricorde, d’égalité et de justice sociale.',
      en: 'From Makkah and Madinah shone a universal message elevating learning, equality, civic justice, and human compassion.',
    },
    highlights: {
      ar: [
        'نزول الوحي «اقرأ» في غار حراء عام ٦١٠ م',
        'الهجرة النبوية وبداية التقويم الهجري عام ٦٢٢ م',
        'المؤاخاة وبناء المسجد النبوي ووثيقة المدينة',
      ],
      fr: [
        'Première révélation « Lis » à Hira (610)',
        'L’Hégire et le début du calendrier hégirien (622)',
        'La fraternité et la Charte civique de Médine',
      ],
      en: [
        'First revelation "Read!" at Cave Hira (610 CE)',
        'The Hijrah marking the Islamic calendar (622 CE)',
        'Brotherhood & Charter of Madinah',
      ],
    },
    badge: { ar: 'التاريخ الإسلامي', fr: 'Histoire islamique', en: 'Islamic History' },
  },
  {
    id: 'golden-age',
    realm: 'past',
    scene3d: 'islamic',
    year: 850,
    yearDisplay: { ar: '٨٥٠ م · ٢٣٥ هـ', fr: '850 · 235 H', en: '850 CE · 235 AH' },
    title: {
      ar: 'العصر الذهبي للعلوم والازدهار',
      fr: 'L’Âge d’or des sciences et du savoir',
      en: 'The Islamic Golden Age of Science',
    },
    subtitle: {
      ar: 'بيت الحكمة ببغداد، جامع القرويين بفاس، وحواضر الأندلس',
      fr: 'Maison de la Sagesse, Al-Qarawiyyin et Al-Andalus',
      en: 'House of Wisdom in Baghdad, Al-Qarawiyyin Fez & Al-Andalus',
    },
    summary: {
      ar: 'تألقت الحضارة الإسلامية في بغداد وقرطبة وفاس ودمشق والقاهرة، حيث أسّس العلماء علم الجبر والبصريات والطب الحديث وأنشأوا أقدم جامعات ومستشفيات العالم.',
      fr: 'À Bagdad, Cordoue, Fès et Le Caire, les savants fondèrent l’algèbre, l’optique, la médecine clinique et les premières universités du monde.',
      en: 'Across Baghdad, Córdoba, Fez, and Cairo, scholars pioneered algebra, optics, clinical medicine, and founded the world’s earliest universities.',
    },
    highlights: {
      ar: [
        'ابتكار الجبر والخوارزميات في بيت الحكمة ببغداد',
        'تأسيس فاطمة الفهرية لجامعة القرويين بفاس عام ٨٥٩ م',
        'تجارب ابن الهيثم في علم البصريات والمنهج العلمي',
      ],
      fr: [
        'Algèbre et algorithmes à la Maison de la Sagesse',
        'Fondation d’Al-Qarawiyyin à Fès par Fatima al-Fihri (859)',
        'Fondation de l’optique expérimentale par Ibn al-Haytham',
      ],
      en: [
        'Algebra & algorithms forged at Baghdad’s House of Wisdom',
        'Al-Qarawiyyin founded in Fez by Fatima al-Fihri (859 CE)',
        'Experimental optics & scientific method by Ibn al-Haytham',
      ],
    },
    badge: { ar: 'عصر العلوم', fr: 'Âge d’or', en: 'Golden Age' },
  },
  {
    id: 'renaissance-modern',
    realm: 'past',
    scene3d: 'ancient',
    year: 1600,
    yearDisplay: { ar: '١٦٠٠ م', fr: '1600', en: '1600 CE' },
    title: {
      ar: 'الرحلات الكبرى وتلاقي الثقافات',
      fr: 'Grands voyages et rencontres culturelles',
      en: 'Age of Exploration & Cultural Exchange',
    },
    subtitle: {
      ar: 'طرق التجارة، الطباعة، الفلك، والعمارة الهندية والأندلسية',
      fr: 'Routes commerciales, imprimerie, astronomie et arts',
      en: 'Global trade routes, printing, astronomy & architectural wonders',
    },
    summary: {
      ar: 'شهد العالم انتقال العلوم والآلات الفلكية والورق عبر القارات، وبناء روائع معمارية عالمية مثل تاج محل وجامع السليمانية.',
      fr: 'Le savoir scientifique et les arts voyagèrent entre les continents, donnant naissance à des chefs-d’œuvre comme le Taj Mahal.',
      en: 'Knowledge, astronomy, and craftsmanship connected continents, birthing enduring wonders including the Taj Mahal and Suleymaniye Mosque.',
    },
    highlights: {
      ar: [
        'رحلات ابن بطوطة العالمية وتدوين حضارات آسيا وأفريقيا',
        'انتشار الطباعة وتوسّع المكتبات العامة',
        'تطور المراصد الفلكية والملاحة البحرية الدقيقة',
      ],
      fr: [
        'Récits de voyage d’Ibn Battuta à travers trois continents',
        'Essor de l’imprimerie et des bibliothèques',
        'Avancées majeures en astronomie et navigation',
      ],
      en: [
        'Ibn Battuta’s journeys documenting Asia & Africa',
        'Rise of printing presses & public libraries',
        'Precision celestial navigation & observatories',
      ],
    },
    badge: { ar: 'تلاقي الحضارات', fr: 'Échanges', en: 'Exchange' },
  },
  {
    id: 'present-world',
    realm: 'present',
    scene3d: 'present',
    year: 2026,
    yearDisplay: { ar: '٢٠٢٦ م · الحاضر', fr: '2026 · Présent', en: '2026 CE · Present' },
    title: {
      ar: 'استكشاف الحاضر وعالم اليوم',
      fr: 'Explorer le présent et le monde d’aujourd’hui',
      en: 'Exploring the Present & Our World',
    },
    subtitle: {
      ar: 'دول العالم، التنوع الثقافي، المعالم، والعلوم الحديثة',
      fr: 'Pays du monde, diversité culturelle et sciences modernes',
      en: 'Nations, cultural heritage, landmarks & connected science',
    },
    summary: {
      ar: 'يعيش أكثر من ٨ مليارات إنسان في قرية عالمية مترابطة، تمتد فيها معالم التراث من فاس ومكة والقدس إلى طوكيو ولندن، بينما تتيح التقنية الحديثة تعلّم المعارف والقرآن الكريم للجميع.',
      fr: 'Plus de 8 milliards d’humains partagent une planète connectée, alliant patrimoine ancestral et technologies modernes d’apprentissage.',
      en: 'Over 8 billion people share an interconnected globe uniting timeless heritage—from Fez and Makkah to Kyoto—with instant knowledge and science.',
    },
    highlights: {
      ar: [
        'تنوع ثقافي ولغوي عبر القارات الخمس وأكثر من ١٩٠ دولة',
        'الطاقات المتجددة، الطب الرقمي، والاتصالات الفضائية',
        'منصات تعليمية تحفظ التراث وتسهّل نشر العلم النافع',
      ],
      fr: [
        'Diversité culturelle sur 5 continents et plus de 190 pays',
        'Énergies renouvelables, médecine moderne et satellites',
        'Éducation numérique préservant le patrimoine humain',
      ],
      en: [
        'Rich cultural diversity across 190+ nations and 5 continents',
        'Renewable energy, precision medicine & orbital satellites',
        'Digital learning preserving heritage for every generation',
      ],
    },
    badge: { ar: 'استكشاف الحاضر', fr: 'Présent', en: 'Present' },
  },
  {
    id: 'future-2150',
    realm: 'future',
    scene3d: 'future',
    year: 2150,
    yearDisplay: { ar: '٢١٥٠ م · المستقبل', fr: '2150 · Futur', en: '2150 CE · Future' },
    title: {
      ar: 'رحلة إلى المستقبل والمدن الخضراء',
      fr: 'Voyage vers le futur et les cités vertes',
      en: 'Journey to the Future & Green Cities',
    },
    subtitle: {
      ar: 'تصورات علمية للعمارة المستدامة، الطاقة النظيفة، والفضاء',
      fr: 'Visions scientifiques d’architecture durable et d’innovation',
      en: 'Scientific visions of sustainable cities, clean energy & daily life',
    },
    summary: {
      ar: 'يتصوّر العلماء مدناً متناغمة مع الطبيعة تعمل بالطاقة الشمسية النظيفة، وتجمع بين الحدائق المعلقة والمواصلات الهادئة والتعليم التفاعلي والابتكار الطبي مع حفظ القيم الإنسانية.',
      fr: 'Les scientifiques imaginent des cités durables alimentées par le soleil, unissant jardins verticaux, mobilité silencieuse et éducation éthique.',
      en: 'Scientists envision bio-friendly cities powered by clean solar energy, uniting sky gardens, silent transit, and ethical technology rooted in human dignity.',
    },
    highlights: {
      ar: [
        'مدن خالية من الانبعاثات مع حدائق عمودية ومياه مُجدّدة',
        'طاقة شمسية مدارية ونقل مغناطيسي فائق السرعة',
        'علم يخدم الإنسان ويحافظ على الأرض بوصفها أمانة',
      ],
      fr: [
        'Villes zéro carbone avec jardins verticaux',
        'Énergie solaire avancée et transport silencieux',
        'Progrès technologique au service de la dignité humaine',
      ],
      en: [
        'Zero-carbon cities integrated with vertical forests',
        'High-efficiency solar arrays & quiet maglev transit',
        'Ethical innovation honoring stewardship of the Earth',
      ],
    },
    badge: { ar: 'رحلة المستقبل', fr: 'Futur', en: 'Future' },
  },
];

export interface TimeMapSite {
  id: string;
  era: TimeRealm;
  /** Real geographic WGS84 coordinates */
  lat: number;
  lng: number;
  yearLabel: Record<Language, string>;
  name: Record<Language, string>;
  country: Record<Language, string>;
  description: Record<Language, string>;
  fact: Record<Language, string>;
}

export const TIME_MAP_SITES: TimeMapSite[] = [
  {
    id: 'fez-qarawiyyin',
    era: 'past',
    lat: 34.06,
    lng: -4.97,
    yearLabel: { ar: '٨٥٩ م', fr: '859', en: '859 CE' },
    name: { ar: 'جامعة القرويين · فاس', fr: 'Al-Qarawiyyin · Fès', en: 'Al-Qarawiyyin · Fez' },
    country: { ar: 'المغرب', fr: 'Maroc', en: 'Morocco' },
    description: {
      ar: 'أسستها السيدة فاطمة الفهرية عام ٨٥٩ م، وتُعدّ أقدم جامعة مستمرة في العالم وتعلّم فيها كبار العلماء.',
      fr: 'Fondée par Fatima al-Fihri en 859, considérée comme la plus ancienne université encore active au monde.',
      en: 'Founded by Fatima al-Fihri in 859 CE, recognized as the world’s oldest continuously operating university.',
    },
    fact: {
      ar: 'خرج منها علماء بارزون أمثال ابن خلدون والإدريسي.',
      fr: 'Fréquentée par des savants illustres comme Ibn Khaldoun.',
      en: 'Scholars such as Ibn Khaldun and Al-Idrisi studied here.',
    },
  },
  {
    id: 'cordoba',
    era: 'past',
    lat: 37.88,
    lng: -4.77,
    yearLabel: { ar: '٧٨٥ م', fr: '785', en: '785 CE' },
    name: { ar: 'قرطبة والأندلس', fr: 'Cordoue · Al-Andalus', en: 'Córdoba · Al-Andalus' },
    country: { ar: 'إسبانيا', fr: 'Espagne', en: 'Spain' },
    description: {
      ar: 'كانت منارةً عالمية للعلوم والمكتبات والعمارة في أوروبا، وتعايشت فيها ثقافات متعددة أبدعت في الطب والفلك.',
      fr: 'Phare européen des bibliothèques, des sciences et de la tolérance culturelle au Moyen Âge.',
      en: 'Europe’s medieval beacon of libraries, astronomy, medicine, and architectural artistry.',
    },
    fact: {
      ar: 'ضمت مكتبتها مئات الآلاف من المخطوطات في شتى العلوم.',
      fr: 'Sa bibliothèque abritait des centaines de milliers de manuscrits.',
      en: 'Its royal library housed hundreds of thousands of manuscripts.',
    },
  },
  {
    id: 'giza',
    era: 'past',
    lat: 29.98,
    lng: 31.13,
    yearLabel: { ar: '٢٥٦٠ ق.م', fr: '2560 av. J.-C.', en: '2560 BCE' },
    name: { ar: 'أهرامات الجيزة', fr: 'Pyramides de Gizeh', en: 'Pyramids of Giza' },
    country: { ar: 'مصر', fr: 'Égypte', en: 'Egypt' },
    description: {
      ar: 'من أقدم عجائب الهندسة البشرية الباقية، صُمّمت بدقة فلكية مذهلة على ضفاف النيل.',
      fr: 'Parmi les plus anciennes merveilles d’ingénierie et d’astronomie de l’humanité.',
      en: 'One of humanity’s oldest surviving wonders, built with astonishing astronomical precision.',
    },
    fact: {
      ar: 'بُني الهرم الأكبر من أكثر من مليوني حجر متقن.',
      fr: 'Plus de deux millions de blocs de pierre parfaitement ajustés.',
      en: 'Over two million precisely aligned limestone and granite blocks.',
    },
  },
  {
    id: 'makkah',
    era: 'past',
    lat: 21.42,
    lng: 39.83,
    yearLabel: { ar: 'تاريخ عريق', fr: 'Histoire sacrée', en: 'Timeless Heritage' },
    name: { ar: 'مكة المكرمة والكعبة المشرفة', fr: 'La Mecque & la Kaaba', en: 'Makkah & the Kaaba' },
    country: { ar: 'المملكة العربية السعودية', fr: 'Arabie saoudite', en: 'Saudi Arabia' },
    description: {
      ar: 'قبلة المسلمين ومهبط الوحي، يتجه إليها مئات الملايين يومياً في صلواتهم بروح واحدة من الأخوة.',
      fr: 'Qibla des musulmans et berceau de la révélation, cœur spirituel de la prière mondiale.',
      en: 'The spiritual heart of Islam and global Qibla toward which believers pray each day.',
    },
    fact: {
      ar: 'فيها نزل أول الوحي على النبي ﷺ في غار حراء.',
      fr: 'C’est à Hira que fut révélé le premier verset du Coran.',
      en: 'Nearby Cave of Hira received the opening verse of the Quran.',
    },
  },
  {
    id: 'al-quds',
    era: 'past',
    lat: 31.78,
    lng: 35.23,
    yearLabel: { ar: 'أرض الأنبياء', fr: 'Terre des Prophètes', en: 'City of Prophets' },
    name: { ar: 'القدس · المسجد الأقصى', fr: 'Jérusalem · Al-Aqsa', en: 'Jerusalem · Al-Aqsa' },
    country: { ar: 'فلسطين', fr: 'Palestine', en: 'Palestine' },
    description: {
      ar: 'أولى القبلتين ومسرى النبي ﷺ، مدينة مباركة عريقة تجمع تاريخ الأنبياء وعمارة قبة الصخرة الخالدة.',
      fr: 'Première Qibla et ville de l’Isra, riche d’un patrimoine prophétique millénaire.',
      en: 'Islam’s first Qibla and site of the Night Journey, steeped in centuries of prophetic heritage.',
    },
    fact: {
      ar: 'شدّ إليها الرحال منذ قرون للعبادة وطلب العلم.',
      fr: 'Lieu de spiritualité et de savoir à travers les siècles.',
      en: 'A revered center of prayer and scholarship across centuries.',
    },
  },
  {
    id: 'baghdad',
    era: 'past',
    lat: 33.31,
    lng: 44.36,
    yearLabel: { ar: '٨٣٠ م', fr: '830', en: '830 CE' },
    name: { ar: 'بغداد · بيت الحكمة', fr: 'Bagdad · Maison de la Sagesse', en: 'Baghdad · House of Wisdom' },
    country: { ar: 'العراق', fr: 'Irak', en: 'Iraq' },
    description: {
      ar: 'مركز الترجمة والابتكار العلمي الأول في العصر العباسي، حيث اجتمع علماء الرياضيات والفلك والطب.',
      fr: 'Centre majeur de traduction et de découvertes scientifiques de l’ère abbasside.',
      en: 'The premier translation and research academy of the Abbasid Golden Age.',
    },
    fact: {
      ar: 'منه انطلق كتاب «الجبر والمقابلة» للخوارزمي.',
      fr: 'C’est là qu’Al-Khwarizmi rédigea le premier traité d’algèbre.',
      en: 'Home to Al-Khwarizmi’s foundational book on algebra.',
    },
  },
  {
    id: 'agra-taj',
    era: 'present',
    lat: 27.17,
    lng: 78.04,
    yearLabel: { ar: '١٦٥٣ م · اليوم', fr: '1653 · Présent', en: '1653 · Present' },
    name: { ar: 'تاج محل · آغرا', fr: 'Taj Mahal · Agra', en: 'Taj Mahal · Agra' },
    country: { ar: 'الهند', fr: 'Inde', en: 'India' },
    description: {
      ar: 'أيقونة معمارية رخامية من روائع العالم الحاضر، تجمع التناظر الهندسي والفن الزخرفي الإسلامي والهندي.',
      fr: 'Chef-d’œuvre en marbre blanc célèbre pour sa symétrie et ses jardins géométriques.',
      en: 'A luminous marble icon blending geometric symmetry, gardens, and enduring craftsmanship.',
    },
    fact: {
      ar: 'يزوره ملايين السياح سنوياً من مختلف ثقافات العالم.',
      fr: 'L’un des monuments les plus visités de la planète.',
      en: 'Welcomes millions of visitors from every corner of the globe.',
    },
  },
  {
    id: 'tokyo',
    era: 'present',
    lat: 35.68,
    lng: 139.65,
    yearLabel: { ar: '٢٠٢٦ م', fr: '2026', en: '2026 CE' },
    name: { ar: 'طوكيو · عاصمة الابتكار', fr: 'Tokyo · Cité d’innovation', en: 'Tokyo · Innovation Hub' },
    country: { ar: 'اليابان', fr: 'Japon', en: 'Japan' },
    description: {
      ar: 'مثال بارز على تناغم التقاليد العريقة مع التقنية الحديثة والقطارات فائقة السرعة والهندسة الذكية.',
      fr: 'Modèle d’alliance entre traditions millénaires, transports rapides et haute technologie.',
      en: 'A vibrant crossroads where timeless cultural traditions meet modern transit and engineering.',
    },
    fact: {
      ar: 'تُعدّ من أكثر مدن العالم تقدماً في السلامة والتنقل.',
      fr: 'Reconnue pour la ponctualité exemplaire de son réseau ferroviaire.',
      en: 'Renowned globally for high-speed rail precision and urban care.',
    },
  },
  {
    id: 'new-york',
    era: 'present',
    lat: 40.71,
    lng: -74.01,
    yearLabel: { ar: '٢٠٢٦ م', fr: '2026', en: '2026 CE' },
    name: { ar: 'نيويورك · ملتقى الثقافات', fr: 'New York · Carrefour mondial', en: 'New York · Global Crossroads' },
    country: { ar: 'الولايات المتحدة', fr: 'États-Unis', en: 'United States' },
    description: {
      ar: 'واحدة من أكثر المدن تنوعاً ثقافياً في الحاضر، تحتضن مئات اللغات والمتاحف والمؤسسات الدولية.',
      fr: 'Une métropole culturelle majeure réunissant des centaines de langues et de cultures.',
      en: 'One of today’s most culturally diverse cities, bringing together languages and heritage worldwide.',
    },
    fact: {
      ar: 'تضم مقر الأمم المتحدة للسلام والتعاون الدولي.',
      fr: 'Abrite le siège des Nations Unies.',
      en: 'Home to the headquarters of the United Nations.',
    },
  },
  {
    id: 'future-oasis',
    era: 'future',
    lat: 24.45,
    lng: 54.37,
    yearLabel: { ar: '٢١٥٠ م', fr: '2150', en: '2150 CE' },
    name: { ar: 'مدينة الواحة الخضراء المستقبلية', fr: 'Cité Oasis Verte 2150', en: 'Green Oasis City 2150' },
    country: { ar: 'تصور علمي مستقبلي', fr: 'Vision scientifique', en: 'Future Vision' },
    description: {
      ar: 'نموذج علمي لمدن المستقبل الشمسية المظلّلة بالحدائق العمودية والتي تحوّل الصحارى إلى بيئات مستدامة.',
      fr: 'Concept scientifique de cité solaire durable transformant les zones arides en jardins vivants.',
      en: 'A scientific blueprint for solar-powered sky-garden cities turning arid regions into thriving green oases.',
    },
    fact: {
      ar: 'تعتمد على الطاقة الشمسية وتحلية المياه النظيفة بالكامل.',
      fr: 'Fonctionne entièrement à l’énergie propre et à l’eau recyclée.',
      en: 'Runs entirely on clean solar power and closed-loop water recycling.',
    },
  },
  {
    id: 'istanbul',
    era: 'past',
    lat: 41.01,
    lng: 28.97,
    yearLabel: { ar: '١٤٥٣ م', fr: '1453', en: '1453 CE' },
    name: { ar: 'إسطنبول · ملتقى القارتين', fr: 'Istanbul · Pont des continents', en: 'Istanbul · Bridge of Continents' },
    country: { ar: 'تركيا', fr: 'Turquie', en: 'Turkey' },
    description: {
      ar: 'حاضرة تاريخية عظيمة تصل آسيا بأوروبا، اشتهرت بروائع العمارة العثمانية والمكتبات والمدارس العلمية.',
      fr: 'Carrefour historique entre l’Asie et l’Europe, célèbre pour son architecture et ses bibliothèques.',
      en: 'A storied capital uniting Asia and Europe, celebrated for grand domes, mosques, and scholarly academies.',
    },
    fact: {
      ar: 'صمّم المعماري سنان فيها مئات الجوامع والجسور والمدارس.',
      fr: 'L’architecte Sinan y bâtit des centaines de chefs-d’œuvre.',
      en: 'Master architect Sinan designed hundreds of enduring landmarks across the city.',
    },
  },
  {
    id: 'samarkand',
    era: 'past',
    lat: 39.65,
    lng: 66.96,
    yearLabel: { ar: '١٤٢٠ م', fr: '1420', en: '1420 CE' },
    name: { ar: 'سمرقند · رصد الفلك وطريق الحرير', fr: 'Samarcande · Route de la Soie', en: 'Samarkand · Silk Road' },
    country: { ar: 'أوزبكستان', fr: 'Ouzbékistan', en: 'Uzbekistan' },
    description: {
      ar: 'لؤلؤة طريق الحرير ومركز فلكي عالمي احتضن مرصد أولوغ بيك ومدارس الفسيفساء الزرقاء.',
      fr: 'Perle de la Route de la Soie, célèbre pour l’observatoire d’Oulough Beg et ses dômes turquoise.',
      en: 'Jewel of the Silk Road, renowned for Ulugh Beg’s astronomical observatory and turquoise tilework.',
    },
    fact: {
      ar: 'قاس علماؤها طول السنة الشمسية بدقة مذهلة قبل التلسكوبات.',
      fr: 'Ses astronomes mesurèrent l’année solaire avec une précision remarquable.',
      en: 'Its astronomers measured the solar year with remarkable accuracy prior to telescopes.',
    },
  },
  {
    id: 'timbuktu',
    era: 'past',
    lat: 16.77,
    lng: -3.01,
    yearLabel: { ar: '١٣٢٧ م', fr: '1327', en: '1327 CE' },
    name: { ar: 'تمبكتو · خزانة المخطوطات', fr: 'Tombouctou · Cité des manuscrits', en: 'Timbuktu · City of Manuscripts' },
    country: { ar: 'مالي', fr: 'Mali', en: 'Mali' },
    description: {
      ar: 'منارة علمية أفريقية كبرى ضمّت جامعة سنكوري ومئات الآلاف من المخطوطات في الفقه والفلك والطب.',
      fr: 'Grand centre universitaire africain abritant l’université de Sankoré et des milliers de manuscrits.',
      en: 'A famed African seat of learning home to Sankoré University and vast libraries of manuscripts.',
    },
    fact: {
      ar: 'تجاوز عدد مخطوطاتها المحفوظة مئات الآلاف في مختلف العلوم.',
      fr: 'Plusieurs centaines de milliers de manuscrits y furent préservés.',
      en: 'Hundreds of thousands of historic manuscripts covering law, science, and astronomy survive there.',
    },
  },
];

export interface HistoricalFigure {
  id: string;
  era: TimeRealm;
  years: string;
  name: Record<Language, string>;
  field: Record<Language, string>;
  origin: Record<Language, string>;
  bio: Record<Language, string>;
  legacy: Record<Language, string>;
}

export const HISTORICAL_FIGURES: HistoricalFigure[] = [
  {
    id: 'khwarizmi',
    era: 'past',
    years: '780 – 850',
    name: { ar: 'محمد بن موسى الخوارزمي', fr: 'Al-Khwarizmi', en: 'Al-Khwarizmi' },
    field: { ar: 'الرياضيات والخوارزميات', fr: 'Mathématiques & algorithmes', en: 'Mathematics & Algorithms' },
    origin: { ar: 'خوارزم · بغداد', fr: 'Khwarizm · Bagdad', en: 'Khwarizm · Baghdad' },
    bio: {
      ar: 'عالم فذ في بيت الحكمة ببغداد، وضع أسس علم الجبر الحديث، ومن اسمه اشتُق مصطلح «الخوارزميات» (Algorithm) التي تقوم عليها الحواسيب اليوم.',
      fr: 'Père de l’algèbre moderne à la Maison de la Sagesse ; son nom donna naissance au mot « algorithme ».',
      en: 'Pioneer of modern algebra at Baghdad’s House of Wisdom; his name gave rise to the word "algorithm."',
    },
    legacy: {
      ar: 'كل تطبيق وحاسوب حديث يعتمد على منطق الخوارزميات.',
      fr: 'Toute l’informatique moderne repose sur la logique algorithmique.',
      en: 'Every modern computer and app relies on algorithmic thinking.',
    },
  },
  {
    id: 'fatima-fihri',
    era: 'past',
    years: '800 – 880',
    name: { ar: 'فاطمة الفهرية', fr: 'Fatima al-Fihri', en: 'Fatima al-Fihri' },
    field: { ar: 'التعليم وتأسيس الجامعات', fr: 'Éducation & universités', en: 'Education & Universities' },
    origin: { ar: 'القيروان · فاس', fr: 'Kairouan · Fès', en: 'Kairouan · Fez' },
    bio: {
      ar: 'سيدة عالمة كرّمت العلم فوقفت مالها لبناء جامع وجامعة القرويين في فاس بالمغرب، فصارت منارة علمية عالمية مستمرة لأكثر من ١١ قرناً.',
      fr: 'Fondatrice d’Al-Qarawiyyin à Fès, offrant au monde la plus ancienne université encore en activité.',
      en: 'Visionary founder of Al-Qarawiyyin in Fez, gifting humanity the world’s oldest continuously operating university.',
    },
    legacy: {
      ar: 'نموذج خالد لوقف العلم ودور المرأة في بناء الحضارة.',
      fr: 'Symbole durable du savoir accessible et du mécénat éducatif.',
      en: 'An enduring model of charitable scholarship and civic leadership.',
    },
  },
  {
    id: 'ibn-haytham',
    era: 'past',
    years: '965 – 1040',
    name: { ar: 'الحسن بن الهيثم', fr: 'Ibn al-Haytham', en: 'Ibn al-Haytham' },
    field: { ar: 'البصريات والفيزياء التجريبية', fr: 'Optique & méthode scientifique', en: 'Optics & Scientific Method' },
    origin: { ar: 'البصرة · القاهرة', fr: 'Bassora · Le Caire', en: 'Basra · Cairo' },
    bio: {
      ar: 'أثبت أن الرؤية تحدث بدخول الضوء إلى العين، ووضع أركان المنهج العلمي التجريبي القائم على الملاحظة والتجربة والبرهان.',
      fr: 'Démontra comment la lumière entre dans l’œil et posa les bases de la méthode expérimentale moderne.',
      en: 'Explained how light enables vision and pioneered the experimental scientific method of hypothesis and proof.',
    },
    legacy: {
      ar: 'مهّد لاختراع الكاميرا والعدسات والبصريات الحديثة.',
      fr: 'Précurseur des lentilles optiques et de la photographie.',
      en: 'Laid the groundwork for lenses, cameras, and modern optics.',
    },
  },
  {
    id: 'ibn-sina',
    era: 'past',
    years: '980 – 1037',
    name: { ar: 'ابن سينا', fr: 'Ibn Sina (Avicenne)', en: 'Ibn Sina (Avicenna)' },
    field: { ar: 'الطب والفلسفة', fr: 'Médecine & philosophie', en: 'Medicine & Philosophy' },
    origin: { ar: 'بخارى · أصفهان', fr: 'Boukhara · Ispahan', en: 'Bukhara · Isfahan' },
    bio: {
      ar: 'ألّف كتاب «القانون في الطب» الذي ظل المرجع الطبي الرئيسي في جامعات العالم لأكثر من ستة قرون.',
      fr: 'Auteur du Canon de la médecine, manuel de référence mondial durant plus de six siècles.',
      en: 'Author of The Canon of Medicine, the leading medical textbook in universities across continents for six centuries.',
    },
    legacy: {
      ar: 'أسهم في ترسيخ الأخلاقيات الطبية والبحث السريري.',
      fr: 'Pionnier de l’observation clinique et de la pharmacologie.',
      en: 'Advanced clinical diagnosis, pharmacology, and medical ethics.',
    },
  },
  {
    id: 'ibn-battuta',
    era: 'past',
    years: '1304 – 1369',
    name: { ar: 'ابن بطوطة', fr: 'Ibn Battuta', en: 'Ibn Battuta' },
    field: { ar: 'الرحلات والجغرافيا', fr: 'Exploration & géographie', en: 'Travel & Geography' },
    origin: { ar: 'طنجة · المغرب', fr: 'Tanger · Maroc', en: 'Tangier · Morocco' },
    bio: {
      ar: 'أعظم رحالة في التاريخ الوسيط، قطع أكثر من ١١٧ ألف كيلومتر عبر أفريقيا وآسيا والأندلس ودوّن عادات الشعوب وحضاراتها.',
      fr: 'Grand voyageur marocain qui parcourut plus de 117 000 km à travers l’Afrique, l’Asie et l’Europe.',
      en: 'Celebrated Moroccan explorer who traveled over 117,000 km, chronicling diverse societies across three continents.',
    },
    legacy: {
      ar: 'ترك كتاب «تحفة النظار» شاهداً فريداً على تاريخ العالم.',
      fr: 'Sa Rihla demeure un témoignage historique irremplaçable.',
      en: 'His travelogue remains a priceless chronicle of world cultures.',
    },
  },
  {
    id: 'mariam-astrulabi',
    era: 'past',
    years: '900s',
    name: { ar: 'مريم الإسطرلابي', fr: 'Mariam al-Asturlabi', en: 'Mariam al-Asturlabi' },
    field: { ar: 'علم الفلك والأجهزة الدقيقة', fr: 'Astronomie & astrolabes', en: 'Astronomy & Instruments' },
    origin: { ar: 'حلب · الشام', fr: 'Alep · Syrie', en: 'Aleppo · Syria' },
    bio: {
      ar: 'برعت في صناعة الإسطرلابات المعقّدة التي ساعدت المسافرين والعلماء على تحديد مواقيت الصلاة واتجاه القبلة ومواقع النجوم.',
      fr: 'Maîtresse artisane d’astrolabes complexes utilisés pour la navigation et les heures de prière.',
      en: 'Master maker of intricate astrolabes guiding travelers, astronomers, prayer times, and Qibla direction.',
    },
    legacy: {
      ar: 'مهدت الإسطرلابات لأجهزة الملاحة وتحديد المواقع اليوم.',
      fr: 'Ancêtre direct des systèmes modernes de navigation céleste.',
      en: 'Direct conceptual ancestor of modern celestial navigation tools.',
    },
  },
  {
    id: 'present-innovators',
    era: 'present',
    years: '2026',
    name: { ar: 'روّاد العلم المعاصرون', fr: 'Pionniers contemporains', en: 'Contemporary Innovators' },
    field: { ar: 'الطب والبيئة والفضاء', fr: 'Santé, climat & espace', en: 'Medicine, Climate & Space' },
    origin: { ar: 'عالم مترابط', fr: 'Monde connecté', en: 'Connected World' },
    bio: {
      ar: 'يتعاون اليوم علماء من جميع الجنسيات في مختبرات الطاقة النظيفة والطب الجيني واستكشاف الفضاء لخدمة البشرية وحماية كوكب الأرض.',
      fr: 'Aujourd’hui, chercheurs de tous pays collaborent pour la santé mondiale et les énergies durables.',
      en: 'Today, researchers worldwide collaborate on clean energy, global health, and space science for shared benefit.',
    },
    legacy: {
      ar: 'المعرفة الإنسانية ثمرة تعاون وتكامل بين الأمم.',
      fr: 'Le savoir grandit par la coopération entre les peuples.',
      en: 'Human knowledge flourishes through global cooperation.',
    },
  },
  {
    id: 'future-architects',
    era: 'future',
    years: '2150',
    name: { ar: 'معماريو المستقبل المستدام', fr: 'Bâtisseurs du futur durable', en: 'Future Eco-Architects' },
    field: { ar: 'المدن الذكية والاستدامة', fr: 'Cités vertes & éthique', en: 'Eco-Cities & Ethics' },
    origin: { ar: 'أجيال الغد', fr: 'Générations futures', en: 'Tomorrow’s Generations' },
    bio: {
      ar: 'أبناؤنا الذين يصمّمون مدناً رحيمة بالإنسان والبيئة، تجمع بين روعة العلم ونور الأخلاق والإيمان بالمسؤولية تجاه الأرض.',
      fr: 'Les générations qui uniront génie écologique, solidarité et responsabilité éthique.',
      en: 'The coming generations uniting ecological design, compassion, and responsible stewardship of our planet.',
    },
    legacy: {
      ar: 'مستقبلٌ أكثر إشراقاً يبدأ بالتعلّم اليوم.',
      fr: 'Un avenir lumineux commence par apprendre aujourd’hui.',
      en: 'A brighter tomorrow begins with learning today.',
    },
  },
];

export interface TimeQuizQuestion {
  id: string;
  era: TimeRealm;
  question: Record<Language, string>;
  options: Record<Language, string[]>;
  correctIndex: number;
  explanation: Record<Language, string>;
}

export const TIME_JOURNEY_QUIZZES: TimeQuizQuestion[] = [
  {
    id: 'tj1',
    era: 'past',
    question: {
      ar: 'من أسّس أقدم جامعة مستمرة في العالم بمدينة فاس عام ٨٥٩ م؟',
      fr: 'Qui a fondé l’université Al-Qarawiyyin à Fès en 859 ?',
      en: 'Who founded Al-Qarawiyyin University in Fez in 859 CE?',
    },
    options: {
      ar: ['فاطمة الفهرية', 'الخوارزمي', 'ابن بطوطة', 'ابن سينا'],
      fr: ['Fatima al-Fihri', 'Al-Khwarizmi', 'Ibn Battuta', 'Ibn Sina'],
      en: ['Fatima al-Fihri', 'Al-Khwarizmi', 'Ibn Battuta', 'Ibn Sina'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'أسستها السيدة فاطمة الفهرية عام ٨٥٩ م لتكون منارةً علمية عالمية.',
      fr: 'Fatima al-Fihri fonda Al-Qarawiyyin en 859 à Fès.',
      en: 'Fatima al-Fihri established Al-Qarawiyyin in Fez in 859 CE.',
    },
  },
  {
    id: 'tj2',
    era: 'past',
    question: {
      ar: 'من هو العالم الذي اشتُق من اسمه مصطلح «الخوارزميات»؟',
      fr: 'De quel savant vient le mot « algorithme » ?',
      en: 'Which scholar inspired the word "algorithm"?',
    },
    options: {
      ar: ['ابن الهيثم', 'الخوارزمي', 'الإدريسي', 'الزهراوي'],
      fr: ['Ibn al-Haytham', 'Al-Khwarizmi', 'Al-Idrisi', 'Al-Zahrawi'],
      en: ['Ibn al-Haytham', 'Al-Khwarizmi', 'Al-Idrisi', 'Al-Zahrawi'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'محمد بن موسى الخوارزمي رائد الجبر والرياضيات في بيت الحكمة ببغداد.',
      fr: 'Al-Khwarizmi, maître de l’algèbre à la Maison de la Sagesse.',
      en: 'Al-Khwarizmi pioneered algebra at Baghdad’s House of Wisdom.',
    },
  },
  {
    id: 'tj3',
    era: 'past',
    question: {
      ar: 'أي مدينة احتضنت «بيت الحكمة» في العصر الذهبي الإسلامي؟',
      fr: 'Quelle ville abritait la Maison de la Sagesse ?',
      en: 'Which city was home to the House of Wisdom?',
    },
    options: {
      ar: ['بغداد', 'روما', 'باريس', 'طوكيو'],
      fr: ['Bagdad', 'Rome', 'Paris', 'Tokyo'],
      en: ['Baghdad', 'Rome', 'Paris', 'Tokyo'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'كانت بغداد عاصمة العلم والترجمة والابتكار في العصر العباسي.',
      fr: 'Bagdad fut le grand foyer scientifique abbasside.',
      en: 'Baghdad served as the leading center of learning in the Abbasid era.',
    },
  },
  {
    id: 'tj4',
    era: 'past',
    question: {
      ar: 'بأي علمٍ اشتهر العالم الحسن بن الهيثم؟',
      fr: 'Dans quel domaine excella Ibn al-Haytham ?',
      en: 'Which field is Ibn al-Haytham most celebrated for pioneering?',
    },
    options: {
      ar: ['علم البصريات والضوء', 'علم الزراعة', 'النحت', 'اللغات'],
      fr: ['L’optique et la lumière', 'L’agriculture', 'La sculpture', 'La poésie'],
      en: ['Optics and light', 'Agriculture', 'Sculpture', 'Linguistics'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'أسس ابن الهيثم علم البصريات الحديث ورسّخ المنهج العلمي التجريبي.',
      fr: 'Il révolutionna l’optique et la méthode expérimentale.',
      en: 'He revolutionized optics and the experimental scientific method.',
    },
  },
  {
    id: 'tj5',
    era: 'present',
    question: {
      ar: 'في أي دولة تقع أهرامات الجيزة الشهيرة؟',
      fr: 'Dans quel pays se trouvent les pyramides de Gizeh ?',
      en: 'In which country are the Pyramids of Giza located?',
    },
    options: {
      ar: ['مصر', 'المغرب', 'الهند', 'إسبانيا'],
      fr: ['Égypte', 'Maroc', 'Inde', 'Espagne'],
      en: ['Egypt', 'Morocco', 'India', 'Spain'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'تقع أهرامات الجيزة في مصر قرب القاهرة وهي من أعظم معالم التاريخ البشري.',
      fr: 'Les pyramides de Gizeh se situent près du Caire en Égypte.',
      en: 'The Pyramids of Giza stand near Cairo in Egypt.',
    },
  },
  {
    id: 'tj6',
    era: 'present',
    question: {
      ar: 'في أي دولة يوجد معلم تاج محل المعماري؟',
      fr: 'Où se trouve le célèbre Taj Mahal ?',
      en: 'Where is the iconic Taj Mahal located?',
    },
    options: {
      ar: ['تركيا', 'الهند', 'اليابان', 'المغرب'],
      fr: ['Turquie', 'Inde', 'Japon', 'Maroc'],
      en: ['Turkey', 'India', 'Japan', 'Morocco'],
    },
    correctIndex: 1,
    explanation: {
      ar: 'يقع تاج محل في مدينة آغرا بالهند ويتميز بالرخام الأبيض والتناظر الفريد.',
      fr: 'Le Taj Mahal se situe à Agra en Inde.',
      en: 'The Taj Mahal stands in Agra, India.',
    },
  },
  {
    id: 'tj7',
    era: 'future',
    question: {
      ar: 'ما المصدر الرئيسي المتوقع للطاقة في المدن الخضراء المستقبلية؟',
      fr: 'Quelle énergie dominera les cités vertes du futur ?',
      en: 'Which energy source anchors scientific visions of green future cities?',
    },
    options: {
      ar: ['الطاقة الشمسية والنظيفة', 'الفحم', 'حرق الحطب', 'الديزل'],
      fr: ['L’énergie solaire et propre', 'Le charbon', 'Le bois', 'Le diesel'],
      en: ['Solar & clean renewables', 'Coal', 'Wood burning', 'Diesel'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'الطاقة الشمسية والنظيفة أساس الاستدامة وحماية الأرض للأجيال القادمة.',
      fr: 'Les énergies renouvelables protègent l’environnement durablement.',
      en: 'Clean solar and renewable energy protect the planet for future generations.',
    },
  },
  {
    id: 'tj8',
    era: 'future',
    question: {
      ar: 'كيف تساعد الحدائق العمودية مدن المستقبل؟',
      fr: 'Comment les jardins verticaux aident-ils les villes futures ?',
      en: 'How do vertical sky gardens benefit future cities?',
    },
    options: {
      ar: ['تنقية الهواء وتلطيف الحرارة', 'زيادة التلوث', 'إهدار المياه', 'إخفاء الشمس'],
      fr: ['Purifier l’air et rafraîchir la ville', 'Augmenter la pollution', 'Gaspiller l’eau', 'Réduire la lumière'],
      en: ['Purify air & naturally cool cities', 'Increase pollution', 'Waste water', 'Block daylight'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'تعمل الحدائق العمودية على تحسين جودة الهواء وتقليل الحرارة وإضفاء الجمال الطبيعي.',
      fr: 'Ils améliorent la qualité de l’air et réduisent la chaleur urbaine.',
      en: 'They improve air quality, cool buildings naturally, and bring serene nature indoors.',
    },
  },
  {
    id: 'tj9',
    era: 'past',
    question: {
      ar: 'أي مدينة أفريقية اشتهرت بجامعة سنكوري ومئات الآلاف من المخطوطات؟',
      fr: 'Quelle cité africaine est célèbre pour l’université de Sankoré et ses manuscrits ?',
      en: 'Which African city became famous for Sankoré University and vast manuscript libraries?',
    },
    options: {
      ar: ['تمبكتو', 'طوكيو', 'لندن', 'قرطبة'],
      fr: ['Tombouctou', 'Tokyo', 'Londres', 'Cordoue'],
      en: ['Timbuktu', 'Tokyo', 'London', 'Córdoba'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'كانت تمبكتو في مالي من أعظم مراكز العلم والمخطوطات في غرب أفريقيا.',
      fr: 'Tombouctou au Mali fut un phare scientifique majeur en Afrique.',
      en: 'Timbuktu in Mali stood as a premier West African center of scholarship.',
    },
  },
  {
    id: 'tj10',
    era: 'past',
    question: {
      ar: 'ما الأداة الفلكية التي برعت مريم الإسطرلابي في صناعتها لتحديد المواقيت والقبلة؟',
      fr: 'Quel instrument astronomique Mariam al-Asturlabi excellait-elle à fabriquer ?',
      en: 'Which astronomical instrument did Mariam al-Asturlabi master crafting?',
    },
    options: {
      ar: ['الإسطرلاب', 'القطار', 'الطباعة', 'البوصلة الرقمية'],
      fr: ['L’astrolabe', 'Le train', 'L’imprimerie', 'Le GPS'],
      en: ['The astrolabe', 'The locomotive', 'Printing press', 'Digital GPS'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'ساعد الإسطرلاب المسافرين والفلكيين على تحديد أوقات الصلاة واتجاه القبلة ومواقع النجوم.',
      fr: 'L’astrolabe guidait les voyageurs, les heures de prière et la Qibla.',
      en: 'The astrolabe helped determine prayer times, Qibla direction, and star positions.',
    },
  },
  {
    id: 'tj11',
    era: 'present',
    question: {
      ar: 'أي رحّالة مغربي دوّن رحلاته التي تجاوزت ١١٧ ألف كيلومتر عبر القارات الثلاث؟',
      fr: 'Quel voyageur marocain a parcouru plus de 117 000 km à travers trois continents ?',
      en: 'Which Moroccan traveler documented journeys spanning over 117,000 km across three continents?',
    },
    options: {
      ar: ['ابن بطوطة', 'ابن سينا', 'أحمد شوقي', 'الإدريسي'],
      fr: ['Ibn Battuta', 'Ibn Sina', 'Al-Kindi', 'Al-Idrisi'],
      en: ['Ibn Battuta', 'Ibn Sina', 'Al-Kindi', 'Al-Idrisi'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'انطلق ابن بطوطة من طنجة عام ١٣٢٥ م وكتب رحلته الشهيرة «تحفة النظار».',
      fr: 'Parti de Tanger en 1325, Ibn Battuta nous a légué sa célèbre Rihla.',
      en: 'Setting out from Tangier in 1325 CE, Ibn Battuta left his renowned Rihla travelogue.',
    },
  },
  {
    id: 'tj12',
    era: 'future',
    question: {
      ar: 'ما القيمة الأساسية التي يجب أن تصاحب التطور العلمي في المستقبل؟',
      fr: 'Quelle valeur essentielle doit accompagner le progrès scientifique du futur ?',
      en: 'Which core principle should guide scientific innovation in the future?',
    },
    options: {
      ar: ['الأخلاق وحفظ الأرض وخدمة الإنسان', 'التسابق دون ضوابط', 'إهمال البيئة', 'احتكار المعرفة'],
      fr: ['L’éthique et la protection de la Terre', 'La course sans limites', 'Négliger la nature', 'Fermer le savoir'],
      en: ['Ethics, stewardship & serving humanity', 'Unchecked rivalry', 'Ignoring nature', 'Hoarding knowledge'],
    },
    correctIndex: 0,
    explanation: {
      ar: 'العلم النافع المقترن بالأخلاق وحسن عمارة الأرض هو طريق المستقبل المشرق.',
      fr: 'La science guidée par l’éthique protège l’humanité et la planète.',
      en: 'Beneficial knowledge anchored in ethics builds a sustainable, dignified future.',
    },
  },
];
