import React, { useState } from 'react';
import { StoryRecord, StorySymbolKey } from '../data/storiesTypes';

interface StorySymbolArtworkProps {
  story: StoryRecord;
  alt: string;
  className?: string;
}

const GeometricSymbolSvg: React.FC<{
  symbol: StorySymbolKey;
  palette: StoryRecord['palette'];
}> = ({ symbol, palette }) => {
  const gradId = `sym-bg-${symbol}`;
  const glowId = `sym-glow-${symbol}`;

  const renderGlyph = () => {
    switch (symbol) {
      case 'ark':
        return (
          <g stroke={palette.accent} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M90 128 L112 152 L208 152 L230 128 Z" fill={palette.accent} fillOpacity="0.22" />
            <rect x="128" y="102" width="64" height="26" rx="4" fill={palette.accent} fillOpacity="0.14" />
            <path d="M160 102 L160 80 L190 96 L160 96" fill={palette.accent} fillOpacity="0.3" />
            <path d="M40 162 Q80 150 120 162 T200 162 T280 162" opacity="0.7" />
            <path d="M55 174 Q95 164 135 174 T215 174 T265 174" opacity="0.4" />
          </g>
        );
      case 'sanctuary':
        return (
          <g stroke={palette.accent} strokeWidth="2.2" fill="none">
            <rect x="128" y="84" width="64" height="62" rx="4" fill={palette.accent} fillOpacity="0.2" />
            <line x1="128" y1="100" x2="192" y2="100" strokeWidth="3.5" />
            <rect x="150" y="114" width="20" height="32" rx="2" fill={palette.accent} fillOpacity="0.35" />
            <path d="M96 146 L224 146" opacity="0.65" />
            <path d="M74 156 Q160 126 246 156" opacity="0.35" />
          </g>
        );
      case 'wheat':
        return (
          <g stroke={palette.accent} strokeWidth="2.2" fill="none" strokeLinecap="round">
            {[124, 142, 160, 178, 196].map((x, idx) => (
              <g key={x}>
                <path d={`M160 166 Q${x} 130 ${x} ${82 + (idx % 2) * 8}`} />
                {[0, 1, 2, 3].map((k) => (
                  <ellipse
                    key={k}
                    cx={x + (k % 2 === 0 ? -6 : 6)}
                    cy={92 + k * 11 + (idx % 2) * 6}
                    rx="4"
                    ry="6"
                    fill={palette.accent}
                    fillOpacity="0.28"
                  />
                ))}
              </g>
            ))}
            <line x1="138" y1="142" x2="182" y2="142" strokeWidth="3" />
          </g>
        );
      case 'sea':
        return (
          <g stroke={palette.accent} strokeWidth="2.2" fill="none" strokeLinecap="round">
            <path d="M40 156 C90 80 126 84 140 156" fill={palette.glow} fillOpacity="0.28" />
            <path d="M280 156 C230 80 194 84 180 156" fill={palette.glow} fillOpacity="0.28" />
            <path d="M140 156 L160 92 L180 156" strokeOpacity="0.85" />
            <line x1="160" y1="54" x2="160" y2="86" strokeWidth="2" opacity="0.6" />
            <circle cx="160" cy="48" r="7" fill={palette.accent} fillOpacity="0.5" />
          </g>
        );
      case 'tree':
        return (
          <g stroke={palette.accent} strokeWidth="2.2" fill="none" strokeLinecap="round">
            <path d="M160 160 L160 112" strokeWidth="3.2" />
            <path d="M160 132 Q132 120 124 102" />
            <path d="M160 126 Q188 114 196 96" />
            <circle cx="160" cy="86" r="28" fill={palette.glow} fillOpacity="0.3" />
            <circle cx="132" cy="100" r="18" fill={palette.glow} fillOpacity="0.24" />
            <circle cx="188" cy="98" r="18" fill={palette.glow} fillOpacity="0.24" />
            <path d="M108 160 L212 160" opacity="0.6" />
          </g>
        );
      case 'lantern':
        return (
          <g stroke={palette.accent} strokeWidth="2.2" fill="none" strokeLinejoin="round">
            <line x1="160" y1="44" x2="160" y2="66" />
            <path d="M142 78 Q160 58 178 78 L188 94 L132 94 Z" fill={palette.accent} fillOpacity="0.26" />
            <polygon points="132,94 188,94 180,144 140,144" fill={palette.accent} fillOpacity="0.2" />
            <path d="M160 105 Q172 120 160 134 Q148 120 160 105 Z" fill={palette.accent} fillOpacity="0.7" />
            <polygon points="140,144 180,144 160,162" fill={palette.accent} fillOpacity="0.24" />
          </g>
        );
      case 'scales':
        return (
          <g stroke={palette.accent} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <line x1="160" y1="68" x2="160" y2="156" />
            <line x1="132" y1="156" x2="188" y2="156" strokeWidth="3" />
            <line x1="104" y1="86" x2="216" y2="86" strokeWidth="2.6" />
            <path d="M104 86 L86 122 L122 122 Z" fill={palette.accent} fillOpacity="0.22" />
            <path d="M216 86 L198 122 L234 122 Z" fill={palette.accent} fillOpacity="0.22" />
            <circle cx="160" cy="64" r="6" fill={palette.accent} fillOpacity="0.5" />
          </g>
        );
      case 'scroll':
        return (
          <g stroke={palette.accent} strokeWidth="2.2" fill="none" strokeLinejoin="round">
            <rect x="116" y="70" width="88" height="86" rx="6" fill={palette.accent} fillOpacity="0.16" />
            <rect x="108" y="64" width="104" height="12" rx="6" fill={palette.accent} fillOpacity="0.34" />
            <rect x="108" y="150" width="104" height="12" rx="6" fill={palette.accent} fillOpacity="0.34" />
            <line x1="132" y1="96" x2="188" y2="96" opacity="0.8" />
            <line x1="132" y1="112" x2="188" y2="112" opacity="0.7" />
            <line x1="132" y1="128" x2="174" y2="128" opacity="0.6" />
          </g>
        );
      case 'crescent':
        return (
          <g stroke={palette.accent} strokeWidth="2.2" fill="none">
            <path
              d="M174 62 A46 46 0 1 0 200 144 A36 36 0 1 1 174 62 Z"
              fill={palette.accent}
              fillOpacity="0.32"
            />
            <polygon
              points="204,78 208,88 219,88 210,94 214,105 204,98 194,105 198,94 189,88 200,88"
              fill={palette.accent}
              fillOpacity="0.65"
            />
          </g>
        );
      case 'compass':
        return (
          <g stroke={palette.accent} strokeWidth="2.2" fill="none">
            <circle cx="160" cy="112" r="46" fill={palette.accent} fillOpacity="0.1" />
            <circle cx="160" cy="112" r="36" strokeDasharray="4 4" opacity="0.6" />
            <polygon points="160,64 170,112 160,160 150,112" fill={palette.accent} fillOpacity="0.28" />
            <polygon points="112,112 160,102 208,112 160,122" fill={palette.glow} fillOpacity="0.3" />
            <circle cx="160" cy="112" r="6" fill={palette.accent} />
          </g>
        );
      case 'mountain':
        return (
          <g stroke={palette.accent} strokeWidth="2.2" fill="none" strokeLinejoin="round">
            <polygon points="64,158 134,74 204,158" fill={palette.glow} fillOpacity="0.28" />
            <polygon points="136,158 196,92 256,158" fill={palette.accent} fillOpacity="0.2" />
            <path d="M134 74 L148 92 L134 88 L120 92 Z" fill={palette.accent} fillOpacity="0.55" />
            <path d="M148 158 C154 134 166 134 172 158" fill={palette.bgBottom} />
          </g>
        );
      case 'oasis':
      default:
        return (
          <g stroke={palette.accent} strokeWidth="2.2" fill="none">
            <ellipse cx="160" cy="144" rx="68" ry="18" fill={palette.glow} fillOpacity="0.34" />
            <path d="M160 132 Q152 104 160 78" strokeWidth="2.6" />
            <path d="M160 80 Q138 72 126 88" />
            <path d="M160 80 Q182 72 194 88" />
            <path d="M160 78 Q144 58 134 68" />
            <path d="M160 78 Q176 58 186 68" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 320 200"
      className="w-full h-full object-cover"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.bgTop} />
          <stop offset="100%" stopColor={palette.bgBottom} />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="42%" r="52%">
          <stop offset="0%" stopColor={palette.accent} stopOpacity="0.24" />
          <stop offset="100%" stopColor={palette.bgBottom} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="320" height="200" fill={`url(#${gradId})`} />
      <rect width="320" height="200" fill={`url(#${glowId})`} />

      {/* Subtle Islamic arch frame */}
      <path
        d="M28 182 L28 74 Q28 32 160 20 Q292 32 292 74 L292 182 Z"
        fill="none"
        stroke={palette.accent}
        strokeWidth="1.2"
        strokeOpacity="0.32"
      />
      {/* Rotating 8-point rosette halo */}
      <g transform="translate(160 104)" opacity="0.2">
        <rect x="-46" y="-46" width="92" height="92" fill="none" stroke={palette.accent} strokeWidth="1" />
        <rect
          x="-46"
          y="-46"
          width="92"
          height="92"
          transform="rotate(45)"
          fill="none"
          stroke={palette.accent}
          strokeWidth="1"
        />
      </g>

      {renderGlyph()}
    </svg>
  );
};

export const StorySymbolArtwork: React.FC<StorySymbolArtworkProps> = ({
  story,
  alt,
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const src = story.imageUrl?.trim();
  const showImage = Boolean(src) && !imgFailed;

  return (
    <div
      className={`relative overflow-hidden bg-[#06291D] ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <GeometricSymbolSvg symbol={story.symbol} palette={story.palette} />
      )}
    </div>
  );
};
