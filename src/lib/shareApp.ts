export const CANONICAL_SHARED_APP_URL = 'https://mishkat.ma';

export const CUSTOM_DOMAIN_SUB_URL = 'https://mishkat.ma';
export const CUSTOM_DOMAIN_ROOT_URL = 'https://epsenseignant.com';

export function isRunningOnCustomDomain(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return (
    host === 'mishkat.ma' ||
    host.endsWith('.mishkat.ma') ||
    host === 'epsenseignant.com' ||
    host.endsWith('.epsenseignant.com')
  );
}

export function getShareableAppUrl(): string {
  if (typeof window === 'undefined') {
    return CANONICAL_SHARED_APP_URL;
  }
  const { origin, hostname } = window.location;
  if (
    !origin ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.startsWith('ais-dev-')
  ) {
    return CANONICAL_SHARED_APP_URL;
  }
  return origin;
}

export interface ShareMessageTemplates {
  inviteLine1: string;
  inviteCodeLine: string;
  urlLine: string;
  defaultLine1: string;
  defaultLine2: string;
}

export function buildAppShareMessage(
  inviteCode?: string,
  overrideUrl?: string,
  templates?: ShareMessageTemplates
): string {
  const url = overrideUrl || getShareableAppUrl();
  if (templates) {
    if (inviteCode) {
      return [
        templates.inviteLine1,
        templates.inviteCodeLine.replace('{code}', inviteCode),
        templates.urlLine.replace('{url}', url),
      ].join('\n\n');
    }
    return [
      templates.defaultLine1,
      templates.defaultLine2.replace('{url}', url),
    ].join('\n\n');
  }

  if (inviteCode) {
    return [
      'أدعوك لاستخدام تطبيق «مِشْكَاة | MISHKAT» — نور المعرفة .. جسور التواصل — لتعلّم الفرائض الخمس والقرآن الكريم وصحيح البخاري ومسلم.',
      `رمز الدعوة بعد تسجيل الدخول: ${inviteCode}`,
      `رابط التطبيق: ${url}`,
    ].join('\n\n');
  }

  return [
    'تطبيق «مِشْكَاة | MISHKAT» — نور المعرفة .. جسور التواصل. رفيقك لتعلّم الفرائض الخمس والوضوء بالصور، مع المصحف المذهّب وتلاوات المقرئين وصحيح البخاري ومسلم.',
    `افتح التطبيق من هنا: ${url}`,
  ].join('\n\n');
}
