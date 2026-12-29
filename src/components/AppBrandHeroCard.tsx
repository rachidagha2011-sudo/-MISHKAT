import React, { useState } from 'react';
import { Download, Phone, Plus, Share2, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AppBrandHeroCardProps {
  isFamilyMode: boolean;
  familyGroupName: string;
  hijriDate: string;
  gregorianDate: string;
  dueCount: number;
  firstDueName?: string;
  onOpenCalendar: () => void;
  onPrimaryKinshipAction: () => void;
  onOpenFamily: () => void;
  onOpenQuran: () => void;
  onShareApp: () => void;
}

function FourPointStarIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="w-4 h-4 text-[#F2DC91] shrink-0"
      fill="currentColor"
    >
      <path d="M12 2 L14.6 9.4 L22 12 L14.6 14.6 L12 22 L9.4 14.6 L2 12 L9.4 9.4 Z" />
    </svg>
  );
}

export const AppBrandHeroCard: React.FC<AppBrandHeroCardProps> = ({
  isFamilyMode,
  familyGroupName,
  hijriDate,
  gregorianDate,
  dueCount,
  firstDueName,
  onOpenCalendar,
  onPrimaryKinshipAction,
  onOpenFamily,
  onOpenQuran,
  onShareApp,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const handleDownloadCta = () => {
    if (isInstallable) {
      void install();
      return;
    }
    if (isIOS && !isInstalled) {
      setShowIOSGuide(true);
      return;
    }
    onShareApp();
  };

  return (
    <>
      <div
        className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#C9A227]/45 shadow-sm p-6 sm:p-8 flex flex-col justify-between gap-6 text-white"
        style={{
          background:
            'radial-gradient(circle at 50% 18%, #046A50 0%, #03523E 58%, #023628 100%)',
        }}
      >
        {/* Geometric 8-Point Islamic Star Background Pattern */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-[0.14]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="mishkat-eight-star-pattern"
              width="72"
              height="72"
              patternUnits="userSpaceOnUse"
            >
              <g transform="translate(36,36)" fill="none" stroke="#C9A227" strokeWidth="1">
                <rect x="-15" y="-15" width="30" height="30" />
                <rect x="-15" y="-15" width="30" height="30" transform="rotate(45)" />
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#mishkat-eight-star-pattern)" />
        </svg>

        {/* Top Quiet Metadata Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-100/85">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium">
              {isFamilyMode ? familyGroupName : 'متابعة شخصية محلية'}
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenCalendar}
              className="text-[#F2DC91] hover:underline font-semibold tabular-nums"
            >
              {hijriDate} · {gregorianDate}
            </button>
          </div>
          {dueCount > 0 && (
            <span className="text-[#F2DC91] font-semibold tabular-nums">
              {dueCount} بانتظار تواصلك اليوم
            </span>
          )}
        </div>

        {/* Brand Identity Lockup (Icon + Golden Calligraphy + Tagline) */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shadow-lg ring-2 ring-[#C9A227]/65 bg-[#046A50] shrink-0">
            <img
              src="/mishkat-logo.png"
              alt="شعار تطبيق مِشْكَاة | MISHKAT"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1.5 min-w-0">
            <h1 className="font-quran text-4xl sm:text-5xl font-bold text-[#C9A227] leading-tight tracking-tight [text-wrap:balance] drop-shadow-[0_2px_10px_rgba(201,162,39,0.22)]">
              مِشْكَاة | MISHKAT
            </h1>
            <p className="text-base sm:text-lg font-medium text-white/95 leading-snug">
              نور المعرفة .. جسور التواصل
            </p>
          </div>
        </div>

        {/* Three Signature Highlights */}
        <ul className="relative z-10 space-y-2.5 text-sm sm:text-[15px] font-medium text-white/95">
          <li>
            <button
              type="button"
              onClick={onPrimaryKinshipAction}
              className="inline-flex items-center gap-2.5 text-right hover:text-[#F2DC91] transition-colors py-0.5"
            >
              <FourPointStarIcon />
              <span>تذكير بمن ينتظر سؤالك</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={onOpenFamily}
              className="inline-flex items-center gap-2.5 text-right hover:text-[#F2DC91] transition-colors py-0.5"
            >
              <FourPointStarIcon />
              <span>قائمة مشتركة لكل العائلة</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={onOpenQuran}
              className="inline-flex items-center gap-2.5 text-right hover:text-[#F2DC91] transition-colors py-0.5"
            >
              <FourPointStarIcon />
              <span>قرآن بالتلاوة ومكتبة نافعة</span>
            </button>
          </li>
        </ul>

        {/* Actions & Trust Line */}
        <div className="relative z-10 space-y-3 pt-1">
          <div className="flex flex-wrap items-center gap-3">
            {!isInstalled ? (
              <button
                type="button"
                onClick={handleDownloadCta}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#C9A227] hover:bg-[#B89220] text-[#071A13] text-sm font-bold inline-flex items-center gap-2 shadow-md transition-colors whitespace-nowrap shrink-0"
              >
                {isIOS ? <Smartphone className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                <span>حمّل مِشْكَاة الآن</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onPrimaryKinshipAction}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#C9A227] hover:bg-[#B89220] text-[#071A13] text-sm font-bold inline-flex items-center gap-2 shadow-md transition-colors whitespace-nowrap shrink-0"
              >
                {firstDueName ? <Phone className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{firstDueName ? `تواصل مع ${firstDueName}` : 'إضافة قريب جديد'}</span>
              </button>
            )}

            {!isInstalled ? (
              <button
                type="button"
                onClick={onPrimaryKinshipAction}
                className="min-h-[46px] px-5 py-2.5 rounded-full border border-[#F2DC91]/45 bg-emerald-950/45 hover:bg-emerald-950/75 text-[#F2DC91] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                {firstDueName ? <Phone className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{firstDueName ? `تواصل مع ${firstDueName}` : 'إضافة قريب جديد'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onShareApp}
                className="min-h-[46px] px-5 py-2.5 rounded-full border border-[#F2DC91]/45 bg-emerald-950/45 hover:bg-emerald-950/75 text-[#F2DC91] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
              >
                <Share2 className="w-4 h-4" />
                <span>شارك مِشْكَاة</span>
              </button>
            )}
          </div>

          <div className="text-xs text-emerald-100/80 flex flex-wrap items-center gap-2">
            <span>مجاني</span>
            <span aria-hidden="true">•</span>
            <span>بلا إعلانات</span>
            <span aria-hidden="true">•</span>
            <span>يعمل دون إنترنت</span>
          </div>
        </div>
      </div>

      {/* iOS Add-to-Home-Screen Modal */}
      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="hero-ios-install-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3
                id="hero-ios-install-title"
                className="text-base font-bold text-stone-900 dark:text-stone-100"
              >
                تثبيت «مِشْكَاة | MISHKAT» على iPhone / iPad
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="إغلاق"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ol className="space-y-2 text-sm text-stone-600 dark:text-stone-300 leading-relaxed list-decimal list-inside">
              <li>اضغط على زر «مشاركة» (Share) في شريط Safari بالأسفل.</li>
              <li>مرّر للأسفل ثم اختر «إضافة إلى الشاشة الرئيسية» (Add to Home Screen).</li>
              <li>اضغط «إضافة» ليظهر التطبيق بأيقونته الخاصة على جهازك.</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
            >
              حسناً
            </button>
          </div>
        </div>
      )}
    </>
  );
};
