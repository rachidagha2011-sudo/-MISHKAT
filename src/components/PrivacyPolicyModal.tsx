import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  const { t, lang } = useLanguage();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-title"
    >
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-t-3xl sm:rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <h2 id="privacy-policy-title" className="text-lg font-bold">
              {t.privacy.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
          <p>{t.privacy.intro}</p>

          <section className="space-y-1.5">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {t.privacy.section1Title}
            </h3>
            <p>{t.privacy.section1Body}</p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {t.privacy.section2Title}
            </h3>
            <p>{t.privacy.section2Body}</p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {t.privacy.section3Title}
            </h3>
            <p>{t.privacy.section3Body}</p>
          </section>

          <section className="space-y-1.5">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
              {t.privacy.section4Title}
            </h3>
            <p>{t.privacy.section4Body}</p>
          </section>

          <div className="pt-3 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
            <div className="space-y-0.5">
              <div className="font-semibold text-[#046A50] dark:text-[#E7CA67]">
                {lang === 'ar'
                  ? 'المالك وصاحب الحقوق: EL BALGHITI EPS © 2026'
                  : lang === 'fr'
                    ? 'Propriétaire : EL BALGHITI EPS © 2026'
                    : 'Owner & Rights Holder: EL BALGHITI EPS © 2026'}
              </div>
              <div>
                {t.privacy.contactLabel} <span className="font-mono">elbritaj557@gmail.com</span>
                {' · '}
                <span className="font-mono">rachidagha2011@gmail.com</span>
              </div>
            </div>
            <a
              href="/privacy.html"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-800 dark:text-emerald-400 font-semibold hover:underline shrink-0"
            >
              {t.privacy.openStandalone}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
