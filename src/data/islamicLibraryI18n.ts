import { Language } from '../i18n/translations';
import { QURAN_RECITERS, QuranReciter } from './reciters';
import {
  EmbeddedHadith,
  EmbeddedVerse,
  HadithVideoStory,
  SILAT_HADITHS,
  SILAT_VERSES,
  SILAT_VIDEO_HADITHS,
} from './silatVerses';

const RECITER_LATIN_NAMES: Record<string, { name: string; shortName: string }> = {
  'ar.alafasy': { name: 'Mishary Rashid Alafasy', shortName: 'Alafasy' },
  'ar.mahermuaiqly': { name: 'Maher Al-Muaiqly', shortName: 'Al-Muaiqly' },
  'ar.abdulbasitmurattal': { name: 'Abdul Basit Abdus Samad', shortName: 'Abdul Basit' },
  'ar.abdulsamad': { name: 'Abdul Basit Abdus Samad', shortName: 'Abdul Basit' },
  'ar.minshawi': { name: 'Muhammad Siddiq Al-Minshawi', shortName: 'Al-Minshawi' },
  'ar.minshawimujawwad': { name: 'Muhammad Siddiq Al-Minshawi', shortName: 'Al-Minshawi' },
  'ar.husary': { name: 'Mahmoud Khalil Al-Husary', shortName: 'Al-Husary' },
  'ar.husarymujawwad': { name: 'Mahmoud Khalil Al-Husary', shortName: 'Al-Husary' },
  'ar.saoodshuraym': { name: 'Saud Al-Shuraim', shortName: 'Al-Shuraim' },
  'ar.shaatree': { name: 'Abu Bakr Al-Shatri', shortName: 'Al-Shatri' },
  'ar.ahmedajamy': { name: 'Ahmed Al-Ajmy', shortName: 'Al-Ajmy' },
  'ar.hudhaify': { name: 'Ali Al-Hudhaify', shortName: 'Al-Hudhaify' },
  'ar.muhammadayyoub': { name: 'Muhammad Ayyub', shortName: 'M. Ayyub' },
  'ar.hanirifai': { name: 'Hani Ar-Rifai', shortName: 'H. Ar-Rifai' },
};

export function getLocalizedReciterName(reciter: QuranReciter, lang: Language): string {
  if (lang === 'ar') return reciter.name;
  return RECITER_LATIN_NAMES[reciter.id]?.name || reciter.name;
}

export function getLocalizedReciterShortName(reciter: QuranReciter, lang: Language): string {
  if (lang === 'ar') return reciter.shortName;
  return RECITER_LATIN_NAMES[reciter.id]?.shortName || reciter.shortName;
}

export function getLocalizedReciterStyle(style: QuranReciter['style'], lang: Language): string {
  if (lang === 'ar') return style;
  return style === 'مرتل' ? 'Murattal' : 'Mujawwad';
}

export function getLocalizedReciters(lang: Language) {
  return QURAN_RECITERS.map((r) => ({
    ...r,
    displayName: getLocalizedReciterName(r, lang),
    displayShortName: getLocalizedReciterShortName(r, lang),
    displayStyle: getLocalizedReciterStyle(r.style, lang),
  }));
}

const SILAT_VERSES_FR: EmbeddedVerse[] = [
  {
    id: 'nisa-1',
    surahName: 'Sourate An-Nisa',
    ayahNumber: 'Verset 1',
    surahIndex: 4,
    arabicText: SILAT_VERSES[0].arabicText,
    meaning:
      'Craignez Dieu au nom duquel vous vous implorez les uns les autres, et craignez de rompre les liens du sang. Dieu vous observe en permanence.',
    reflection: 'Dieu associe directement Sa crainte au respect des liens familiaux dès le début de la sourate.',
  },
  {
    id: 'rad-21',
    surahName: 'Sourate Ar-Ra’d',
    ayahNumber: 'Verset 21',
    surahIndex: 13,
    arabicText: SILAT_VERSES[1].arabicText,
    meaning:
      'Et ceux qui maintiennent les liens que Dieu a ordonné de préserver, craignent leur Seigneur et redoutent un terrible règlement de comptes.',
    reflection: 'Une qualité majeure des gens doués de sagesse.',
  },
  {
    id: 'isra-26',
    surahName: 'Sourate Al-Isra',
    ayahNumber: 'Verset 26',
    surahIndex: 17,
    arabicText: SILAT_VERSES[2].arabicText,
    meaning:
      'Et donne au proche parent ce qui lui est dû, ainsi qu’au nécessiteux et au voyageur démuni, et ne gaspille point.',
    reflection: 'La bonté envers les proches est un droit véritable.',
  },
  {
    id: 'nahl-90',
    surahName: 'Sourate An-Nahl',
    ayahNumber: 'Verset 90',
    surahIndex: 16,
    arabicText: SILAT_VERSES[3].arabicText,
    meaning:
      'Certes, Dieu commande l’équité, la bienfaisance et l’assistance aux proches parents.',
    reflection: 'Un verset fondateur qui rassemble les plus nobles vertus.',
  },
  {
    id: 'baqarah-83',
    surahName: 'Sourate Al-Baqara',
    ayahNumber: 'Verset 83',
    surahIndex: 2,
    arabicText: SILAT_VERSES[4].arabicText,
    meaning:
      "N'adorez que Dieu, soyez bienfaisants envers les parents, les proches, les orphelins et les pauvres, et tenez de bonnes paroles aux gens.",
    reflection: 'Une parole douce ou un simple appel peut réunir toute une famille.',
  },
];

const SILAT_VERSES_EN: EmbeddedVerse[] = [
  {
    id: 'nisa-1',
    surahName: 'Surah An-Nisa',
    ayahNumber: 'Verse 1',
    surahIndex: 4,
    arabicText: SILAT_VERSES[0].arabicText,
    meaning:
      'Fear God through whom you ask one another, and honor the wombs that bore you. Surely God is ever watching over you.',
    reflection: 'God places honoring family ties directly beside reverence for Him.',
  },
  {
    id: 'rad-21',
    surahName: "Surah Ar-Ra'd",
    ayahNumber: 'Verse 21',
    surahIndex: 13,
    arabicText: SILAT_VERSES[1].arabicText,
    meaning:
      'And those who join what God has ordered to be joined, fear their Lord, and dread a severe reckoning.',
    reflection: 'A defining mark of those blessed with insight.',
  },
  {
    id: 'isra-26',
    surahName: 'Surah Al-Isra',
    ayahNumber: 'Verse 26',
    surahIndex: 17,
    arabicText: SILAT_VERSES[2].arabicText,
    meaning:
      'Give the relative their due right, as well as the needy and the stranded traveler, and do not spend wastefully.',
    reflection: 'Caring for relatives is a sincere duty, not just a courtesy.',
  },
  {
    id: 'nahl-90',
    surahName: 'Surah An-Nahl',
    ayahNumber: 'Verse 90',
    surahIndex: 16,
    arabicText: SILAT_VERSES[3].arabicText,
    meaning:
      'Indeed, God commands justice, good conduct, and giving to relatives.',
    reflection: 'A comprehensive verse uniting the finest human virtues.',
  },
  {
    id: 'baqarah-83',
    surahName: 'Surah Al-Baqarah',
    ayahNumber: 'Verse 83',
    surahIndex: 2,
    arabicText: SILAT_VERSES[4].arabicText,
    meaning:
      'Worship none but God, show kindness to parents, relatives, orphans, and the needy, and speak kindly to people.',
    reflection: 'A warm word or brief check-in can mend an entire family.',
  },
];

const SILAT_HADITHS_FR: EmbeddedHadith[] = [
  {
    id: 'bukhari-rizq',
    source: 'Sahih al-Bukhari & Muslim',
    narrator: "D'après Anas ibn Malik (qu'Allah l'agrée)",
    text: '« Quiconque aime voir sa subsistance élargie et son souvenir prolongé, qu’il maintienne ses liens de parenté. »',
    benefit: 'La bénédiction dans les ressources et la trace laissée après soi découlent des liens familiaux.',
  },
  {
    id: 'bukhari-mukafi',
    source: 'Sahih al-Bukhari',
    narrator: "D'après Abdullah ibn Amr (qu'Allah les agrée)",
    text: '« Celui qui maintient réellement les liens n’est pas celui qui répond par la pareille, mais celui qui les rétablit lorsqu’ils sont rompus. »',
    benefit: 'La vraie générosité consiste à faire le premier pas vers celui qui s’est éloigné.',
  },
  {
    id: 'muslim-arsh',
    source: 'Sahih al-Bukhari & Muslim',
    narrator: "D'après Aicha (qu'Allah l'agrée)",
    text: '« Le lien de parenté est attaché au Trône et dit : Celui qui me maintient, Dieu le maintiendra ; et celui qui me coupe, Dieu le coupera. »',
    benefit: 'Préserver ses proches attire la miséricorde et le soutien constants de Dieu.',
  },
];

const SILAT_HADITHS_EN: EmbeddedHadith[] = [
  {
    id: 'bukhari-rizq',
    source: 'Sahih al-Bukhari & Muslim',
    narrator: 'Narrated by Anas ibn Malik',
    text: '“Whoever wishes to have their provision expanded and their legacy extended should maintain ties of kinship.”',
    benefit: 'Blessings in livelihood and lasting remembrance follow sincere family bonds.',
  },
  {
    id: 'bukhari-mukafi',
    source: 'Sahih al-Bukhari',
    narrator: 'Narrated by Abdullah ibn Amr',
    text: '“The true keeper of kinship is not the one who merely reciprocates, but the one who reconnects when ties are cut.”',
    benefit: 'Greatest merit lies in taking the first step with patience and grace.',
  },
  {
    id: 'muslim-arsh',
    source: 'Sahih al-Bukhari & Muslim',
    narrator: 'Narrated by Aisha',
    text: '“The bond of kinship hangs by the Throne saying: Whoever keeps me connected, God keeps connected; whoever severs me, God severs.”',
    benefit: 'Honoring family ties invites divine mercy and guidance.',
  },
];

export function getLocalizedSilatVerses(lang: Language): EmbeddedVerse[] {
  if (lang === 'fr') return SILAT_VERSES_FR;
  if (lang === 'en') return SILAT_VERSES_EN;
  return SILAT_VERSES;
}

export function getLocalizedSilatHadiths(lang: Language): EmbeddedHadith[] {
  if (lang === 'fr') return SILAT_HADITHS_FR;
  if (lang === 'en') return SILAT_HADITHS_EN;
  return SILAT_HADITHS;
}

const SILAT_VIDEO_HADITHS_FR: HadithVideoStory[] = [
  {
    ...SILAT_VIDEO_HADITHS[0],
    title: 'Bénédiction dans la subsistance',
    subtitle: 'Quand un appel bref ouvre les portes du bien',
    source: 'Sahih al-Bukhari & Muslim',
    narrator: 'Anas ibn Malik',
    scenes: [
      {
        kicker: 'Méditation',
        headline: 'Cherchez-vous la bénédiction dans votre temps et vos ressources ?',
        subline: 'Le quotidien nous occupe, mais la clé de l’apaisement est tout près.',
        durationSec: 6,
      },
      {
        kicker: 'Anas ibn Malik rapporte du Prophète ﷺ',
        headline: '« Quiconque aime voir sa subsistance élargie et son souvenir prolongé, qu’il maintienne ses liens de parenté. »',
        subline: 'Rapporté par al-Bukhari et Muslim',
        durationSec: 9,
        isHadithCore: true,
      },
      {
        kicker: 'Un sens profond',
        headline: 'À chaque nouvelle demandée à une mère, un frère ou un proche, la bénédiction grandit.',
        subline: 'Et votre bon souvenir demeure vivant dans les cœurs.',
        durationSec: 6,
      },
      {
        kicker: "Action d'aujourd'hui",
        headline: 'Une minute de votre temps peut illuminer une journée entière.',
        subline: 'Appelez ou priez pour un proche avant la fin du jour.',
        durationSec: 5,
      },
    ],
  },
  {
    ...SILAT_VIDEO_HADITHS[1],
    title: 'La parenté attachée au Trône',
    subtitle: 'Un engagement divin pour ceux qui unissent leur famille',
    source: 'Sahih al-Bukhari & Muslim',
    narrator: 'Aicha',
    scenes: [
      {
        kicker: 'Un rang élevé',
        headline: 'Les liens familiaux ne sont pas une simple coutume sociale...',
        subline: 'Ils sont liés à une promesse solennelle de miséricorde divine.',
        durationSec: 6,
      },
      {
        kicker: 'Aicha rapporte du Prophète ﷺ',
        headline: '« Le lien de parenté dit : Celui qui me maintient, Dieu le maintiendra. »',
        subline: 'Sahih Muslim & al-Bukhari',
        durationSec: 10,
        isHadithCore: true,
      },
      {
        kicker: 'Pause intérieure',
        headline: 'Celui que Dieu enveloppe de Sa grâce ne s’égare jamais.',
        subline: 'Pardonnez les petits malentendus pour préserver le lien.',
        durationSec: 6,
      },
      {
        kicker: 'Invitation sincère',
        headline: 'Entretenez vos liens familiaux par pure sincérité.',
        subline: 'C’est une source durable de sérénité.',
        durationSec: 5,
      },
    ],
  },
  {
    ...SILAT_VIDEO_HADITHS[2],
    title: 'Faire le premier pas malgré la distance',
    subtitle: 'Initier le bien même lorsque les autres hésitent',
    source: 'Sahih al-Bukhari',
    narrator: 'Abdullah ibn Amr',
    scenes: [
      {
        kicker: 'Moment de vérité',
        headline: 'Vous demandez-vous parfois : pourquoi écrire s’il ne m’écrit pas ?',
        subline: 'Écoutez la réponse prophétique qui élève au rang des nobles cœurs.',
        durationSec: 6,
      },
      {
        kicker: 'Abdullah ibn Amr rapporte',
        headline: '« Le véritable gardien des liens est celui qui les renoue quand ils sont coupés. »',
        subline: 'Rapporté par al-Bukhari',
        durationSec: 10,
        isHadithCore: true,
      },
      {
        kicker: 'Noblesse de cœur',
        headline: 'Rendre une visite est beau, mais initier la paix est exemplaire.',
        subline: 'Un simple message sincère peut effacer des années de silence.',
        durationSec: 6,
      },
      {
        kicker: 'Commencez aujourd’hui',
        headline: 'N’attendez pas le premier pas ; soyez l’artisan du rapprochement.',
        subline: 'Le meilleur est celui qui salue en premier.',
        durationSec: 5,
      },
    ],
  },
  {
    ...SILAT_VIDEO_HADITHS[3],
    title: 'Entrer au Paradis en paix',
    subtitle: 'Quatre habitudes qui rassemblent les cœurs',
    source: 'At-Tirmidhi & Ibn Majah',
    narrator: 'Abdullah ibn Salam',
    scenes: [
      {
        kicker: 'Premier conseil à Médine',
        headline: 'En arrivant à Médine, le Prophète ﷺ adressa des paroles lumineuses.',
        subline: 'Un programme de paix pour ce monde et l’au-delà.',
        durationSec: 6,
      },
      {
        kicker: 'Abdullah ibn Salam rapporte',
        headline: '« Répandez la paix, offrez à manger, maintenez les liens de parenté et priez la nuit. »',
        subline: 'Rapporté par At-Tirmidhi et Ibn Majah',
        durationSec: 11,
        isHadithCore: true,
      },
      {
        kicker: 'Réflexion',
        headline: 'Trois de ces quatre actes concernent directement notre entourage.',
        subline: 'Un cœur apaisé avec ses proches trouve la paix dans la prière.',
        durationSec: 6,
      },
      {
        kicker: 'Chaleur humaine',
        headline: 'Partagez un repas ou envoyez un mot porteur d’espérance.',
        subline: 'Telle est la voie vers la paix.',
        durationSec: 5,
      },
    ],
  },
  {
    ...SILAT_VIDEO_HADITHS[4],
    title: 'Avertissement contre la rupture',
    subtitle: 'Un rappel doux sur la valeur de la famille',
    source: 'Sahih al-Bukhari & Muslim',
    narrator: "Jubayr ibn Mut'im",
    scenes: [
      {
        kicker: 'Appel du cœur',
        headline: 'Les jours passent vite et les voix absentes peuvent manquer demain...',
        subline: 'Ne laissez ni la distance ni la colère rompre vos liens.',
        durationSec: 6,
      },
      {
        kicker: "Jubayr ibn Mut'im rapporte",
        headline: '« Celui qui rompt les liens de parenté n’entrera pas au Paradis. »',
        subline: 'Sahih al-Bukhari et Muslim',
        durationSec: 8,
        isHadithCore: true,
      },
      {
        kicker: 'Pardon et clémence',
        headline: 'Si un reproche pèse sur le cœur, le pardon est plus noble encore.',
        subline: 'Dès aujourd’hui, envoyez un message apaisé.',
        durationSec: 6,
      },
      {
        kicker: 'Avant la fin du jour',
        headline: 'Pensez à un proche éloigné et retissez le lien d’affection.',
        subline: 'La vie est trop brève pour la passer en désaccord.',
        durationSec: 5,
      },
    ],
  },
  {
    ...SILAT_VIDEO_HADITHS[5],
    title: 'La bonne action vite récompensée',
    subtitle: 'Un bienfait dont les fruits se goûtent ici-bas',
    source: 'Ibn Hibban & At-Tabarani',
    narrator: 'Abu Bakrah',
    scenes: [
      {
        kicker: 'Fruit immédiat',
        headline: 'Certaines bonnes actions portent déjà leurs fruits dans cette vie.',
        subline: 'Voyez l’impact de la fraternité familiale sur le foyer.',
        durationSec: 6,
      },
      {
        kicker: 'Abu Bakrah rapporte',
        headline: '« L’acte le plus vite récompensé est le maintien des liens de parenté. »',
        subline: 'Ibn Hibban et At-Tabarani',
        durationSec: 10,
        isHadithCore: true,
      },
      {
        kicker: 'Force du lien',
        headline: 'L’entente familiale protège le foyer et soutient dans les épreuves.',
        subline: 'Chaque geste sincère renforce la sérénité.',
        durationSec: 5,
      },
      {
        kicker: 'Faisons vivre ce lien',
        headline: 'Prenez des nouvelles de vos frères, sœurs et proches régulièrement.',
        subline: 'Que Dieu protège votre famille.',
        durationSec: 5,
      },
    ],
  },
];

const SILAT_VIDEO_HADITHS_EN: HadithVideoStory[] = [
  {
    ...SILAT_VIDEO_HADITHS[0],
    title: 'Blessings in Provision & Legacy',
    subtitle: 'When one short call opens doors of goodness',
    source: 'Sahih al-Bukhari & Muslim',
    narrator: 'Anas ibn Malik',
    scenes: [
      {
        kicker: 'Reflection',
        headline: 'Looking for greater blessing in your time and livelihood?',
        subline: 'Daily life keeps us busy, yet the key to abundance is very close.',
        durationSec: 6,
      },
      {
        kicker: 'Anas ibn Malik reported from the Prophet ﷺ',
        headline: '“Whoever wishes to have their provision expanded and legacy extended should maintain ties of kinship.”',
        subline: 'Agreed upon · Sahih al-Bukhari & Muslim',
        durationSec: 9,
        isHadithCore: true,
      },
      {
        kicker: 'A gentle reminder',
        headline: 'Every check-in with a parent, sibling, or relative nurtures blessing.',
        subline: 'And your kindness remains warmly remembered.',
        durationSec: 6,
      },
      {
        kicker: "Today's step",
        headline: 'One minute of your time can brighten a waiting heart.',
        subline: 'Call or pray for a relative before the day ends.',
        durationSec: 5,
      },
    ],
  },
  {
    ...SILAT_VIDEO_HADITHS[1],
    title: 'Kinship Bound to the Throne',
    subtitle: 'A divine promise for those who stay connected',
    source: 'Sahih al-Bukhari & Muslim',
    narrator: 'Aisha',
    scenes: [
      {
        kicker: 'Elevated status',
        headline: 'Family ties are far more than social custom...',
        subline: 'They carry a sacred promise of divine mercy.',
        durationSec: 6,
      },
      {
        kicker: 'Aisha reported from the Prophet ﷺ',
        headline: '“Kinship says: Whoever keeps me connected, God keeps connected.”',
        subline: 'Sahih Muslim & al-Bukhari',
        durationSec: 10,
        isHadithCore: true,
      },
      {
        kicker: 'Pause and reflect',
        headline: 'Whoever God keeps close with mercy is never truly lost.',
        subline: 'Overlook minor faults to protect family harmony.',
        durationSec: 6,
      },
      {
        kicker: 'Sincere call',
        headline: 'Maintain family bonds purely for the sake of God.',
        subline: 'It brings lasting peace and guidance.',
        durationSec: 5,
      },
    ],
  },
  {
    ...SILAT_VIDEO_HADITHS[2],
    title: 'Reaching Out When Ties Are Strained',
    subtitle: 'Leading with kindness even when others hesitate',
    source: 'Sahih al-Bukhari',
    narrator: 'Abdullah ibn Amr',
    scenes: [
      {
        kicker: 'Honest moment',
        headline: 'Ever wondered: why reach out when they do not ask about me?',
        subline: 'Hear the prophetic guidance that lifts you to true nobility.',
        durationSec: 6,
      },
      {
        kicker: 'Abdullah ibn Amr reported',
        headline: '“The true keeper of kinship is the one who reconnects when ties are severed.”',
        subline: 'Sahih al-Bukhari',
        durationSec: 10,
        isHadithCore: true,
      },
      {
        kicker: 'High character',
        headline: 'Returning kindness is good, yet initiating reconciliation is extraordinary.',
        subline: 'One warm note can melt years of quiet distance.',
        durationSec: 6,
      },
      {
        kicker: 'Start today',
        headline: 'Do not wait for the first step — be the bridge of peace.',
        subline: 'The greatest reward goes to the one who greets first.',
        durationSec: 5,
      },
    ],
  },
  {
    ...SILAT_VIDEO_HADITHS[3],
    title: 'Enter Paradise in Peace',
    subtitle: 'Four gentle habits that unite hearts',
    source: 'At-Tirmidhi & Ibn Majah',
    narrator: 'Abdullah ibn Salam',
    scenes: [
      {
        kicker: 'First counsel in Madinah',
        headline: 'Upon arriving in Madinah, the Prophet ﷺ shared four timeless deeds.',
        subline: 'A pathway to harmony in this life and the next.',
        durationSec: 6,
      },
      {
        kicker: 'Abdullah ibn Salam reported',
        headline: '“Spread peace, feed others, uphold ties of kinship, and pray at night.”',
        subline: 'At-Tirmidhi & Ibn Majah',
        durationSec: 11,
        isHadithCore: true,
      },
      {
        kicker: 'Take note',
        headline: 'Three of those four deeds are directly about how we treat people.',
        subline: 'A heart at peace with family finds tranquility in prayer.',
        durationSec: 6,
      },
      {
        kicker: 'Warmth of unity',
        headline: 'Share a meal or send a kind message carrying hope.',
        subline: 'That is the road to peace.',
        durationSec: 5,
      },
    ],
  },
  {
    ...SILAT_VIDEO_HADITHS[4],
    title: 'A Gentle Warning Against Cutting Ties',
    subtitle: 'Treasuring family before time moves on',
    source: 'Sahih al-Bukhari & Muslim',
    narrator: "Jubayr ibn Mut'im",
    scenes: [
      {
        kicker: 'Heartfelt reminder',
        headline: 'Days pass quickly, and voices we miss tomorrow may be silent...',
        subline: 'Do not let busyness or friction sever your bonds.',
        durationSec: 6,
      },
      {
        kicker: "Jubayr ibn Mut'im reported",
        headline: '“The one who severs ties of kinship will not enter Paradise.”',
        subline: 'Agreed upon · Sahih al-Bukhari & Muslim',
        durationSec: 8,
        isHadithCore: true,
      },
      {
        kicker: 'Mercy & forgiveness',
        headline: 'If resentment weighs on your heart, forgiveness shines brighter.',
        subline: 'Start mending distance with one sincere greeting today.',
        durationSec: 6,
      },
      {
        kicker: 'Before the day ends',
        headline: 'Think of a distant relative and renew the thread of affection.',
        subline: 'Life is too short to spend apart in silence.',
        durationSec: 5,
      },
    ],
  },
  {
    ...SILAT_VIDEO_HADITHS[5],
    title: 'Swiftly Rewarded Goodness',
    subtitle: 'A virtue whose blessings appear in this very life',
    source: 'Ibn Hibban & At-Tabarani',
    narrator: 'Abu Bakrah',
    scenes: [
      {
        kicker: 'Immediate fruit',
        headline: 'Some righteous deeds bring visible blessings right here in this world.',
        subline: 'See how family unity strengthens homes and families.',
        durationSec: 6,
      },
      {
        kicker: 'Abu Bakrah reported',
        headline: '“The deed most swiftly rewarded is upholding ties of kinship.”',
        subline: 'Ibn Hibban & At-Tabarani',
        durationSec: 10,
        isHadithCore: true,
      },
      {
        kicker: 'Strength in unity',
        headline: 'Harmony among relatives shields homes during times of trial.',
        subline: 'Every sincere reach-out builds lasting serenity.',
        durationSec: 5,
      },
      {
        kicker: 'Keep it alive',
        headline: 'Check on your siblings, aunts, and uncles regularly.',
        subline: 'May God keep your family safe and united.',
        durationSec: 5,
      },
    ],
  },
];

export function getLocalizedVideoStories(lang: Language): HadithVideoStory[] {
  if (lang === 'fr') return SILAT_VIDEO_HADITHS_FR;
  if (lang === 'en') return SILAT_VIDEO_HADITHS_EN;
  return SILAT_VIDEO_HADITHS;
}
