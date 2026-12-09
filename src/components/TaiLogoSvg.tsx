import React, { useState } from 'react';
import { assetUrl } from '../utils/assetUrl';

interface TaiLogoSvgProps {
  className?: string;
  color?: string;
}

/**
 * Crisp inline SVG Winged-A monogram traced from TAI's official VIT Chennai crest.
 */
export const TaiLogoSvg: React.FC<TaiLogoSvgProps> = ({
  className = 'w-10 h-6',
  color = 'currentColor',
}) => (
  <svg
    viewBox="0 0 120 62"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="Team Aviators International Winged-A Logo"
  >
    {/* Left swept A pillar + crossbar + negative space */}
    <path
      d="M4 56 L47 8 L53 8 L53 33 C49 36 47 38 45 41 L45 22 L28 38 L44 38 C42 40 40 42 38 44 L22 44 L11 56 Z"
      fill={color}
    />
    {/* Lower left inner bar */}
    <path d="M46 39 L52 34 L52 56 L46 56 Z" fill={color} />
    {/* Right upper-to-mid I pillar */}
    <path d="M58 8 L65 8 L65 30 C62 32 60 34 58 37 Z" fill={color} />
    {/* Lower right inner bar */}
    <path d="M58 39 L65 34 L65 56 L58 56 Z" fill={color} />
    {/* Sweeping feathered wing */}
    <path
      d="M68 6 C81 12 91 34 106 39 C112 41 116 42 117 44 C112 45 103 44 97 46 C89 49 81 55 72 60 C77 54 81 48 85 44 C78 32 75 18 68 6 Z"
      fill={color}
    />
    {/* Secondary lower wingfeather accent */}
    <path
      d="M71 58 C80 51 88 47 96 44 L89 43 C82 47 76 52 71 58 Z"
      fill={color}
      opacity="0.72"
    />
  </svg>
);

interface TaiLogoMarkProps {
  className?: string;
  isDark?: boolean;
}

/**
 * Loads /images/tai-logo.png with seamless fallback to inline SVG Winged-A monogram.
 */
export const TaiLogoMark: React.FC<TaiLogoMarkProps> = ({
  className = 'h-7 w-auto',
  isDark = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <TaiLogoSvg
        className={className}
        color={isDark ? '#F5F5F7' : '#1F2430'}
      />
    );
  }

  return (
    <img
      src={assetUrl('images/tai-logo.png')}
      alt="Team Aviators International"
      onError={() => setImgFailed(true)}
      className={`${className} object-contain transition-all duration-300 ${
        isDark ? 'brightness-0 invert' : ''
      }`}
    />
  );
};
