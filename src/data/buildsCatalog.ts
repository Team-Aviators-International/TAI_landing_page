import { assetUrl } from '../utils/assetUrl';

// Add a new object ('4', '5'...) for a brand-new aircraft/drone; add entries inside `photos` ('3a', '3b', '3c'...) to attach extra photos to the same build.

export type BuildNumber = '1' | '2' | '3' | (string & {});
export type BuildCategory = 'Drone' | 'Fixed-Wing' | 'VTOL';

export interface BuildPhoto {
  code: string;
  src: string;
  caption?: string;
}

export interface AircraftBuild {
  buildNumber: BuildNumber;
  name: string;
  year: string;
  category: BuildCategory;
  photos: BuildPhoto[];
  description: string;
  awards: string[];
}

export const BUILDS_CATALOG: AircraftBuild[] = [
  {
    buildNumber: '1',
    name: 'Build 01 — Autonomous Quad/Hex UAV',
    year: 'Year TBD',
    category: 'Drone',
    photos: [{ code: '1', src: assetUrl('images/builds/drone-1.jpeg') }],
    description: '',
    awards: [],
  },
  {
    buildNumber: '2',
    name: 'Build 02 — FPV Race / Payload UAV',
    year: 'Year TBD',
    category: 'Drone',
    photos: [{ code: '2', src: assetUrl('images/builds/drone-2.jpeg') }],
    description: '',
    awards: [],
  },
  {
    buildNumber: '3',
    name: 'Build 03 — Micro-Class Fixed-Wing Aircraft',
    year: 'Year TBD',
    category: 'Fixed-Wing',
    photos: [
      { code: '3a', src: assetUrl('images/builds/Plane-3a.jpeg') },
      { code: '3b', src: assetUrl('images/builds/Plane-3b.jpeg') },
    ],
    description: '',
    awards: [],
  },
];
