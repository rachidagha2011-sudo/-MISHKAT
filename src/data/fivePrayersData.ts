export type PrayerId = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type PrayerPostureKey =
  | 'qiyam_takbir'
  | 'qiyam_qiraah'
  | 'ruku'
  | 'itidal'
  | 'sujud'
  | 'jalsa'
  | 'tashahhud'
  | 'taslim';

export type WuduDiagramKey =
  | 'niyyah_hands'
  | 'mouth_nose'
  | 'face'
  | 'arms'
  | 'head_ears'
  | 'feet'
  | 'order'
  | 'dua';

export interface PrayerStep {
  id: string;
  rakah: number;
  posture: PrayerPostureKey;
  title: string;
  ruling: 'ركن' | 'واجب' | 'سنة';
  dhikr: string;
  instruction: string;
  alignmentTip: string;
}

export interface FardPrayerInfo {
  id: PrayerId;
  name: string;
  shortName: string;
  rakahs: number;
  timeWindow: string;
  recitationMode: string;
  sunnahRawatib: string;
  virtue: string;
  summary: string;
}

export interface WuduStep {
  stepNumber: number;
  diagram: WuduDiagramKey;
  title: string;
  ruling: 'فرض' | 'سنة';
  countText: string;
  dhikrOrDua: string;
  instruction: string;
  commonMistakeToAvoid: string;
}

export const PRAYER_POSTURE_IMAGES: Record<PrayerPostureKey, string> = {
  qiyam_takbir: '/src/assets/images/prayer_qiyam_takbir_1797452298585.jpg',
  qiyam_qiraah: '/src/assets/images/prayer_qiyam_takbir_1797452298585.jpg',
  ruku: '/src/assets/images/prayer_ruku_bowing_1797452297591.jpg',
  itidal: '/src/assets/images/prayer_qiyam_takbir_1797452298585.jpg',
  sujud: '/src/assets/images/prayer_sujud_prostration_1797452297958.jpg',
  jalsa: '/src/assets/images/prayer_tashahhud_sitting_1797452298513.jpg',
  tashahhud: '/src/assets/images/prayer_tashahhud_sitting_1797452298513.jpg',
  taslim: '/src/assets/images/prayer_taslim_salutation_1797452299139.jpg',
};

export const WUDU_BANNER_IMAGE = '/src/assets/images/wudu_ablution_guide_1797452301961.jpg';

export const FARD_PRAYERS: FardPrayerInfo[] = [
  {
    id: 'fajr',
    name: 'صلاة الفجر',
    shortName: 'الفجر',
    rakahs: 2,
    timeWindow: 'من طلوع الفجر الصادق إلى قبيل شروق الشمس',
    recitationMode: 'قراءة جهرية في الركعتين',
    sunnahRawatib: 'ركعتان قبل الفجر (خير من الدنيا وما فيها)',
    virtue: 'من صلى الصبح فهو في ذمة الله تعالى.',
    summary: 'ركعتان جهريتان مع التشهد الأخير والتسليم في نهاية الركعة الثانية.',
  },
  {
    id: 'dhuhr',
    name: 'صلاة الظهر',
    shortName: 'الظهر',
    rakahs: 4,
    timeWindow: 'من زوال الشمس عن كبد السماء إلى أن يصير ظل الشيء مثله',
    recitationMode: 'قراءة سرية في الركعات الأربع',
    sunnahRawatib: '٤ ركعات قبلها وركعتان بعدها',
    virtue: 'تفتح لها أبواب السماء عند الزوال.',
    summary: 'أربع ركعات سرية، يتوسطها التشهد الأول بعد الثانية والتشهد الأخير بعد الرابعة.',
  },
  {
    id: 'asr',
    name: 'صلاة العصر',
    shortName: 'العصر',
    rakahs: 4,
    timeWindow: 'من انتهاء وقت الظهر إلى اصفرار الشمس وغروبها',
    recitationMode: 'قراءة سرية في الركعات الأربع',
    sunnahRawatib: '٤ ركعات قبلها (سنة غير مؤكدة)',
    virtue: 'هي الصلاة الوسطى التي أمر الله بالمحافظة عليها خاصة.',
    summary: 'أربع ركعات سرية بتشهد أوسط في الثانية وتشهد أخير وتسليم في الرابعة.',
  },
  {
    id: 'maghrib',
    name: 'صلاة المغرب',
    shortName: 'المغرب',
    rakahs: 3,
    timeWindow: 'من غروب قرص الشمس كاملاً إلى مغيب الشفق الأحمر',
    recitationMode: 'جهرية في الأولى والثانية، وسرية في الثالثة',
    sunnahRawatib: 'ركعتان بعدها',
    virtue: 'وتر النهار وبها يستقبل المسلم ليلته بالذكر والطاعة.',
    summary: 'ثلاث ركعات: ركعتان جهريتان مع تشهد أوسط، ثم ركعة ثالثة بالفاتحة سراً وتشهد أخير.',
  },
  {
    id: 'isha',
    name: 'صلاة العشاء',
    shortName: 'العشاء',
    rakahs: 4,
    timeWindow: 'من مغيب الشفق الأحمر إلى منتصف الليل الاختياري',
    recitationMode: 'جهرية في الأولى والثانية، وسرية في الثالثة والرابعة',
    sunnahRawatib: 'ركعتان بعدها (ثم صلاة الوتر)',
    virtue: 'من صلى العشاء في جماعة فكأنما قام نصف الليل.',
    summary: 'أربع ركعات: أول ركعتين جهراً مع سورة، وتشهد أوسط، ثم ركعتين بالفاتحة سراً وتشهد أخير.',
  },
];

export function buildPrayerSteps(prayerId: PrayerId): PrayerStep[] {
  const prayer = FARD_PRAYERS.find((p) => p.id === prayerId) || FARD_PRAYERS[0];
  const isFajr = prayerId === 'fajr';
  const isMaghrib = prayerId === 'maghrib';
  const isDhuhrOrAsr = prayerId === 'dhuhr' || prayerId === 'asr';
  const steps: PrayerStep[] = [];

  for (let r = 1; r <= prayer.rakahs; r++) {
    const isJabrInRakah =
      isFajr || ((isMaghrib || prayerId === 'isha') && r <= 2);
    const hasExtraSurah = r <= 2;

    if (r === 1) {
      steps.push({
        id: `${prayerId}-r1-takbir`,
        rakah: 1,
        posture: 'qiyam_takbir',
        title: 'استقبال القبلة وتكبيرة الإحرام',
        ruling: 'ركن',
        dhikr: 'اللهُ أَكْبَرُ',
        instruction:
          'تقف معتدلاً متجهاً إلى القبلة، وتستحضر نية الفريضة بقلبك، ثم ترفع يديك حذو منكبيك أو أذنيك وتنطق بتكبيرة الإحرام.',
        alignmentTip: 'بصرك متجه إلى موضع سجودك مع اعتدال الظهر والقدمين.',
      });

      steps.push({
        id: `${prayerId}-r1-qiraah`,
        rakah: 1,
        posture: 'qiyam_qiraah',
        title: `وضع اليدين والقراءة (${isDhuhrOrAsr ? 'سراً' : 'جهراً'})`,
        ruling: 'ركن',
        dhikr:
          'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ... ثم الفاتحة وسورة قصيرة',
        instruction: `تضع يدك اليمنى على كفّك ورسغك الأيسر فوق صدرك، وتقرأ دعاء الاستفتاح، ثم التعوّذ والبسملة وسورة الفاتحة ثم سورة قصيرة ${
          isJabrInRakah ? 'بصوت مسموع (جهراً)' : 'في نفسك دون رفع الصوت (سراً)'
        }.`,
        alignmentTip: 'قراءة الفاتحة ركن لا تصح الصلاة إلا به مع الطمأنينة.',
      });
    } else {
      steps.push({
        id: `${prayerId}-r${r}-qiyam`,
        rakah: r,
        posture: 'qiyam_qiraah',
        title: `القيام للركعة ${r === 2 ? 'الثانية' : r === 3 ? 'الثالثة' : 'الرابعة'} والقراءة`,
        ruling: 'ركن',
        dhikr: hasExtraSurah
          ? 'قراءة سورة الفاتحة وسورة قصيرة'
          : 'قراءة سورة الفاتحة فقط',
        instruction: hasExtraSurah
          ? `تنهض قائماً وتضع اليمنى على اليسرى وتقرأ سورة الفاتحة ثم سورة قصيرة ${
              isJabrInRakah ? 'جهراً' : 'سراً'
            }.`
          : 'تقف معتدلاً وتقرأ سورة الفاتحة فقط سراً دون سورة إضافية بعدها.',
        alignmentTip: 'احرص على الخشوع وتدبّر معاني الآيات في قيامك.',
      });
    }

    steps.push({
      id: `${prayerId}-r${r}-ruku`,
      rakah: r,
      posture: 'ruku',
      title: 'الركوع والطمأنينة',
      ruling: 'ركن',
      dhikr: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ (ثلاث مرات)',
      instruction:
        'تكبّر وأنت تنحني حتى يستوي ظهرك أفقياً كاستواء اللوح، وتلقّم يديك بركبتيك مع تفريج الأصابع وتجافي المرفقين عن الجنبين.',
      alignmentTip: 'الرأس بمحاذاة الظهر تماماً دون رفعه للأعلى أو خفضه بشدة.',
    });

    steps.push({
      id: `${prayerId}-r${r}-itidal`,
      rakah: r,
      posture: 'itidal',
      title: 'الاعتدال من الركوع',
      ruling: 'ركن',
      dhikr: 'سَمِعَ اللهُ لِمَنْ حَمِدَهُ · رَبَّنَا وَلَكَ الْحَمْدُ',
      instruction:
        'ترفع ظهرك حتى تعتدل قائماً تماماً مع رفع اليدين حذو المنكبين أثناء الرفع، وتطمئن قبل الهويّ للسجود.',
      alignmentTip: 'لا تستعجل النزول قبل أن يأخذ كل عظم مكانه.',
    });

    steps.push({
      id: `${prayerId}-r${r}-sujud1`,
      rakah: r,
      posture: 'sujud',
      title: 'السجدة الأولى',
      ruling: 'ركن',
      dhikr: 'سُبْحَانَ رَبِّيَ الأَعْلَى (ثلاث مرات)',
      instruction:
        'تكبّر وتسجد على الأعضاء السبعة: الجبهة مع الأنف، والكفين، والركبتين، وأطراف أصابع القدمين موجّهةً للقبلة.',
      alignmentTip: 'ارفع ساعديك عن الأرض ولا تفرش ذراعيك كالسبع.',
    });

    steps.push({
      id: `${prayerId}-r${r}-jalsa`,
      rakah: r,
      posture: 'jalsa',
      title: 'الجلسة بين السجدتين',
      ruling: 'ركن',
      dhikr: 'رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي',
      instruction:
        'ترفع رأسك مكبّراً وتجلس مفترشاً قدمك اليسرى وتنصب اليمنى، وتضع يديك على فخذيك وتطمئن.',
      alignmentTip: 'اجلس حتى يستقيم ظهرك وتنطق بالدعاء بهدوء.',
    });

    steps.push({
      id: `${prayerId}-r${r}-sujud2`,
      rakah: r,
      posture: 'sujud',
      title: 'السجدة الثانية',
      ruling: 'ركن',
      dhikr: 'سُبْحَانَ رَبِّيَ الأَعْلَى (ثلاث مرات)',
      instruction:
        'تكبّر وتسجد السجدة الثانية بنفس هيئة السجدة الأولى وخشوعها على الأعضاء السبعة.',
      alignmentTip: 'أقرب ما يكون العبد من ربه وهو ساجد فأكثر من الدعاء.',
    });

    if (r === 2 && prayer.rakahs > 2) {
      steps.push({
        id: `${prayerId}-r2-tashahhud`,
        rakah: 2,
        posture: 'tashahhud',
        title: 'التشهد الأوسط',
        ruling: 'واجب',
        dhikr:
          'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ...',
        instruction:
          'تجلس بعد السجدة الثانية من الركعة الثانية، وتشير بسبابة اليد اليمنى أثناء قراءة التشهد الأول ثم تنهض للركعة الثالثة مكبّراً.',
        alignmentTip: 'تكتفي في التشهد الأوسط إلى «أشهد أن لا إله إلا الله وأن محمداً عبده ورسوله».',
      });
    }

    if (r === prayer.rakahs) {
      steps.push({
        id: `${prayerId}-r${r}-final-tashahhud`,
        rakah: r,
        posture: 'tashahhud',
        title: 'التشهد الأخير والصلاة الإبراهيمية',
        ruling: 'ركن',
        dhikr:
          'التحيات لله... اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ...',
        instruction:
          'تجلس للتشهد الأخير وتقرأ التحيات كاملة ثم الصلاة الإبراهيمية، وتستعيذ بالله من أربع قبل التسليم.',
        alignmentTip: 'استشعر الوقوف الأخير بين يدي الله وادعُ بما شئت من خيري الدنيا والآخرة.',
      });

      steps.push({
        id: `${prayerId}-r${r}-taslim`,
        rakah: r,
        posture: 'taslim',
        title: 'التسليم عن اليمين وعن الشمال',
        ruling: 'ركن',
        dhikr: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ (يميناً ثم يساراً)',
        instruction:
          'تلتفت برأسك نحو كتفك الأيمن قائلاً «السلام عليكم ورحمة الله» ثم تلتفت نحو كتفك الأيسر وتقولها ثانيةً، وبذلك تكتمل الصلاة.',
        alignmentTip: 'أذكار ما بعد الصلاة: أستغفر الله ثلاثاً، اللهم أنت السلام ومنك السلام.',
      });
    }
  }

  return steps;
}

export const WUDU_STEPS: WuduStep[] = [
  {
    stepNumber: 1,
    diagram: 'niyyah_hands',
    title: 'النية والتسمية وغسل الكفين',
    ruling: 'سنة',
    countText: '٣ مرات',
    dhikrOrDua: 'بِسْمِ اللهِ',
    instruction:
      'تنوي الوضوء في قلبك وتقول «بسم الله»، ثم تغسل كفّيك مع تخليل ما بين الأصابع ثلاث مرات.',
    commonMistakeToAvoid: 'التأكد من وصول الماء بين جميع الأصابع وأصول الأظافر.',
  },
  {
    stepNumber: 2,
    diagram: 'mouth_nose',
    title: 'المضمضة والاستنشاق والاستنثار',
    ruling: 'سنة',
    countText: '٣ مرات',
    dhikrOrDua: 'غرفةٌ واحدةٌ للفم والأنف',
    instruction:
      'تتمضمض بإدارة الماء في فمك ثم تمجّه، وتستنشق الماء بنَفَسٍ لطيف في أنفك ثم تستنثره باليد اليسرى ثلاثاً.',
    commonMistakeToAvoid: 'عدم المبالغة في الاستنشاق إذا كنت صائماً.',
  },
  {
    stepNumber: 3,
    diagram: 'face',
    title: 'غسل الوجه كاملاً',
    ruling: 'فرض',
    countText: '٣ مرات',
    dhikrOrDua: 'من منبت الشعر إلى الذقن طولاً، ومن الأذن للأذن عرضاً',
    instruction:
      'تغسل وجهك كاملاً ثلاث مرات مع التأكد من تعميم الماء على جانبي الأنف والجبهة والذقن.',
    commonMistakeToAvoid: 'ترك جوانب الوجه عند الأذنين أو أسفل الذقن جافاً.',
  },
  {
    stepNumber: 4,
    diagram: 'arms',
    title: 'غسل اليدين إلى المرفقين',
    ruling: 'فرض',
    countText: '٣ مرات لكل يد',
    dhikrOrDua: 'تبدأ باليمنى ثم اليسرى مع إدخال المرفق',
    instruction:
      'تغسل يدك اليمنى من أطراف الأصابع حتى تجاوز المرفق ثلاثاً، ثم تغسل اليسرى كذلك.',
    commonMistakeToAvoid: 'غسل الذراع دون المرفق أو نسيان خلع الساعة/الخاتم الضيق إن حجب الماء.',
  },
  {
    stepNumber: 5,
    diagram: 'head_ears',
    title: 'مسح الرأس والأذنين',
    ruling: 'فرض',
    countText: 'مرة واحدة',
    dhikrOrDua: 'من مقدّم الرأس إلى القفا ثم العودة، ومسح الأذنين',
    instruction:
      'تبلّل يديك وتمسح بهما رأسك من مقدّمه إلى مؤخّره ثم ترجع بهما، ثم تمسح داخل الأذنين بالسبابتين وخارجهما بالإبهامين.',
    commonMistakeToAvoid: 'لا يحتاج الرأس إلى أخذ ماء جديد للأذنين بل يكفي بلل مسح الرأس.',
  },
  {
    stepNumber: 6,
    diagram: 'feet',
    title: 'غسل الرجلين إلى الكعبين',
    ruling: 'فرض',
    countText: '٣ مرات لكل قدم',
    dhikrOrDua: 'ابدأ باليمنى ثم اليسرى مع تخليل الأصابع',
    instruction:
      'تغسل رجلك اليمنى كاملةً مع الكعبين (العظمين الناتئين عند المفصل) وتخلّل بين الأصابع، ثم تفعل ذلك باليسرى.',
    commonMistakeToAvoid: 'إهمال غسل العَقِب (مؤخرة القدم) فقد ورد الوعيد الشديد في «ويل للأعقاب من النار».',
  },
  {
    stepNumber: 7,
    diagram: 'order',
    title: 'الترتيب والموالاة في الوضوء',
    ruling: 'فرض',
    countText: 'متتابعاً دون انقطاع',
    dhikrOrDua: 'إسباغ الوضوء بترتيبه الشرعي',
    instruction:
      'تلتزم بالترتيب المذكور في القرآن الكريم: الوجه، ثم اليدين، ثم مسح الرأس، ثم الرجلين، متوالياً قبل أن يجف العضو السابق.',
    commonMistakeToAvoid: 'عدم الإسراف في الماء فقد كان النبي ﷺ يتوضأ بالمدّ.',
  },
  {
    stepNumber: 8,
    diagram: 'dua',
    title: 'دعاء ختم الوضوء',
    ruling: 'سنة',
    countText: 'مرة واحدة بعد الفراغ',
    dhikrOrDua:
      'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',
    instruction:
      'من قال هذا الدعاء بعد أن يُسبغ وضوءه فُتحت له أبواب الجنة الثمانية يدخل من أيها شاء.',
    commonMistakeToAvoid: 'الحرص على هذا الذكر العظيم لختم الوضوء على أكمل وجه.',
  },
];
