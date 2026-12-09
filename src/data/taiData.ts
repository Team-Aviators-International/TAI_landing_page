import { assetUrl } from '../utils/assetUrl';

export type DivisionId = 'Aerodynamics' | 'Avionics' | 'Management';

export interface AircraftMilestone {
  id: string;
  index: string;
  year: string;
  title: string;
  subtitle: string;
  badge: string;
  metric: string;
  venue: string;
  division: DivisionId;
  image: string;
  blueprintCode: string;
  silhouette: 'hexacopter' | 'microclass' | 'tailsitter' | 'evtol' | 'cfdwing' | 'fpv' | 'quad' | 'dronetrix';
  accent: string;
  summary: string;
  specs: { label: string; value: string }[];
  highlights: string[];
}

export interface DivisionInfo {
  id: DivisionId;
  code: string;
  tagline: string;
  tools: string;
  focus: string;
}

export interface DroneStageSpec {
  id: '3A' | '3B' | '3C' | '3D' | '3E';
  badge: string;
  title: string;
  subtitle?: string;
  tags?: string[];
  grid?: { label: string; value: string }[];
}

export interface AchievementBadge {
  id: string;
  rank: string;
  event: string;
  year: string;
  detail: string;
  accent: 'gold' | 'cyan' | 'silver';
}

export interface SponsorItem {
  name: string;
  tier: string;
  domain: string;
}

export interface AlumniItem {
  name: string;
  role: string;
  company: string;
  year: string;
}

export const DIVISIONS: DivisionInfo[] = [
  {
    id: 'Aerodynamics',
    code: '01 · Aero',
    tagline: 'Airfoil geometry, stability, structural CAD, and composite layups.',
    tools: 'SolidWorks · Altair HyperWorks · XFLR5 · CNC & Balsa Fabrication',
    focus: 'High-lift micro-class wings, VTOL transition airframes, and CFD pressure profiling.',
  },
  {
    id: 'Avionics',
    code: '02 · Avionics',
    tagline: 'Autopilot stacks, ROS perception, telemetry links, and propulsion.',
    tools: 'ArduPilot · PX4 · ROS · Computer Vision · Custom PDB & ESCs',
    focus: 'Autonomous terrain-following, RTK hover lock, LiDAR sensing, and motor-out failsafes.',
  },
  {
    id: 'Management',
    code: '03 · Management',
    tagline: 'Sponsorships, flight logistics, technical outreach, and media systems.',
    tools: 'Competition Ops · Partner Relations · Web & Brand · Documentation',
    focus: 'Turning workshop prototypes into funded, competition-ready national campaigns.',
  },
];

export const MILESTONE_CARDS: AircraftMilestone[] = [
  {
    id: 'orel-2018',
    index: '01',
    year: 'Mar 2018',
    title: 'OREL (2018)',
    subtitle: 'Autonomous Terrain-Following Hexacopter',
    badge: '1st Place · TATA UAV',
    metric: '20 kg Lift',
    venue: 'TATA UAV Challenge · IIT Bombay',
    division: 'Avionics',
    image: assetUrl('images/orel-2018.jpg'),
    blueprintCode: 'TAI-OREL-HX06',
    silhouette: 'hexacopter',
    accent: '#38BDF8',
    summary:
      'Team Aviators International’s maiden national triumph. Out of 65+ teams nationwide, our autonomous terrain-following hexacopter lifted 20 kg and captured 1st Place at IIT Bombay.',
    specs: [
      { label: 'Configuration', value: 'Heavy-Lift Hexacopter' },
      { label: 'Max Payload', value: '20 kg Autonomous Lift' },
      { label: 'Autopilot', value: 'Terrain-Following Stack' },
      { label: 'Fabrication', value: 'Magod Laser + Foxtech' },
    ],
    highlights: [
      '1st Place overall out of 65+ national finalists at IIT Bombay',
      'Maiden competition victory within 8 months of team founding',
      'Supported by TATA title sponsorship, Pepsi, Foxtech & Magod Laser',
    ],
  },
  {
    id: 'saeddc-2026',
    index: '02',
    year: 'Oct 2026',
    title: "SAEDDC'26 Podium",
    subtitle: 'AIR 3 Overall & 3rd in Design Excellence',
    badge: 'AIR 3 Overall',
    metric: '3rd / 64 Teams',
    venue: '17th SAEINDIA DDC · Microclass',
    division: 'Aerodynamics',
    image: assetUrl('images/saeddc-2026.jpg'),
    blueprintCode: 'TAI-SAE26-MC03',
    silhouette: 'microclass',
    accent: '#F59E0B',
    summary:
      'In the 17th SAEINDIA Micro Drone Development Challenge against 64 competing teams, TAI clinched AIR 3 Overall and 3rd Place in Best Design Excellence.',
    specs: [
      { label: 'National Rank', value: 'AIR 3 Overall (64 Teams)' },
      { label: 'Design Award', value: '3rd · Design Excellence' },
      { label: 'Class', value: 'Microclass Rapid-Deploy' },
      { label: 'Chapter', value: 'VIT Chennai · 2026–27' },
    ],
    highlights: [
      'Double 2026 SAE podium momentum following AIR 1 Design Excellence in March 2026',
      'Modular high-lift wing fabricated for rapid field assembly',
      'Verified structural efficiency under payload drop profiles',
    ],
  },
  {
    id: 'tailsitter-2022',
    index: '03',
    year: 'Feb 2022',
    title: 'Tailsitter VTOL',
    subtitle: 'Hybrid Forest-Fire Surveillance Aircraft',
    badge: 'Hybrid VTOL',
    metric: 'VTOL → Cruise',
    venue: 'TAI Autonomous Aerial Lab',
    division: 'Aerodynamics',
    image: assetUrl('images/tailsitter-2022.jpg'),
    blueprintCode: 'TAI-TS-VTOL22',
    silhouette: 'tailsitter',
    accent: '#FB923C',
    summary:
      'TAI’s first tailsitter VTOL transitions seamlessly from vertical hover takeoff into high-efficiency forward fixed-wing flight for low-cost forest-fire observation.',
    specs: [
      { label: 'Flight Regime', value: 'VTOL ↔ Fixed-Wing Cruise' },
      { label: 'Mission', value: 'Forest-Fire Observation' },
      { label: 'Efficiency', value: 'Low-Draw Winged Cruise' },
      { label: 'Architecture', value: 'Vector-Pitch Tailsitter' },
    ],
    highlights: [
      'Eliminates runway requirements while preserving fixed-wing endurance',
      'Engineered as a low-cost autonomous wildfire reconnaissance UAV',
      'Custom control-surface mixing across transition envelope',
    ],
  },
  {
    id: 'evtol-2023',
    index: '04',
    year: 'Dec 2023',
    title: 'Modular e-VTOL Air Taxi',
    subtitle: 'Twin-Wing Tilt-Rotor Quad-Plane',
    badge: 'Runner-Up · GKN',
    metric: 'N-1 Failsafe',
    venue: 'GKN Aerospace Sustainable Aviation',
    division: 'Avionics',
    image: assetUrl('images/evtol-2023.jpg'),
    blueprintCode: 'TAI-GKN-EV23',
    silhouette: 'evtol',
    accent: '#38BDF8',
    summary:
      'Designed and demonstrated a scaled-down modular tilt-rotor quad-plane capable of surviving single-motor failure by reconfiguring dynamically into tricopter control.',
    specs: [
      { label: 'Airframe', value: 'Twin-Wing Tilt-Rotor' },
      { label: 'Redundancy', value: 'Single-Motor-Failure Safe' },
      { label: 'Fallback Mode', value: 'Tricopter Recovery Mix' },
      { label: 'Result', value: 'GKN Hackathon Runner-Up' },
    ],
    highlights: [
      'Modular quick-swap pods designed for urban sustainable air mobility',
      'Live flight demonstration of fault-tolerant motor-out control',
      'Runner-Up at GKN Aerospace India Sustainable Aviation Challenge',
    ],
  },
  {
    id: 'microclass-2024',
    index: '05',
    year: 'Sep 2024',
    title: 'SAE Micro-Class',
    subtitle: 'Best Aerodynamics Analysis & 1st in CFD',
    badge: '1st Aerodynamics',
    metric: '1st / 52 Teams',
    venue: "SAE DDC'24 · National Field",
    division: 'Aerodynamics',
    image: assetUrl('images/microclass-2024.jpg'),
    blueprintCode: 'TAI-SAE24-CFD1',
    silhouette: 'cfdwing',
    accent: '#34D399',
    summary:
      'Among 52 national teams at SAE DDC’24, TAI’s micro-class aircraft earned 1st Place for Best Aerodynamics Analysis and 1st in CFD Analysis.',
    specs: [
      { label: 'CFD Rank', value: '1st / 52 Teams (SAE DDC’24)' },
      { label: 'Solver Suite', value: 'Altair HyperWorks + SolidWorks' },
      { label: 'Structure', value: 'Carbon Spar + Balsa Rib' },
      { label: 'Payload Ratio', value: 'High Lift-to-Empty Ratio' },
    ],
    highlights: [
      'Ranked #1 in Aerodynamics & CFD Analysis among 52 entries',
      'High-camber airfoil optimized for slow-speed heavy payload lift',
      'Validated vortex shedding & wingtip drag in Altair CFD',
    ],
  },
  {
    id: 'technoxian-2024',
    index: '06',
    year: 'Sep 2024',
    title: 'FPV Race & Payload Drones',
    subtitle: 'Dual National Finalists at Technoxian WRC',
    badge: 'Dual Finalists',
    metric: '2 Events',
    venue: 'Technoxian World Robotics Championship',
    division: 'Avionics',
    image: assetUrl('images/technoxian-2024.jpg'),
    blueprintCode: 'TAI-TX24-FPV',
    silhouette: 'fpv',
    accent: '#A78BFA',
    summary:
      'Qualified simultaneously as Dual National Finalists in both high-speed Drone Racing and the precision Rescue & Payload Delivery Drone Challenge.',
    specs: [
      { label: 'Racing Class', value: 'Custom 5" FPV Interceptor' },
      { label: 'Rescue Class', value: 'Precision Payload Dropper' },
      { label: 'Telemetry', value: 'Low-Latency RF + Digital OSD' },
      { label: 'Result', value: 'Dual WRC National Finalists' },
    ],
    highlights: [
      'Custom-tuned PID loops for razor-sharp gate cornering',
      'Precision servo payload release calibrated for rescue zones',
      'Also selected for Robofest 4.0 Ideation cohort',
    ],
  },
  {
    id: 'robozar-2021',
    index: '07',
    year: 'Sep 2021',
    title: 'Robozar DRONE+',
    subtitle: 'National Champions at SLIET techFEST’21',
    badge: '1st Champions',
    metric: '1st Place',
    venue: "SLIET techFEST'21 · National",
    division: 'Avionics',
    image: assetUrl('images/robozar-2021.jpg'),
    blueprintCode: 'TAI-RBZ21-01',
    silhouette: 'quad',
    accent: '#F59E0B',
    summary:
      'Swept 1st Place in Robozar DRONE+ during SLIET techFEST’21 with a custom-engineered multirotor optimized for payload agility and mission accuracy.',
    specs: [
      { label: 'Podium', value: '1st Place National Champions' },
      { label: 'CAD & FEA', value: 'SolidWorks + Altair' },
      { label: 'Propulsion', value: 'APC Props + High-KV Motors' },
      { label: 'Year', value: 'September 2021' },
    ],
    highlights: [
      'Built & simulated remotely during 2021 pandemic engineering cycle',
      'Backed by official CAD/CFD sponsors SolidWorks and Altair',
      'Launched AviaTHON’21 and aerospace mentorship series',
    ],
  },
  {
    id: 'iist-2025',
    index: '08',
    year: '2019 – 2025',
    title: 'IIST Dronetrix & SAEISS',
    subtitle: '4th Place IIST ’25 & 3rd Innovation SAEISS ’19',
    badge: '4th IIST · 3rd SAEISS',
    metric: 'Multi-Era',
    venue: 'IIST Trivandrum · SAEISS SRM',
    division: 'Management',
    image: assetUrl('images/iist-2025.jpg'),
    blueprintCode: 'TAI-LEG-1925',
    silhouette: 'dronetrix',
    accent: '#38BDF8',
    summary:
      'Spanning generations of VIT Chennai aviators: 4th Place at IIST Conscientia Dronetrix 2025 and 3rd in Best Innovation Award (Micro Class) at SAEISS 2019.',
    specs: [
      { label: 'IIST 2025', value: '4th Place · Dronetrix' },
      { label: 'SAEISS 2019', value: '3rd · Best Innovation Micro' },
      { label: 'Crew Size', value: '8-Member Flight Ops Squad' },
      { label: 'Continuity', value: 'Est. 2017 → Present' },
    ],
    highlights: [
      'Consistent top-tier finishes across multirotor and fixed-wing tracks',
      'Showcased fleet at VIT Chennai Special Teams Expo (TechnoVIT ’25)',
      'Cross-cohort engineering handoff preserving flight test telemetry',
    ],
  },
];

export const DRONE_STAGES: DroneStageSpec[] = [
  {
    id: '3A',
    badge: 'Aerial Robotics Division',
    title: 'One Airframe, Zero Limits. Built at VITC.',
    subtitle:
      'Carbon-composite monocoque geometry paired with high-thrust brushless propulsion and autonomous onboard navigation.',
    tags: ['Autonomous UAV', 'LiDAR & ROS', '20 kg Max Lift'],
  },
  {
    id: '3B',
    badge: 'Vision & Onboard AI',
    title: 'Autonomous Vision. Every Frame, Telemetry.',
    grid: [
      { label: 'Autopilot', value: 'ArduPilot / PX4' },
      { label: 'Middleware', value: 'ROS / Computer Vision' },
      { label: 'Payload', value: 'Optical & Thermal' },
      { label: 'Telemetry', value: '2.4 GHz Long-Range' },
      { label: 'Navigation', value: 'RTK GPS + Optical Flow' },
      { label: 'Stabilization', value: '3-Axis Brushless' },
    ],
  },
  {
    id: '3C',
    badge: 'Terrain-Following Sensing',
    title: 'It Reads The Ground Before It Touches.',
    grid: [
      { label: 'Downward Vision', value: 'Stereo Optical Flow' },
      { label: 'Rangefinder', value: 'ToF LiDAR / Sonar' },
      { label: 'Hover Accuracy', value: '±0.1 m RTK' },
      { label: 'Terrain Map', value: 'Real-Time Elevation' },
      { label: 'Failsafe', value: 'Motor-Out Recovery' },
      { label: 'Mission', value: 'Autonomous Waypoint RTL' },
    ],
  },
  {
    id: '3D',
    badge: 'Inside the Assembly',
    title: 'Every Part. A Purpose.',
    grid: [
      { label: 'Airframe', value: 'Carbon Fiber & Composites' },
      { label: 'Propulsion', value: 'Brushless + APC Props' },
      { label: 'Design', value: 'SolidWorks & Altair CFD' },
      { label: 'Fabrication', value: 'CNC, Laser & 3D Print' },
      { label: 'Electronics', value: 'Custom PDB & ESCs' },
      { label: 'Lift Record', value: '20 kg (OREL Hexacopter)' },
    ],
  },
  {
    id: '3E',
    badge: 'Flight Readiness Check',
    title: 'All Together. Ready for Takeoff.',
    subtitle: 'All subsystems locked, telemetry calibrated, and flight stack armed for mission departure.',
  },
];

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: 'air3',
    rank: 'AIR 3',
    event: 'SAE DDC Microclass Overall & 3rd Design Excellence',
    year: 'Oct 2026',
    detail: 'Top 3 out of 64 national engineering teams',
    accent: 'gold',
  },
  {
    id: 'tata',
    rank: '1st Place',
    event: 'TATA UAV Challenge · IIT Bombay (OREL)',
    year: 'Mar 2018',
    detail: '20 kg autonomous hexacopter · 65+ teams defeated',
    accent: 'gold',
  },
  {
    id: 'cfd',
    rank: '1st Aero',
    event: "SAE DDC'24 Best Aerodynamics & CFD Analysis",
    year: 'Sep 2024',
    detail: '1st among 52 competing university teams',
    accent: 'cyan',
  },
  {
    id: 'robozar',
    rank: '1st Place',
    event: "Robozar DRONE+ · SLIET techFEST'21",
    year: 'Sep 2021',
    detail: 'National autonomous multirotor champions',
    accent: 'gold',
  },
  {
    id: 'gkn',
    rank: 'Runner-Up',
    event: 'GKN Aerospace Sustainable Aviation Hackathon',
    year: 'Dec 2023',
    detail: 'Modular tilt-rotor e-VTOL with motor-out recovery',
    accent: 'cyan',
  },
  {
    id: 'saeiss',
    rank: '3rd Innovation',
    event: 'SAEISS Aero Design · Best Innovation (Micro)',
    year: 'Jul 2019',
    detail: '4th Place IIST Dronetrix Nov 2025',
    accent: 'silver',
  },
];

export const SPONSORS: SponsorItem[] = [
  { name: 'TATA', tier: 'Title Sponsor', domain: 'Maiden OREL Campaign' },
  { name: 'SOLIDWORKS', tier: 'Official CAD Partner', domain: 'Structural Airframes' },
  { name: 'ALTAIR', tier: 'Official CFD Partner', domain: 'HyperWorks Flow & FEA' },
  { name: 'GKN Aerospace', tier: 'Challenge Partner', domain: 'Sustainable e-VTOL' },
  { name: 'PepsiCo', tier: 'Team Co-Sponsor', domain: 'Campus & Flight Ops' },
  { name: 'APC Propellers', tier: 'Propulsion Partner', domain: 'High-Thrust Blades' },
  { name: 'Foxtech', tier: 'Powertrain Partner', domain: 'Heavy-Lift Motors' },
  { name: 'Magod Laser', tier: 'Fabrication Partner', domain: 'Precision Laser Cut' },
  { name: 'Pebble Sierra', tier: 'Skill Partner', domain: 'Engineering Training' },
];

export const ALUMNI_LAUNCHPAD: AlumniItem[] = [
  { name: 'Ankur Pandey', role: 'Founder & Electrical Head', company: 'KPIT Technologies', year: '2017–18' },
  { name: 'Vineet Paulson', role: 'Team Founder', company: 'ZS Associates', year: '2017–18' },
  { name: 'Yash Verma', role: 'Ex-Captain', company: 'Amazon · TCS Digital', year: '2018–19' },
  { name: 'Nishant Kulkarni', role: 'Flight Dynamics', company: 'TATA Technologies', year: '2018–19' },
  { name: 'Syed Sameer Akhtar', role: 'Aerodynamics HOD', company: 'Escorts Ltd', year: '2017–18' },
  { name: 'Sakshi Singh', role: 'Wireless Systems', company: 'Boston Consulting Group', year: '2018–19' },
  { name: 'Geetanjli Khatter', role: 'Web & Management', company: 'Bank of America', year: '2017–18' },
  { name: 'Harshita Paturi', role: 'Wireless Systems', company: 'KPIT Technologies', year: '2018–19' },
  { name: 'Ashwin Sreejith', role: 'Wireless Systems', company: 'Wipro Turbo', year: '2018–19' },
  { name: 'Rahul Agarwal', role: 'Management Head', company: 'DXC Technologies', year: '2018–19' },
];
