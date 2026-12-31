import { Language } from '../i18n/translations';

export type SeerahEra = 'makkah' | 'madinah';

export interface SeerahMilestone {
  id: string;
  era: SeerahEra;
  yearLabel: Record<Language, string>;
  location: Record<Language, string>;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  lessons: Record<Language, string[]>;
  reference: Record<Language, string>;
}

export const SEERAH_MILESTONES: SeerahMilestone[] = [
  {
    id: 'birth',
    era: 'makkah',
    yearLabel: {
      ar: 'عام الفيل (٥٧١ م)',
      fr: "Année de l'Éléphant (571)",
      en: 'Year of the Elephant (571 CE)',
    },
    location: { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Makkah' },
    title: {
      ar: 'المولد المبارك والنشأة الكريمة',
      fr: 'La noble naissance et la jeunesse',
      en: 'The Blessed Birth & Noble Youth',
    },
    summary: {
      ar: 'وُلد النبي محمد ﷺ يتيم الأب في مكة المكرمة، فنشأ على الصدق والأمانة حتى عُرف بين قومه بلقب الصادق الأمين قبل البعثة.',
      fr: 'Le Prophète Muhammad ﷺ naquit à La Mecque et grandit dans la droiture, au point d’être surnommé As-Sadiq Al-Amin (le Véridique, le Digne de confiance).',
      en: 'Prophet Muhammad ﷺ was born in Makkah and grew up known across his community as As-Sadiq Al-Amin (the Truthful, the Trustworthy).',
    },
    lessons: {
      ar: ['قيمة الصدق والأمانة أساس لبناء الثقة.', 'الرحمة باليتيم ومكارم الأخلاق منذ الصغر.'],
      fr: ['La véracité et la fiabilité fondent la confiance.', 'La bienveillance envers les orphelins.'],
      en: ['Truthfulness and trustworthiness build lasting trust.', 'Compassion and care for orphans.'],
    },
    reference: {
      ar: 'سورة الضحى · السيرة النبوية لابن هشام',
      fr: 'Sourate Ad-Duha · Sira d’Ibn Hisham',
      en: 'Surah Ad-Duha · Seerah Ibn Hisham',
    },
  },
  {
    id: 'revelation',
    era: 'makkah',
    yearLabel: {
      ar: '١٣ قبل الهجرة (٦١٠ م)',
      fr: "13 av. l'Hégire (610)",
      en: '13 BH (610 CE)',
    },
    location: { ar: 'غار حراء · مكة', fr: 'Grotte de Hira · La Mecque', en: 'Cave of Hira · Makkah' },
    title: {
      ar: 'بدء الوحي ونزول «اقرأ»',
      fr: 'Le début de la Révélation « Lis »',
      en: 'Beginning of Revelation: "Read!"',
    },
    summary: {
      ar: 'نزل جبريل عليه السلام بأول آيات القرآن الكريم في غار حراء: ﴿اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ﴾، لتبدأ رسالة العلم والهداية للعالمين.',
      fr: 'L’ange Jibril apporta les premiers versets du Coran : « Lis au nom de ton Seigneur qui a créé », ouvrant un message universel de savoir et de guidance.',
      en: 'Angel Jibril delivered the opening verses of the Quran: "Read in the name of your Lord who created," inaugurating a universal message of knowledge and mercy.',
    },
    lessons: {
      ar: ['الإسلام يبدأ بطلب العلم والتدبر.', 'دور السيدة خديجة رضي الله عنها في الدعم والطمأنينة.'],
      fr: ['La foi commence par le savoir et la réflexion.', 'Le soutien exemplaire de Khadija (qu’Allah l’agrée).'],
      en: ['Faith begins with learning and reflection.', 'The supportive wisdom of Khadijah (may Allah be pleased with her).'],
    },
    reference: {
      ar: 'سورة العلق ١–٥ · صحيح البخاري',
      fr: 'Sourate Al-Alaq 1-5 · Sahih al-Bukhari',
      en: 'Surah Al-Alaq 1–5 · Sahih al-Bukhari',
    },
  },
  {
    id: 'patience-makkah',
    era: 'makkah',
    yearLabel: {
      ar: '١٠–٣ قبل الهجرة',
      fr: "10-3 av. l'Hégire",
      en: '10–3 BH',
    },
    location: { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Makkah' },
    title: {
      ar: 'الصبر على الأذى وعام الحزن',
      fr: 'La persévérance et l’Année de la Tristesse',
      en: 'Steadfastness & the Year of Sorrow',
    },
    summary: {
      ar: 'رغم الحصار وفقدان السند بوفاة عمه أبي طالب وزوجته خديجة رضي الله عنها، ثبت النبي ﷺ على الدعوة بالرحمة والدعاء بالهداية لأهل الطائف.',
      fr: 'Malgré les épreuves et la perte de Khadija et d’Abu Talib, le Prophète ﷺ demeura patient et pria pour la guidance des habitants de Taïf.',
      en: 'Despite hardship and losing Khadijah and Abu Talib, the Prophet ﷺ persevered with mercy and prayed for the guidance of the people of Ta’if.',
    },
    lessons: {
      ar: ['مقابلة الإساءة بالعفو والدعاء بالخير.', 'الفرج يأتي مع الصبر والثقة بالله.'],
      fr: ['Répondre à la dureté par la miséricorde.', 'Après la difficulté vient la facilité.'],
      en: ['Meeting hostility with forgiveness and prayer.', 'Ease and relief follow patient perseverance.'],
    },
    reference: {
      ar: 'صحيح البخاري · صحيح مسلم',
      fr: 'Sahih al-Bukhari · Sahih Muslim',
      en: 'Sahih al-Bukhari · Sahih Muslim',
    },
  },
  {
    id: 'isra-miraj',
    era: 'makkah',
    yearLabel: {
      ar: '٢ قبل الهجرة (٦٢٠ م)',
      fr: "2 av. l'Hégire (620)",
      en: '2 BH (620 CE)',
    },
    location: {
      ar: 'مكة ← القدس ← السماوات العلا',
      fr: 'La Mecque → Jérusalem → Cieux',
      en: 'Makkah → Jerusalem → The Heavens',
    },
    title: {
      ar: 'الإسراء والمعراج وفرض الصلاة',
      fr: 'Al-Isra wal-Mi’raj et la prière',
      en: 'Al-Isra wal-Mi’raj & the Gift of Prayer',
    },
    summary: {
      ar: 'أكرم الله نبيه ﷺ برحلة الإسراء إلى المسجد الأقصى والمعراج إلى السماوات العلا، حيث فُرضت الصلوات الخمس رحمةً وتثبيتاً لقلوب المؤمنين.',
      fr: 'Allah honora Son Prophète ﷺ par le voyage nocturne et l’ascension céleste, où les cinq prières quotidiennes furent prescrites comme lien direct avec le Créateur.',
      en: 'Allah honored His Prophet ﷺ with the Night Journey and Ascension, during which the five daily prayers were gifted to believers.',
    },
    lessons: {
      ar: ['الصلاة هي صلة العبد المباشرة بربه.', 'اليقين والتصديق كما جسّده أبو بكر الصديق.'],
      fr: ['La prière est un lien intime avec Allah.', 'La constance de la foi face à l’épreuve.'],
      en: ['Prayer is the believer’s direct spiritual ascent.', 'Unwavering trust exemplified by Abu Bakr.'],
    },
    reference: {
      ar: 'سورة الإسراء ١ · صحيح البخاري',
      fr: 'Sourate Al-Isra 1 · Sahih al-Bukhari',
      en: 'Surah Al-Isra 1 · Sahih al-Bukhari',
    },
  },
  {
    id: 'hijrah',
    era: 'madinah',
    yearLabel: {
      ar: '١ هـ (٦٢٢ م)',
      fr: '1 H (622)',
      en: '1 AH (622 CE)',
    },
    location: { ar: 'مكة ← المدينة المنورة', fr: 'La Mecque → Médine', en: 'Makkah → Madinah' },
    title: {
      ar: 'الهجرة النبوية المباركة',
      fr: 'L’Hégire vers Médine',
      en: 'The Blessed Hijrah to Madinah',
    },
    summary: {
      ar: 'هاجر النبي ﷺ مع صاحبه أبي بكر الصديق رضي الله عنه إلى المدينة المنورة بالتخطيط الدقيق والتوكل الكامل على الله: ﴿لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا﴾.',
      fr: 'Accompagné d’Abu Bakr, le Prophète ﷺ migra vers Médine en alliant préparation minutieuse et confiance totale en Allah : « Ne t’afflige pas, Allah est avec nous. »',
      en: 'With Abu Bakr, the Prophet ﷺ migrated to Madinah, uniting careful planning with complete trust in Allah: "Do not grieve; indeed Allah is with us."',
    },
    lessons: {
      ar: ['الجمع بين الأخذ بالأسباب والتوكل على الله.', 'الهجرة بداية التقويم الهجري وبناء المجتمع.'],
      fr: ['Allier effort responsable et confiance en Allah.', 'Naissance du calendrier hégirien.'],
      en: ['Balancing sound planning with reliance on Allah.', 'Foundation of the Hijri calendar.'],
    },
    reference: {
      ar: 'سورة التوبة ٤٠ · صحيح البخاري',
      fr: 'Sourate At-Tawbah 40 · Sahih al-Bukhari',
      en: 'Surah At-Tawbah 40 · Sahih al-Bukhari',
    },
  },
  {
    id: 'madinah-society',
    era: 'madinah',
    yearLabel: {
      ar: '١ هـ (٦٢٢ م)',
      fr: '1 H (622)',
      en: '1 AH (622 CE)',
    },
    location: { ar: 'المدينة المنورة', fr: 'Médine', en: 'Madinah' },
    title: {
      ar: 'بناء المسجد والمؤاخاة ووثيقة المدينة',
      fr: 'La mosquée, la fraternité et la Charte de Médine',
      en: 'The Mosque, Brotherhood & Charter of Madinah',
    },
    summary: {
      ar: 'أسس النبي ﷺ المسجد النبوي مركزاً للعلم والعبادة، وآخى بين المهاجرين والأنصار، ووضع وثيقة المدينة لإرساء العدل والتعايش السلمي بين جميع مكونات المجتمع.',
      fr: 'Le Prophète ﷺ bâtit la mosquée comme foyer de savoir, unit les Muhajirun et les Ansar en fraternité et rédigea la Charte de Médine garantissant justice et coexistence.',
      en: 'The Prophet ﷺ established the Prophet’s Mosque, united the Muhajirun and Ansar in brotherhood, and authored the Charter of Madinah safeguarding justice and coexistence.',
    },
    lessons: {
      ar: ['المسجد منارة للعبادة والتعلم والتكافل.', 'إرساء العدل والمواطنة واحترام العهود.'],
      fr: ['La solidarité fraternelle transcende les origines.', 'Justice et respect des pactes civiques.'],
      en: ['Solidarity transcends tribal or geographic lines.', 'Justice and honoring civic agreements.'],
    },
    reference: {
      ar: 'السيرة النبوية لابن هشام · صحيح البخاري',
      fr: 'Sira d’Ibn Hisham · Sahih al-Bukhari',
      en: 'Seerah Ibn Hisham · Sahih al-Bukhari',
    },
  },
  {
    id: 'badr',
    era: 'madinah',
    yearLabel: {
      ar: '٢ هـ (٦٢٤ م)',
      fr: '2 H (624)',
      en: '2 AH (624 CE)',
    },
    location: { ar: 'بدر', fr: 'Badr', en: 'Badr' },
    title: {
      ar: 'غزوة بدر · يوم الفرقان',
      fr: 'La bataille de Badr · Jour du Discernement',
      en: 'Battle of Badr · Day of Criterion',
    },
    summary: {
      ar: 'شهدت السنة الثانية للهجرة أول نصر حاسم في الدفاع عن المدينة، حيث أخذ النبي ﷺ بالشورى وتضرع بالدعاء فكان النصر بالإخلاص والوحدة لا بالكثرة.',
      fr: 'Par la consultation (shura), la prière sincère et la cohésion, la petite communauté de Médine remporta une victoire décisive pour protéger sa liberté.',
      en: 'Through consultation (shura), sincere supplication, and unity, the outnumbered community earned a decisive victory defending Madinah.',
    },
    lessons: {
      ar: ['أهمية الشورى واحترام الرأي الحكيم.', 'الإحسان إلى الأسرى وتعليم القراءة والكتابة.'],
      fr: ['La force de la consultation (shura).', 'La clémence envers les captifs (enseigner à lire).'],
      en: ['Value of wise consultation.', 'Mercy toward captives, including ransom through teaching literacy.'],
    },
    reference: {
      ar: 'سورة الأنفال · صحيح مسلم',
      fr: 'Sourate Al-Anfal · Sahih Muslim',
      en: 'Surah Al-Anfal · Sahih Muslim',
    },
  },
  {
    id: 'hudaybiyyah',
    era: 'madinah',
    yearLabel: {
      ar: '٦ هـ (٦٢٨ م)',
      fr: '6 H (628)',
      en: '6 AH (628 CE)',
    },
    location: { ar: 'الحديبية', fr: 'Al-Hudaybiyyah', en: 'Al-Hudaybiyyah' },
    title: {
      ar: 'صلح الحديبية · الفتح المبين',
      fr: 'Le traité d’Al-Hudaybiyyah · Victoire éclatante',
      en: 'Treaty of Hudaybiyyah · Manifest Victory',
    },
    summary: {
      ar: 'اختار النبي ﷺ السلام والحكمة بتوقيع صلح الحديبية، فسماه القرآن ﴿فَتْحًا مُبِينًا﴾ لأنه فتح باب الدعوة بالحوار والأمان ليدخل الناس في الإسلام أفواجاً.',
      fr: 'En privilégiant la paix et la sagesse, le traité d’Al-Hudaybiyyah fut qualifié par le Coran de « victoire éclatante », favorisant le dialogue et la sérénité.',
      en: 'By choosing peace and foresight, the treaty was celebrated by the Quran as a "manifest victory," opening doors for peaceful dialogue and wide understanding.',
    },
    lessons: {
      ar: ['الصلح والحكمة أقوى من الاستعجال.', 'الوفاء التام بالمعاهدات والمواثيق.'],
      fr: ['La paix durable est une force stratégique.', 'L’intégrité dans le respect des traités.'],
      en: ['Peaceful wisdom outperforms haste.', 'Unwavering integrity in honoring treaties.'],
    },
    reference: {
      ar: 'سورة الفتح ١ · صحيح البخاري',
      fr: 'Sourate Al-Fath 1 · Sahih al-Bukhari',
      en: 'Surah Al-Fath 1 · Sahih al-Bukhari',
    },
  },
  {
    id: 'fath-makkah',
    era: 'madinah',
    yearLabel: {
      ar: '٨ هـ (٦٣٠ م)',
      fr: '8 H (630)',
      en: '8 AH (630 CE)',
    },
    location: { ar: 'مكة المكرمة', fr: 'La Mecque', en: 'Makkah' },
    title: {
      ar: 'فتح مكة والعفو العام العظيم',
      fr: 'La libération de La Mecque et le grand pardon',
      en: 'Opening of Makkah & Great Amnesty',
    },
    summary: {
      ar: 'دخل النبي ﷺ مكة متواضعاً خاشعاً شاكراً لله، وضرب أعظم مثال للعفو عند المقدرة بقوله لأهلها: «اذهبوا فأنتم الطلقاء».',
      fr: 'Entrant dans La Mecque en toute humilité, le Prophète ﷺ accorda une amnistie générale : « Allez, vous êtes libres. »',
      en: 'Entering Makkah in deep humility and gratitude, the Prophet ﷺ granted sweeping forgiveness: "Go, for you are free."',
    },
    lessons: {
      ar: ['التواضع لله عند النجاح والنصر.', 'العفو عند المقدرة من أسمى أخلاق الإسلام.'],
      fr: ['L’humilité dans la réussite.', 'La grandeur du pardon envers ceux qui nous ont nui.'],
      en: ['Humility before Allah in moments of success.', 'Forgiving when able is the summit of noble character.'],
    },
    reference: {
      ar: 'سورة النصر · السيرة النبوية',
      fr: 'Sourate An-Nasr · Sira',
      en: 'Surah An-Nasr · Seerah',
    },
  },
  {
    id: 'farewell',
    era: 'madinah',
    yearLabel: {
      ar: '١٠ هـ (٦٣٢ م)',
      fr: '10 H (632)',
      en: '10 AH (632 CE)',
    },
    location: { ar: 'عرفات · مكة المكرمة', fr: 'Arafat · La Mecque', en: 'Arafat · Makkah' },
    title: {
      ar: 'حجة الوداع وخطبة المساواة والرحمة',
      fr: 'Le Pèlerinage d’Adieu et l’égalité humaine',
      en: 'Farewell Pilgrimage & Charter of Mercy',
    },
    summary: {
      ar: 'ألقى النبي ﷺ خطبته الجامعة في عرفات مقرّراً حفظ الدماء والأموال والأعراض، ومبدأ المساواة الكاملة بين البشر بالتقوى والعمل الصالح، والوصية بالنساء خيراً.',
      fr: 'Lors de son sermon d’adieu à Arafat, le Prophète ﷺ affirma l’inviolabilité de la vie et des biens, l’égalité de tous devant Allah et la bienveillance envers les femmes.',
      en: 'In his Farewell Sermon at Arafat, the Prophet ﷺ affirmed the sanctity of life and property, universal human equality beyond race, and kindness toward women.',
    },
    lessons: {
      ar: ['لا فضل لعربي على أعجمي إلا بالتقوى.', 'التمسك بكتاب الله وسنة نبيه ﷺ.'],
      fr: ['L’égalité universelle fondée sur la piété.', 'S’attacher au Coran et à la Sunna.'],
      en: ['True honor lies only in righteousness and character.', 'Holding firmly to the Quran and authentic Sunnah.'],
    },
    reference: {
      ar: 'سورة المائدة ٣ · صحيح مسلم',
      fr: 'Sourate Al-Maidah 3 · Sahih Muslim',
      en: 'Surah Al-Maidah 3 · Sahih Muslim',
    },
  },
];
