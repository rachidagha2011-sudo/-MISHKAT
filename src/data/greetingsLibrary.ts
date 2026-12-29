export type GreetingCategoryId =
  | 'all'
  | 'checkin'
  | 'eid_friday'
  | 'wedding_baby'
  | 'success'
  | 'recovery_travel'
  | 'reconcile';

export interface GreetingCategory {
  id: GreetingCategoryId;
  label: string;
}

export interface GreetingTemplate {
  id: string;
  category: Exclude<GreetingCategoryId, 'all'>;
  title: string;
  occasionLabel: string;
  body: string;
  isCustom?: boolean;
}

export const GREETING_CATEGORIES: GreetingCategory[] = [
  { id: 'all', label: 'الكل' },
  { id: 'checkin', label: 'اطمئنان وسؤال' },
  { id: 'eid_friday', label: 'الجمعة والأعياد' },
  { id: 'wedding_baby', label: 'زواج ومواليد' },
  { id: 'success', label: 'نجاح وتفوق' },
  { id: 'recovery_travel', label: 'شفاء وعودة' },
  { id: 'reconcile', label: 'صلة بعد غياب' },
];

export const GREETING_TEMPLATES: GreetingTemplate[] = [
  {
    id: 'checkin-parents',
    category: 'checkin',
    title: 'اطمئنان ودعاء للوالدين أو كبار العائلة',
    occasionLabel: 'اطمئنان يومي',
    body: 'السلام عليكم ورحمة الله وبركاته {name}، أسأل الله أن يمتّعكم بالصحة والعافية وطول العمر على طاعته، أحببت الاطمئنان عليكم والدعاء لكم اليوم، لا تنسونا من صالح دعائكم.',
  },
  {
    id: 'checkin-relative',
    category: 'checkin',
    title: 'سؤال لطيف عن الحال والأحوال',
    occasionLabel: 'تواصل ودي',
    body: 'أهلاً {name}، طابت أوقاتكم بكل خير. خطرتم ببالي اليوم فأحببت أن أسأل عنكم وأطمئن على أحوالكم وأحوال الأهل جميعاً، أسأل الله أن يجمعنا دائماً على خير ومودة.',
  },
  {
    id: 'checkin-morning',
    category: 'checkin',
    title: 'صباح الخير والدعاء بالبركة',
    occasionLabel: 'رسالة صباحية',
    body: 'صباح الخير والبركة {name}، رزقكم الله في هذا اليوم سعةً في الرزق، وراحةً في البال، وبركةً في الأهل والأبناء. طمئنوني عنكم.',
  },
  {
    id: 'friday-blessing',
    category: 'eid_friday',
    title: 'تهنئة ودعاء يوم الجمعة',
    occasionLabel: 'يوم الجمعة',
    body: 'جمعة طيبة ومباركة {name}، أسأل الله في هذا اليوم المبارك أن يغفر لنا ولكم، ويبارك لكم في أرزاقكم وأهلكم، ويستجيب دعاءكم. صلةٌ ومحبةٌ دائمة بإذن الله.',
  },
  {
    id: 'eid-greeting',
    category: 'eid_friday',
    title: 'تهنئة بعيد الفطر أو الأضحى',
    occasionLabel: 'عيد مبارك',
    body: 'كل عام وأنتم بخير {name}، تقبّل الله منا ومنكم صالح الأعمال، وأعاده الله عليكم وعلى أسرتكم الكريمة باليُمن والبركات والصحة والعافية. عيدكم مبارك.',
  },
  {
    id: 'ramadan-greeting',
    category: 'eid_friday',
    title: 'مباركة شهر رمضان المبارك',
    occasionLabel: 'رمضان كريم',
    body: 'مبارك عليكم الشهر الكريم {name}، أعاننا الله وإياكم على صيامه وقيامه، وبارك لنا ولكم في أوقاتنا وأهلنا، وجعلنا من المرحومين المغفور لهم.',
  },
  {
    id: 'wedding-blessing',
    category: 'wedding_baby',
    title: 'مباركة زواج بالدعاء المأثور',
    occasionLabel: 'تهنئة زواج',
    body: 'ألف مبارك {name}، بارك الله لكما وبارك عليكما وجمع بينكما في خير، وأسأل الله أن يرزقكما السعادة والسكينة والذرية الصالحة المباركة.',
  },
  {
    id: 'baby-blessing',
    category: 'wedding_baby',
    title: 'تهنئة بمولود جديد',
    occasionLabel: 'قدوم مولود',
    body: 'الحمد لله على السلامة وألف مبارك المولود الجديد {name}، بارك الله لكم في الموهوب، وشكرتم الواهب، وبلغ أشده، ورُزقتم برّه وصلاحه.',
  },
  {
    id: 'graduation-success',
    category: 'success',
    title: 'تهنئة بالنجاح أو التخرج',
    occasionLabel: 'نجاح وتفوق',
    body: 'ما شاء الله تبارك الله، ألف مبارك هذا النجاح والتفوق {name}! فرحنا لكم من القلب، ونسأل الله لكم مزيداً من التوفيق والرفعة في الدنيا والآخرة.',
  },
  {
    id: 'new-job-home',
    category: 'success',
    title: 'مباركة عمل جديد أو منزل مبارك',
    occasionLabel: 'بداية جديدة',
    body: 'مبارك لكم {name} هذه الخطوة المباركة، أسأل الله أن يكتب لكم فيها الخير والبركة، ويصرف عنكم كل سوء، ويزيدكم من فضله الواسع.',
  },
  {
    id: 'recovery-prayer',
    category: 'recovery_travel',
    title: 'دعاء بالشفاء والعافية',
    occasionLabel: 'سلامة وشفاء',
    body: 'لا بأس طهورٌ إن شاء الله {name}. أسأل الله العظيم رب العرش العظيم أن يشفيكم شفاءً لا يغادر سقماً، ويلبسكم ثوب الصحة والعافية عاجلاً غير آجل.',
  },
  {
    id: 'travel-umrah',
    category: 'recovery_travel',
    title: 'تهنئة بالعودة من السفر أو العمرة والحج',
    occasionLabel: 'عودة سالمة',
    body: 'الحمد لله على سلامتكم {name}، تقبّل الله طاعتكم وسعيكم، وكتب لكم الأجر مضاعفاً، وأنار بيوتكم بعودتكم سالمين غانمين.',
  },
  {
    id: 'reconcile-warm',
    category: 'reconcile',
    title: 'تواصل دافئ بعد فترة انشغال',
    occasionLabel: 'تجديد المودة',
    body: 'السلام عليكم {name}، أعتذر عن تقصيري في السؤال خلال الفترة الماضية بسبب مشاغل الحياة، ولكن قدركم ومحبتكم في القلب دائماً، أتمنى أن تكونوا بأتم صحة وعافية.',
  },
  {
    id: 'reconcile-forgiveness',
    category: 'reconcile',
    title: 'رسالة صفاء وتسامح لوجه الله',
    occasionLabel: 'إصلاح ذات البين',
    body: 'أخي العزيز {name}، صلة الرحم أحب إلى الله من كل عتاب، وأسأل الله أن يديم بيننا المودة والصفاء. طمنّي عنك وعن أهلك، ويسعدني سماع صوتك قريباً.',
  },
];

export function formatGreetingBody(templateBody: string, recipientName: string): string {
  const cleanName = recipientName.trim();
  if (!cleanName) {
    return templateBody.replace(/\s*\{name\}/g, '').replace(/\s+([،.!؟])/g, '$1');
  }
  return templateBody.replace(/\{name\}/g, cleanName);
}
