import React from 'react';

export interface PixelIconDef {
  id: string;
  label: string;
  rects: [number, number, number?, number?][];
  accentRects?: [number, number, number?, number?][];
}

/**
 * 7 crisp geometric pixel-art aerospace icons (8x8 / 9x9 grid) for the Act I assembling headline.
 */
export const PIXEL_AERO_ICONS: PixelIconDef[] = [
  {
    id: 'airfoil',
    label: 'Wing Airfoil',
    rects: [
      [1, 4], [2, 3], [3, 2], [4, 2], [5, 2], [6, 3], [7, 4],
      [1, 5], [2, 5], [3, 5], [4, 5], [5, 5], [6, 5], [7, 5],
    ],
    accentRects: [[0, 4], [8, 4]],
  },
  {
    id: 'propeller',
    label: 'Propeller',
    rects: [
      [3, 0], [4, 0], [4, 1], [4, 2], [4, 3],
      [4, 5], [4, 6], [4, 7], [5, 7], [4, 8],
      [0, 4], [1, 4], [2, 4], [6, 4], [7, 4], [8, 4],
    ],
    accentRects: [[3, 4], [4, 4], [5, 4]],
  },
  {
    id: 'quadcopter',
    label: 'Quadcopter',
    rects: [
      [0, 1], [2, 1], [6, 1], [8, 1],
      [1, 2], [7, 2], [2, 3], [6, 3],
      [3, 4], [4, 4], [5, 4],
      [2, 5], [6, 5], [1, 6], [7, 6],
      [0, 7], [2, 7], [6, 7], [8, 7],
    ],
    accentRects: [[4, 3], [4, 5]],
  },
  {
    id: 'mach-cone',
    label: 'Mach Cone',
    rects: [
      [7, 4], [6, 3], [6, 4], [6, 5],
      [5, 2], [5, 4], [5, 6],
      [3, 1], [4, 1], [3, 7], [4, 7],
      [1, 0], [2, 0], [1, 8], [2, 8],
      [3, 4], [4, 4],
    ],
    accentRects: [[8, 4], [2, 4]],
  },
  {
    id: 'waypoint',
    label: 'GPS Waypoint',
    rects: [
      [3, 0], [4, 0], [5, 0],
      [2, 1], [6, 1], [2, 2], [6, 2],
      [2, 3], [6, 3], [3, 4], [5, 4],
      [4, 5], [4, 6], [3, 7], [5, 7],
    ],
    accentRects: [[4, 2]],
  },
  {
    id: 'compass',
    label: 'Flight Compass',
    rects: [
      [3, 0], [4, 0], [5, 0],
      [1, 1], [7, 1], [0, 3], [0, 4], [0, 5],
      [8, 3], [8, 4], [8, 5], [1, 7], [7, 7],
      [3, 8], [4, 8], [5, 8],
      [4, 2], [4, 3], [3, 5], [4, 6],
    ],
    accentRects: [[5, 3], [4, 4]],
  },
  {
    id: 'trophy',
    label: 'National Trophy',
    rects: [
      [2, 0], [3, 0], [4, 0], [5, 0], [6, 0],
      [1, 1], [2, 1], [6, 1], [7, 1],
      [1, 2], [2, 2], [6, 2], [7, 2],
      [2, 3], [3, 3], [4, 3], [5, 3], [6, 3],
      [3, 4], [4, 4], [5, 4], [4, 5], [4, 6],
      [2, 7], [3, 7], [4, 7], [5, 7], [6, 7],
    ],
    accentRects: [[4, 1], [4, 2]],
  },
];

export const PixelAeroIcon: React.FC<{
  icon: PixelIconDef;
  className?: string;
  inkColor?: string;
  accentColor?: string;
}> = ({
  icon,
  className = 'w-7 h-7',
  inkColor = '#1F2430',
  accentColor = '#38BDF8',
}) => (
  <svg
    viewBox="0 0 9 9"
    className={className}
    shapeRendering="crispEdges"
    aria-label={icon.label}
  >
    {icon.rects.map(([x, y, w = 1, h = 1], idx) => (
      <rect key={`r-${idx}`} x={x} y={y} width={w} height={h} fill={inkColor} />
    ))}
    {icon.accentRects?.map(([x, y, w = 1, h = 1], idx) => (
      <rect key={`a-${idx}`} x={x} y={y} width={w} height={h} fill={accentColor} />
    ))}
  </svg>
);

export const BalsaGliderSvg: React.FC<{ className?: string }> = ({
  className = 'w-28 h-16',
}) => (
  <svg
    viewBox="0 0 140 72"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Subtle balsa wing & fuselage silhouette */}
    <path
      d="M12 42 L126 24 L132 26 L104 34 L20 47 Z"
      fill="#D7BA95"
      stroke="#1F2430"
      strokeWidth="1.5"
    />
    {/* Swept main balsa wing */}
    <path
      d="M44 38 L86 8 L96 10 L74 34 Z"
      fill="#EAD4B4"
      stroke="#1F2430"
      strokeWidth="1.5"
    />
    <path
      d="M52 40 L96 58 L104 54 L76 36 Z"
      fill="#C9A87D"
      stroke="#1F2430"
      strokeWidth="1.5"
    />
    {/* Tail fin */}
    <path
      d="M16 42 L6 25 L16 25 L26 40 Z"
      fill="#38BDF8"
      fillOpacity="0.85"
      stroke="#1F2430"
      strokeWidth="1.4"
    />
    {/* Contrail dash */}
    <path
      d="M0 44 L10 43"
      stroke="#38BDF8"
      strokeWidth="1.5"
      strokeDasharray="3 3"
    />
  </svg>
);
