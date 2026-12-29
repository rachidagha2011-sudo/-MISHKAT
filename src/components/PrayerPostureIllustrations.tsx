import React from 'react';
import { PrayerPostureKey, WuduDiagramKey } from '../data/fivePrayersData';
import { useLanguage } from '../i18n/LanguageContext';

export const PrayerPostureDiagram: React.FC<{ posture: PrayerPostureKey }> = ({ posture }) => {
  const { t, formatNumber } = useLanguage();

  return (
    <svg
      viewBox="0 0 360 250"
      role="img"
      aria-label={`${t.prayers.svgPrayerAlt}: ${posture}`}
      className="w-full h-full max-h-[260px] select-none"
    >
      <defs>
        <linearGradient id="matGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#065F46" />
          <stop offset="50%" stopColor="#047857" />
          <stop offset="100%" stopColor="#064E3B" />
        </linearGradient>
      </defs>

      {/* Subtle architectural floor grid */}
      <rect x="0" y="0" width="360" height="250" rx="16" fill="#FAF7EF" />
      <path
        d="M24,205 L336,205"
        stroke="#D4A028"
        strokeWidth="2"
        strokeDasharray="4 4"
        opacity="0.45"
      />

      {/* Emerald Prayer Mat */}
      <rect x="52" y="205" width="256" height="16" rx="5" fill="url(#matGrad)" stroke="#D97706" strokeWidth="1.5" />
      <rect x="66" y="209" width="228" height="8" rx="2" fill="none" stroke="#FDE047" strokeWidth="0.9" opacity="0.8" />

      {/* Qibla Direction Arrow */}
      <g transform="translate(22,30)">
        <text x="2" y="0" fontSize="10" fontWeight="700" fill="#065F46" textAnchor="start">
          {t.prayers.qiblaLabel}
        </text>
        <line x1="6" y1="10" x2="54" y2="10" stroke="#065F46" strokeWidth="2" />
        <polygon points="2,10 12,5 12,15" fill="#065F46" />
      </g>

      {posture === 'qiyam_takbir' && (
        <g>
          {/* Standing figure raising hands beside ears */}
          <line x1="190" y1="62" x2="190" y2="146" stroke="#1E293B" strokeWidth="14" strokeLinecap="round" />
          <circle cx="190" cy="40" r="15" fill="#FDE68A" stroke="#065F46" strokeWidth="2.5" />
          <path d="M176,34 Q190,22 204,34 Z" fill="#FFFFFF" stroke="#065F46" strokeWidth="1.8" />
          {/* Legs */}
          <line x1="184" y1="146" x2="182" y2="205" stroke="#1E293B" strokeWidth="10" strokeLinecap="round" />
          <line x1="196" y1="146" x2="198" y2="205" stroke="#1E293B" strokeWidth="10" strokeLinecap="round" />
          {/* Raised arms to ears */}
          <polyline points="184,72 162,72 162,42" fill="none" stroke="#047857" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="162" cy="39" r="5" fill="#F59E0B" />
          {/* Gaze line to sujud spot */}
          <line x1="176" y1="42" x2="112" y2="204" stroke="#D97706" strokeWidth="1.6" strokeDasharray="5 4" />
          <circle cx="112" cy="204" r="4" fill="#D97706" />
          <text x="58" y="196" fontSize="9.5" fontWeight="700" fill="#92400E" textAnchor="start">
            {t.prayers.sujudSpotLabel}
          </text>
          <text x="190" y="18" fontSize="9.5" fontWeight="700" fill="#065F46" textAnchor="middle">
            {t.prayers.raiseHandsLabel}
          </text>
        </g>
      )}

      {(posture === 'qiyam_qiraah' || posture === 'itidal') && (
        <g>
          {/* Upright body */}
          <line x1="190" y1="62" x2="190" y2="146" stroke="#1E293B" strokeWidth="14" strokeLinecap="round" />
          <circle cx="190" cy="40" r="15" fill="#FDE68A" stroke="#065F46" strokeWidth="2.5" />
          <path d="M176,34 Q190,22 204,34 Z" fill="#FFFFFF" stroke="#065F46" strokeWidth="1.8" />
          {/* Legs */}
          <line x1="184" y1="146" x2="182" y2="205" stroke="#1E293B" strokeWidth="10" strokeLinecap="round" />
          <line x1="196" y1="146" x2="198" y2="205" stroke="#1E293B" strokeWidth="10" strokeLinecap="round" />
          {posture === 'qiyam_qiraah' ? (
            <>
              <polyline points="184,74 172,96 188,96" fill="none" stroke="#047857" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="188" cy="96" r="5" fill="#F59E0B" />
              <text x="208" y="99" fontSize="9.5" fontWeight="700" fill="#065F46" textAnchor="start">
                {t.prayers.handsOnChestLabel}
              </text>
            </>
          ) : (
            <>
              <polyline points="184,74 166,74 166,46" fill="none" stroke="#047857" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <text x="208" y="84" fontSize="9.5" fontWeight="700" fill="#065F46" textAnchor="start">
                {t.prayers.uprightBackLabel}
              </text>
            </>
          )}
          <line x1="176" y1="42" x2="112" y2="204" stroke="#D97706" strokeWidth="1.6" strokeDasharray="5 4" />
          <circle cx="112" cy="204" r="4" fill="#D97706" />
        </g>
      )}

      {posture === 'ruku' && (
        <g>
          {/* Legs */}
          <line x1="218" y1="128" x2="218" y2="205" stroke="#1E293B" strokeWidth="11" strokeLinecap="round" />
          {/* Horizontal straight back (90 degree) */}
          <line x1="218" y1="118" x2="138" y2="118" stroke="#1E293B" strokeWidth="15" strokeLinecap="round" />
          {/* Head aligned with back */}
          <circle cx="118" cy="118" r="14" fill="#FDE68A" stroke="#065F46" strokeWidth="2.5" />
          <path d="M110,106 Q118,98 128,108 Z" fill="#FFFFFF" stroke="#065F46" strokeWidth="1.6" />
          {/* Straight arms holding knees */}
          <line x1="150" y1="122" x2="216" y2="162" stroke="#047857" strokeWidth="7" strokeLinecap="round" />
          <circle cx="216" cy="162" r="5.5" fill="#F59E0B" />
          {/* 90-degree angle indicator */}
          <rect x="200" y="118" width="18" height="18" fill="none" stroke="#D97706" strokeWidth="1.8" />
          <text x="175" y="96" fontSize="10" fontWeight="700" fill="#065F46" textAnchor="middle">
            {t.prayers.straightBackLabel}
          </text>
          <text x="232" y="166" fontSize="9.5" fontWeight="700" fill="#92400E" textAnchor="start">
            {t.prayers.holdKneesLabel}
          </text>
        </g>
      )}

      {posture === 'sujud' && (
        <g>
          {/* Feet toes */}
          <line x1="274" y1="196" x2="274" y2="176" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
          {/* Lower leg */}
          <line x1="274" y1="196" x2="224" y2="196" stroke="#1E293B" strokeWidth="10" strokeLinecap="round" />
          {/* Thigh */}
          <line x1="224" y1="196" x2="210" y2="136" stroke="#1E293B" strokeWidth="12" strokeLinecap="round" />
          {/* Back angled down cleanly */}
          <line x1="210" y1="136" x2="134" y2="178" stroke="#1E293B" strokeWidth="15" strokeLinecap="round" />
          {/* Forehead & nose touching mat */}
          <circle cx="116" cy="186" r="14" fill="#FDE68A" stroke="#065F46" strokeWidth="2.5" />
          {/* Arms raised off floor, palms on mat */}
          <polyline points="150,164 148,186 132,202" fill="none" stroke="#047857" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          {/* Contact markers */}
          <circle cx="112" cy="202" r="4.5" fill="#D97706" />
          <circle cx="132" cy="202" r="4.5" fill="#D97706" />
          <circle cx="224" cy="202" r="4.5" fill="#D97706" />
          <circle cx="274" cy="202" r="4.5" fill="#D97706" />
          <text x="150" y="128" fontSize="9.5" fontWeight="700" fill="#065F46" textAnchor="middle">
            {t.prayers.liftElbowsLabel}
          </text>
          <text x="180" y="238" fontSize="8" fontWeight="700" fill="#92400E" textAnchor="middle">
            {t.prayers.sevenLimbsLabel}
          </text>
        </g>
      )}

      {(posture === 'jalsa' || posture === 'tashahhud' || posture === 'taslim') && (
        <g>
          {/* Seated lower legs folded on mat */}
          <line x1="226" y1="198" x2="164" y2="198" stroke="#1E293B" strokeWidth="11" strokeLinecap="round" />
          {/* Thighs */}
          <line x1="224" y1="186" x2="164" y2="184" stroke="#1E293B" strokeWidth="12" strokeLinecap="round" />
          {/* Upright torso */}
          <line x1="218" y1="184" x2="218" y2="112" stroke="#1E293B" strokeWidth="14" strokeLinecap="round" />
          {/* Head */}
          <circle cx="218" cy="88" r="15" fill="#FDE68A" stroke="#065F46" strokeWidth="2.5" />
          <path d="M204,82 Q218,70 232,82 Z" fill="#FFFFFF" stroke="#065F46" strokeWidth="1.8" />
          {posture === 'tashahhud' ? (
            <>
              <polyline points="214,124 192,158 172,154" fill="none" stroke="#047857" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              {/* Raised index finger */}
              <line x1="172" y1="154" x2="158" y2="142" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="158" cy="142" r="3.5" fill="#D97706" />
              <text x="150" y="132" fontSize="9.5" fontWeight="700" fill="#065F46" textAnchor="end">
                {t.prayers.raiseFingerLabel}
              </text>
            </>
          ) : posture === 'taslim' ? (
            <>
              <polyline points="214,124 202,162 174,176" fill="none" stroke="#047857" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              {/* Curved arrow indicating turning head right then left */}
              <path d="M196,68 Q218,54 240,68" fill="none" stroke="#D97706" strokeWidth="2.2" />
              <polygon points="244,70 236,62 234,71" fill="#D97706" />
              <polygon points="192,70 200,62 202,71" fill="#D97706" />
              <text x="218" y="48" fontSize="9.5" fontWeight="700" fill="#065F46" textAnchor="middle">
                {t.prayers.turnHeadLabel}
              </text>
            </>
          ) : (
            <>
              <polyline points="214,124 202,162 174,176" fill="none" stroke="#047857" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              <text x="156" y="148" fontSize="9.2" fontWeight="700" fill="#065F46" textAnchor="end">
                {t.prayers.sitCalmlyLabel}
              </text>
            </>
          )}
          <text x="285" y="238" fontSize="9" fontWeight="700" fill="#92400E" textAnchor="middle">
            {formatNumber(1)}–{formatNumber(4)}
          </text>
        </g>
      )}
    </svg>
  );
};

export const WuduStepDiagram: React.FC<{ diagram: WuduDiagramKey }> = ({ diagram }) => {
  const { t, formatNumber } = useLanguage();

  return (
    <svg
      viewBox="0 0 180 120"
      role="img"
      aria-label={`${t.prayers.svgWuduAlt}: ${diagram}`}
      className="w-full h-28 rounded-xl bg-[#FAF7EF] border border-[#D49B27]/40 select-none"
    >
      {/* Flowing water accent */}
      <path d="M148,14 Q156,28 148,38 Q140,28 148,14 Z" fill="#0EA5E9" opacity="0.85" />

      {diagram === 'niyyah_hands' && (
        <g transform="translate(46,24)">
          <rect x="8" y="34" width="24" height="34" rx="8" fill="#FDE68A" stroke="#065F46" strokeWidth="2" />
          <rect x="44" y="34" width="24" height="34" rx="8" fill="#FDE68A" stroke="#065F46" strokeWidth="2" />
          {[12, 18, 24, 30].map((x) => (
            <line key={x} x1={x} y1="20" x2={x} y2="36" stroke="#065F46" strokeWidth="3.5" strokeLinecap="round" />
          ))}
          {[48, 54, 60, 66].map((x) => (
            <line key={x} x1={x} y1="20" x2={x} y2="36" stroke="#065F46" strokeWidth="3.5" strokeLinecap="round" />
          ))}
          <path d="M22,10 Q38,2 54,10" fill="none" stroke="#0EA5E9" strokeWidth="2.5" strokeDasharray="3 3" />
        </g>
      )}

      {diagram === 'mouth_nose' && (
        <g transform="translate(44,18)">
          <circle cx="46" cy="44" r="30" fill="#FDE68A" stroke="#065F46" strokeWidth="2" />
          <path d="M44,36 L44,50 L50,52" fill="none" stroke="#065F46" strokeWidth="2" strokeLinecap="round" />
          <path d="M36,60 Q46,66 56,60" fill="none" stroke="#0EA5E9" strokeWidth="3" strokeLinecap="round" />
          <circle cx="46" cy="50" r="3" fill="#0EA5E9" />
          <path d="M22,52 L34,52" stroke="#0EA5E9" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {diagram === 'face' && (
        <g transform="translate(44,16)">
          <ellipse cx="46" cy="46" rx="28" ry="34" fill="#FDE68A" stroke="#065F46" strokeWidth="2.2" />
          <ellipse cx="46" cy="46" rx="24" ry="30" fill="none" stroke="#0EA5E9" strokeWidth="2.5" strokeDasharray="5 3" />
          <circle cx="36" cy="40" r="2.5" fill="#065F46" />
          <circle cx="56" cy="40" r="2.5" fill="#065F46" />
          <path d="M38,58 Q46,62 54,58" fill="none" stroke="#065F46" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {diagram === 'arms' && (
        <g transform="translate(26,22)">
          <path d="M12,54 L66,54 L104,34" fill="none" stroke="#FDE68A" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12,54 L66,54 L104,34" fill="none" stroke="#065F46" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="66" cy="54" r="8" fill="none" stroke="#D97706" strokeWidth="2.5" />
          <text x="66" y="78" fontSize="9.5" fontWeight="700" fill="#92400E" textAnchor="middle">
            {t.prayers.toElbowLabel}
          </text>
        </g>
      )}

      {diagram === 'head_ears' && (
        <g transform="translate(44,16)">
          <circle cx="46" cy="50" r="28" fill="#FDE68A" stroke="#065F46" strokeWidth="2" />
          <path d="M22,36 Q46,12 70,36" fill="none" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" />
          <path d="M64,22 L72,30 M28,22 L20,30" stroke="#065F46" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="16" cy="50" rx="4" ry="8" fill="#0EA5E9" opacity="0.7" />
          <ellipse cx="76" cy="50" rx="4" ry="8" fill="#0EA5E9" opacity="0.7" />
        </g>
      )}

      {diagram === 'feet' && (
        <g transform="translate(36,20)">
          <path d="M46,12 L46,58 L88,64 C96,65 98,74 88,74 L38,74 L38,12 Z" fill="#FDE68A" stroke="#065F46" strokeWidth="2" />
          <circle cx="42" cy="54" r="7" fill="none" stroke="#D97706" strokeWidth="2.5" />
          <path d="M36,48 L96,48" stroke="#0EA5E9" strokeWidth="2" strokeDasharray="4 3" />
          <text x="20" y="56" fontSize="9" fontWeight="700" fill="#92400E" textAnchor="middle">
            {t.prayers.ankleLabel}
          </text>
        </g>
      )}

      {diagram === 'order' && (
        <g transform="translate(20,36)">
          {[1, 2, 3, 4].map((n, idx) => (
            <g key={n} transform={`translate(${idx * 34},0)`}>
              <circle cx="14" cy="22" r="12" fill="#065F46" />
              <text x="14" y="26" fontSize="11" fontWeight="700" fill="#FEF08A" textAnchor="middle">
                {formatNumber(n)}
              </text>
              {idx < 3 && (
                <line x1="28" y1="22" x2="34" y2="22" stroke="#D97706" strokeWidth="2" />
              )}
            </g>
          ))}
        </g>
      )}

      {diagram === 'dua' && (
        <g transform="translate(46,24)">
          <path d="M20,54 Q30,26 44,44 Q58,26 68,54 Z" fill="#FDE68A" stroke="#065F46" strokeWidth="2" />
          <path d="M32,18 L44,8 L56,18" fill="none" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="44" cy="22" r="3" fill="#065F46" />
        </g>
      )}
    </svg>
  );
};
