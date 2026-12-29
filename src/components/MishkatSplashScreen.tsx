import React, { useEffect, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

const SPLASH_SESSION_KEY = 'mishkat_splash_shown_v1';
const SPLASH_BACKDROP = '/src/assets/images/mishkat_splash_backdrop_1798290717432.jpg';

export const MishkatSplashScreen: React.FC = () => {
  const { t, dir } = useLanguage();
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SPLASH_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const fadeDelay = prefersReduced ? 450 : 1450;
    const unmountDelay = prefersReduced ? 550 : 1950;

    const t1 = window.setTimeout(() => setFading(true), fadeDelay);
    const t2 = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
      } catch {
        // ignore storage errors
      }
      setVisible(false);
    }, unmountDelay);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [visible]);

  const handleDismiss = () => {
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setFading(true);
    window.setTimeout(() => setVisible(false), 260);
  };

  if (!visible) return null;

  return (
    <div
      dir={dir}
      role="button"
      tabIndex={0}
      aria-label={t.brand.name}
      onClick={handleDismiss}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          handleDismiss();
        }
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#032A1C] text-white cursor-pointer select-none transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Sanctuary backdrop image with deep emerald scrim */}
      <img
        src={SPLASH_BACKDROP}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(4, 106, 80, 0.58) 0%, rgba(3, 63, 48, 0.88) 65%, rgba(2, 34, 26, 0.96) 100%)',
        }}
      />

      {/* Centered Mishkat emblem, wordmark, and slogan */}
      <div
        className={`relative z-10 flex flex-col items-center text-center px-6 space-y-5 transition-transform duration-500 ${
          fading ? 'scale-[1.03]' : 'scale-100'
        }`}
      >
        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl overflow-hidden shadow-2xl ring-2 ring-[#C9A227]/80 bg-[#046A50]">
          <img
            src="/mishkat-logo.png"
            alt={t.brand.logoAlt}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-2">
          <h1 className="font-quran text-4xl sm:text-5xl font-bold text-[#C9A227] tracking-tight drop-shadow-[0_2px_16px_rgba(201,162,39,0.28)]">
            {t.brand.name}
          </h1>
          <div
            aria-hidden="true"
            className="mx-auto w-24 h-px bg-gradient-to-r from-transparent via-[#C9A227] to-transparent opacity-90"
          />
          <p className="text-base sm:text-lg font-medium text-emerald-50/95 tracking-wide">
            {t.brand.tagline}
          </p>
        </div>
      </div>
    </div>
  );
};
