export interface CompetitionRecord {
  id: string;
  event: string;
  date: string;
  venue: string;
  category: string;
  result: string;
  crew: string[];
}

// Historical entries without a roster in the supplied archive use an empty crew list.
export const COMPETITION_RECORD: CompetitionRecord[] = [
  {
    id: 'ddc-12-2026',
    event: '12th Edition DDC — SAEINDIA',
    date: 'Oct 24–26, 2026',
    venue: 'Prathyusha Engineering College',
    category: 'Micro Class Fixed-Wing Aeromodelling',
    result: '3rd Place in Best Design Excellence Award (AIR 3)',
    crew: ['Debdip Karmakar', 'Syed Mohammed Shahid', 'Joanna Clare', 'V Balasubramanian', 'S Muhammad Rifayi', 'Bravima Billa', 'Akshat', 'Chinmaya Das', 'Parshva', 'Hamdan Kursheed'],
  },
  {
    id: 'ddc-11-2026',
    event: '11th Edition DDC — SAEINDIA',
    date: 'Feb 20–22, 2026',
    venue: 'KCG Engineering College',
    category: 'Micro Class Fixed-Wing Aeromodelling',
    result: '3rd Place Overall & 1st Place in Design Excellence',
    crew: ['R Ebenezer Paul', 'Akshat Ravi Prasad', 'Santhosh Kumar', 'Jay Krishna', 'Vidhyabharan T', 'Som Ramakrishnan', 'Adrija Das', 'Debdip Karmakar', 'Vedant V Sharma', 'Guha Saravanan D K'],
  },
  {
    id: 'iitm-boeing-2026',
    event: 'IITM Boeing Aeromodelling Competition 2026',
    date: 'Jan 3, 2026',
    venue: 'IIITDM Kancheepuram',
    category: 'Aeromodelling and Piloting',
    result: 'National Finalist / Participant',
    crew: ['Syed Mohammed Shahid', 'Vaishnavi Durga', 'Aryan Chaudery', 'Punit'],
  },
  {
    id: 'conscientia-dronetrix-2025',
    event: 'Conscientia — Dronetrix',
    date: 'Oct 18, 2025',
    venue: 'IIST — Thiruvananthapuram',
    category: 'LOS Drone Piloting Race',
    result: '4th Place (Runner)',
    crew: ['Lavesh Bhardwaj', 'Harjyot Singh', 'Gurudeep', 'Muhammad Fadi S', 'Aryaman Agrawal', 'S Muhammad Rifayi', 'V Balasubramanian', 'Kavish'],
  },
  {
    id: 'aerodominators-2025',
    event: 'Aerodominators 11.0 — GraVITas',
    date: 'Sep 27, 2025',
    venue: 'VIT Vellore',
    category: 'Aeromodeling and Piloting',
    result: 'AIR 2 in Total Weight Category',
    crew: ['Syed Mohammed Shahid', 'Padamati Kaushik', 'Ekta Gupta S', 'Naisha Arora', 'Vaishnavi Durga', 'Varnit Mishra', 'N Pranav', 'Aryan Chowdhury', 'Jay Krishna'],
  },
  {
    id: 'sae-ddc-2024',
    event: "SAE DDC'24 — Best Aerodynamics Analysis",
    date: 'Sep 2024',
    venue: 'National field',
    category: 'Micro-Class Fixed-Wing Aeromodelling',
    result: '1st Place in Best Aerodynamics Analysis and CFD Analysis',
    crew: [],
  },
  {
    id: 'technoxian-2024',
    event: 'Technoxian World Robotics Championship',
    date: 'Sep 2024',
    venue: 'Technoxian WRC',
    category: 'Drone Racing and Rescue / Payload Delivery',
    result: 'Dual National Finalists',
    crew: [],
  },
  {
    id: 'gkn-2023',
    event: 'GKN Sustainable Aviation Hackathon',
    date: 'Dec 2023',
    venue: 'GKN Aerospace',
    category: 'Sustainable e-VTOL',
    result: 'Runner-Up',
    crew: [],
  },
  {
    id: 'robozar-2021',
    event: 'Robozar DRONE+ — SLIET techFEST',
    date: 'Sep 2021',
    venue: 'SLIET',
    category: 'Autonomous Multirotor',
    result: '1st Place National Champions',
    crew: [],
  },
  {
    id: 'saeiss-2019',
    event: 'SAEISS Aero Design',
    date: 'Jul 2019',
    venue: 'SRM',
    category: 'Micro Class',
    result: '3rd Place — Best Innovation',
    crew: [],
  },
  {
    id: 'vit-day-2019',
    event: 'VIT University Day',
    date: '2019',
    venue: 'VIT Chennai',
    category: 'Special Recognition',
    result: 'Special Mention',
    crew: [],
  },
  {
    id: 'tata-uav-2018',
    event: 'TATA UAV Challenge',
    date: 'Mar 2018',
    venue: 'IIT Bombay',
    category: 'Autonomous UAV / Heavy Lift',
    result: '1st Place — National Champions',
    crew: [],
  },
];
