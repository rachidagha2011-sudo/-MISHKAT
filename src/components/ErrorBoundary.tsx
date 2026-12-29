import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { LANG_STORAGE_KEY, Language, isValidLanguage } from '../i18n/translations';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

const ERROR_COPY: Record<
  Language,
  { dir: 'rtl' | 'ltr'; title: string; fallback: string; perm: string; reload: string }
> = {
  ar: {
    dir: 'rtl',
    title: 'حدث خطأ غير متوقع',
    fallback: 'يرجى إعادة تحميل الصفحة للمحاولة مجدداً.',
    perm: 'تعذّر إتمام العملية بسبب صلاحيات الوصول. تأكد من تسجيل الدخول أو صلاحيات الحساب.',
    reload: 'إعادة تحميل التطبيق',
  },
  fr: {
    dir: 'ltr',
    title: 'Une erreur inattendue est survenue',
    fallback: 'Veuillez recharger la page pour réessayer.',
    perm: 'Action impossible en raison des droits d’accès. Vérifiez votre connexion.',
    reload: "Recharger l'application",
  },
  en: {
    dir: 'ltr',
    title: 'Something went wrong',
    fallback: 'Please reload the page to try again.',
    perm: 'Unable to complete this action due to access permissions. Please sign in and try again.',
    reload: 'Reload app',
  },
};

function readCurrentLang(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (isValidLanguage(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'ar';
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const lang = readCurrentLang();
    const copy = ERROR_COPY[lang];
    let displayMessage = error.message;
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed.error) {
        displayMessage = parsed.error.includes('Missing or insufficient permissions')
          ? copy.perm
          : parsed.error;
      }
    } catch {
      // keep raw message
    }
    return { hasError: true, message: displayMessage };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const lang = readCurrentLang();
      const copy = ERROR_COPY[lang];
      return (
        <div
          dir={copy.dir}
          className="min-h-screen bg-[#F8F7F4] dark:bg-[#0B1210] text-stone-900 dark:text-stone-100 flex items-center justify-center p-6"
        >
          <div className="max-w-md w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold">{copy.title}</h2>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              {this.state.message || copy.fallback}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{copy.reload}</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
