import React, { useId } from 'react';
import { useLanguage } from '../i18n/LanguageContext';

interface IlluminatedIslamicFrameProps {
  /** Text rendered inside the top golden cartouche ribbon (e.g. Basmalah or Hadith Book Title) */
  bannerText: string;
  /** Optional subtitle line directly beneath the banner inside the parchment */
  subBanner?: React.ReactNode;
  /** Optional footer caption inside the parchment bottom seal */
  footerSeal?: React.ReactNode;
  /** Compact mode slightly tightens vertical padding for shorter cards */
  compact?: boolean;
  /** Controls whether the decorative hanging lanterns render */
  showLanterns?: boolean;
  /** Optional explicit direction override (e.g. 'rtl' for Quran page) */
  dir?: 'rtl' | 'ltr';
  /** Optional explicit direction override for the top cartouche banner (e.g. Arabic Basmalah) */
  bannerDir?: 'rtl' | 'ltr';
  children: React.ReactNode;
}

const CornerTurquoiseLotus: React.FC<{
  position: 'tl' | 'tr' | 'bl' | 'br';
  uid: string;
}> = ({ position, uid }) => {
  const flipClass =
    position === 'tr'
      ? ''
      : position === 'tl'
      ? '-scale-x-100'
      : position === 'br'
      ? '-scale-y-100'
      : '-scale-x-100 -scale-y-100';

  const turqId = `${uid}-turq-${position}`;
  const goldId = `${uid}-gold-${position}`;

  return (
    <svg
      viewBox="0 0 110 110"
      aria-hidden="true"
      className={`w-16 h-16 sm:w-22 sm:h-22 pointer-events-none select-none ${flipClass}`}
    >
      <defs>
        <radialGradient id={turqId} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#A5F3FC" />
          <stop offset="48%" stopColor="#06B6D4" />
          <stop offset="100%" stopColor="#0E7490" />
        </radialGradient>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>

      {/* Deep emerald corner base */}
      <path d="M0,0 L94,0 C66,22 22,66 0,94 Z" fill="#032D20" />
      <path
        d="M3,3 L86,3 C60,22 22,60 3,86 Z"
        fill="#054A33"
        stroke={`url(#${goldId})`}
        strokeWidth="2.2"
      />

      {/* Golden floral tendrils */}
      <path
        d="M12,68 Q34,40 68,12 M18,82 Q46,48 82,18"
        fill="none"
        stroke={`url(#${goldId})`}
        strokeWidth="1.8"
      />
      <circle cx="62" cy="14" r="3" fill="#FDE047" />
      <circle cx="14" cy="62" r="3" fill="#FDE047" />

      {/* Secondary side turquoise buds */}
      <g transform="translate(56,16) scale(0.55)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse
            key={a}
            cx="0"
            cy="-9"
            rx="4"
            ry="8"
            fill={`url(#${turqId})`}
            stroke="#FDE047"
            strokeWidth="1"
            transform={`rotate(${a})`}
          />
        ))}
        <circle cx="0" cy="0" r="3.5" fill="#FBBF24" />
      </g>
      <g transform="translate(16,56) scale(0.55)">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse
            key={a}
            cx="0"
            cy="-9"
            rx="4"
            ry="8"
            fill={`url(#${turqId})`}
            stroke="#FDE047"
            strokeWidth="1"
            transform={`rotate(${a})`}
          />
        ))}
        <circle cx="0" cy="0" r="3.5" fill="#FBBF24" />
      </g>

      {/* Main layered 8-petal turquoise lotus */}
      <g transform="translate(27,27)">
        {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((angle) => (
          <ellipse
            key={`back-${angle}`}
            cx="0"
            cy="-13"
            rx="4.6"
            ry="11"
            fill="#0891B2"
            stroke="#FDE047"
            strokeWidth="0.9"
            transform={`rotate(${angle})`}
          />
        ))}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
          <ellipse
            key={`front-${angle}`}
            cx="0"
            cy="-11.5"
            rx="4.4"
            ry="10.2"
            fill={`url(#${turqId})`}
            stroke="#FEF08A"
            strokeWidth="1"
            transform={`rotate(${angle})`}
          />
        ))}
        <circle cx="0" cy="0" r="5.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.1" />
        <circle cx="0" cy="0" r="2.6" fill="#FEF9C3" />
      </g>
    </svg>
  );
};

const SideTurquoiseMedallion: React.FC<{ side: 'left' | 'right'; uid: string }> = ({
  side,
  uid,
}) => {
  const gradId = `${uid}-side-${side}`;
  return (
    <div
      aria-hidden="true"
      className={`hidden sm:flex absolute ${
        side === 'right' ? '-right-1.5' : '-left-1.5'
      } top-1/2 -translate-y-1/2 z-20 pointer-events-none select-none`}
    >
      <svg viewBox="0 0 44 64" className="w-7 h-11 drop-shadow-md">
        <defs>
          <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A5F3FC" />
            <stop offset="55%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#0E7490" />
          </radialGradient>
        </defs>
        <path
          d="M22,2 L39,18 L42,32 L39,46 L22,62 L5,46 L2,32 L5,18 Z"
          fill="#054A33"
          stroke="#FACC15"
          strokeWidth="2.2"
        />
        <g transform="translate(22,32)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse
              key={a}
              cx="0"
              cy="-7.5"
              rx="3"
              ry="6.5"
              fill={`url(#${gradId})`}
              stroke="#FEF08A"
              strokeWidth="0.7"
              transform={`rotate(${a})`}
            />
          ))}
          <circle cx="0" cy="0" r="3.4" fill="#FBBF24" stroke="#78350F" strokeWidth="0.8" />
        </g>
      </svg>
    </div>
  );
};

const HangingGoldenLantern: React.FC<{ side: 'left' | 'right'; uid: string }> = ({
  side,
  uid,
}) => {
  const goldId = `${uid}-lGold-${side}`;
  const glowId = `${uid}-lGlow-${side}`;
  return (
    <svg
      viewBox="0 0 64 128"
      aria-hidden="true"
      className={`w-10 h-20 sm:w-12 sm:h-24 pointer-events-none select-none ${
        side === 'right' ? 'right-4 sm:right-7' : 'left-4 sm:left-7'
      } absolute top-14 sm:top-16 z-20 drop-shadow-[0_4px_10px_rgba(234,179,8,0.45)]`}
    >
      <defs>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="50%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#FDE047" />
          <stop offset="100%" stopColor="#D97706" stopOpacity="0.35" />
        </radialGradient>
      </defs>
      <line x1="32" y1="0" x2="32" y2="26" stroke="#D97706" strokeWidth="2.2" strokeDasharray="3 2" />
      <circle cx="32" cy="24" r="3" fill="#FDE047" stroke="#78350F" strokeWidth="1" />
      <path
        d="M22,28 Q32,16 42,28 L48,37 L16,37 Z"
        fill={`url(#${goldId})`}
        stroke="#78350F"
        strokeWidth="1.1"
      />
      <polygon
        points="16,37 48,37 43,82 21,82"
        fill={`url(#${glowId})`}
        stroke={`url(#${goldId})`}
        strokeWidth="2.5"
      />
      <line x1="25" y1="37" x2="27" y2="82" stroke="#92400E" strokeWidth="1.2" />
      <line x1="39" y1="37" x2="37" y2="82" stroke="#92400E" strokeWidth="1.2" />
      <path d="M27,59 Q32,46 37,59 Q32,71 27,59 Z" fill="#FFFBEB" opacity="0.92" />
      <polygon points="21,82 43,82 32,99" fill={`url(#${goldId})`} stroke="#78350F" strokeWidth="1" />
      <circle cx="32" cy="104" r="3.6" fill="#FEF08A" stroke="#92400E" strokeWidth="1" />
    </svg>
  );
};

const MosqueCrown: React.FC<{ variant: 'top' | 'bottom'; uid: string }> = ({ variant, uid }) => {
  const domeGoldId = `${uid}-dGold-${variant}`;
  const domeEmId = `${uid}-dEm-${variant}`;

  return (
    <svg
      viewBox="0 0 460 82"
      aria-hidden="true"
      className="w-full max-w-[390px] h-14 sm:h-[68px] mx-auto pointer-events-none select-none"
    >
      <defs>
        <linearGradient id={domeGoldId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
        <linearGradient id={domeEmId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#043927" />
        </linearGradient>
      </defs>

      {variant === 'top' && (
        <>
          <path d="M52,32 A17,17 0 1,0 71,55 A13,13 0 1,1 52,32 Z" fill="#FDE047" />
          <path d="M408,32 A17,17 0 1,1 389,55 A13,13 0 1,0 408,32 Z" fill="#FDE047" />
        </>
      )}

      {/* Tall Golden Minarets */}
      <g fill={`url(#${domeGoldId})`} stroke="#78350F" strokeWidth="0.9">
        <rect x="112" y="22" width="11" height="54" />
        <path d="M111,22 Q117.5,6 124,22 Z" />
        <line x1="117.5" y1="4" x2="117.5" y2="11" stroke="#FEF08A" strokeWidth="1.6" />

        <rect x="337" y="22" width="11" height="54" />
        <path d="M336,22 Q342.5,6 349,22 Z" />
        <line x1="342.5" y1="4" x2="342.5" y2="11" stroke="#FEF08A" strokeWidth="1.6" />

        <rect x="148" y="34" width="9" height="42" />
        <path d="M147,34 Q152.5,20 158,34 Z" />

        <rect x="303" y="34" width="9" height="42" />
        <path d="M302,34 Q307.5,20 313,34 Z" />
      </g>

      {/* Side Domes */}
      <path
        d="M164,52 C164,33 194,33 194,52 Z"
        fill={variant === 'bottom' ? `url(#${domeGoldId})` : `url(#${domeEmId})`}
        stroke="#FDE047"
        strokeWidth="1.1"
      />
      <path
        d="M266,52 C266,33 296,33 296,52 Z"
        fill={variant === 'bottom' ? `url(#${domeGoldId})` : `url(#${domeEmId})`}
        stroke="#FDE047"
        strokeWidth="1.1"
      />

      {/* Grand Central Dome */}
      <line x1="230" y1="3" x2="230" y2="14" stroke="#FEF08A" strokeWidth="2.2" />
      <circle cx="230" cy="3" r="2.6" fill="#FEF08A" />
      <path
        d="M196,50 C196,14 264,14 264,50 Z"
        fill={variant === 'bottom' ? `url(#${domeEmId})` : `url(#${domeGoldId})`}
        stroke="#FDE047"
        strokeWidth="1.2"
      />

      {/* Mosque Arcade Base */}
      <rect
        x="132"
        y="50"
        width="196"
        height="28"
        rx="3"
        fill="#054A33"
        stroke="#FACC15"
        strokeWidth="1.3"
      />
      {[152, 176, 200, 230, 260, 284, 308].map((x) => (
        <path
          key={x}
          d={`M${x - 7},78 L${x - 7},63 Q${x},54 ${x + 7},63 L${x + 7},78 Z`}
          fill="#FEF3C7"
          stroke="#B45309"
          strokeWidth="0.9"
        />
      ))}

      {/* Top central emerald diamond keystone above banner */}
      {variant === 'top' && (
        <path
          d="M230,54 L245,68 L230,80 L215,68 Z"
          fill="#059669"
          stroke="#FEF08A"
          strokeWidth="1.6"
        />
      )}
    </svg>
  );
};

export const IlluminatedIslamicFrame: React.FC<IlluminatedIslamicFrameProps> = ({
  bannerText,
  subBanner,
  footerSeal,
  compact = false,
  showLanterns = true,
  dir: forceDir,
  bannerDir,
  children,
}) => {
  const { dir: contextDir } = useLanguage();
  const activeDir = forceDir || contextDir;
  const activeBannerDir = bannerDir || activeDir;
  const uid = useId().replace(/:/g, '_');

  return (
    <div
      dir={activeDir}
      className={`relative rounded-3xl overflow-hidden shadow-xl border-[3px] border-[#C9962B] bg-gradient-to-b from-[#032D20] via-[#065F46] to-[#032D20] ${
        compact ? 'p-2.5 sm:p-4' : 'p-3 sm:p-5'
      } select-text`}
    >
      {/* Ornate Repeating Emerald-Gold-Turquoise Interlace Border */}
      <div
        className={`relative rounded-2xl border-2 border-[#FACC15]/85 bg-gradient-to-b from-[#043927] via-[#065F46] to-[#032D20] ${
          compact ? 'px-2 py-2 sm:px-5 sm:py-3.5' : 'px-2.5 py-2 sm:px-6 sm:py-4'
        }`}
        style={{
          backgroundImage:
            'repeating-linear-gradient(45deg, rgba(250, 204, 21, 0.10) 0px, rgba(250, 204, 21, 0.10) 5px, transparent 5px, transparent 15px), repeating-linear-gradient(-45deg, rgba(6, 182, 212, 0.08) 0px, rgba(6, 182, 212, 0.08) 5px, transparent 5px, transparent 15px)',
        }}
      >
        {/* 4 Corner Turquoise & Gold Lotus Rosettes */}
        <div className="absolute top-0 right-0 z-10">
          <CornerTurquoiseLotus position="tr" uid={uid} />
        </div>
        <div className="absolute top-0 left-0 z-10">
          <CornerTurquoiseLotus position="tl" uid={uid} />
        </div>
        <div className="absolute bottom-0 right-0 z-10">
          <CornerTurquoiseLotus position="br" uid={uid} />
        </div>
        <div className="absolute bottom-0 left-0 z-10">
          <CornerTurquoiseLotus position="bl" uid={uid} />
        </div>

        {/* Left & Right Side Turquoise-Gold Medallions */}
        <SideTurquoiseMedallion side="right" uid={uid} />
        <SideTurquoiseMedallion side="left" uid={uid} />

        {/* Two Hanging Golden Lanterns */}
        {showLanterns && (
          <>
            <HangingGoldenLantern side="right" uid={uid} />
            <HangingGoldenLantern side="left" uid={uid} />
          </>
        )}

        {/* Top Mosque Dome, Minarets & Flanking Crescents */}
        <div className="relative z-10 pt-0.5 pb-1.5">
          <MosqueCrown variant="top" uid={uid} />
        </div>

        {/* Golden Cartouche Banner */}
        <div className="relative z-20 mx-auto max-w-lg -mb-4 px-2">
          <div className="rounded-full bg-gradient-to-r from-[#92400E] via-[#FEF08A] to-[#92400E] p-[2.5px] shadow-md">
            <div className="rounded-full bg-gradient-to-b from-[#FEF9C3] via-[#FDE047] to-[#EAB308] px-5 py-2 flex items-center justify-center gap-3 border border-[#78350F]/40">
              <span className="text-[#065F46] text-sm shrink-0" aria-hidden="true">
                ❖
              </span>
              <span
                dir={activeBannerDir}
                className={`${
                  activeBannerDir === 'rtl' ? 'font-quran text-base sm:text-xl' : 'font-sans text-sm sm:text-lg'
                } font-bold text-[#1A140B] tracking-wide text-center leading-snug`}
              >
                {bannerText}
              </span>
              <span className="text-[#065F46] text-sm shrink-0" aria-hidden="true">
                ❖
              </span>
            </div>
          </div>
        </div>

        {/* Warm Ivory-Cream Glowing Manuscript Parchment */}
        <div
          className={`relative z-10 rounded-2xl border-2 border-[#D49B27] text-[#1A140B] shadow-inner ${
            compact ? 'px-4 sm:px-8 pt-8 pb-6' : 'px-4 sm:px-10 pt-10 pb-8'
          }`}
          style={{
            background:
              'radial-gradient(ellipse at center, #FFFDF5 0%, #FDF6DC 58%, #F6E2A1 100%)',
          }}
        >
          {subBanner && <div className="mb-4">{subBanner}</div>}

          {children}

          {footerSeal && (
            <div className="mt-6 pt-3 flex flex-col items-center gap-2">
              <div className="flex items-center gap-3 w-full max-w-xs">
                <div className="h-[1px] flex-1 bg-gradient-to-l from-[#B4843E] to-transparent" />
                <span className="text-[#B4843E] text-xs" aria-hidden="true">
                  ✦
                </span>
                <div className="h-[1px] flex-1 bg-gradient-to-r from-[#B4843E] to-transparent" />
              </div>
              <div className="font-quran text-base font-bold text-[#6B3E0C] text-center">
                {footerSeal}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Mosque Architectural Crest */}
        <div className="relative z-10 pt-2">
          <MosqueCrown variant="bottom" uid={uid} />
        </div>
      </div>
    </div>
  );
};
