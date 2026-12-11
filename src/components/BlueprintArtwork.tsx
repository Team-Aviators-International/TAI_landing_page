import React, { useState } from 'react';
import { AircraftMilestone } from '../data/taiData';

const SilhouetteVector: React.FC<{ type: AircraftMilestone['silhouette']; accent: string }> = ({
  type,
  accent,
}) => {
  switch (type) {
    case 'hexacopter':
      return (
        <g stroke="#F8FAFC" strokeWidth="1.4" fill="none">
          <circle cx="150" cy="145" r="24" fill={accent} fillOpacity="0.14" stroke={accent} />
          <polygon points="150,127 166,136 166,154 150,163 134,154 134,136" strokeWidth="1.6" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x2 = 150 + Math.cos(rad) * 76;
            const y2 = 145 + Math.sin(rad) * 76;
            return (
              <g key={deg}>
                <line x1={150 + Math.cos(rad) * 18} y1={145 + Math.sin(rad) * 18} x2={x2} y2={y2} strokeWidth="2.2" />
                <circle cx={x2} cy={y2} r="20" stroke={accent} strokeOpacity="0.6" strokeDasharray="4 3" />
                <circle cx={x2} cy={y2} r="5" fill={accent} />
              </g>
            );
          })}
        </g>
      );
    case 'tailsitter':
      return (
        <g stroke="#F8FAFC" strokeWidth="1.4" fill="none">
          <path d="M150 56 L192 162 L166 154 L150 185 L134 154 L108 162 Z" fill={accent} fillOpacity="0.12" />
          <line x1="150" y1="45" x2="150" y2="205" stroke={accent} strokeDasharray="3 4" />
          <circle cx="116" cy="126" r="14" stroke={accent} />
          <circle cx="184" cy="126" r="14" stroke={accent} />
          <path d="M100 126 L132 126 M168 126 L200 126" stroke="#F8FAFC" strokeWidth="2" />
          <path d="M128 212 Q150 198 172 212" stroke={accent} strokeOpacity="0.7" />
        </g>
      );
    case 'evtol':
      return (
        <g stroke="#F8FAFC" strokeWidth="1.4" fill="none">
          <ellipse cx="150" cy="145" rx="16" ry="52" fill={accent} fillOpacity="0.14" />
          <path d="M48 122 L252 122 L242 138 L58 138 Z" fill="#FFFFFF" fillOpacity="0.06" />
          <path d="M84 176 L216 176 L208 188 L92 188 Z" fill="#FFFFFF" fillOpacity="0.06" />
          {[
            [68, 122],
            [232, 122],
            [92, 180],
            [208, 180],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="22" stroke={accent} strokeDasharray="4 3" />
              <circle cx={cx} cy={cy} r="4" fill={accent} />
            </g>
          ))}
        </g>
      );
    case 'microclass':
    case 'cfdwing':
      return (
        <g stroke="#F8FAFC" strokeWidth="1.4" fill="none">
          <path d="M36 135 Q150 105 264 135 L254 156 Q150 134 46 156 Z" fill={accent} fillOpacity="0.15" />
          <line x1="150" y1="74" x2="150" y2="215" strokeWidth="2.4" />
          <path d="M124 202 L176 202 L170 214 L130 214 Z" />
          <ellipse cx="150" cy="74" rx="22" ry="4" stroke={accent} />
          <path d="M55 112 Q150 86 245 112" stroke={accent} strokeOpacity="0.65" strokeDasharray="4 3" />
          <path d="M62 174 Q150 156 238 174" stroke={accent} strokeOpacity="0.45" strokeDasharray="3 4" />
        </g>
      );
    case 'fpv':
    case 'quad':
    case 'dronetrix':
    default:
      return (
        <g stroke="#F8FAFC" strokeWidth="1.4" fill="none">
          <rect x="132" y="118" width="36" height="54" rx="8" fill={accent} fillOpacity="0.14" />
          {[
            [-58, -52],
            [58, -52],
            [-58, 52],
            [58, 52],
          ].map(([dx, dy], idx) => (
            <g key={idx}>
              <line x1={150} y1={145} x2={150 + dx} y2={145 + dy} strokeWidth="2.5" />
              <circle cx={150 + dx} cy={145 + dy} r="28" stroke={accent} strokeDasharray="5 3" />
              <circle cx={150 + dx} cy={145 + dy} r="6" fill={accent} />
            </g>
          ))}
          <circle cx="150" cy="145" r="8" stroke="#F8FAFC" />
        </g>
      );
  }
};

export const BlueprintVisual: React.FC<{ card: AircraftMilestone; showGridLabels?: boolean }> = ({
  card,
  showGridLabels = true,
}) => (
  <div className="relative w-full h-full bg-gradient-to-br from-[#131824] via-[#0F141E] to-[#1A2233] overflow-hidden select-none">
    {/* Technical blueprint grid */}
    <svg
      viewBox="0 0 300 320"
      className="w-full h-full"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={`grid-${card.id}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.7" />
        </pattern>
        <radialGradient id={`glow-${card.id}`} cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor={card.accent} stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0F141E" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="300" height="320" fill={`url(#grid-${card.id})`} />
      <rect width="300" height="320" fill={`url(#glow-${card.id})`} />
      {/* Crosshairs & registration marks */}
      <circle cx="150" cy="145" r="96" fill="none" stroke="rgba(255,255,255,0.09)" strokeDasharray="2 6" />
      <line x1="20" y1="145" x2="280" y2="145" stroke="rgba(255,255,255,0.07)" strokeDasharray="4 4" />
      <line x1="150" y1="25" x2="150" y2="275" stroke="rgba(255,255,255,0.07)" strokeDasharray="4 4" />
      <SilhouetteVector type={card.silhouette} accent={card.accent} />
      {showGridLabels && (
        <g fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8" fill="rgba(255,255,255,0.48)">
          <text x="16" y="24">{card.blueprintCode}</text>
          <text x="16" y="298">Scale 1:12 · VITC Hangar</text>
          <text x="234" y="24">{card.year}</text>
        </g>
      )}
    </svg>
  </div>
);

export const CardMedia: React.FC<{
  card: AircraftMilestone;
  className?: string;
  forceBlueprint?: boolean;
  fitMode?: 'cover-top' | 'contain';
}> = ({ card, className = 'w-full h-full', forceBlueprint = false, fitMode = 'cover-top' }) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const loading = loadedSrc !== card.image;

  if (failedSrc === card.image || forceBlueprint) {
    return (
      <div className={className}>
        <BlueprintVisual card={card} />
      </div>
    );
  }

  if (fitMode === 'contain') {
    return (
      <div className={`relative overflow-hidden bg-[#0B0D12] ${className}`}>
        {loading && <div className="absolute inset-0"><BlueprintVisual card={card} /></div>}
        {/* Ambient blurred background fill so landscape cinema frame has zero harsh sidebars */}
        <img
          src={card.image}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30 saturate-125"
        />
        <img
          src={card.image}
          alt={card.title}
          onLoad={() => setLoadedSrc(card.image)}
          onError={() => setFailedSrc(card.image)}
          className="relative z-10 w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#131824] ${className}`}>
      {loading && <div className="absolute inset-0"><BlueprintVisual card={card} /></div>}
      <img
        src={card.image}
        alt={card.title}
        loading="lazy"
        onLoad={() => setLoadedSrc(card.image)}
        onError={() => setFailedSrc(card.image)}
        className="relative w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[65%] bg-gradient-to-t from-[#12141B]/95 via-[#12141B]/60 to-transparent" />
    </div>
  );
};
