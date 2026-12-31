export type Language = 'ar' | 'fr' | 'en';

export const LANG_STORAGE_KEY = 'silat_lang_v1';

export interface LanguageMeta {
  code: Language;
  nativeLabel: string;
  shortLabel: string;
  dir: 'rtl' | 'ltr';
  htmlLang: string;
  locale: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'ar', nativeLabel: 'العربية', shortLabel: 'AR', dir: 'rtl', htmlLang: 'ar', locale: 'ar_AR' },
  { code: 'fr', nativeLabel: 'Français', shortLabel: 'FR', dir: 'ltr', htmlLang: 'fr', locale: 'fr_FR' },
  { code: 'en', nativeLabel: 'English', shortLabel: 'EN', dir: 'ltr', htmlLang: 'en', locale: 'en_US' },
];

export function isValidLanguage(val: unknown): val is Language {
  return val === 'ar' || val === 'fr' || val === 'en';
}

export interface TranslationBundle {
  meta: {
    title: string;
    description: string;
  };
  brand: {
    name: string;
    tagline: string;
    footerDesc: string;
    logoAlt: string;
  };
  nav: {
    ariaMain: string;
    ariaMobile: string;
    prayers: string;
    prayersMobile: string;
    stories: string;
    storiesMobile: string;
    videos: string;
    videosMobile: string;
    quran: string;
    quranMobile: string;
    tarteel: string;
    tarteelMobile: string;
    calendar: string;
    calendarMobile: string;
    adhan: string;
    adhanMobile: string;
    radio: string;
    radioMobile: string;
    hub: string;
    hubMobile: string;
    time: string;
    timeMobile: string;
    account: string;
    accountMobile: string;
    shareApp: string;
    languageLabel: string;
  };
  common: {
    close: string;
    ok: string;
    cancel: string;
    retry: string;
    copy: string;
    copied: string;
    play: string;
    pause: string;
    stop: string;
    listen: string;
    preparingAudio: string;
    shareWhatsApp: string;
    bookmark: string;
    bookmarked: string;
    previous: string;
    next: string;
    reset: string;
    all: string;
    showMore: string;
    offlineBanner: string;
    installApp: string;
    installIOS: string;
    installIOSTitle: string;
    installIOSStep1: string;
    installIOSStep2: string;
    installIOSStep3: string;
  };
  account: {
    pageTitle: string;
    pageSubtitle: string;
    localMode: string;
    localModeDesc: string;
    defaultUser: string;
    signInBtn: string;
    signingInBtn: string;
    freeNotice: string;
    displayNameLabel: string;
    saveName: string;
    savingName: string;
    nameUpdated: string;
    nameError: string;
    signOut: string;
    deleteAccount: string;
    deleteConfirmText: string;
    deleteConfirmBtn: string;
    deletingBtn: string;
    deleteSuccess: string;
    deleteError: string;
    signInError: string;
    popupBlockedError: string;
    unauthorizedDomainError: string;
    themeTitle: string;
    themeDark: string;
    themeLight: string;
    switchToLight: string;
    switchToDark: string;
    languageTitle: string;
    languageDesc: string;
    notificationsTitle: string;
    notificationsOn: string;
    notificationsOff: string;
    enableBtn: string;
    backupTitle: string;
    backupDesc: string;
    exportBtn: string;
    installTitle: string;
    installDesc: string;
    shareTitle: string;
    shareDesc: string;
    shareBtn: string;
    privacyTitle: string;
    privacyDesc: string;
    readPolicyBtn: string;
  };
  share: {
    title: string;
    subtitle: string;
    selectLinkLabel: string;
    linkLive: string;
    customDomainNotice: string;
    directLinkLabel: string;
    copyLink: string;
    linkCopied: string;
    messagePreviewLabel: string;
    copyMessage: string;
    messageCopied: string;
    whatsappBtn: string;
    nativeShareBtn: string;
    copyShareBtn: string;
    nativeTitle: string;
    nativeText: string;
    nativeTextWithCode: string;
    shareMsgLine1: string;
    shareMsgInvite: string;
    shareMsgUrl: string;
    shareMsgDefault1: string;
    shareMsgDefault2: string;
  };
  privacy: {
    title: string;
    intro: string;
    section1Title: string;
    section1Body: string;
    section2Title: string;
    section2Body: string;
    section3Title: string;
    section3Body: string;
    section4Title: string;
    section4Body: string;
    contactLabel: string;
    openStandalone: string;
  };
  prayers: {
    kicker: string;
    heroTitle: string;
    heroDesc: string;
    btnLibrary: string;
    btnShare: string;
    tabSimulator: string;
    tabWudu: string;
    tabOverview: string;
    heroStats: string;
    rakahUnit: string;
    stepOf: string;
    rakahOf: string;
    progressLabel: string;
    stepRulingLabel: string;
    modeBoth: string;
    modePhoto: string;
    modeDiagram: string;
    photoCaption: string;
    diagramCaption: string;
    photoAltPrefix: string;
    dhikrTitle: string;
    listenDhikr: string;
    stopAudio: string;
    alignmentNotePrefix: string;
    prevStep: string;
    nextStep: string;
    autoPlay: string;
    stopAutoPlay: string;
    restartAria: string;
    sequenceTitle: string;
    stepsCount: string;
    rakahLabel: string;
    wuduKicker: string;
    wuduTitle: string;
    wuduDesc: string;
    wuduDuaBtn: string;
    wuduImgAlt: string;
    wuduStepPrefix: string;
    wuduCautionPrefix: string;
    wuduListenBtn: string;
    overviewRakahs: string;
    overviewTime: string;
    overviewSunnah: string;
    overviewStartBtn: string;
    conditionsTitle: string;
    conditionsList: string[];
    pillarsTitle: string;
    pillarsList: string[];
    obligationsTitle: string;
    obligationsList: string[];
    qiblaLabel: string;
    sujudSpotLabel: string;
    raiseHandsLabel: string;
    handsOnChestLabel: string;
    uprightBackLabel: string;
    straightBackLabel: string;
    holdKneesLabel: string;
    liftElbowsLabel: string;
    sevenLimbsLabel: string;
    raiseFingerLabel: string;
    turnHeadLabel: string;
    sitCalmlyLabel: string;
    toElbowLabel: string;
    ankleLabel: string;
    svgPrayerAlt: string;
    svgWuduAlt: string;
  };
  quran: {
    kicker: string;
    heroTitle: string;
    heroDesc: string;
    tabMushaf: string;
    tabSahihayn: string;
    tabSilat: string;
    bannerAlt: string;
    surahSearchPlaceholder: string;
    surahSearchAria: string;
    loadingSurahs: string;
    surahsError: string;
    ayahUnit: string;
    meccan: string;
    medinan: string;
    surahPrefix: string;
    playSurah: string;
    stopRecitation: string;
    saveBookmark: string;
    bookmarkedLabel: string;
    chooseReciter: string;
    styleMurattal: string;
    styleMujawwad: string;
    prevAyahAria: string;
    nextAyahAria: string;
    repeatAyahTitle: string;
    repeatBtn: string;
    speedTitle: string;
    layoutMushaf: string;
    layoutList: string;
    tafsirBtn: string;
    translationBtn: string;
    translationUnavailable: string;
    loadingSurah: string;
    surahLoadError: string;
    mushafHint: string;
    ayahLabel: string;
    reciteBtn: string;
    copyAyahBtn: string;
    ayahCopiedBtn: string;
    mushafFooterSeal: string;
    silatVersesBanner: string;
    silatVersesSub: string;
    silatVersesSeal: string;
    openSurahInMushaf: string;
    silatHadithsBanner: string;
    silatHadithsSub: string;
    silatHadithsSeal: string;
    audioLoadError: string;
    reciterPlayError: string;
  };
  sahih: {
    kickerPrefix: string;
    title: string;
    bukhariBtn: string;
    muslimBtn: string;
    myBookmarkBtn: string;
    featuredLabel: string;
    indexTitle: string;
    booksCount: string;
    bookSearchPlaceholder: string;
    bookSearchAria: string;
    noBooksFound: string;
    bookNumberLabel: string;
    hadithRangeLabel: string;
    hadithsLoadedLabel: string;
    hadithSearchPlaceholder: string;
    hadithSearchAria: string;
    jumpPlaceholder: string;
    jumpAria: string;
    jumpBtn: string;
    jumpRangeError: string;
    jumpNotFound: string;
    loadingHadiths: string;
    loadError: string;
    noHadithsFound: string;
    showAllBtn: string;
    hadithNumberLabel: string;
    remainingHadiths: string;
    originalTextLabel: string;
  };
  videos: {
    kicker: string;
    title: string;
    subtitle: string;
    wideBtn: string;
    verticalBtn: string;
    playAria: string;
    exportingTitle: string;
    timelineAria: string;
    restartAria: string;
    prevVideoAria: string;
    nextVideoAria: string;
    ambientBtn: string;
    narrationTitle: string;
    narrationLoading: string;
    narrationOn: string;
    narrationOff: string;
    downloadDone: string;
    downloadBtn: string;
    fullscreenAria: string;
    exportError: string;
    learnPrayersBtn: string;
    playlistTitle: string;
    chooseHadith: string;
    narrationFallbackNotice: string;
  };
  stories: {
    kicker: string;
    heroTitle: string;
    heroDesc: string;
    heroImageAlt: string;
    statPublished: string;
    statCompleted: string;
    statFavorites: string;
    guidelineNote: string;
    searchPlaceholder: string;
    searchAria: string;
    catAll: string;
    catProphets: string;
    catQuranicRighteous: string;
    catCompanions: string;
    catScholars: string;
    catValues: string;
    catFavorites: string;
    adminBtn: string;
    prophetsIndexTitle: string;
    prophetsIndexSubtitle: string;
    prophetsIndexAvailable: string;
    prophetsIndexSoon: string;
    emptySearch: string;
    emptyFavorites: string;
    openStory: string;
    completedLabel: string;
    favoriteLabel: string;
    readingMinTemplate: string;
    quizScoreTemplate: string;
    cloudSynced: string;
    offlineReady: string;
    backToLibrary: string;
    markComplete: string;
    markedComplete: string;
    addFavorite: string;
    removeFavorite: string;
    shareStory: string;
    shareCopied: string;
    nonDepictionBanner: string;
    tabStory: string;
    tabAudio: string;
    tabVideo: string;
    tabGlossary: string;
    tabQuiz: string;
    eventsTitle: string;
    factEstablished: string;
    factHistorical: string;
    versesTitle: string;
    quranBadge: string;
    hadithBadge: string;
    lessonsTitle: string;
    sourcesTitle: string;
    authenticityTitle: string;
    audioTitle: string;
    audioDesc: string;
    audioPlayFull: string;
    audioPause: string;
    audioStop: string;
    audioLoading: string;
    audioCustomLabel: string;
    audioGeneratedLabel: string;
    videoTitle: string;
    videoDesc: string;
    videoPlay: string;
    videoPause: string;
    videoRestart: string;
    videoVoiceOn: string;
    videoVoiceOff: string;
    videoVoiceLoading: string;
    videoAmbientOn: string;
    videoAmbientOff: string;
    videoDownload: string;
    videoDownloading: string;
    videoFullscreen: string;
    videoCustomNote: string;
    glossaryTitle: string;
    glossaryDesc: string;
    quizTitle: string;
    quizDesc: string;
    quizQuestionOf: string;
    quizCorrect: string;
    quizIncorrect: string;
    quizExplanation: string;
    quizNext: string;
    quizFinish: string;
    quizResultTitle: string;
    quizResultScore: string;
    quizPassedMsg: string;
    quizReviewMsg: string;
    quizRetry: string;
    quizNoQuestions: string;
    adminTitle: string;
    adminSubtitle: string;
    adminSignInRequired: string;
    adminNotAuthorized: string;
    adminBackToStories: string;
    adminNewStory: string;
    adminFilterAll: string;
    adminFilterDraft: string;
    adminFilterReview: string;
    adminFilterPublished: string;
    adminStatusDraft: string;
    adminStatusReview: string;
    adminStatusPublished: string;
    adminEdit: string;
    adminDelete: string;
    adminDeleteConfirm: string;
    adminSave: string;
    adminSaving: string;
    adminSavedMsg: string;
    adminErrorMsg: string;
    adminCancel: string;
    adminPublish: string;
    adminSendReview: string;
    adminUnpublish: string;
    adminFieldId: string;
    adminFieldCategory: string;
    adminFieldStatus: string;
    adminFieldOrder: string;
    adminFieldReadingMin: string;
    adminFieldSymbol: string;
    adminFieldIsProphet: string;
    adminFieldImageUrl: string;
    adminFieldAudioUrl: string;
    adminFieldVideoUrl: string;
    adminMediaHeading: string;
    adminMediaHint: string;
    adminNonDepictionCheck: string;
    adminNonDepictionRequired: string;
    adminLangHeading: string;
    adminFieldTitle: string;
    adminFieldSubtitle: string;
    adminFieldSummary: string;
    adminFieldEra: string;
    adminFieldAuthenticity: string;
    adminEventsHeading: string;
    adminAddEvent: string;
    adminRemove: string;
    adminVersesHeading: string;
    adminAddVerse: string;
    adminLessonsHeading: string;
    adminAddLesson: string;
    adminGlossaryHeading: string;
    adminAddGlossary: string;
    adminQuizHeading: string;
    adminAddQuiz: string;
    adminSourcesHeading: string;
    adminAddSource: string;
    adminVideoScenesHeading: string;
    adminAddVideoScene: string;
    adminCorrectAnswer: string;
    adminBuiltInNote: string;
    adminNoStories: string;
  };
  tarteel: {
    kicker: string;
    recitersCount: string;
    ayahsCount: string;
    surahWord: string;
    meccan: string;
    medinan: string;
    murattal: string;
    mujawwad: string;
    favorite: string;
    favorited: string;
    addFavorite: string;
    removeFavorite: string;
    downloadMp3: string;
    seekAria: string;
    sleepTimerActive: string;
    sleepTimer: string;
    prevSurah: string;
    nextSurah: string;
    listenBtn: string;
    modeAutoplay: string;
    modeRepeat: string;
    modeOff: string;
    showText: string;
    hideText: string;
    mute: string;
    unmute: string;
    volumeAria: string;
    playError: string;
    loadingText: string;
    textLoadError: string;
    featuredTitle: string;
    recitersHeading: string;
    searchReciter: string;
    noReciters: string;
    surahsHeading: string;
    favorites: string;
    searchSurah: string;
    loadingSurahs: string;
    surahsLoadError: string;
    noFavorites: string;
    noSurahs: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  ar: {
    meta: {
      title: 'مِشْكَاة | MISHKAT — نور المعرفة .. جسور التواصل',
      description:
        'مِشْكَاة | MISHKAT — نور المعرفة .. جسور التواصل. تطبيق مجاني لتعلّم الفرائض الخمس والوضوء بالصور والرسومات، مع المصحف المذهّب وتلاوة المقرئين وصحيح البخاري وصحيح مسلم وقصص الأنبياء.',
    },
    brand: {
      name: 'مِشْكَاة | MISHKAT',
      tagline: 'نور المعرفة .. جسور التواصل',
      footerDesc: 'مِشْكَاة | MISHKAT — نور المعرفة .. جسور التواصل',
      logoAlt: 'شعار تطبيق مِشْكَاة | MISHKAT',
    },
    nav: {
      ariaMain: 'التنقل الرئيسي',
      ariaMobile: 'شريط التنقل السفلي',
      prayers: 'الفرائض الخمس',
      prayersMobile: 'الفرائض',
      stories: 'القصص',
      storiesMobile: 'القصص',
      videos: 'الكتب السماوية',
      videosMobile: 'الكتب',
      quran: 'القرآن والصحيحان',
      quranMobile: 'المكتبة',
      tarteel: 'ترتيل القرآن',
      tarteelMobile: 'ترتيل',
      calendar: 'التقويم والقبلة',
      calendarMobile: 'القبلة',
      adhan: 'الأذان',
      adhanMobile: 'الأذان',
      radio: 'راديو',
      radioMobile: 'راديو',
      hub: 'التعلم والذكي',
      hubMobile: 'المعرفة',
      time: 'التاريخ والزمن',
      timeMobile: 'التاريخ',
      account: 'حسابي',
      accountMobile: 'حسابي',
      shareApp: 'مشاركة التطبيق',
      languageLabel: 'اللغة',
    },
    common: {
      close: 'إغلاق',
      ok: 'حسناً',
      cancel: 'إلغاء',
      retry: 'إعادة المحاولة',
      copy: 'نسخ',
      copied: 'تم النسخ',
      play: 'تشغيل',
      pause: 'إيقاف مؤقت',
      stop: 'إيقاف',
      listen: 'استماع',
      preparingAudio: 'جاري التحضير...',
      shareWhatsApp: 'مشاركة واتساب',
      bookmark: 'حفظ كعلامة',
      bookmarked: 'علامة محفوظة',
      previous: 'السابق',
      next: 'التالي',
      reset: 'إعادة',
      all: 'الكل',
      showMore: 'عرض المزيد',
      offlineBanner: 'وضع عدم الاتصال — يتم استخدام البيانات المحفوظة',
      installApp: 'تثبيت التطبيق',
      installIOS: 'تثبيت على آيفون',
      installIOSTitle: 'تثبيت التطبيق على آيفون / آيباد',
      installIOSStep1: 'اضغط على زر «مشاركة» في شريط سفاري بالأسفل.',
      installIOSStep2: 'مرّر للأسفل ثم اختر «إضافة إلى الشاشة الرئيسية».',
      installIOSStep3: 'اضغط «إضافة» ليظهر تطبيق «مِشْكَاة | MISHKAT» كأيقونة مستقلة.',
    },
    account: {
      pageTitle: 'حسابي والإعدادات',
      pageSubtitle: 'إدارة حسابك السحابي، اللغة، المظهر والتنبيهات، والخصوصية.',
      localMode: 'الوضع المحلي (دون حساب)',
      localModeDesc:
        'بياناتك محفوظة مجاناً على هذا المتصفح. يمكنك تسجيل الدخول مجاناً في أي وقت للمزامنة بين أجهزتك.',
      defaultUser: 'مستخدم',
      signInBtn: 'تسجيل الدخول مجاناً بحساب جوجل',
      signingInBtn: 'جاري فتح تسجيل الدخول...',
      freeNotice: 'مجاني بالكامل · بدون اشتراك أو أي رسوم',
      displayNameLabel: 'الاسم الظاهر في الحساب',
      saveName: 'حفظ الاسم',
      savingName: 'جاري الحفظ...',
      nameUpdated: 'تم تحديث الاسم بنجاح.',
      nameError: 'تعذّر تحديث الاسم.',
      signOut: 'تسجيل الخروج',
      deleteAccount: 'حذف الحساب',
      deleteConfirmText:
        'هل أنت متأكد من حذف حسابك وبياناتك الشخصية نهائياً؟ سيتم حذف جميع بياناتك السحابية المرتبطة بهذا الحساب.',
      deleteConfirmBtn: 'نعم، حذف الحساب نهائياً',
      deletingBtn: 'جاري الحذف...',
      deleteSuccess: 'تم حذف حسابك وبياناتك الشخصية.',
      deleteError: 'تعذّر حذف الحساب حالياً.',
      signInError: 'تعذّر إتمام تسجيل الدخول حالياً، يرجى المحاولة مرة أخرى.',
      popupBlockedError:
        'المتصفح منع نافذة تسجيل الدخول؛ يرجى السماح بالنوافذ المنبثقة ثم المحاولة مجدداً.',
      unauthorizedDomainError:
        'هذا النطاق غير مصرح له بعد في إعدادات المصادقة؛ يرجى إضافته إلى النطاقات المعتمدة.',
      themeTitle: 'مظهر التطبيق',
      themeDark: 'الوضع الليلي الهادئ',
      themeLight: 'الوضع النهاري المضيء',
      switchToLight: 'التبديل للنهاري',
      switchToDark: 'التبديل لليلي',
      languageTitle: 'لغة التطبيق',
      languageDesc: 'اختر اللغة المناسبة لك؛ يتم حفظ تفضيلك تلقائياً',
      notificationsTitle: 'تنبيهات المتصفح',
      notificationsOn: 'مفعّلة للتنبيهات والتذكير',
      notificationsOff: 'غير مفعّلة بعد',
      enableBtn: 'تفعيل',
      backupTitle: 'نسخة احتياطية من بياناتك',
      backupDesc: 'تصدير بيانات الحساب المحفوظة بصيغة رقمية',
      exportBtn: 'تصدير',
      installTitle: 'تثبيت التطبيق على جهازك',
      installDesc: 'أضف «مِشْكَاة | MISHKAT» إلى الشاشة الرئيسية كتطبيق مستقل وسريع',
      shareTitle: 'مشاركة التطبيق',
      shareDesc: 'انسخ رابط التطبيق أو أرسله لعائلتك عبر واتساب',
      shareBtn: 'مشاركة الرابط',
      privacyTitle: 'سياسة الخصوصية',
      privacyDesc: 'البيانات، الأذونات، والخدمات الخارجية · elbritaj557@gmail.com',
      readPolicyBtn: 'قراءة السياسة',
    },
    share: {
      title: 'مشاركة تطبيق مِشْكَاة | MISHKAT',
      subtitle: 'نور المعرفة .. جسور التواصل',
      selectLinkLabel: 'اختر رابط النشر والمشاركة',
      linkLive: 'الرابط الفوري',
      customDomainNotice:
        'يعمل هذا الرابط بعد ربط النطاق وإضافته إلى النطاقات المعتمدة في إعدادات المصادقة.',
      directLinkLabel: 'رابط التطبيق المباشر',
      copyLink: 'نسخ الرابط',
      linkCopied: 'تم النسخ',
      messagePreviewLabel: 'رسالة الدعوة الجاهزة',
      copyMessage: 'نسخ الرسالة كاملة',
      messageCopied: 'تم نسخ الرسالة',
      whatsappBtn: 'مشاركة عبر واتساب',
      nativeShareBtn: 'مشاركة عبر الجهاز',
      copyShareBtn: 'نسخ للمشاركة',
      nativeTitle: 'مِشْكَاة | MISHKAT',
      nativeText: 'مِشْكَاة | MISHKAT — نور المعرفة .. جسور التواصل',
      nativeTextWithCode: 'مِشْكَاة | MISHKAT — رمز الدعوة: {code}',
      shareMsgLine1:
        'أدعوك لاستخدام تطبيق «مِشْكَاة | MISHKAT» — نور المعرفة .. جسور التواصل — لتعلّم الفرائض الخمس والقرآن الكريم وصحيح البخاري ومسلم وقصص الأنبياء.',
      shareMsgInvite: 'رمز الدعوة بعد تسجيل الدخول: {code}',
      shareMsgUrl: 'رابط التطبيق: {url}',
      shareMsgDefault1:
        'تطبيق «مِشْكَاة | MISHKAT» — نور المعرفة .. جسور التواصل. رفيقك لتعلّم الفرائض الخمس والوضوء بالصور، مع المصحف المذهّب وتلاوات المقرئين وصحيح البخاري ومسلم وقصص الأنبياء.',
      shareMsgDefault2: 'افتح التطبيق من هنا: {url}',
    },
    privacy: {
      title: 'سياسة الخصوصية — مِشْكَاة | MISHKAT',
      intro: 'يعمل التطبيق دون حساب، وتبقى بياناتك وتفضيلاتك حينها على جهازك فقط.',
      section1Title: 'ما نجمعه عند إنشاء حساب',
      section1Body:
        'الاسم والبريد الإلكتروني عبر تسجيل الدخول الآمن، وتفضيلات الحساب والمظهر واللغة وتقدّم التعلّم.',
      section2Title: 'الإشعارات والتذكيرات',
      section2Body: 'إذن الإشعارات اختياري تماماً ويُستخدم فقط للتنبيهات التي يفعّلها المستخدم.',
      section3Title: 'خدمات خارجية',
      section3Body:
        'الآيات والأحاديث الخاصة بالتطبيق ودليل الفرائض مدمجة بالكامل. تُجلب السور الكاملة والترجمات والتلاوة الصوتية وأحاديث الصحيحين عند الطلب من خوادم المصحف والحديث المعتمدة. لا إعلانات ولا بيع للبيانات.',
      section4Title: 'حذف الحساب والبيانات',
      section4Body:
        'يمكنك حذف حسابك وجميع بياناتك السحابية في أي وقت من صفحة «حسابي» ثم «حذف الحساب»، أو بمراسلتنا.',
      contactLabel: 'للتواصل والاستفسار:',
      openStandalone: 'فتح الصفحة المستقلة',
    },
    prayers: {
      kicker: 'الدليل المصوّر للتعلّم التفاعلي · الوضوء والصلوات الخمس المفروضة',
      heroTitle: 'طرق تعلّم الفرائض الخمس بالصور والرسومات',
      heroDesc:
        'تعلّم كيفية أداء الوضوء الصحيح والصلوات الخمس المفروضة (الفجر، الظهر، العصر، المغرب، العشاء) ركعةً بركعة مع الصور التوضيحية والرسومات الهندسية للحركات والأذكار المشروعة.',
      btnLibrary: 'القرآن والصحيحان',
      btnShare: 'مشاركة الدليل',
      tabSimulator: 'الصلوات الخمس بالصور والرسومات',
      tabWudu: 'تعلم الوضوء بالرسومات',
      tabOverview: 'مواقيت وأركان الفرائض الخمس',
      heroStats: '٥ فرائض يومية · ١٧ ركعة مفروضة · ٨ خطوات للوضوء',
      rakahUnit: 'ركعات',
      stepOf: 'الخطوة {current} من {total}',
      rakahOf: 'الركعة {current} من {total}',
      progressLabel: 'تقدّم تعلّم {prayer}',
      stepRulingLabel: 'حكم الخطوة: {ruling}',
      modeBoth: 'الصورة والرسم',
      modePhoto: 'الصورة فقط',
      modeDiagram: 'الرسم الهندسي',
      photoCaption: 'صورة توضيحية لهيئة المصلّي',
      diagramCaption: 'الرسم الهندسي واتجاه النظر واليدين',
      photoAltPrefix: 'صورة توضيحية:',
      dhikrTitle: 'الذكر والدعاء المشروع في هذه الحركة',
      listenDhikr: 'استماع للذكر والشرح',
      stopAudio: 'إيقاف الصوت',
      alignmentNotePrefix: 'تنبيه الضبط والخشوع:',
      prevStep: 'السابق',
      nextStep: 'الخطوة التالية',
      autoPlay: 'تشغيل تلقائي',
      stopAutoPlay: 'إيقاف العرض التلقائي',
      restartAria: 'البدء من الخطوة الأولى',
      sequenceTitle: 'تسلسل خطوات {prayer}',
      stepsCount: '{count} خطوة',
      rakahLabel: 'الركعة {num}',
      wuduKicker: 'مفتاح الصلاة والطهارة · ٨ خطوات متسلسلة بالرسومات',
      wuduTitle: 'تعلّم الوضوء الصحيح خطوةً بخطوة',
      wuduDesc:
        'الوضوء هو الشرط الأساس لصحة الفرائض الخمس. اتبع الخطوات الثماني المصوّرة بالترتيب والموالاة مع إسباغ الماء دون إسراف.',
      wuduDuaBtn: 'استماع لدعاء ختم الوضوء',
      wuduImgAlt: 'رسم توضيحي لميضأة المسجد وتعليم الوضوء',
      wuduStepPrefix: 'الخطوة {num}',
      wuduCautionPrefix: 'انتبه:',
      wuduListenBtn: 'استماع للذكر',
      overviewRakahs: '{count} ركعات مفروضة',
      overviewTime: 'الوقت:',
      overviewSunnah: 'السنن الرواتب:',
      overviewStartBtn: 'ابدأ تعلّم {prayer} بالصور',
      conditionsTitle: 'شروط صحة الصلاة',
      conditionsList: [
        'دخول الوقت لكل فرض من الفروض الخمسة.',
        'الطهارة من الحدثين (الوضوء أو الغسل) وطهارة البدن والثوب والمكان.',
        'ستر العورة الشرعية واستقبال القبلة بالنية الصادقة.',
      ],
      pillarsTitle: 'أركان الصلاة الأساسية',
      pillarsList: [
        'القيام مع القدرة وتكبيرة الإحرام وقراءة الفاتحة في كل ركعة.',
        'الركوع والرفع منه، والسجود على الأعضاء السبعة والجلوس بين السجدتين.',
        'الطمأنينة في جميع الأركان، والتشهد الأخير والجلوس له والتسليم.',
      ],
      obligationsTitle: 'واجبات وسنن تحفظ الخشوع',
      obligationsList: [
        'تكبيرات الانتقال وقول «سبحان ربي العظيم» و«سبحان ربي الأعلى».',
        'التشهد الأوسط والجلوس له في الصلوات الثلاثية والرباعية.',
        'دعاء الاستفتاح ورفع اليدين عند التكبير والنظر إلى موضع السجود.',
      ],
      qiblaLabel: 'جهة القبلة',
      sujudSpotLabel: 'موضع السجود',
      raiseHandsLabel: 'رفع اليدين حذو الأذنين',
      handsOnChestLabel: 'اليمنى فوق اليسرى على الصدر',
      uprightBackLabel: 'اعتدال الظهر كاملاً',
      straightBackLabel: 'استواء الظهر بزاوية ٩٠°',
      holdKneesLabel: 'القبض على الركبتين',
      liftElbowsLabel: 'تجافي المرفقين عن الأرض',
      sevenLimbsLabel: 'السجود على الأعضاء السبعة (الجبهة والأنف والكفان والركبتان والقدمان)',
      raiseFingerLabel: 'الإشارة بالسبابة اليمنى',
      turnHeadLabel: 'الالتفات يميناً ثم يساراً للتسليم',
      sitCalmlyLabel: 'الجلوس مطمئناً واليدان على الفخذين',
      toElbowLabel: 'حتى المرفق',
      ankleLabel: 'الكعب',
      svgPrayerAlt: 'رسم توضيحي لهيئة الصلاة',
      svgWuduAlt: 'رسم توضيحي لخطوة الوضوء',
    },
    quran: {
      kicker: 'القرآن الكريم والصحيحان · تلاوات {count} مقرئاً وصحيح البخاري ومسلم',
      heroTitle: 'المصحف المذهّب وصحيحا البخاري ومسلم',
      heroDesc:
        'اقرأ السور الكاملة في المصحف المزخرف بأصوات كبار المقرئين، وتصفّح كتابَي صحيح البخاري وصحيح مسلم كاملَين بالكتب والبحث والاستماع.',
      tabMushaf: 'المصحف المذهّب والتلاوة',
      tabSahihayn: 'صحيح البخاري وصحيح مسلم',
      tabSilat: 'آيات وأحاديث صلة الرحم',
      bannerAlt: 'مصحف شريف وحامل خشبي في ضوء الصباح',
      surahSearchPlaceholder: 'ابحث عن سورة أو رقمها...',
      surahSearchAria: 'بحث عن سورة',
      loadingSurahs: 'جاري تحميل فهرس السور...',
      surahsError: 'تعذّر تحميل فهرس السور. تأكد من اتصالك بالإنترنت.',
      ayahUnit: 'آية',
      meccan: 'مكية',
      medinan: 'مدنية',
      surahPrefix: 'سورة رقم',
      playSurah: 'استماع للسورة',
      stopRecitation: 'إيقاف التلاوة',
      saveBookmark: 'حفظ الموضع',
      bookmarkedLabel: 'محفوظة كعلامة',
      chooseReciter: 'اختر صوت المقرئ',
      styleMurattal: 'مرتل',
      styleMujawwad: 'مجود',
      prevAyahAria: 'الآية السابقة',
      nextAyahAria: 'الآية التالية',
      repeatAyahTitle: 'تكرار الآية الحالية',
      repeatBtn: 'تكرار',
      speedTitle: 'سرعة التلاوة',
      layoutMushaf: 'صفحة المصحف',
      layoutList: 'آية بآية',
      tafsirBtn: 'التفسير الميسر',
      translationBtn: 'ترجمة المعاني',
      translationUnavailable: 'الترجمة غير متوفرة مؤقتاً لهذه الآية.',
      loadingSurah: 'جاري تحميل آيات السورة...',
      surahLoadError: 'تعذّر تحميل نص السورة وتفسيرها. يمكنك المحاولة مجدداً.',
      mushafHint: 'اضغط على أي آية أو رقم آية داخل المصحف للاستماع بصوت {reciter} وعرض التفسير.',
      ayahLabel: 'الآية',
      reciteBtn: 'تلاوة',
      copyAyahBtn: 'نسخ الآية',
      ayahCopiedBtn: 'تم النسخ',
      mushafFooterSeal: 'صدق الله العظيم · {surah}',
      silatVersesBanner: 'آيات قرآنية في الوصية بالأرحام',
      silatVersesSub: 'مختارات من الذكر الحكيم في بر الوالدين وصلة الأرحام',
      silatVersesSeal: 'صدق الله العظيم',
      openSurahInMushaf: 'قراءة السورة في المصحف',
      silatHadithsBanner: 'أحاديث نبوية في صلة الرحم',
      silatHadithsSub: 'من هدي النبي محمد ﷺ في فضل الوصل والبر والصفح',
      silatHadithsSeal: 'صلى الله عليه وسلم',
      audioLoadError: 'تعذّر تحميل ملف التلاوة الصوتية. جرّب اختيار مقرئ آخر.',
      reciterPlayError: 'تعذّر تشغيل التلاوة بصوت {reciter} حالياً.',
    },
    sahih: {
      kickerPrefix: 'الجامعان الصحيحان',
      title: 'صحيح البخاري وصحيح مسلم',
      bukhariBtn: 'صحيح البخاري (٩٧ كتاباً)',
      muslimBtn: 'صحيح مسلم (٥٧ كتاباً)',
      myBookmarkBtn: 'علامتي ({book} · {num})',
      featuredLabel: 'كتب مختارة:',
      indexTitle: 'فهرس كتب {book}',
      booksCount: '{count} كتاباً',
      bookSearchPlaceholder: 'ابحث باسم الكتاب أو رقم الحديث...',
      bookSearchAria: 'ابحث في فهرس الكتب',
      noBooksFound: 'لا توجد كتب مطابقة لبحثك.',
      bookNumberLabel: 'الكتاب رقم {num}',
      hadithRangeLabel: 'الأحاديث {from} – {to}',
      hadithsLoadedLabel: '({count} حديثاً)',
      hadithSearchPlaceholder: 'ابحث داخل أحاديث هذا الكتاب (بدون تشكيل)...',
      hadithSearchAria: 'بحث داخل الكتاب',
      jumpPlaceholder: 'رقم حديث (١–{max})',
      jumpAria: 'الانتقال برقم الحديث',
      jumpBtn: 'انتقال',
      jumpRangeError: 'أدخل رقم حديث صحيح بين ١ و {max} في {book}.',
      jumpNotFound: 'لم يتم العثور على هذا الرقم في الفهرس.',
      loadingHadiths: 'جاري تحميل أحاديث {book}...',
      loadError: 'تعذّر تحميل أحاديث هذا الكتاب. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.',
      noHadithsFound: 'لم يُعثر على أحاديث مطابقة لكلمة البحث في هذا الكتاب.',
      showAllBtn: 'عرض جميع أحاديث الكتاب',
      hadithNumberLabel: 'حديث رقم {num}',
      remainingHadiths: 'عرض المزيد ({count} حديثاً متبقياً)',
      originalTextLabel: 'النص النبوي الأصلي',
    },
    videos: {
      kicker: 'دروس العقيدة الإسلامية · الإيمان بالكتب السماوية',
      title: 'الكُتُبُ السَّمَاوِيَّةُ',
      subtitle:
        'تعرّف على الكتب السماوية التي أنزلها الله تعالى على رسله: صحف إبراهيم، التوراة، الزبور، الإنجيل، وخاتمها القرآن الكريم.',
      wideBtn: 'أفقي (16:9)',
      verticalBtn: 'طولي للمشاركة (9:16)',
      playAria: 'تشغيل الدرس',
      exportingTitle: 'جاري تجهيز الملف...',
      timelineAria: 'شريط تقدم الدرس',
      restartAria: 'إعادة التشغيل',
      prevVideoAria: 'الدرس السابق',
      nextVideoAria: 'الدرس التالي',
      ambientBtn: 'صوت هادئ',
      narrationTitle: 'قراءة صوتية بصوت رجالي دافئ وخاشع',
      narrationLoading: 'جاري التحميل الصوتي...',
      narrationOn: 'القراءة الصوتية مفعّلة',
      narrationOff: 'قراءة صوتية',
      downloadDone: 'تم التحميل',
      downloadBtn: 'تحميل الدرس',
      fullscreenAria: 'ملء الشاشة',
      exportError: 'تعذّر التصدير في هذا المتصفح. يمكنك متابعة الدرس مباشرة من المشغل.',
      learnPrayersBtn: 'تعلّم الفرائض الخمس',
      playlistTitle: 'دروس الكتب السماوية ({count})',
      chooseHadith: 'اختر درساً',
      narrationFallbackNotice: 'تم تشغيل القراءة الصوتية عبر المتصفح.',
    },
    stories: {
      kicker: 'سلسلة تربوية موثّقة',
      heroTitle: 'قصص الأنبياء والصالحين',
      heroDesc:
        'أفلام رسوم متحركة طويلة وموثّقة تروي سِيَر الأنبياء والصالحين من الولادة إلى الوفاة، بصوتٍ رجالي دافئ ومشاهد أنمي متحركة دون تجسيد، مع آيات قرآنية واختبارات تربوية.',
      heroImageAlt: 'واحة إسلامية رمزية هادئة باللونين الأخضر والذهبي',
      statPublished: 'قصة منشورة',
      statCompleted: 'مكتملة',
      statFavorites: 'في المفضلة',
      guidelineNote:
        'الضوابط الشرعية: نعتمد حصراً على القرآن الكريم والأحاديث الصحيحة والمصادر الموثوقة، ونميّز بين المعلومة الثابتة والرواية التاريخية، ولا نُجسّد الأنبياء في أي صورة أو فيديو.',
      searchPlaceholder: 'ابحث عن نبي أو صحابي أو قيمة...',
      searchAria: 'البحث في قصص الأنبياء والصالحين',
      catAll: 'الكل',
      catProphets: 'قصص الأنبياء',
      catQuranicRighteous: 'الصالحون في القرآن',
      catCompanions: 'الصحابة والصحابيات',
      catScholars: 'العلماء المسلمون',
      catValues: 'الأخلاق والقيم',
      catFavorites: 'المفضلة',
      adminBtn: 'لوحة إدارة القصص',
      prophetsIndexTitle: 'فهرس الأنبياء الخمسة والعشرين المذكورين في القرآن الكريم',
      prophetsIndexSubtitle: 'اضغط لعرض الأسماء بالترتيب وفتح القصص المتاحة حالياً',
      prophetsIndexAvailable: 'متاحة الآن',
      prophetsIndexSoon: 'قريباً',
      emptySearch: 'لم نعثر على قصص مطابقة لبحثك.',
      emptyFavorites: 'لم تُضف أي قصة إلى المفضلة بعد.',
      openStory: 'اقرأ القصة',
      completedLabel: 'مكتملة',
      favoriteLabel: 'مفضلة',
      readingMinTemplate: 'فيلم كامل · {n} د',
      quizScoreTemplate: 'النتيجة: {score}/{total}',
      cloudSynced: 'متصل بقاعدة البيانات',
      offlineReady: 'متاح دون اتصال',
      backToLibrary: 'العودة إلى مكتبة القصص',
      markComplete: 'تحديد كمكتملة',
      markedComplete: 'تم الإكمال',
      addFavorite: 'حفظ في المفضلة',
      removeFavorite: 'إزالة من المفضلة',
      shareStory: 'مشاركة',
      shareCopied: 'تم نسخ الرابط',
      nonDepictionBanner: 'رسوم رمزية تعليمية فقط دون تجسيد الأنبياء عليهم السلام.',
      tabStory: 'القصة والأحداث',
      tabAudio: 'السرد الصوتي',
      tabVideo: 'مشاهدة الفيلم الكامل',
      tabGlossary: 'المفردات',
      tabQuiz: 'الاختبار (5 أسئلة)',
      eventsTitle: 'أحداث القصة مرتبة ومبسطة',
      factEstablished: 'معلومة ثابتة',
      factHistorical: 'رواية تاريخية',
      versesTitle: 'الآيات القرآنية والأحاديث المرتبطة بالقصة',
      quranBadge: 'القرآن الكريم',
      hadithBadge: 'حديث صحيح',
      lessonsTitle: 'الدروس والعبر التربوية',
      sourcesTitle: 'المصادر والمراجع',
      authenticityTitle: 'توثيق القصة ومنهجيتها',
      audioTitle: 'السرد الصوتي للقصة',
      audioDesc: 'استمع إلى خلاصة القصة وأحداثها بصوت دافئ وهادئ مناسب للأطفال والأسرة.',
      audioPlayFull: 'تشغيل السرد الصوتي',
      audioPause: 'إيقاف مؤقت',
      audioStop: 'إيقاف',
      audioLoading: 'جاري تجهيز الصوت...',
      audioCustomLabel: 'يتم تشغيل التسجيل الصوتي المعتمد للقصة.',
      audioGeneratedLabel: 'يتم تشغيل السرد الصوتي الدافئ تلقائياً.',
      videoTitle: 'فيلم رسوم متحركة كامل (من الولادة إلى الوفاة)',
      videoDesc: 'عرض سينمائي متحرك بمؤثرات جوية ومشاهد أنمي رمزية وصوت راوٍ دافئ دون أي تجسيد.',
      videoPlay: 'تشغيل',
      videoPause: 'إيقاف مؤقت',
      videoRestart: 'إعادة من البداية',
      videoVoiceOn: 'الصوت مفعّل',
      videoVoiceOff: 'تشغيل الصوت',
      videoVoiceLoading: 'جاري التحميل...',
      videoAmbientOn: 'خلفية هادئة',
      videoAmbientOff: 'صوت هادئ',
      videoDownload: 'تحميل الفيديو',
      videoDownloading: 'جاري التجهيز...',
      videoFullscreen: 'ملء الشاشة',
      videoCustomNote: 'يتم تشغيل الفيديو التعليمي المعتمد من الإدارة.',
      glossaryTitle: 'قاموس المفردات الجديدة',
      glossaryDesc: 'شروح مبسطة للكلمات والمفاهيم الواردة في القصة.',
      quizTitle: 'اختبار تفاعلي',
      quizDesc: 'اختبر فهمك لأحداث القصة والدروس المستفادة.',
      quizQuestionOf: 'السؤال {current} من {total}',
      quizCorrect: 'إجابة صحيحة، أحسنت!',
      quizIncorrect: 'إجابة غير دقيقة، راجع التوضيح.',
      quizExplanation: 'التوضيح',
      quizNext: 'السؤال التالي',
      quizFinish: 'عرض النتيجة',
      quizResultTitle: 'انتهى الاختبار بنجاح',
      quizResultScore: '{score} / {total}',
      quizPassedMsg: 'ممتاز! لقد أتقنت أهم معاني القصة ودروسها وتم تسجيلها كمكتملة.',
      quizReviewMsg: 'أحسنت المحاولة! يمكنك مراجعة أحداث القصة وإعادة الاختبار.',
      quizRetry: 'إعادة الاختبار',
      quizNoQuestions: 'لا توجد أسئلة مضافة لهذه القصة بعد.',
      adminTitle: 'لوحة إدارة قصص الأنبياء والصالحين',
      adminSubtitle: 'إضافة القصص وتعديلها ومراجعتها قبل النشر وإدارة الترجمات والمصادر والوسائط.',
      adminSignInRequired: 'يرجى تسجيل الدخول بحساب المشرف لإدارة المحتوى.',
      adminNotAuthorized: 'هذا الحساب غير مخوّل لإدارة القصص.',
      adminBackToStories: 'العودة إلى القصص',
      adminNewStory: 'قصة جديدة',
      adminFilterAll: 'الكل',
      adminFilterDraft: 'مسودة',
      adminFilterReview: 'قيد المراجعة',
      adminFilterPublished: 'منشورة',
      adminStatusDraft: 'مسودة',
      adminStatusReview: 'قيد المراجعة',
      adminStatusPublished: 'منشورة',
      adminEdit: 'تعديل',
      adminDelete: 'حذف',
      adminDeleteConfirm: 'تأكيد الحذف',
      adminSave: 'حفظ في قاعدة البيانات',
      adminSaving: 'جاري الحفظ...',
      adminSavedMsg: 'تم حفظ التغييرات بنجاح.',
      adminErrorMsg: 'تعذّر الحفظ. تأكد من الاتصال وصلاحيات المشرف.',
      adminCancel: 'إلغاء',
      adminPublish: 'نشر',
      adminSendReview: 'إرسال للمراجعة',
      adminUnpublish: 'إرجاع للمراجعة',
      adminFieldId: 'المعرّف (إنجليزي بدون مسافات)',
      adminFieldCategory: 'القسم',
      adminFieldStatus: 'حالة النشر',
      adminFieldOrder: 'الترتيب',
      adminFieldReadingMin: 'مدة القراءة (دقائق)',
      adminFieldSymbol: 'الرمز الزخرفي البديل',
      adminFieldIsProphet: 'قصة نبي (تفعيل ضوابط عدم التجسيد)',
      adminFieldImageUrl: 'رابط الصورة الرمزية (HTTPS)',
      adminFieldAudioUrl: 'رابط التسجيل الصوتي (HTTPS)',
      adminFieldVideoUrl: 'رابط الفيديو التعليمي (HTTPS)',
      adminMediaHeading: 'الوسائط (الصور والصوت والفيديو)',
      adminMediaHint: 'يُمنع منعاً باتاً استخدام صور أو فيديوهات تُجسّد الأنبياء أو الصحابة الكرام.',
      adminNonDepictionCheck: 'أؤكد أن المحتوى موثّق ومنضبط شرعياً ولا يتضمن أي تجسيد للأنبياء.',
      adminNonDepictionRequired: 'يجب تأكيد عدم التجسيد قبل نشر القصة.',
      adminLangHeading: 'الترجمات والمحتوى النصي',
      adminFieldTitle: 'العنوان',
      adminFieldSubtitle: 'العنوان الفرعي',
      adminFieldSummary: 'الملخص',
      adminFieldEra: 'الحقبة الزمنية',
      adminFieldAuthenticity: 'ملاحظة التوثيق',
      adminEventsHeading: 'الأحداث المرتبة',
      adminAddEvent: 'إضافة حدث',
      adminRemove: 'حذف',
      adminVersesHeading: 'الآيات والأحاديث',
      adminAddVerse: 'إضافة شاهد',
      adminLessonsHeading: 'الدروس والعبر',
      adminAddLesson: 'إضافة درس',
      adminGlossaryHeading: 'قاموس المفردات',
      adminAddGlossary: 'إضافة مفردة',
      adminQuizHeading: 'أسئلة الاختبار',
      adminAddQuiz: 'إضافة سؤال',
      adminSourcesHeading: 'المصادر والمراجع',
      adminAddSource: 'إضافة مصدر',
      adminVideoScenesHeading: 'مشاهد الفيديو الرمزي',
      adminAddVideoScene: 'إضافة مشهد',
      adminCorrectAnswer: 'الإجابة الصحيحة رقم',
      adminBuiltInNote: 'القصص الأساسية المدمجة محفوظة دائماً؛ تعديل أي منها يُخزّن كنسخة معتمدة في السحابة.',
      adminNoStories: 'لا توجد قصص في هذه الحالة حالياً.',
    },
    tarteel: {
      kicker: 'استوديو ترتيل القرآن الكريم',
      recitersCount: '{count} قارئاً معتمداً',
      ayahsCount: '{count} آية',
      surahWord: 'سورة',
      meccan: 'مكية',
      medinan: 'مدنية',
      murattal: 'مرتّل',
      mujawwad: 'مجوّد',
      favorite: 'مفضّلة',
      favorited: 'في المفضلة',
      addFavorite: 'إضافة إلى المفضلة',
      removeFavorite: 'إزالة من المفضلة',
      downloadMp3: 'تحميل MP3',
      seekAria: 'التنقل داخل السورة',
      sleepTimerActive: 'مؤقت النوم:',
      sleepTimer: 'مؤقت النوم',
      prevSurah: 'السورة السابقة',
      nextSurah: 'السورة التالية',
      listenBtn: 'استمع للسورة',
      modeAutoplay: 'تشغيل تلقائي',
      modeRepeat: 'تكرار السورة',
      modeOff: 'إيقاف عند النهاية',
      showText: 'عرض النص القرآني',
      hideText: 'إخفاء النص القرآني',
      mute: 'كتم الصوت',
      unmute: 'إلغاء كتم الصوت',
      volumeAria: 'مستوى الصوت',
      playError: 'تعذّر تشغيل هذه السورة حالياً. جرّب قارئاً آخر أو أعد المحاولة.',
      loadingText: 'جارٍ تحميل نص السورة بالرسم العثماني...',
      textLoadError: 'تعذّر تحميل نص السورة في الوقت الحالي.',
      featuredTitle: 'سور مختارة للاستماع السريع',
      recitersHeading: 'القرّاء',
      searchReciter: 'ابحث عن قارئ أو رواية...',
      noReciters: 'لم يُعثر على قارئ مطابق.',
      surahsHeading: 'سور القرآن الكريم',
      favorites: 'المفضلة',
      searchSurah: 'ابحث باسم السورة أو رقمها...',
      loadingSurahs: 'جارٍ تحميل فهرس السور...',
      surahsLoadError: 'تعذّر تحميل قائمة السور. تحقّق من الاتصال وأعد المحاولة.',
      noFavorites: 'لم تُضف أي سورة إلى المفضلة بعد.',
      noSurahs: 'لا توجد سورة مطابقة للبحث.',
    },
  },
  fr: {
    meta: {
      title: 'MISHKAT | مِشْكَاة — Lumière du savoir .. Ponts de lien',
      description:
        'MISHKAT (مِشْكَاة) — Lumière du savoir .. Ponts de lien. Application gratuite pour apprendre les cinq prières, les ablutions, le Coran enluminé, Sahih al-Bukhari, Sahih Muslim et les histoires des Prophètes.',
    },
    brand: {
      name: 'MISHKAT | مِشْكَاة',
      tagline: 'Lumière du savoir .. Ponts de lien',
      footerDesc: 'MISHKAT | مِشْكَاة — Lumière du savoir .. Ponts de lien',
      logoAlt: 'Logo MISHKAT | مِشْكَاة',
    },
    nav: {
      ariaMain: 'Navigation principale',
      ariaMobile: 'Barre de navigation mobile',
      prayers: 'Cinq Prières',
      prayersMobile: 'Prières',
      stories: 'Histoires',
      storiesMobile: 'Histoires',
      videos: 'Livres Célestes',
      videosMobile: 'Livres',
      quran: 'Coran & Sahih',
      quranMobile: 'Bibliothèque',
      tarteel: 'Récitation',
      tarteelMobile: 'Récitation',
      calendar: 'Calendrier & Qibla',
      calendarMobile: 'Qibla',
      adhan: 'Adhan',
      adhanMobile: 'Adhan',
      radio: 'Radio',
      radioMobile: 'Radio',
      hub: 'Savoir & IA',
      hubMobile: 'Savoir',
      time: 'Histoire',
      timeMobile: 'Histoire',
      account: 'Mon Compte',
      accountMobile: 'Compte',
      shareApp: 'Partager',
      languageLabel: 'Langue',
    },
    common: {
      close: 'Fermer',
      ok: 'OK',
      cancel: 'Annuler',
      retry: 'Réessayer',
      copy: 'Copier',
      copied: 'Copié',
      play: 'Lire',
      pause: 'Pause',
      stop: 'Arrêter',
      listen: 'Écouter',
      preparingAudio: 'Préparation...',
      shareWhatsApp: 'Partager WhatsApp',
      bookmark: 'Marquer',
      bookmarked: 'Enregistré',
      previous: 'Précédent',
      next: 'Suivant',
      reset: 'Réinitialiser',
      all: 'Tous',
      showMore: 'Afficher plus',
      offlineBanner: 'Mode hors ligne — utilisation des données enregistrées',
      installApp: "Installer l'application",
      installIOS: 'Installer sur iPhone',
      installIOSTitle: "Installer l'application sur iPhone / iPad",
      installIOSStep1: 'Appuyez sur le bouton Partager dans la barre Safari en bas.',
      installIOSStep2: "Faites défiler puis choisissez « Sur l'écran d'accueil ».",
      installIOSStep3: 'Appuyez sur Ajouter pour installer MISHKAT sur votre écran.',
    },
    account: {
      pageTitle: 'Mon compte et paramètres',
      pageSubtitle: 'Gérez votre compte cloud, la langue, le thème, les alertes et la confidentialité.',
      localMode: 'Mode local (sans compte)',
      localModeDesc:
        'Vos données sont enregistrées gratuitement sur ce navigateur. Connectez-vous gratuitement à tout moment pour synchroniser entre vos appareils.',
      defaultUser: 'Utilisateur',
      signInBtn: 'Connexion gratuite avec Google',
      signingInBtn: 'Ouverture de la connexion...',
      freeNotice: '100 % gratuit · Sans abonnement ni frais',
      displayNameLabel: 'Nom affiché sur le compte',
      saveName: 'Enregistrer',
      savingName: 'Enregistrement...',
      nameUpdated: 'Nom mis à jour avec succès.',
      nameError: 'Impossible de mettre à jour le nom.',
      signOut: 'Se déconnecter',
      deleteAccount: 'Supprimer le compte',
      deleteConfirmText:
        'Voulez-vous vraiment supprimer définitivement votre compte et vos données personnelles ? Toutes les données cloud associées seront effacées.',
      deleteConfirmBtn: 'Oui, supprimer définitivement',
      deletingBtn: 'Suppression...',
      deleteSuccess: 'Votre compte et vos données ont été supprimés.',
      deleteError: 'Impossible de supprimer le compte pour le moment.',
      signInError: 'Échec de la connexion. Veuillez réessayer.',
      popupBlockedError:
        'Le navigateur a bloqué la fenêtre de connexion. Autorisez les fenêtres pop-up puis réessayez.',
      unauthorizedDomainError:
        "Ce domaine n'est pas encore autorisé dans les paramètres d'authentification.",
      themeTitle: "Apparence de l'application",
      themeDark: 'Mode sombre apaisant',
      themeLight: 'Mode clair lumineux',
      switchToLight: 'Passer en mode clair',
      switchToDark: 'Passer en mode sombre',
      languageTitle: "Langue de l'application",
      languageDesc: 'Choisissez votre langue ; la préférence est enregistrée automatiquement',
      notificationsTitle: 'Notifications du navigateur',
      notificationsOn: 'Activées pour vos rappels',
      notificationsOff: 'Pas encore activées',
      enableBtn: 'Activer',
      backupTitle: 'Sauvegarde de vos données',
      backupDesc: 'Exporter les données du compte au format JSON',
      exportBtn: 'Exporter',
      installTitle: "Installer l'application",
      installDesc: "Ajoutez MISHKAT à votre écran d'accueil comme application rapide",
      shareTitle: "Partager l'application",
      shareDesc: "Copiez le lien de l'application ou envoyez-le sur WhatsApp",
      shareBtn: 'Partager le lien',
      privacyTitle: 'Politique de confidentialité',
      privacyDesc: 'Données, autorisations et services externes · elbritaj557@gmail.com',
      readPolicyBtn: 'Lire la politique',
    },
    share: {
      title: 'Partager MISHKAT | مِشْكَاة',
      subtitle: 'Lumière du savoir .. Ponts de lien',
      selectLinkLabel: 'Choisir le lien de partage',
      linkLive: 'Lien direct',
      customDomainNotice:
        "Ce lien fonctionnera après configuration du domaine personnalisé et ajout aux domaines autorisés.",
      directLinkLabel: "Lien direct de l'application",
      copyLink: 'Copier le lien',
      linkCopied: 'Lien copié',
      messagePreviewLabel: "Message d'invitation prêt",
      copyMessage: 'Copier le message',
      messageCopied: 'Message copié',
      whatsappBtn: 'Partager sur WhatsApp',
      nativeShareBtn: 'Partager via appareil',
      copyShareBtn: 'Copier pour partager',
      nativeTitle: 'MISHKAT | مِشْكَاة',
      nativeText:
        'MISHKAT (مِشْكَاة) — Lumière du savoir .. Ponts de lien.',
      nativeTextWithCode: "MISHKAT — code d'invitation : {code}",
      shareMsgLine1:
        "Je vous invite à découvrir MISHKAT | مِشْكَاة (Lumière du savoir .. Ponts de lien) pour apprendre les cinq prières, le Coran, Sahih al-Bukhari, Sahih Muslim et les histoires des Prophètes.",
      shareMsgInvite: "Code d'invitation après connexion : {code}",
      shareMsgUrl: "Lien de l'application : {url}",
      shareMsgDefault1:
        'MISHKAT | مِشْكَاة — Lumière du savoir .. Ponts de lien. Votre guide pour apprendre les cinq prières et les ablutions en images, avec le Coran enluminé, Sahih al-Bukhari, Sahih Muslim et les récits des Prophètes.',
      shareMsgDefault2: "Ouvrir l'application : {url}",
    },
    privacy: {
      title: 'Politique de confidentialité — MISHKAT | مِشْكَاة',
      intro:
        "L'application fonctionne sans compte ; vos données et préférences restent alors uniquement sur votre appareil.",
      section1Title: 'Données collectées avec un compte',
      section1Body:
        'Nom et adresse e-mail via la connexion sécurisée, ainsi que vos préférences de langue, de thème et votre progression.',
      section2Title: 'Notifications et rappels',
      section2Body:
        "L'autorisation de notification est totalement facultative et sert uniquement aux rappels que vous activez.",
      section3Title: 'Services externes',
      section3Body:
        "Le guide des prières et le contenu de base sont intégrés. Les sourates complètes, traductions, récitations audio et chapitres de Sahih al-Bukhari et Sahih Muslim sont chargés à la demande depuis leurs sources publiques dédiées. Aucune publicité ni revente de données.",
      section4Title: 'Suppression du compte et des données',
      section4Body:
        'Vous pouvez supprimer votre compte et toutes vos données cloud à tout moment depuis Mon Compte → Supprimer le compte, ou par e-mail.',
      contactLabel: 'Contact :',
      openStandalone: 'Ouvrir la page dédiée',
    },
    prayers: {
      kicker: 'Guide visuel interactif · Ablutions et cinq prières obligatoires',
      heroTitle: 'Apprendre les cinq prières en images et schémas',
      heroDesc:
        'Apprenez étape par étape les ablutions et les cinq prières obligatoires (Fajr, Dhuhr, Asr, Maghrib, Isha) avec illustrations réalistes, schémas géométriques et audio.',
      btnLibrary: 'Coran & Sahih',
      btnShare: 'Partager le guide',
      tabSimulator: 'Cinq prières illustrées',
      tabWudu: 'Apprendre les ablutions',
      tabOverview: 'Horaires et piliers',
      heroStats: '5 prières quotidiennes · 17 unités · 8 étapes des ablutions',
      rakahUnit: 'unités',
      stepOf: 'Étape {current} sur {total}',
      rakahOf: 'Unité {current} sur {total}',
      progressLabel: 'Progression : {prayer}',
      stepRulingLabel: 'Statut : {ruling}',
      modeBoth: 'Image et schéma',
      modePhoto: 'Image seule',
      modeDiagram: 'Schéma technique',
      photoCaption: 'Illustration claire de la posture',
      diagramCaption: 'Schéma géométrique, regard et position des mains',
      photoAltPrefix: 'Illustration :',
      dhikrTitle: 'Formule et invocation prescrites pour cette posture',
      listenDhikr: "Écouter l'audio",
      stopAudio: "Arrêter l'audio",
      alignmentNotePrefix: 'Conseil de concentration :',
      prevStep: 'Précédent',
      nextStep: 'Étape suivante',
      autoPlay: 'Lecture auto',
      stopAutoPlay: 'Arrêter la lecture auto',
      restartAria: 'Recommencer depuis la première étape',
      sequenceTitle: 'Séquence de {prayer}',
      stepsCount: '{count} étapes',
      rakahLabel: 'Unité {num}',
      wuduKicker: 'Clé de la prière et pureté · 8 étapes illustrées',
      wuduTitle: 'Apprendre les ablutions (Wudu) étape par étape',
      wuduDesc:
        'Les ablutions sont la condition essentielle de validité de la prière. Suivez les huit étapes illustrées dans l’ordre sans gaspillage d’eau.',
      wuduDuaBtn: "Écouter l'invocation finale",
      wuduImgAlt: "Illustration d'une fontaine d'ablutions de mosquée",
      wuduStepPrefix: 'Étape {num}',
      wuduCautionPrefix: 'Attention :',
      wuduListenBtn: "Écouter l'invocation",
      overviewRakahs: '{count} unités obligatoires',
      overviewTime: 'Horaire :',
      overviewSunnah: 'Prières surérogatoires :',
      overviewStartBtn: 'Apprendre {prayer} en images',
      conditionsTitle: 'Conditions de validité de la prière',
      conditionsList: [
        "Entrée de l'heure prescrite pour chacune des cinq prières.",
        'Pureté rituelle (ablutions ou bain) du corps, des vêtements et du lieu.',
        'Couvrir la nudité légale, faire face à la Qibla et formuler l’intention.',
      ],
      pillarsTitle: 'Piliers essentiels de la prière',
      pillarsList: [
        'La station debout si possible, le Takbir initial et la récitation de la Fatiha.',
        'L’inclinaison, le redressement, la prosternation sur sept membres et l’assise.',
        'La sérénité dans chaque pilier, le Tashahhud final et la salutation finale.',
      ],
      obligationsTitle: 'Obligations et sunnas pour la sérénité',
      obligationsList: [
        'Les Takbir de transition et les glorifications dans l’inclinaison et la prosternation.',
        'Le premier Tashahhud dans les prières de trois ou quatre unités.',
        "L'invocation d'ouverture, le lever des mains et le regard vers le lieu de prosternation.",
      ],
      qiblaLabel: 'Direction Qibla',
      sujudSpotLabel: 'Point de prosternation',
      raiseHandsLabel: 'Lever les mains aux oreilles',
      handsOnChestLabel: 'Main droite sur la gauche',
      uprightBackLabel: 'Dos bien droit',
      straightBackLabel: 'Dos droit à 90°',
      holdKneesLabel: 'Mains sur les genoux',
      liftElbowsLabel: 'Coudes levés du sol',
      sevenLimbsLabel: 'Prosternation sur les 7 appuis (front, nez, mains, genoux, orteils)',
      raiseFingerLabel: "Index droit levé",
      turnHeadLabel: 'Tourner la tête à droite puis à gauche',
      sitCalmlyLabel: 'Assis calmement, mains sur les cuisses',
      toElbowLabel: "Jusqu'au coude",
      ankleLabel: 'Cheville',
      svgPrayerAlt: 'Schéma de posture de prière',
      svgWuduAlt: "Schéma d'étape des ablutions",
    },
    quran: {
      kicker: 'Coran et Recueils Sahih · {count} récitateurs, Sahih al-Bukhari et Muslim',
      heroTitle: 'Le Coran enluminé, Sahih al-Bukhari et Muslim',
      heroDesc:
        'Lisez les sourates complètes dans un cadre enluminé émeraude et or avec de grands récitateurs, et explorez Sahih al-Bukhari et Sahih Muslim avec recherche et audio.',
      tabMushaf: 'Coran enluminé & Audio',
      tabSahihayn: 'Sahih al-Bukhari & Muslim',
      tabSilat: 'Versets & Hadiths choisis',
      bannerAlt: 'Exemplaire du Coran ouvert dans la lumière du matin',
      surahSearchPlaceholder: 'Rechercher une sourate ou son numéro...',
      surahSearchAria: 'Rechercher une sourate',
      loadingSurahs: 'Chargement de l’index des sourates...',
      surahsError: 'Impossible de charger la liste des sourates. Vérifiez votre connexion.',
      ayahUnit: 'versets',
      meccan: 'Mecquoise',
      medinan: 'Médinoise',
      surahPrefix: 'Sourate n°',
      playSurah: 'Écouter la sourate',
      stopRecitation: 'Arrêter la lecture',
      saveBookmark: 'Enregistrer',
      bookmarkedLabel: 'Signet actif',
      chooseReciter: 'Choisir un récitateur',
      styleMurattal: 'Murattal',
      styleMujawwad: 'Mujawwad',
      prevAyahAria: 'Verset précédent',
      nextAyahAria: 'Verset suivant',
      repeatAyahTitle: 'Répéter le verset actuel',
      repeatBtn: 'Répéter',
      speedTitle: 'Vitesse de récitation',
      layoutMushaf: 'Page enluminée',
      layoutList: 'Verset par verset',
      tafsirBtn: 'Exégèse simplifiée',
      translationBtn: 'Traduction française',
      translationUnavailable: 'Traduction temporairement indisponible pour ce verset.',
      loadingSurah: 'Chargement des versets de la sourate...',
      surahLoadError: 'Impossible de charger la sourate. Veuillez réessayer.',
      mushafHint:
        'Cliquez sur un verset pour écouter {reciter} et afficher la traduction correspondante.',
      ayahLabel: 'Verset',
      reciteBtn: 'Réciter',
      copyAyahBtn: 'Copier le verset',
      ayahCopiedBtn: 'Verset copié',
      mushafFooterSeal: 'Fin de {surah}',
      silatVersesBanner: 'Versets du Coran sur les liens familiaux',
      silatVersesSub: 'Sélection de versets sur la bonté envers les parents et les proches',
      silatVersesSeal: 'Parole de Dieu',
      openSurahInMushaf: 'Ouvrir la sourate',
      silatHadithsBanner: 'Hadiths prophétiques sur les liens familiaux',
      silatHadithsSub: 'Enseignements sur le maintien des liens, la miséricorde et le pardon',
      silatHadithsSeal: 'Paix et salut sur lui',
      audioLoadError: 'Impossible de lire ce fichier audio. Essayez un autre récitateur.',
      reciterPlayError: 'Impossible de lire la récitation de {reciter} pour le moment.',
    },
    sahih: {
      kickerPrefix: 'Les deux recueils authentiques',
      title: 'Sahih al-Bukhari et Sahih Muslim',
      bukhariBtn: 'Sahih al-Bukhari (97 livres)',
      muslimBtn: 'Sahih Muslim (57 livres)',
      myBookmarkBtn: 'Signet ({book} · {num})',
      featuredLabel: 'Livres recommandés :',
      indexTitle: 'Index de {book}',
      booksCount: '{count} livres',
      bookSearchPlaceholder: 'Rechercher un livre ou un numéro...',
      bookSearchAria: "Rechercher dans l'index des livres",
      noBooksFound: 'Aucun livre ne correspond à votre recherche.',
      bookNumberLabel: 'Livre n° {num}',
      hadithRangeLabel: 'Hadiths {from} – {to}',
      hadithsLoadedLabel: '({count} hadiths)',
      hadithSearchPlaceholder: 'Rechercher dans les hadiths de ce livre...',
      hadithSearchAria: 'Rechercher dans le livre',
      jumpPlaceholder: 'N° hadith (1–{max})',
      jumpAria: 'Aller au numéro du hadith',
      jumpBtn: 'Aller',
      jumpRangeError: 'Entrez un numéro valide entre 1 et {max} dans {book}.',
      jumpNotFound: 'Numéro introuvable dans cet index.',
      loadingHadiths: 'Chargement de {book}...',
      loadError: 'Impossible de charger ce livre. Vérifiez votre connexion puis réessayez.',
      noHadithsFound: 'Aucun hadith trouvé pour cette recherche dans ce livre.',
      showAllBtn: 'Afficher tous les hadiths',
      hadithNumberLabel: 'Hadith n° {num}',
      remainingHadiths: 'Afficher plus ({count} restants)',
      originalTextLabel: 'Texte authentique',
    },
    videos: {
      kicker: 'Leçons de croyance islamique · Foi aux Livres révélés',
      title: 'Les Livres Célestes',
      subtitle:
        'Découvrez les révélations divines : les Feuillets d’Abraham, la Torah, les Psaumes, l’Évangile et le Saint Coran.',
      wideBtn: 'Paysage (16:9)',
      verticalBtn: 'Vertical (9:16)',
      playAria: 'Lire la leçon',
      exportingTitle: 'Préparation du fichier...',
      timelineAria: 'Progression de la leçon',
      restartAria: 'Recommencer la lecture',
      prevVideoAria: 'Leçon précédente',
      nextVideoAria: 'Leçon suivante',
      ambientBtn: 'Son apaisant',
      narrationTitle: 'Narration vocale',
      narrationLoading: 'Chargement audio...',
      narrationOn: 'Narration activée',
      narrationOff: 'Narration vocale',
      downloadDone: 'Téléchargé',
      downloadBtn: 'Télécharger',
      fullscreenAria: 'Plein écran',
      exportError: "Export non pris en charge par ce navigateur. Suivez la leçon depuis le lecteur.",
      learnPrayersBtn: 'Apprendre les cinq prières',
      playlistTitle: 'Livres Célestes ({count})',
      chooseHadith: 'Choisir une leçon',
      narrationFallbackNotice: 'Lecture vocale assurée par la synthèse du navigateur.',
    },
    stories: {
      kicker: 'Série éducative vérifiée',
      heroTitle: 'Histoires des Prophètes et des Pieux',
      heroDesc:
        'Longs films d’animation documentés retraçant la vie des Prophètes et des Pieux de la naissance au départ, avec voix chaleureuse, scènes animées sans représentation et quiz.',
      heroImageAlt: 'Oasis islamique symbolique paisible en vert émeraude et or',
      statPublished: 'publiées',
      statCompleted: 'terminées',
      statFavorites: 'favoris',
      guidelineNote:
        'Charte d’authenticité : contenu fondé uniquement sur le Coran, les hadiths authentiques et des sources fiables, distinguant faits établis et récits historiques, sans jamais représenter les prophètes.',
      searchPlaceholder: 'Rechercher un prophète, un compagnon ou une valeur...',
      searchAria: 'Rechercher dans les histoires',
      catAll: 'Toutes',
      catProphets: 'Prophètes',
      catQuranicRighteous: 'Pieux du Coran',
      catCompanions: 'Compagnons',
      catScholars: 'Savants musulmans',
      catValues: 'Valeurs morales',
      catFavorites: 'Favoris',
      adminBtn: 'Administration',
      prophetsIndexTitle: 'Index des 25 Prophètes cités dans le Coran',
      prophetsIndexSubtitle: 'Développer pour parcourir l’ordre chronologique et ouvrir les récits disponibles',
      prophetsIndexAvailable: 'Disponible',
      prophetsIndexSoon: 'Bientôt',
      emptySearch: 'Aucune histoire ne correspond à votre recherche.',
      emptyFavorites: 'Vous n’avez pas encore ajouté d’histoire en favori.',
      openStory: 'Lire l’histoire',
      completedLabel: 'Terminée',
      favoriteLabel: 'Favorite',
      readingMinTemplate: 'Film complet · {n} min',
      quizScoreTemplate: 'Score : {score}/{total}',
      cloudSynced: 'Synchronisé avec le cloud',
      offlineReady: 'Disponible hors ligne',
      backToLibrary: 'Retour aux histoires',
      markComplete: 'Marquer comme terminée',
      markedComplete: 'Terminée',
      addFavorite: 'Ajouter aux favoris',
      removeFavorite: 'Retirer des favoris',
      shareStory: 'Partager',
      shareCopied: 'Lien copié',
      nonDepictionBanner: 'Illustrations symboliques uniquement, sans aucune représentation des prophètes.',
      tabStory: 'Récit et étapes',
      tabAudio: 'Narration audio',
      tabVideo: 'Regarder le film complet',
      tabGlossary: 'Vocabulaire',
      tabQuiz: 'Quiz (5 questions)',
      eventsTitle: 'Étapes ordonnées et simplifiées',
      factEstablished: 'Fait établi',
      factHistorical: 'Récit historique',
      versesTitle: 'Versets coraniques et hadiths associés',
      quranBadge: 'Saint Coran',
      hadithBadge: 'Hadith authentique',
      lessonsTitle: 'Leçons éducatives',
      sourcesTitle: 'Sources et références',
      authenticityTitle: 'Note d’authenticité',
      audioTitle: 'Narration audio de l’histoire',
      audioDesc: 'Écoutez le récit avec une voix masculine chaleureuse adaptée à la famille.',
      audioPlayFull: 'Écouter la narration',
      audioPause: 'Pause',
      audioStop: 'Arrêter',
      audioLoading: 'Préparation audio...',
      audioCustomLabel: 'Lecture de l’enregistrement officiel de l’histoire.',
      audioGeneratedLabel: 'Lecture automatique par voix chaleureuse.',
      videoTitle: 'Film d’animation complet (de la naissance au départ)',
      videoDesc: 'Cinéma animé avec effets atmosphériques, scènes anime symboliques et narration chaleureuse sans aucune figure humaine.',
      videoPlay: 'Lire',
      videoPause: 'Pause',
      videoRestart: 'Recommencer',
      videoVoiceOn: 'Voix activée',
      videoVoiceOff: 'Activer la voix',
      videoVoiceLoading: 'Chargement...',
      videoAmbientOn: 'Ambiance douce',
      videoAmbientOff: 'Son doux',
      videoDownload: 'Télécharger',
      videoDownloading: 'Export...',
      videoFullscreen: 'Plein écran',
      videoCustomNote: 'Lecture de la vidéo approuvée par l’administration.',
      glossaryTitle: 'Glossaire des mots nouveaux',
      glossaryDesc: 'Explications simples des termes clés de l’histoire.',
      quizTitle: 'Quiz interactif',
      quizDesc: 'Testez votre compréhension de l’histoire et de ses leçons.',
      quizQuestionOf: 'Question {current} / {total}',
      quizCorrect: 'Bonne réponse !',
      quizIncorrect: 'Réponse incorrecte, lisez l’explication.',
      quizExplanation: 'Explication',
      quizNext: 'Suivant',
      quizFinish: 'Voir le résultat',
      quizResultTitle: 'Quiz terminé',
      quizResultScore: '{score} / {total}',
      quizPassedMsg: 'Bravo ! Vous maîtrisez les leçons clés de ce récit.',
      quizReviewMsg: 'Bel effort ! Relisez les étapes puis réessayez.',
      quizRetry: 'Recommencer',
      quizNoQuestions: 'Aucune question n’est encore ajoutée pour ce récit.',
      adminTitle: 'Administration des histoires',
      adminSubtitle: 'Ajouter, modifier, traduire, vérifier les sources et publier après révision.',
      adminSignInRequired: 'Connectez-vous avec un compte administrateur pour gérer les histoires.',
      adminNotAuthorized: 'Ce compte n’est pas autorisé à gérer les histoires.',
      adminBackToStories: 'Retour aux histoires',
      adminNewStory: 'Nouvelle histoire',
      adminFilterAll: 'Toutes',
      adminFilterDraft: 'Brouillon',
      adminFilterReview: 'En révision',
      adminFilterPublished: 'Publiées',
      adminStatusDraft: 'Brouillon',
      adminStatusReview: 'En révision',
      adminStatusPublished: 'Publiée',
      adminEdit: 'Modifier',
      adminDelete: 'Supprimer',
      adminDeleteConfirm: 'Confirmer',
      adminSave: 'Enregistrer',
      adminSaving: 'Enregistrement...',
      adminSavedMsg: 'Modifications enregistrées.',
      adminErrorMsg: 'Échec de l’enregistrement. Vérifiez la connexion et vos droits.',
      adminCancel: 'Annuler',
      adminPublish: 'Publier',
      adminSendReview: 'En révision',
      adminUnpublish: 'Dépublier',
      adminFieldId: 'Identifiant (slug)',
      adminFieldCategory: 'Catégorie',
      adminFieldStatus: 'Statut',
      adminFieldOrder: 'Ordre',
      adminFieldReadingMin: 'Lecture (min)',
      adminFieldSymbol: 'Symbole géométrique',
      adminFieldIsProphet: 'Histoire de prophète (non-représentation stricte)',
      adminFieldImageUrl: 'URL image symbolique (HTTPS)',
      adminFieldAudioUrl: 'URL audio (HTTPS)',
      adminFieldVideoUrl: 'URL vidéo (HTTPS)',
      adminMediaHeading: 'Médias (images, audio, vidéo)',
      adminMediaHint: 'Aucune représentation visuelle des prophètes ou compagnons n’est permise.',
      adminNonDepictionCheck: 'Je confirme l’authenticité des sources et l’absence de toute représentation des prophètes.',
      adminNonDepictionRequired: 'Vous devez confirmer la non-représentation avant de publier.',
      adminLangHeading: 'Traductions AR / FR / EN',
      adminFieldTitle: 'Titre',
      adminFieldSubtitle: 'Sous-titre',
      adminFieldSummary: 'Résumé',
      adminFieldEra: 'Époque',
      adminFieldAuthenticity: 'Note d’authenticité',
      adminEventsHeading: 'Étapes ordonnées',
      adminAddEvent: 'Ajouter une étape',
      adminRemove: 'Retirer',
      adminVersesHeading: 'Versets et hadiths',
      adminAddVerse: 'Ajouter une référence',
      adminLessonsHeading: 'Leçons',
      adminAddLesson: 'Ajouter une leçon',
      adminGlossaryHeading: 'Glossaire',
      adminAddGlossary: 'Ajouter un terme',
      adminQuizHeading: 'Questions du quiz',
      adminAddQuiz: 'Ajouter une question',
      adminSourcesHeading: 'Sources et références',
      adminAddSource: 'Ajouter une source',
      adminVideoScenesHeading: 'Scènes de la vidéo symbolique',
      adminAddVideoScene: 'Ajouter une scène',
      adminCorrectAnswer: 'Bonne réponse n°',
      adminBuiltInNote: 'Les récits intégrés restent toujours disponibles ; vos modifications sont enregistrées dans le cloud.',
      adminNoStories: 'Aucune histoire dans ce statut.',
    },
    tarteel: {
      kicker: 'Studio de récitation du Saint Coran',
      recitersCount: '{count} récitateurs',
      ayahsCount: '{count} versets',
      surahWord: 'Sourate',
      meccan: 'Mecquoise',
      medinan: 'Médinoise',
      murattal: 'Murattal',
      mujawwad: 'Mujawwad',
      favorite: 'Favori',
      favorited: 'En favori',
      addFavorite: 'Ajouter aux favoris',
      removeFavorite: 'Retirer des favoris',
      downloadMp3: 'Télécharger MP3',
      seekAria: 'Position de lecture',
      sleepTimerActive: 'Minuterie :',
      sleepTimer: 'Minuterie',
      prevSurah: 'Sourate précédente',
      nextSurah: 'Sourate suivante',
      listenBtn: 'Écouter la sourate',
      modeAutoplay: 'Lecture auto',
      modeRepeat: 'Répéter la sourate',
      modeOff: 'Arrêt à la fin',
      showText: 'Afficher le texte',
      hideText: 'Masquer le texte',
      mute: 'Couper le son',
      unmute: 'Rétablir le son',
      volumeAria: 'Volume',
      playError: 'Impossible de lire cette sourate pour le moment. Essayez un autre récitateur.',
      loadingText: 'Chargement du texte coranique (Uthmani)...',
      textLoadError: 'Impossible de charger le texte de cette sourate.',
      featuredTitle: 'Sourates recommandées',
      recitersHeading: 'Récitateurs',
      searchReciter: 'Rechercher un récitateur ou une riwaya...',
      noReciters: 'Aucun récitateur trouvé.',
      surahsHeading: 'Sourates du Saint Coran',
      favorites: 'Favoris',
      searchSurah: 'Rechercher par nom ou numéro...',
      loadingSurahs: 'Chargement des sourates...',
      surahsLoadError: 'Impossible de charger la liste des sourates.',
      noFavorites: 'Aucune sourate ajoutée aux favoris.',
      noSurahs: 'Aucune sourate ne correspond à la recherche.',
    },
  },
  en: {
    meta: {
      title: 'MISHKAT | مِشْكَاة — Light of Knowledge .. Bridges of Connection',
      description:
        'MISHKAT (مِشْكَاة) — Light of Knowledge .. Bridges of Connection. Free app to learn the five daily prayers, ablution, the illuminated Quran, Sahih al-Bukhari, Sahih Muslim, and stories of the Prophets.',
    },
    brand: {
      name: 'MISHKAT | مِشْكَاة',
      tagline: 'Light of Knowledge .. Bridges of Connection',
      footerDesc: 'MISHKAT | مِشْكَاة — Light of Knowledge .. Bridges of Connection',
      logoAlt: 'MISHKAT | مِشْكَاة Logo',
    },
    nav: {
      ariaMain: 'Main navigation',
      ariaMobile: 'Mobile navigation bar',
      prayers: 'Five Prayers',
      prayersMobile: 'Prayers',
      stories: 'Stories',
      storiesMobile: 'Stories',
      videos: 'Heavenly Books',
      videosMobile: 'Books',
      quran: 'Quran & Sahih',
      quranMobile: 'Library',
      tarteel: 'Recitation',
      tarteelMobile: 'Recite',
      calendar: 'Calendar & Qibla',
      calendarMobile: 'Qibla',
      adhan: 'Adhan',
      adhanMobile: 'Adhan',
      radio: 'Radio',
      radioMobile: 'Radio',
      hub: 'Learn & AI',
      hubMobile: 'Explore',
      time: 'History',
      timeMobile: 'History',
      account: 'Account',
      accountMobile: 'Account',
      shareApp: 'Share App',
      languageLabel: 'Language',
    },
    common: {
      close: 'Close',
      ok: 'OK',
      cancel: 'Cancel',
      retry: 'Retry',
      copy: 'Copy',
      copied: 'Copied',
      play: 'Play',
      pause: 'Pause',
      stop: 'Stop',
      listen: 'Listen',
      preparingAudio: 'Preparing...',
      shareWhatsApp: 'Share on WhatsApp',
      bookmark: 'Bookmark',
      bookmarked: 'Bookmarked',
      previous: 'Previous',
      next: 'Next',
      reset: 'Reset',
      all: 'All',
      showMore: 'Show more',
      offlineBanner: 'Offline mode — showing saved data',
      installApp: 'Install App',
      installIOS: 'Install on iPhone',
      installIOSTitle: 'Install App on iPhone / iPad',
      installIOSStep1: 'Tap the Share button in the bottom Safari toolbar.',
      installIOSStep2: 'Scroll down and choose "Add to Home Screen".',
      installIOSStep3: 'Tap Add to launch MISHKAT as a standalone icon.',
    },
    account: {
      pageTitle: 'Account & Settings',
      pageSubtitle: 'Manage your cloud account, language, theme, notifications, and privacy.',
      localMode: 'Local mode (no account)',
      localModeDesc:
        'Your preferences are stored for free in this browser. Sign in for free anytime to sync across devices.',
      defaultUser: 'User',
      signInBtn: 'Free Sign-In with Google',
      signingInBtn: 'Opening sign-in...',
      freeNotice: '100% Free · No subscription or fees',
      displayNameLabel: 'Display name',
      saveName: 'Save name',
      savingName: 'Saving...',
      nameUpdated: 'Display name updated successfully.',
      nameError: 'Unable to update display name.',
      signOut: 'Sign out',
      deleteAccount: 'Delete account',
      deleteConfirmText:
        'Are you sure you want to permanently delete your account and personal data? All cloud data linked to this account will be erased.',
      deleteConfirmBtn: 'Yes, delete permanently',
      deletingBtn: 'Deleting...',
      deleteSuccess: 'Your account and personal data were deleted.',
      deleteError: 'Unable to delete the account right now.',
      signInError: 'Sign-in failed. Please try again.',
      popupBlockedError:
        'Your browser blocked the sign-in pop-up. Allow pop-ups and try again.',
      unauthorizedDomainError:
        'This domain is not yet authorized in Authentication settings.',
      themeTitle: 'App appearance',
      themeDark: 'Calm dark mode',
      themeLight: 'Bright light mode',
      switchToLight: 'Switch to light',
      switchToDark: 'Switch to dark',
      languageTitle: 'App language',
      languageDesc: 'Choose your preferred language; your choice is saved automatically',
      notificationsTitle: 'Browser notifications',
      notificationsOn: 'Enabled for your reminders',
      notificationsOff: 'Not enabled yet',
      enableBtn: 'Enable',
      backupTitle: 'Backup your data',
      backupDesc: 'Export saved account data as a JSON file',
      exportBtn: 'Export',
      installTitle: 'Install app on your device',
      installDesc: 'Add MISHKAT to your home screen as a fast standalone app',
      shareTitle: 'Share the app',
      shareDesc: 'Copy the app link or share it with family via WhatsApp',
      shareBtn: 'Share link',
      privacyTitle: 'Privacy policy',
      privacyDesc: 'Data, permissions, and external services · elbritaj557@gmail.com',
      readPolicyBtn: 'Read policy',
    },
    share: {
      title: 'Share MISHKAT | مِشْكَاة',
      subtitle: 'Light of Knowledge .. Bridges of Connection',
      selectLinkLabel: 'Choose sharing link',
      linkLive: 'Live link',
      customDomainNotice:
        'This link activates once the custom domain is connected and added to authorized domains.',
      directLinkLabel: 'Direct app link',
      copyLink: 'Copy link',
      linkCopied: 'Copied',
      messagePreviewLabel: 'Ready invitation message',
      copyMessage: 'Copy full message',
      messageCopied: 'Message copied',
      whatsappBtn: 'Share via WhatsApp',
      nativeShareBtn: 'Share via device',
      copyShareBtn: 'Copy to share',
      nativeTitle: 'MISHKAT | مِشْكَاة',
      nativeText: 'MISHKAT (مِشْكَاة) — Light of Knowledge .. Bridges of Connection',
      nativeTextWithCode: 'MISHKAT — invite code: {code}',
      shareMsgLine1:
        'I invite you to use MISHKAT | مِشْكَاة (Light of Knowledge .. Bridges of Connection) to learn the five daily prayers, the Quran, Sahih al-Bukhari, Sahih Muslim, and stories of the Prophets.',
      shareMsgInvite: 'Invite code after signing in: {code}',
      shareMsgUrl: 'App link: {url}',
      shareMsgDefault1:
        'MISHKAT | مِشْكَاة — Light of Knowledge .. Bridges of Connection. Your illustrated guide to the five daily prayers and ablution, with the illuminated Quran, reciters, Sahih al-Bukhari, Sahih Muslim, and stories of the Prophets.',
      shareMsgDefault2: 'Open the app here: {url}',
    },
    privacy: {
      title: 'Privacy Policy — MISHKAT | مِشْكَاة',
      intro: 'The app works without an account; your preferences then stay solely on your device.',
      section1Title: 'What we collect with an account',
      section1Body:
        'Name and email via secure Google Sign-In, along with your language, theme, and learning preferences.',
      section2Title: 'Notifications & reminders',
      section2Body:
        'Notification permission is completely optional and used solely for reminders you enable.',
      section3Title: 'External services',
      section3Body:
        'The prayer guide and core lessons are bundled inside the app. Full Quran chapters, translations, audio recitations, and Sahih al-Bukhari / Sahih Muslim sections are fetched on demand from public sources. No ads and no data selling.',
      section4Title: 'Account & data deletion',
      section4Body:
        'You may delete your account and cloud data anytime from Account → Delete Account, or by emailing us.',
      contactLabel: 'Contact:',
      openStandalone: 'Open standalone page',
    },
    prayers: {
      kicker: 'Interactive visual guide · Ablution & five daily obligatory prayers',
      heroTitle: 'Learn the Five Daily Prayers with Illustrations & Diagrams',
      heroDesc:
        'Master proper ablution (Wudu) and all five daily prayers (Fajr, Dhuhr, Asr, Maghrib, Isha) step by step with realistic illustrations, geometric posture diagrams, and audio guidance.',
      btnLibrary: 'Quran & Sahih',
      btnShare: 'Share guide',
      tabSimulator: 'Five Prayers Illustrated',
      tabWudu: 'Learn Wudu Step by Step',
      tabOverview: 'Times & Pillars',
      heroStats: '5 daily prayers · 17 obligatory units · 8 Wudu steps',
      rakahUnit: 'units',
      stepOf: 'Step {current} of {total}',
      rakahOf: 'Unit {current} of {total}',
      progressLabel: '{prayer} progress',
      stepRulingLabel: 'Ruling: {ruling}',
      modeBoth: 'Image & Diagram',
      modePhoto: 'Image only',
      modeDiagram: 'Geometry diagram',
      photoCaption: 'Clear visual posture illustration',
      diagramCaption: 'Geometric diagram showing gaze & hand alignment',
      photoAltPrefix: 'Illustration:',
      dhikrTitle: 'Prescribed remembrance & supplication',
      listenDhikr: 'Listen to audio',
      stopAudio: 'Stop audio',
      alignmentNotePrefix: 'Alignment tip:',
      prevStep: 'Previous',
      nextStep: 'Next step',
      autoPlay: 'Auto-play',
      stopAutoPlay: 'Stop auto-play',
      restartAria: 'Restart from first step',
      sequenceTitle: '{prayer} step sequence',
      stepsCount: '{count} steps',
      rakahLabel: 'Unit {num}',
      wuduKicker: 'Key to prayer & purity · 8 illustrated steps',
      wuduTitle: 'Learn Proper Ablution (Wudu) Step by Step',
      wuduDesc:
        'Wudu is the essential prerequisite for valid prayer. Follow the eight illustrated steps in proper sequence without wasting water.',
      wuduDuaBtn: 'Listen to closing supplication',
      wuduImgAlt: 'Illustration of a mosque ablution fountain for Wudu',
      wuduStepPrefix: 'Step {num}',
      wuduCautionPrefix: 'Caution:',
      wuduListenBtn: 'Listen',
      overviewRakahs: '{count} obligatory units',
      overviewTime: 'Time:',
      overviewSunnah: 'Voluntary Sunnah:',
      overviewStartBtn: 'Start learning {prayer}',
      conditionsTitle: 'Conditions of valid prayer',
      conditionsList: [
        'Arrival of the prescribed time window for each of the five prayers.',
        'Ritual purity (Wudu or Ghusl) and cleanliness of body, clothes, and place.',
        'Proper modest covering, facing the Qibla, and sincere heart intention.',
      ],
      pillarsTitle: 'Essential pillars of prayer',
      pillarsList: [
        'Standing if able, the opening Takbir, and reciting Surah al-Fatiha.',
        'Bowing (Ruku), rising upright, prostrating on seven limbs, and sitting between.',
        'Calm stillness in every pillar, the final Tashahhud, and closing Taslim.',
      ],
      obligationsTitle: 'Obligations & Sunnahs for devotion',
      obligationsList: [
        'Transition Takbirs and glorifications during bowing and prostration.',
        'The middle Tashahhud in three- and four-unit prayers.',
        'Opening supplication, raising hands with Takbir, and gazing at the prostration spot.',
      ],
      qiblaLabel: 'Qibla direction',
      sujudSpotLabel: 'Prostration spot',
      raiseHandsLabel: 'Raise hands beside ears',
      handsOnChestLabel: 'Right hand over left on chest',
      uprightBackLabel: 'Back fully upright',
      straightBackLabel: 'Flat horizontal back (90°)',
      holdKneesLabel: 'Hands resting on knees',
      liftElbowsLabel: 'Elbows raised off floor',
      sevenLimbsLabel: 'Prostrate on 7 points (forehead, nose, palms, knees, toes)',
      raiseFingerLabel: 'Point right index finger',
      turnHeadLabel: 'Turn head right then left for Taslim',
      sitCalmlyLabel: 'Sit calmly with hands on thighs',
      toElbowLabel: 'Up to elbow',
      ankleLabel: 'Ankle',
      svgPrayerAlt: 'Prayer posture diagram',
      svgWuduAlt: 'Ablution step diagram',
    },
    quran: {
      kicker: 'Quran & Sahih Collections · {count} reciters, Sahih al-Bukhari & Muslim',
      heroTitle: 'Illuminated Quran, Sahih al-Bukhari & Sahih Muslim',
      heroDesc:
        'Read complete Surahs inside an emerald-and-gold illuminated frame with renowned reciters, and explore Sahih al-Bukhari and Sahih Muslim with search and audio.',
      tabMushaf: 'Illuminated Quran & Audio',
      tabSahihayn: 'Sahih al-Bukhari & Muslim',
      tabSilat: 'Selected Verses & Hadiths',
      bannerAlt: 'Open Quran on a wooden stand in morning light',
      surahSearchPlaceholder: 'Search Surah name or number...',
      surahSearchAria: 'Search Surah',
      loadingSurahs: 'Loading Surah index...',
      surahsError: 'Unable to load the Surah index. Check your internet connection.',
      ayahUnit: 'verses',
      meccan: 'Meccan',
      medinan: 'Medinan',
      surahPrefix: 'Surah #',
      playSurah: 'Listen to Surah',
      stopRecitation: 'Stop recitation',
      saveBookmark: 'Save place',
      bookmarkedLabel: 'Bookmarked',
      chooseReciter: 'Select reciter',
      styleMurattal: 'Murattal',
      styleMujawwad: 'Mujawwad',
      prevAyahAria: 'Previous verse',
      nextAyahAria: 'Next verse',
      repeatAyahTitle: 'Repeat current verse',
      repeatBtn: 'Repeat',
      speedTitle: 'Playback speed',
      layoutMushaf: 'Illuminated page',
      layoutList: 'Verse by verse',
      tafsirBtn: 'Simplified exegesis',
      translationBtn: 'English translation',
      translationUnavailable: 'Translation temporarily unavailable for this verse.',
      loadingSurah: 'Loading Surah verses...',
      surahLoadError: 'Unable to load the Surah text. Please try again.',
      mushafHint: 'Tap any verse to listen with {reciter} and read its meaning.',
      ayahLabel: 'Verse',
      reciteBtn: 'Recite',
      copyAyahBtn: 'Copy verse',
      ayahCopiedBtn: 'Copied',
      mushafFooterSeal: 'End of {surah}',
      silatVersesBanner: 'Quranic Verses on Family Ties',
      silatVersesSub: 'Selected verses on honoring parents and keeping ties of kinship',
      silatVersesSeal: 'Words of God',
      openSurahInMushaf: 'Open Surah',
      silatHadithsBanner: 'Prophetic Hadiths on Kinship',
      silatHadithsSub: 'Guidance on maintaining family bonds, mercy, and forgiveness',
      silatHadithsSeal: 'Peace be upon him',
      audioLoadError: 'Unable to play this audio file. Try another reciter.',
      reciterPlayError: 'Unable to play recitation by {reciter} right now.',
    },
    sahih: {
      kickerPrefix: 'The two authentic collections',
      title: 'Sahih al-Bukhari & Sahih Muslim',
      bukhariBtn: 'Sahih al-Bukhari (97 books)',
      muslimBtn: 'Sahih Muslim (57 books)',
      myBookmarkBtn: 'Bookmark ({book} · {num})',
      featuredLabel: 'Featured books:',
      indexTitle: '{book} Book Index',
      booksCount: '{count} books',
      bookSearchPlaceholder: 'Search book title or hadith #...',
      bookSearchAria: 'Search book index',
      noBooksFound: 'No books match your search.',
      bookNumberLabel: 'Book #{num}',
      hadithRangeLabel: 'Hadiths {from} – {to}',
      hadithsLoadedLabel: '({count} hadiths)',
      hadithSearchPlaceholder: 'Search within this book...',
      hadithSearchAria: 'Search within book',
      jumpPlaceholder: 'Hadith # (1–{max})',
      jumpAria: 'Jump to hadith number',
      jumpBtn: 'Go',
      jumpRangeError: 'Enter a valid hadith number between 1 and {max} in {book}.',
      jumpNotFound: 'Hadith number not found in index.',
      loadingHadiths: 'Loading {book}...',
      loadError: 'Unable to load this book. Check your connection and retry.',
      noHadithsFound: 'No hadiths matched your search in this book.',
      showAllBtn: 'Show all hadiths in book',
      hadithNumberLabel: 'Hadith #{num}',
      remainingHadiths: 'Show more ({count} remaining)',
      originalTextLabel: 'Authentic text',
    },
    videos: {
      kicker: 'Islamic Creed Lessons · Belief in the Revealed Books',
      title: 'The Heavenly Books',
      subtitle:
        'Explore the divine scriptures revealed by God to His messengers: Scrolls of Abraham, Torah, Psalms, Gospel, and the Holy Quran.',
      wideBtn: 'Landscape (16:9)',
      verticalBtn: 'Vertical (9:16)',
      playAria: 'Play lesson',
      exportingTitle: 'Preparing file...',
      timelineAria: 'Lesson progress',
      restartAria: 'Restart lesson',
      prevVideoAria: 'Previous lesson',
      nextVideoAria: 'Next lesson',
      ambientBtn: 'Calm sound',
      narrationTitle: 'Voice narration',
      narrationLoading: 'Loading audio...',
      narrationOn: 'Narration on',
      narrationOff: 'Voice narration',
      downloadDone: 'Downloaded',
      downloadBtn: 'Download lesson',
      fullscreenAria: 'Fullscreen',
      exportError: 'Export is not supported in this browser. Follow directly in the player.',
      learnPrayersBtn: 'Learn the Five Prayers',
      playlistTitle: 'Heavenly Books ({count})',
      chooseHadith: 'Choose a lesson',
      narrationFallbackNotice: 'Using browser speech narration.',
    },
    stories: {
      kicker: 'Verified educational series',
      heroTitle: 'Stories of the Prophets & Righteous',
      heroDesc:
        'Long-form animated biographical films following the lives of the Prophets and righteous figures from birth to passing—with warm narration, atmospheric anime scenes, zero depiction, and quizzes.',
      heroImageAlt: 'Peaceful symbolic emerald and gold oasis courtyard',
      statPublished: 'published',
      statCompleted: 'completed',
      statFavorites: 'favorites',
      guidelineNote:
        'Authenticity standard: grounded exclusively in the Quran, Sahih Hadith, and reliable sources, distinguishing established facts from historical reports, with zero depiction of prophets.',
      searchPlaceholder: 'Search a prophet, companion, or value...',
      searchAria: 'Search stories',
      catAll: 'All',
      catProphets: 'Prophets',
      catQuranicRighteous: 'Quranic Righteous',
      catCompanions: 'Companions',
      catScholars: 'Muslim Scholars',
      catValues: 'Moral Values',
      catFavorites: 'Favorites',
      adminBtn: 'Manage Stories',
      prophetsIndexTitle: 'Index of the 25 Prophets Named in the Quran',
      prophetsIndexSubtitle: 'Expand to view the chronological list and open available stories',
      prophetsIndexAvailable: 'Available',
      prophetsIndexSoon: 'Soon',
      emptySearch: 'No stories matched your search.',
      emptyFavorites: 'You have not saved any favorite stories yet.',
      openStory: 'Read story',
      completedLabel: 'Completed',
      favoriteLabel: 'Favorite',
      readingMinTemplate: 'Full film · {n} min',
      quizScoreTemplate: 'Score: {score}/{total}',
      cloudSynced: 'Cloud synced',
      offlineReady: 'Offline ready',
      backToLibrary: 'Back to stories',
      markComplete: 'Mark complete',
      markedComplete: 'Completed',
      addFavorite: 'Save favorite',
      removeFavorite: 'Remove favorite',
      shareStory: 'Share',
      shareCopied: 'Link copied',
      nonDepictionBanner: 'Symbolic educational artwork only — no depiction of prophets.',
      tabStory: 'Story & Events',
      tabAudio: 'Audio Narration',
      tabVideo: 'Watch Full Film',
      tabGlossary: 'Vocabulary',
      tabQuiz: 'Quiz (5 questions)',
      eventsTitle: 'Ordered, simplified story events',
      factEstablished: 'Established fact',
      factHistorical: 'Historical report',
      versesTitle: 'Related Quranic verses & authentic Hadith',
      quranBadge: 'Noble Quran',
      hadithBadge: 'Sahih Hadith',
      lessonsTitle: 'Educational lessons',
      sourcesTitle: 'Sources & references',
      authenticityTitle: 'Authenticity & methodology',
      audioTitle: 'Audio narration',
      audioDesc: 'Listen to the story read in a warm, calm male voice suitable for families.',
      audioPlayFull: 'Play narration',
      audioPause: 'Pause',
      audioStop: 'Stop',
      audioLoading: 'Preparing audio...',
      audioCustomLabel: 'Playing the official uploaded audio narration.',
      audioGeneratedLabel: 'Playing warm generated narration.',
      videoTitle: 'Full Animated Biographical Film (Birth to Passing)',
      videoDesc: 'Widescreen animated cinema with atmospheric effects, symbolic anime stills, and warm narration—zero depiction.',
      videoPlay: 'Play',
      videoPause: 'Pause',
      videoRestart: 'Restart',
      videoVoiceOn: 'Voice on',
      videoVoiceOff: 'Enable voice',
      videoVoiceLoading: 'Loading...',
      videoAmbientOn: 'Calm audio',
      videoAmbientOff: 'Calm sound',
      videoDownload: 'Download',
      videoDownloading: 'Exporting...',
      videoFullscreen: 'Fullscreen',
      videoCustomNote: 'Playing the approved uploaded educational video.',
      glossaryTitle: 'Vocabulary glossary',
      glossaryDesc: 'Simple explanations of key words from this story.',
      quizTitle: 'Interactive quiz',
      quizDesc: 'Check your understanding of the events and key lessons.',
      quizQuestionOf: 'Question {current} of {total}',
      quizCorrect: 'Correct answer!',
      quizIncorrect: 'Not quite — check the explanation below.',
      quizExplanation: 'Explanation',
      quizNext: 'Next question',
      quizFinish: 'View score',
      quizResultTitle: 'Quiz complete',
      quizResultScore: '{score} / {total}',
      quizPassedMsg: 'Well done! You mastered the core lessons and the story is marked complete.',
      quizReviewMsg: 'Good try! Review the story events and retake the quiz anytime.',
      quizRetry: 'Retry quiz',
      quizNoQuestions: 'No quiz questions have been added for this story yet.',
      adminTitle: 'Stories Admin Dashboard',
      adminSubtitle: 'Add, edit, translate, cite sources, and review stories before publishing.',
      adminSignInRequired: 'Please sign in with an administrator account to manage stories.',
      adminNotAuthorized: 'This account is not authorized to manage stories.',
      adminBackToStories: 'Back to stories',
      adminNewStory: 'New story',
      adminFilterAll: 'All',
      adminFilterDraft: 'Draft',
      adminFilterReview: 'In review',
      adminFilterPublished: 'Published',
      adminStatusDraft: 'Draft',
      adminStatusReview: 'In review',
      adminStatusPublished: 'Published',
      adminEdit: 'Edit',
      adminDelete: 'Delete',
      adminDeleteConfirm: 'Confirm delete',
      adminSave: 'Save to cloud',
      adminSaving: 'Saving...',
      adminSavedMsg: 'Changes saved successfully.',
      adminErrorMsg: 'Could not save. Check your connection and admin access.',
      adminCancel: 'Cancel',
      adminPublish: 'Publish',
      adminSendReview: 'Send to review',
      adminUnpublish: 'Move to review',
      adminFieldId: 'Story ID (slug)',
      adminFieldCategory: 'Category',
      adminFieldStatus: 'Status',
      adminFieldOrder: 'Order',
      adminFieldReadingMin: 'Reading (min)',
      adminFieldSymbol: 'Fallback symbol',
      adminFieldIsProphet: 'Prophet story (strict non-depiction rules)',
      adminFieldImageUrl: 'Symbolic image URL (HTTPS)',
      adminFieldAudioUrl: 'Audio narration URL (HTTPS)',
      adminFieldVideoUrl: 'Educational video URL (HTTPS)',
      adminMediaHeading: 'Media (images, audio, video)',
      adminMediaHint: 'Do not use any image or video depicting prophets or companions.',
      adminNonDepictionCheck: 'I confirm the sources are verified and no prophet is depicted.',
      adminNonDepictionRequired: 'You must confirm non-depiction before publishing.',
      adminLangHeading: 'AR / FR / EN translations',
      adminFieldTitle: 'Title',
      adminFieldSubtitle: 'Subtitle',
      adminFieldSummary: 'Summary',
      adminFieldEra: 'Era',
      adminFieldAuthenticity: 'Authenticity note',
      adminEventsHeading: 'Ordered events',
      adminAddEvent: 'Add event',
      adminRemove: 'Remove',
      adminVersesHeading: 'Verses & Hadith',
      adminAddVerse: 'Add reference',
      adminLessonsHeading: 'Lessons',
      adminAddLesson: 'Add lesson',
      adminGlossaryHeading: 'Glossary',
      adminAddGlossary: 'Add term',
      adminQuizHeading: 'Quiz questions',
      adminAddQuiz: 'Add question',
      adminSourcesHeading: 'Sources & references',
      adminAddSource: 'Add source',
      adminVideoScenesHeading: 'Symbolic video scenes',
      adminAddVideoScene: 'Add scene',
      adminCorrectAnswer: 'Correct option #',
      adminBuiltInNote: 'Built-in stories remain safely available; edits are stored in Firestore.',
      adminNoStories: 'No stories under this status.',
    },
    tarteel: {
      kicker: 'Holy Quran Tarteel Studio',
      recitersCount: '{count} reciters',
      ayahsCount: '{count} ayahs',
      surahWord: 'Surah',
      meccan: 'Meccan',
      medinan: 'Medinan',
      murattal: 'Murattal',
      mujawwad: 'Mujawwad',
      favorite: 'Favorite',
      favorited: 'Favorited',
      addFavorite: 'Add to favorites',
      removeFavorite: 'Remove from favorites',
      downloadMp3: 'Download MP3',
      seekAria: 'Seek playback position',
      sleepTimerActive: 'Sleep timer:',
      sleepTimer: 'Sleep timer',
      prevSurah: 'Previous surah',
      nextSurah: 'Next surah',
      listenBtn: 'Listen to Surah',
      modeAutoplay: 'Auto-next',
      modeRepeat: 'Repeat Surah',
      modeOff: 'Stop at end',
      showText: 'Show Quran text',
      hideText: 'Hide Quran text',
      mute: 'Mute',
      unmute: 'Unmute',
      volumeAria: 'Volume',
      playError: 'Unable to play this surah right now. Try another reciter or retry.',
      loadingText: 'Loading Uthmani Quran text...',
      textLoadError: 'Unable to load the surah text right now.',
      featuredTitle: 'Featured Surahs',
      recitersHeading: 'Reciters',
      searchReciter: 'Search reciter or riwayah...',
      noReciters: 'No matching reciters found.',
      surahsHeading: 'Surahs of the Holy Quran',
      favorites: 'Favorites',
      searchSurah: 'Search by surah name or number...',
      loadingSurahs: 'Loading surahs index...',
      surahsLoadError: 'Could not load the surah list. Check your connection and retry.',
      noFavorites: 'No favorite surahs saved yet.',
      noSurahs: 'No surahs match your search.',
    },
  },
};

export function formatTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in vars ? String(vars[key]) : `{${key}}`
  );
}
