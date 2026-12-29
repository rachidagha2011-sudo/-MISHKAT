import { Language } from '../i18n/translations';
import {
  FARD_PRAYERS,
  FardPrayerInfo,
  PrayerId,
  PrayerPostureKey,
  WUDU_STEPS,
  WuduDiagramKey,
  buildPrayerSteps,
} from './fivePrayersData';

export interface LocalizedPrayerStep {
  id: string;
  rakah: number;
  posture: PrayerPostureKey;
  title: string;
  ruling: string;
  dhikr: string;
  instruction: string;
  alignmentTip: string;
}

export interface LocalizedWuduStep {
  stepNumber: number;
  diagram: WuduDiagramKey;
  title: string;
  ruling: string;
  countText: string;
  dhikrOrDua: string;
  instruction: string;
  commonMistakeToAvoid: string;
}

const FARD_PRAYERS_FR: FardPrayerInfo[] = [
  {
    id: 'fajr',
    name: 'Prière du Fajr',
    shortName: 'Fajr',
    rakahs: 2,
    timeWindow: "De l'aube véritable jusqu'au lever du soleil",
    recitationMode: 'Récitation à voix haute dans les 2 unités',
    sunnahRawatib: '2 unités avant Fajr (meilleures que ce monde)',
    virtue: 'Celui qui accomplit Fajr est sous la protection de Dieu.',
    summary: 'Deux unités à voix haute suivies du Tashahhud final et du salut.',
  },
  {
    id: 'dhuhr',
    name: 'Prière du Dhuhr',
    shortName: 'Dhuhr',
    rakahs: 4,
    timeWindow: "Du zénith du soleil jusqu'à ce que l'ombre égale l'objet",
    recitationMode: 'Récitation silencieuse dans les 4 unités',
    sunnahRawatib: '4 unités avant et 2 unités après',
    virtue: 'Les portes du ciel s’ouvrent au moment du zénith.',
    summary: 'Quatre unités silencieuses avec un Tashahhud intermédiaire et un final.',
  },
  {
    id: 'asr',
    name: "Prière de l'Asr",
    shortName: 'Asr',
    rakahs: 4,
    timeWindow: "De la fin du Dhuhr jusqu'au jaunissement et coucher du soleil",
    recitationMode: 'Récitation silencieuse dans les 4 unités',
    sunnahRawatib: '4 unités avant (Sunnah recommandée)',
    virtue: 'C’est la prière médiane particulièrement recommandée dans le Coran.',
    summary: 'Quatre unités silencieuses avec Tashahhud après la 2e et la 4e unité.',
  },
  {
    id: 'maghrib',
    name: 'Prière du Maghrib',
    shortName: 'Maghrib',
    rakahs: 3,
    timeWindow: 'Du coucher du soleil jusqu’à la disparition de la lueur rouge',
    recitationMode: 'Voix haute (1re & 2e), silencieuse (3e)',
    sunnahRawatib: '2 unités après',
    virtue: 'La prière impaire qui accueille la nuit dans le souvenir de Dieu.',
    summary: 'Trois unités : deux à voix haute, Tashahhud moyen, puis une unité silencieuse.',
  },
  {
    id: 'isha',
    name: "Prière de l'Isha",
    shortName: 'Isha',
    rakahs: 4,
    timeWindow: 'De la disparition du crépuscule rouge jusqu’au milieu de la nuit',
    recitationMode: 'Voix haute (1re & 2e), silencieuse (3e & 4e)',
    sunnahRawatib: '2 unités après (puis la prière du Witr)',
    virtue: 'Prier Isha en groupe équivaut à veiller la moitié de la nuit en prière.',
    summary: 'Quatre unités : deux à voix haute avec sourate, puis deux silencieuses.',
  },
];

const FARD_PRAYERS_EN: FardPrayerInfo[] = [
  {
    id: 'fajr',
    name: 'Fajr Prayer',
    shortName: 'Fajr',
    rakahs: 2,
    timeWindow: 'From true dawn until just before sunrise',
    recitationMode: 'Aloud recitation in both units',
    sunnahRawatib: '2 Sunnah units before Fajr',
    virtue: 'Whoever prays Fajr is under the protection of God.',
    summary: 'Two aloud units concluding with the final Tashahhud and Taslim.',
  },
  {
    id: 'dhuhr',
    name: 'Dhuhr Prayer',
    shortName: 'Dhuhr',
    rakahs: 4,
    timeWindow: 'From midday decline until a shadow equals its object',
    recitationMode: 'Silent recitation in all 4 units',
    sunnahRawatib: '4 units before and 2 units after',
    virtue: 'The gates of heaven open at midday.',
    summary: 'Four silent units with a middle Tashahhud after the 2nd unit and final after the 4th.',
  },
  {
    id: 'asr',
    name: 'Asr Prayer',
    shortName: 'Asr',
    rakahs: 4,
    timeWindow: 'From end of Dhuhr until sunset',
    recitationMode: 'Silent recitation in all 4 units',
    sunnahRawatib: '4 voluntary units before Asr',
    virtue: 'It is the middle prayer emphasized in the Quran.',
    summary: 'Four silent units with a middle sitting after the 2nd unit and closing Taslim after the 4th.',
  },
  {
    id: 'maghrib',
    name: 'Maghrib Prayer',
    shortName: 'Maghrib',
    rakahs: 3,
    timeWindow: 'From full sunset until the red twilight fades',
    recitationMode: 'Aloud (1st & 2nd), silent (3rd)',
    sunnahRawatib: '2 units after Maghrib',
    virtue: 'The odd prayer marking the evening with remembrance of God.',
    summary: 'Three units: two aloud with a short Surah, then one silent unit with Al-Fatiha.',
  },
  {
    id: 'isha',
    name: 'Isha Prayer',
    shortName: 'Isha',
    rakahs: 4,
    timeWindow: 'From end of red twilight until midnight',
    recitationMode: 'Aloud (1st & 2nd), silent (3rd & 4th)',
    sunnahRawatib: '2 units after Isha (followed by Witr)',
    virtue: 'Praying Isha in congregation equals half the night in worship.',
    summary: 'Four units: first two aloud with a short Surah, followed by two silent units.',
  },
];

const WUDU_STEPS_FR: LocalizedWuduStep[] = [
  {
    stepNumber: 1,
    diagram: 'niyyah_hands',
    title: 'Intention, Bismillah et lavage des mains',
    ruling: 'Sunnah',
    countText: '3 fois',
    dhikrOrDua: 'Au nom de Dieu (Bismillah)',
    instruction:
      'Formulez l’intention dans le cœur, dites « Bismillah », puis lavez les deux mains jusqu’aux poignets en passant entre les doigts.',
    commonMistakeToAvoid: 'Veillez à faire parvenir l’eau entre tous les doigts.',
  },
  {
    stepNumber: 2,
    diagram: 'mouth_nose',
    title: 'Rinçage de la bouche et du nez',
    ruling: 'Sunnah',
    countText: '3 fois',
    dhikrOrDua: 'Une poignée d’eau pour la bouche et le nez',
    instruction:
      'Rincez la bouche puis aspirez doucement de l’eau dans le nez et expirez-la avec la main gauche trois fois.',
    commonMistakeToAvoid: 'N’aspirez pas trop fortement en état de jeûne.',
  },
  {
    stepNumber: 3,
    diagram: 'face',
    title: 'Lavage complet du visage',
    ruling: 'Obligatoire',
    countText: '3 fois',
    dhikrOrDua: 'Du front au menton et d’une oreille à l’autre',
    instruction:
      'Lavez l’intégralité du visage trois fois en veillant à couvrir les côtés du nez, le front et le menton.',
    commonMistakeToAvoid: 'Ne laissez pas sèches les zones près des oreilles ou sous le menton.',
  },
  {
    stepNumber: 4,
    diagram: 'arms',
    title: 'Lavage des bras jusqu’aux coudes',
    ruling: 'Obligatoire',
    countText: '3 fois chaque bras',
    dhikrOrDua: 'Bras droit puis bras gauche, coude inclus',
    instruction:
      'Lavez le bras droit du bout des doigts jusqu’au-delà du coude trois fois, puis faites de même pour le bras gauche.',
    commonMistakeToAvoid: 'Retirez montre ou bague serrée qui empêche l’eau de passer.',
  },
  {
    stepNumber: 5,
    diagram: 'head_ears',
    title: 'Essuyage de la tête et des oreilles',
    ruling: 'Obligatoire',
    countText: '1 fois',
    dhikrOrDua: 'De l’avant vers la nuque puis retour, et les oreilles',
    instruction:
      'Mouillez les mains, passez-les de l’avant de la tête jusqu’à la nuque puis revenez, puis essuyez l’intérieur et l’extérieur des oreilles.',
    commonMistakeToAvoid: 'Il n’est pas nécessaire de reprendre de l’eau pour les oreilles.',
  },
  {
    stepNumber: 6,
    diagram: 'feet',
    title: 'Lavage des pieds jusqu’aux chevilles',
    ruling: 'Obligatoire',
    countText: '3 fois chaque pied',
    dhikrOrDua: 'Pied droit puis pied gauche, entre les orteils',
    instruction:
      'Lavez intégralement le pied droit en incluant les chevilles et entre les orteils, puis le pied gauche.',
    commonMistakeToAvoid: 'Ne négligez jamais le lavage des talons.',
  },
  {
    stepNumber: 7,
    diagram: 'order',
    title: 'Ordre et continuité',
    ruling: 'Obligatoire',
    countText: 'Sans interruption',
    dhikrOrDua: 'Suivre l’ordre coranique prescrit',
    instruction:
      'Respectez l’ordre : visage, bras, essuyage de la tête, puis pieds, sans attendre que le membre précédent sèche.',
    commonMistakeToAvoid: 'Évitez le gaspillage d’eau.',
  },
  {
    stepNumber: 8,
    diagram: 'dua',
    title: 'Invocation finale des ablutions',
    ruling: 'Sunnah',
    countText: '1 fois après avoir fini',
    dhikrOrDua:
      "J'atteste qu'il n'y a de divinité digne d'adoration que Dieu et que Muhammad est Son serviteur et Messager. Ô Dieu, fais de moi l'un de ceux qui se repentent et se purifient.",
    instruction:
      'Cette invocation achève les ablutions et ouvre les huit portes du Paradis selon la tradition prophétique.',
    commonMistakeToAvoid: 'Prenez l’habitude de la réciter avec sérénité.',
  },
];

const WUDU_STEPS_EN: LocalizedWuduStep[] = [
  {
    stepNumber: 1,
    diagram: 'niyyah_hands',
    title: 'Intention, Bismillah & washing hands',
    ruling: 'Sunnah',
    countText: '3 times',
    dhikrOrDua: 'In the name of God (Bismillah)',
    instruction:
      'Make the intention in your heart, say "Bismillah," and wash both hands up to the wrists including between the fingers.',
    commonMistakeToAvoid: 'Ensure water reaches between all fingers and nails.',
  },
  {
    stepNumber: 2,
    diagram: 'mouth_nose',
    title: 'Rinsing the mouth and nose',
    ruling: 'Sunnah',
    countText: '3 times',
    dhikrOrDua: 'One handful of water for mouth and nose',
    instruction:
      'Swish water in your mouth and spit it out, then gently sniff water into your nose and blow it out with your left hand three times.',
    commonMistakeToAvoid: 'Avoid inhaling deeply if you are fasting.',
  },
  {
    stepNumber: 3,
    diagram: 'face',
    title: 'Washing the entire face',
    ruling: 'Obligatory',
    countText: '3 times',
    dhikrOrDua: 'From hairline to chin and ear to ear',
    instruction:
      'Wash the entire face three times making sure water reaches the forehead, sides of the nose, and chin.',
    commonMistakeToAvoid: 'Do not leave dry patches near the ears or under the chin.',
  },
  {
    stepNumber: 4,
    diagram: 'arms',
    title: 'Washing arms up to the elbows',
    ruling: 'Obligatory',
    countText: '3 times each arm',
    dhikrOrDua: 'Right arm then left arm, including elbows',
    instruction:
      'Wash the right arm from fingertips past the elbow three times, then repeat with the left arm.',
    commonMistakeToAvoid: 'Remove tight watches or rings if they block water.',
  },
  {
    stepNumber: 5,
    diagram: 'head_ears',
    title: 'Wiping the head and ears',
    ruling: 'Obligatory',
    countText: '1 time',
    dhikrOrDua: 'Front to back and return, plus inside/outside of ears',
    instruction:
      'Wet your hands, wipe from the front of the head to the back and forward again, then wipe inside and behind the ears.',
    commonMistakeToAvoid: 'Fresh water is not required separately for the ears.',
  },
  {
    stepNumber: 6,
    diagram: 'feet',
    title: 'Washing feet up to the ankles',
    ruling: 'Obligatory',
    countText: '3 times each foot',
    dhikrOrDua: 'Right foot then left foot, between toes',
    instruction:
      'Wash the entire right foot including ankles and between the toes, then repeat with the left foot.',
    commonMistakeToAvoid: 'Always wash the heels completely.',
  },
  {
    stepNumber: 7,
    diagram: 'order',
    title: 'Proper order and continuity',
    ruling: 'Obligatory',
    countText: 'Consecutively',
    dhikrOrDua: 'Follow the prescribed sequence without long pauses',
    instruction:
      'Follow the Quranic order: face, arms, wiping head, then feet, without letting the previous limb dry.',
    commonMistakeToAvoid: 'Conserve water and avoid waste.',
  },
  {
    stepNumber: 8,
    diagram: 'dua',
    title: 'Closing supplication after Wudu',
    ruling: 'Sunnah',
    countText: '1 time upon completion',
    dhikrOrDua:
      'I bear witness that none is worthy of worship except God alone, and Muhammad is His servant and Messenger. O God, make me among those who repent and purify themselves.',
    instruction:
      'Completing Wudu with this supplication completes the purification beautifully.',
    commonMistakeToAvoid: 'Recite calmly after completing every step.',
  },
];

export function getLocalizedPrayers(lang: Language): FardPrayerInfo[] {
  if (lang === 'fr') return FARD_PRAYERS_FR;
  if (lang === 'en') return FARD_PRAYERS_EN;
  return FARD_PRAYERS;
}

export function getLocalizedWuduSteps(lang: Language): LocalizedWuduStep[] {
  if (lang === 'fr') return WUDU_STEPS_FR;
  if (lang === 'en') return WUDU_STEPS_EN;
  return WUDU_STEPS;
}

export function buildLocalizedPrayerSteps(
  prayerId: PrayerId,
  lang: Language
): LocalizedPrayerStep[] {
  if (lang === 'ar') {
    return buildPrayerSteps(prayerId);
  }

  const prayer = getLocalizedPrayers(lang).find((p) => p.id === prayerId) || getLocalizedPrayers(lang)[0];
  const isFajr = prayerId === 'fajr';
  const isMaghrib = prayerId === 'maghrib';
  const isDhuhrOrAsr = prayerId === 'dhuhr' || prayerId === 'asr';
  const steps: LocalizedPrayerStep[] = [];

  const fr = lang === 'fr';
  const pillar = fr ? 'Pilier' : 'Pillar';
  const obligation = fr ? 'Obligation' : 'Obligation';

  for (let r = 1; r <= prayer.rakahs; r++) {
    const isAloud = isFajr || ((isMaghrib || prayerId === 'isha') && r <= 2);
    const hasExtraSurah = r <= 2;

    if (r === 1) {
      steps.push({
        id: `${prayerId}-r1-takbir`,
        rakah: 1,
        posture: 'qiyam_takbir',
        title: fr ? "Face à la Qibla et Takbir d'ouverture" : 'Facing the Qibla & opening Takbir',
        ruling: pillar,
        dhikr: 'Allahu Akbar (Dieu est le plus Grand)',
        instruction: fr
          ? "Tenez-vous droit face à la Qibla, formulez l’intention dans votre cœur, levez les mains aux épaules ou aux oreilles et prononcez le Takbir d’ouverture."
          : 'Stand upright facing the Qibla, hold the intention in your heart, raise both hands near your shoulders or ears, and pronounce the opening Takbir.',
        alignmentTip: fr
          ? 'Gardez le regard posé sur le lieu de prosternation.'
          : 'Keep your gaze focused on the spot of prostration.',
      });

      steps.push({
        id: `${prayerId}-r1-qiraah`,
        rakah: 1,
        posture: 'qiyam_qiraah',
        title: fr
          ? `Position des mains et récitation (${isDhuhrOrAsr ? 'silencieuse' : 'à voix haute'})`
          : `Hand placement & recitation (${isDhuhrOrAsr ? 'silent' : 'aloud'})`,
        ruling: pillar,
        dhikr: fr
          ? "Invocation d'ouverture, puis Al-Fatiha et une courte sourate"
          : 'Opening supplication, then Al-Fatiha and a short Surah',
        instruction: fr
          ? `Placez la main droite sur la gauche sur la poitrine et récitez l'invocation d'ouverture, puis Al-Fatiha et une sourate courte ${isAloud ? 'à voix haute' : 'silencieusement'}.`
          : `Place your right hand over your left on your chest, recite the opening supplication, then Surah al-Fatiha and a short Surah ${isAloud ? 'aloud' : 'silently'}.`,
        alignmentTip: fr
          ? 'La récitation de la Fatiha est un pilier de chaque unité.'
          : 'Reciting Surah al-Fatiha is a pillar in every unit.',
      });
    } else {
      steps.push({
        id: `${prayerId}-r${r}-qiyam`,
        rakah: r,
        posture: 'qiyam_qiraah',
        title: fr ? `Station debout — Unité ${r}` : `Standing — Unit ${r}`,
        ruling: pillar,
        dhikr: hasExtraSurah
          ? fr
            ? 'Al-Fatiha et une courte sourate'
            : 'Al-Fatiha and a short Surah'
          : fr
            ? 'Al-Fatiha uniquement (en silence)'
            : 'Al-Fatiha only (silently)',
        instruction: hasExtraSurah
          ? fr
            ? `Relevez-vous debout, placez la main droite sur la gauche et récitez Al-Fatiha puis une courte sourate ${isAloud ? 'à voix haute' : 'silencieusement'}.`
            : `Stand upright, place right hand over left, and recite Al-Fatiha followed by a short Surah ${isAloud ? 'aloud' : 'silently'}.`
          : fr
            ? 'Tenez-vous droit et récitez uniquement Surah al-Fatiha à voix basse.'
            : 'Stand upright and recite only Surah al-Fatiha silently.',
        alignmentTip: fr
          ? 'Méditez les significations des versets avec humilité.'
          : 'Reflect calmly on the verses while standing.',
      });
    }

    steps.push({
      id: `${prayerId}-r${r}-ruku`,
      rakah: r,
      posture: 'ruku',
      title: fr ? 'Inclinaison (Ruku) avec sérénité' : 'Bowing (Ruku) calmly',
      ruling: pillar,
      dhikr: fr
        ? 'Subhana Rabbiyal-Azim (3 fois) — Gloire à mon Seigneur le Très-Grand'
        : 'Subhana Rabbiyal-Azim (3 times) — Glory be to my Lord, the Mighty',
      instruction: fr
        ? 'Prononcez le Takbir en vous inclinant jusqu’à ce que le dos soit parfaitement plat à 90°, mains posées sur les genoux.'
        : 'Say Allahu Akbar while bowing until your back is flat at 90 degrees with hands firmly gripping your knees.',
      alignmentTip: fr
        ? 'Gardez la tête dans le prolongement exact du dos.'
        : 'Keep your head level in line with your straight back.',
    });

    steps.push({
      id: `${prayerId}-r${r}-itidal`,
      rakah: r,
      posture: 'itidal',
      title: fr ? "Redressement de l'inclinaison" : 'Rising upright from bowing',
      ruling: pillar,
      dhikr: fr
        ? "Sami'a Allahu liman hamidah · Rabbana wa lakal-hamd"
        : "Sami'a Allahu liman hamidah · Rabbana wa lakal-hamd",
      instruction: fr
        ? 'Redressez-vous complètement debout en levant les mains, puis marquez une pause sereine avant la prosternation.'
        : 'Rise completely upright while briefly raising the hands, settling calmly before moving to prostration.',
      alignmentTip: fr
        ? 'Ne vous précipitez pas avant que le corps soit totalement droit.'
        : 'Pause briefly so every joint settles upright.',
    });

    steps.push({
      id: `${prayerId}-r${r}-sujud1`,
      rakah: r,
      posture: 'sujud',
      title: fr ? 'Première prosternation (Sujud)' : 'First prostration (Sujud)',
      ruling: pillar,
      dhikr: fr
        ? "Subhana Rabbiyal-A'la (3 fois) — Gloire à mon Seigneur le Très-Haut"
        : "Subhana Rabbiyal-A'la (3 times) — Glory be to my Lord, the Most High",
      instruction: fr
        ? 'Prosternez-vous sur les sept points d’appui : front et nez, paumes, genoux et pointes des pieds tournées vers la Qibla.'
        : 'Prostrate on the seven points: forehead and nose, both palms, both knees, and toes facing the Qibla.',
      alignmentTip: fr
        ? 'Gardez les avant-bras surélevés du sol.'
        : 'Keep forearms lifted off the ground.',
    });

    steps.push({
      id: `${prayerId}-r${r}-jalsa`,
      rakah: r,
      posture: 'jalsa',
      title: fr ? 'Assise entre les deux prosternations' : 'Sitting between prostrations',
      ruling: pillar,
      dhikr: fr
        ? 'Rabbighfir li, Rabbighfir li — Seigneur, pardonne-moi'
        : 'Rabbighfir li, Rabbighfir li — O Lord, forgive me',
      instruction: fr
        ? 'Relevez la tête avec le Takbir, asseyez-vous calmement sur le pied gauche, pied droit redressé, mains sur les cuisses.'
        : 'Lift your head saying Allahu Akbar and sit calmly with hands resting on your thighs.',
      alignmentTip: fr
        ? 'Asseyez-vous avec le dos droit et prononcez la demande de pardon.'
        : 'Sit upright calmly before the second prostration.',
    });

    steps.push({
      id: `${prayerId}-r${r}-sujud2`,
      rakah: r,
      posture: 'sujud',
      title: fr ? 'Seconde prosternation (Sujud)' : 'Second prostration (Sujud)',
      ruling: pillar,
      dhikr: fr
        ? "Subhana Rabbiyal-A'la (3 fois)"
        : "Subhana Rabbiyal-A'la (3 times)",
      instruction: fr
        ? 'Accomplissez la seconde prosternation avec la même sérénité sur les sept appuis.'
        : 'Perform the second prostration calmly in the same posture on all seven points.',
      alignmentTip: fr
        ? 'C’est le moment où le serviteur est le plus proche de son Seigneur.'
        : 'This is a cherished moment to make quiet supplication.',
    });

    if (r === 2 && prayer.rakahs > 2) {
      steps.push({
        id: `${prayerId}-r2-tashahhud`,
        rakah: 2,
        posture: 'tashahhud',
        title: fr ? 'Tashahhud intermédiaire' : 'Middle Tashahhud',
        ruling: obligation,
        dhikr: fr
          ? "At-Tahiyyatu lillahi... Ash-hadu an la ilaha illallah..."
          : 'At-Tahiyyatu lillahi... Ash-hadu an la ilaha illallah...',
        instruction: fr
          ? 'Asseyez-vous après la 2e unité, levez l’index droit en récitant les salutations jusqu’à la double attestation de foi.'
          : 'Sit after the second unit, gently point your right index finger, and recite the Tashahhud through the testimony of faith.',
        alignmentTip: fr
          ? 'Puis relevez-vous avec le Takbir pour l’unité suivante.'
          : 'Then rise saying Allahu Akbar for the next unit.',
      });
    }

    if (r === prayer.rakahs) {
      steps.push({
        id: `${prayerId}-r${r}-final-tashahhud`,
        rakah: r,
        posture: 'tashahhud',
        title: fr ? 'Tashahhud final et prière ibrahimique' : 'Final Tashahhud & Abrahamic blessings',
        ruling: pillar,
        dhikr: fr
          ? "At-Tahiyyatu lillahi... Allahumma salli 'ala Muhammad wa 'ala ali Muhammad..."
          : "At-Tahiyyatu lillahi... Allahumma salli 'ala Muhammad wa 'ala ali Muhammad...",
        instruction: fr
          ? 'Récitez le Tashahhud complet suivi des prières sur le Prophète et demandez protection et bénédictions avant le salut.'
          : 'Recite the full Tashahhud followed by blessings upon the Prophet before concluding with Taslim.',
        alignmentTip: fr
          ? 'Invoquez librement pour vos parents, vos proches et vous-même.'
          : 'Take a calm moment to supplicate before closing.',
      });

      steps.push({
        id: `${prayerId}-r${r}-taslim`,
        rakah: r,
        posture: 'taslim',
        title: fr ? 'Salutation finale (Taslim)' : 'Closing salutation (Taslim)',
        ruling: pillar,
        dhikr: fr
          ? "As-salamu 'alaykum wa rahmatullah (à droite puis à gauche)"
          : "As-salamu 'alaykum wa rahmatullah (right then left)",
        instruction: fr
          ? 'Tournez la tête vers l’épaule droite en prononçant le salut de paix, puis vers l’épaule gauche pour achever la prière.'
          : 'Turn your head toward your right shoulder offering peace, then toward your left shoulder to conclude the prayer.',
        alignmentTip: fr
          ? 'Après la prière : Astaghfirullah (3 fois), puis les invocations du salut.'
          : 'After prayer: say Astaghfirullah three times calmly.',
      });
    }
  }

  return steps;
}
