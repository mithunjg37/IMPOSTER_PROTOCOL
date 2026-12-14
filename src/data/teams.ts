import type { SuitColor, Team, ZoneId } from '../types/game';

const SUIT_PALETTE: SuitColor[] = [
  'cyan',
  'crimson',
  'violet',
  'amber',
  'emerald',
  'cobalt',
  'coral',
  'silver',
  'teal',
  'indigo',
  'lime',
  'rose',
];

interface RawTeamSeed {
  id: string;
  name: string;
  zoneId: ZoneId;
  m1: [string, string];
  m2: [string, string];
  initialScore: number;
  initialTasks: number;
}

const RAW_TEAMS: RawTeamSeed[] = [
  // ZONE 1: AEGIS ORBITAL STATION (12 teams = 24 participants)
  { id: 'AEG-01', name: 'Solaris Vanguard', zoneId: 'zone-aegis', m1: ['Aarav Nair', 'SOL-1A'], m2: ['Diya Kulkarni', 'SOL-1B'], initialScore: 600, initialTasks: 2 },
  { id: 'AEG-02', name: 'Orbital Echo', zoneId: 'zone-aegis', m1: ['Rohan Mehta', 'ORB-2A'], m2: ['Sneha Verma', 'ORB-2B'], initialScore: 450, initialTasks: 1 },
  { id: 'AEG-03', name: 'Photon Drift', zoneId: 'zone-aegis', m1: ['Kabir Rao', 'PHO-3A'], m2: ['Ananya Iyer', 'PHO-3B'], initialScore: 300, initialTasks: 1 },
  { id: 'AEG-04', name: 'ZeroG Phantoms', zoneId: 'zone-aegis', m1: ['Vikram Joshi', 'ZGP-4A'], m2: ['Meera Krishnan', 'ZGP-4B'], initialScore: 450, initialTasks: 0 },
  { id: 'AEG-05', name: 'Telemetry Wolves', zoneId: 'zone-aegis', m1: ['Siddharth Das', 'TWV-5A'], m2: ['Riya Menon', 'TWV-5B'], initialScore: 300, initialTasks: 1 },
  { id: 'AEG-06', name: 'Vector Nine', zoneId: 'zone-aegis', m1: ['Arjun Kapoor', 'VCN-6A'], m2: ['Tara Bhatia', 'VCN-6B'], initialScore: 150, initialTasks: 0 },
  { id: 'AEG-07', name: 'Cryo Sentinels', zoneId: 'zone-aegis', m1: ['Nikhil Sharma', 'CRY-7A'], m2: ['Pooja Deshmukh', 'CRY-7B'], initialScore: 550, initialTasks: 2 },
  { id: 'AEG-08', name: 'Aegis Lancers', zoneId: 'zone-aegis', m1: ['Karan Malhotra', 'AGL-8A'], m2: ['Ishita Roy', 'AGL-8B'], initialScore: 250, initialTasks: 1 },
  { id: 'AEG-09', name: 'Starlight Relay', zoneId: 'zone-aegis', m1: ['Devansh Gupta', 'STR-9A'], m2: ['Naina Patel', 'STR-9B'], initialScore: 350, initialTasks: 1 },
  { id: 'AEG-10', name: 'Ion Breakers', zoneId: 'zone-aegis', m1: ['Pranav Sinha', 'ION-10A'], m2: ['Kavya Reddy', 'ION-10B'], initialScore: 200, initialTasks: 0 },
  { id: 'AEG-11', name: 'Apogee Unit', zoneId: 'zone-aegis', m1: ['Harsh Vardhan', 'APG-11A'], m2: ['Zoya Khan', 'APG-11B'], initialScore: 400, initialTasks: 1 },
  { id: 'AEG-12', name: 'Halo Protocol', zoneId: 'zone-aegis', m1: ['Tanishq Bose', 'HLO-12A'], m2: ['Aditi Sengupta', 'HLO-12B'], initialScore: 150, initialTasks: 0 },

  // ZONE 2: NYX ASTEROID FOUNDRY (12 teams = 24 participants)
  { id: 'NYX-01', name: 'Basalt Forge', zoneId: 'zone-nyx', m1: ['Vivaan Kapoor', 'BSL-1A'], m2: ['Shruti Saxena', 'BSL-1B'], initialScore: 550, initialTasks: 2 },
  { id: 'NYX-02', name: 'Magma Pulse', zoneId: 'zone-nyx', m1: ['Aditya Chawla', 'MAG-2A'], m2: ['Neha Tiwari', 'MAG-2B'], initialScore: 400, initialTasks: 1 },
  { id: 'NYX-03', name: 'Tungsten Crew', zoneId: 'zone-nyx', m1: ['Yash Bansal', 'TNG-3A'], m2: ['Simran Kaur', 'TNG-3B'], initialScore: 300, initialTasks: 1 },
  { id: 'NYX-04', name: 'Cobalt Raiders', zoneId: 'zone-nyx', m1: ['Reyansh Pillai', 'CBL-4A'], m2: ['Aisha Fernandes', 'CBL-4B'], initialScore: 500, initialTasks: 0 },
  { id: 'NYX-05', name: 'Seismic Shift', zoneId: 'zone-nyx', m1: ['Kunal Choudhary', 'SMS-5A'], m2: ['Divya Hegde', 'SMS-5B'], initialScore: 350, initialTasks: 1 },
  { id: 'NYX-06', name: 'Crater Sparks', zoneId: 'zone-nyx', m1: ['Manav Gokhale', 'CRT-6A'], m2: ['Esha Nambiar', 'CRT-6B'], initialScore: 250, initialTasks: 1 },
  { id: 'NYX-07', name: 'Isotope Blades', zoneId: 'zone-nyx', m1: ['Dhruv Kaul', 'ISO-7A'], m2: ['Sana Merchant', 'ISO-7B'], initialScore: 450, initialTasks: 1 },
  { id: 'NYX-08', name: 'Pyrite Syndicate', zoneId: 'zone-nyx', m1: ['Omkar Kulkarni', 'PYR-8A'], m2: ['Mitali Joshi', 'PYR-8B'], initialScore: 200, initialTasks: 0 },
  { id: 'NYX-09', name: 'DeepCore Guild', zoneId: 'zone-nyx', m1: ['Samarth Shetty', 'DCG-9A'], m2: ['Lavanya Rao', 'DCG-9B'], initialScore: 300, initialTasks: 1 },
  { id: 'NYX-10', name: 'Obsidian Drill', zoneId: 'zone-nyx', m1: ['Tushar Agarwal', 'OBS-10A'], m2: ['Kritika Jain', 'OBS-10B'], initialScore: 150, initialTasks: 0 },
  { id: 'NYX-11', name: 'Furnace Watch', zoneId: 'zone-nyx', m1: ['Rishi Malhotra', 'FNC-11A'], m2: ['Bhavya Vyas', 'FNC-11B'], initialScore: 350, initialTasks: 1 },
  { id: 'NYX-12', name: 'Slag Runners', zoneId: 'zone-nyx', m1: ['Parth Deshpande', 'SLG-12A'], m2: ['Niharika Sen', 'SLG-12B'], initialScore: 250, initialTasks: 1 },

  // ZONE 3: KESTREL BIO-DOME (12 teams = 24 participants)
  { id: 'KES-01', name: 'Verdant Signal', zoneId: 'zone-kestrel', m1: ['Ishaan Chatterjee', 'VRD-1A'], m2: ['Maya Subramanian', 'VRD-1B'], initialScore: 650, initialTasks: 2 },
  { id: 'KES-02', name: 'Spore Matrix', zoneId: 'zone-kestrel', m1: ['Shaurya Sethi', 'SPR-2A'], m2: ['Anjali Menon', 'SPR-2B'], initialScore: 450, initialTasks: 1 },
  { id: 'KES-03', name: 'Chloro Kinetics', zoneId: 'zone-kestrel', m1: ['Varun Krishnan', 'CHL-3A'], m2: ['Radhika Nair', 'CHL-3B'], initialScore: 300, initialTasks: 1 },
  { id: 'KES-04', name: 'Mycelium Shadow', zoneId: 'zone-kestrel', m1: ['Surya Prakash', 'MYC-4A'], m2: ['Tanvi Kulkarni', 'MYC-4B'], initialScore: 450, initialTasks: 0 },
  { id: 'KES-05', name: 'Canopy Wardens', zoneId: 'zone-kestrel', m1: ['Gautam Bhardwaj', 'CNP-5A'], m2: ['Ira Deshmukh', 'CNP-5B'], initialScore: 350, initialTasks: 1 },
  { id: 'KES-06', name: 'Helix Flora', zoneId: 'zone-kestrel', m1: ['Lakshay Arora', 'HLF-6A'], m2: ['Nandini Pillai', 'HLF-6B'], initialScore: 250, initialTasks: 1 },
  { id: 'KES-07', name: 'Pollen Cipher', zoneId: 'zone-kestrel', m1: ['Nitin Rao', 'PLC-7A'], m2: ['Sakshi Verma', 'PLC-7B'], initialScore: 400, initialTasks: 1 },
  { id: 'KES-08', name: 'Terra Link', zoneId: 'zone-kestrel', m1: ['Raghavendra Iyer', 'TRL-8A'], m2: ['Palak Kapoor', 'TRL-8B'], initialScore: 200, initialTasks: 0 },
  { id: 'KES-09', name: 'BioSynth Nine', zoneId: 'zone-kestrel', m1: ['Chirag Solanki', 'BSN-9A'], m2: ['Jhanvi Shah', 'BSN-9B'], initialScore: 300, initialTasks: 1 },
  { id: 'KES-10', name: 'Oxygen Grid', zoneId: 'zone-kestrel', m1: ['Akash Deep', 'OXY-10A'], m2: ['Pari Mishra', 'OXY-10B'], initialScore: 350, initialTasks: 1 },
  { id: 'KES-11', name: 'Xylem Drift', zoneId: 'zone-kestrel', m1: ['Vedant Kulkarni', 'XYL-11A'], m2: ['Samiksha Roy', 'XYL-11B'], initialScore: 150, initialTasks: 0 },
  { id: 'KES-12', name: 'Terrarium Apex', zoneId: 'zone-kestrel', m1: ['Mohit Bhatia', 'TRX-12A'], m2: ['Shreya Ghosh', 'TRX-12B'], initialScore: 250, initialTasks: 1 },

  // ZONE 4: VESPER QUANTUM RELAY (12 teams = 24 participants)
  { id: 'VES-01', name: 'Tachyon Seekers', zoneId: 'zone-vesper', m1: ['Arnav Mukherjee', 'TAC-1A'], m2: ['Kriti Sharma', 'TAC-1B'], initialScore: 550, initialTasks: 2 },
  { id: 'VES-02', name: 'Qubit Legion', zoneId: 'zone-vesper', m1: ['Sanket Kulkarni', 'QUB-2A'], m2: ['Roshni Nair', 'QUB-2B'], initialScore: 400, initialTasks: 1 },
  { id: 'VES-03', name: 'Singularity Core', zoneId: 'zone-vesper', m1: ['Pratik Deshmukh', 'SNG-3A'], m2: ['Alisha Bose', 'SNG-3B'], initialScore: 350, initialTasks: 1 },
  { id: 'VES-04', name: 'Event Horizon', zoneId: 'zone-vesper', m1: ['Keshav Iyer', 'EVH-4A'], m2: ['Urvi Malhotra', 'EVH-4B'], initialScore: 500, initialTasks: 0 },
  { id: 'VES-05', name: 'Photon Entangled', zoneId: 'zone-vesper', m1: ['Anirudh Rao', 'PHE-5A'], m2: ['Charvi Jain', 'PHE-5B'], initialScore: 300, initialTasks: 1 },
  { id: 'VES-06', name: 'Parsec Guild', zoneId: 'zone-vesper', m1: ['Hemant Joshi', 'PRS-6A'], m2: ['Swati Menon', 'PRS-6B'], initialScore: 200, initialTasks: 0 },
  { id: 'VES-07', name: 'Vesper Wave', zoneId: 'zone-vesper', m1: ['Darshan Patel', 'VSW-7A'], m2: ['Meghna Reddy', 'VSW-7B'], initialScore: 450, initialTasks: 1 },
  { id: 'VES-08', name: 'Nova Lattice', zoneId: 'zone-vesper', m1: ['Rajeev Gupta', 'NVL-8A'], m2: ['Tanya Chopra', 'NVL-8B'], initialScore: 250, initialTasks: 1 },
  { id: 'VES-09', name: 'DarkFlux', zoneId: 'zone-vesper', m1: ['Shubham Tiwari', 'DKF-9A'], m2: ['Gauri Kulkarni', 'DKF-9B'], initialScore: 350, initialTasks: 1 },
  { id: 'VES-10', name: 'Boson Drift', zoneId: 'zone-vesper', m1: ['Ujjwal Verma', 'BSN-10A'], m2: ['Nidhi Bhat', 'BSN-10B'], initialScore: 150, initialTasks: 0 },
  { id: 'VES-11', name: 'Quasar Beacon', zoneId: 'zone-vesper', m1: ['Naman Kapoor', 'QSR-11A'], m2: ['Suhani Das', 'QSR-11B'], initialScore: 300, initialTasks: 1 },
  { id: 'VES-12', name: 'Lorentz Shift', zoneId: 'zone-vesper', m1: ['Kartik Sinha', 'LRZ-12A'], m2: ['Ishani Ghosh', 'LRZ-12B'], initialScore: 200, initialTasks: 0 },

  // ZONE 5: HELIX SUB-ICE BUNKER (12 teams = 24 participants)
  { id: 'HEL-01', name: 'Glacier Cipher', zoneId: 'zone-helix', m1: ['Atharv Deshpande', 'GLC-1A'], m2: ['Vanshika Joshi', 'GLC-1B'], initialScore: 500, initialTasks: 2 },
  { id: 'HEL-02', name: 'Abyssal Ping', zoneId: 'zone-helix', m1: ['Mayank Saxena', 'ABY-2A'], m2: ['Ritika Sharma', 'ABY-2B'], initialScore: 400, initialTasks: 1 },
  { id: 'HEL-03', name: 'Cryo Trench', zoneId: 'zone-helix', m1: ['Tejas Kulkarni', 'CRT-3A'], m2: ['Shalini Iyer', 'CRT-3B'], initialScore: 300, initialTasks: 1 },
  { id: 'HEL-04', name: 'SubZero Spectre', zoneId: 'zone-helix', m1: ['Kshitij Rao', 'SZS-4A'], m2: ['Trisha Sen', 'SZS-4B'], initialScore: 450, initialTasks: 0 },
  { id: 'HEL-05', name: 'Borehole Nine', zoneId: 'zone-helix', m1: ['Yuvraj Singhania', 'BHN-5A'], m2: ['Avni Mehta', 'BHN-5B'], initialScore: 350, initialTasks: 1 },
  { id: 'HEL-06', name: 'Permafrost Unit', zoneId: 'zone-helix', m1: ['Sahil Menon', 'PFU-6A'], m2: ['Komal Verma', 'PFU-6B'], initialScore: 250, initialTasks: 1 },
  { id: 'HEL-07', name: 'Europa Watch', zoneId: 'zone-helix', m1: ['Rishabh Agarwal', 'EUR-7A'], m2: ['Ankita Roy', 'EUR-7B'], initialScore: 450, initialTasks: 1 },
  { id: 'HEL-08', name: 'Sonar Vanguard', zoneId: 'zone-helix', m1: ['Pranay Patel', 'SNV-8A'], m2: ['Mansi Gupta', 'SNV-8B'], initialScore: 200, initialTasks: 0 },
  { id: 'HEL-09', name: 'FrostByte Duo', zoneId: 'zone-helix', m1: ['Vikas Reddy', 'FBD-9A'], m2: ['Sonal Kapoor', 'FBD-9B'], initialScore: 350, initialTasks: 1 },
  { id: 'HEL-10', name: 'Thermal Lock', zoneId: 'zone-helix', m1: ['Aman Tiwari', 'THL-10A'], m2: ['Dia Chatterjee', 'THL-10B'], initialScore: 150, initialTasks: 0 },
  { id: 'HEL-11', name: 'Kelvin Breach', zoneId: 'zone-helix', m1: ['Harshit Nair', 'KLV-11A'], m2: ['Reema Deshmukh', 'KLV-11B'], initialScore: 300, initialTasks: 1 },
  { id: 'HEL-12', name: 'Hydrostatic Core', zoneId: 'zone-helix', m1: ['Nakul Bhatia', 'HYC-12A'], m2: ['Priya Nambiar', 'HYC-12B'], initialScore: 250, initialTasks: 1 },
];

function sortAndRankTeams(teams: Team[]): Team[] {
  const sorted = [...teams].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
    if (b.score !== a.score) return b.score - a.score;
    return b.tasksCompleted - a.tasksCompleted;
  });
  return sorted.map((team, idx) => ({
    ...team,
    rank: idx + 1,
    previousRank: idx + 1,
  }));
}

export function createInitialTeams(): Team[] {
  const raw: Team[] = RAW_TEAMS.map((seed, index) => {
    const suitA = SUIT_PALETTE[index % SUIT_PALETTE.length];
    const suitB = SUIT_PALETTE[(index + 5) % SUIT_PALETTE.length];

    return {
      id: seed.id,
      accessCode: `${seed.id.toLowerCase()}#2026`,
      name: seed.name,
      zoneId: seed.zoneId,
      members: [
        {
          id: `${seed.id}-M1`,
          name: seed.m1[0],
          callsign: seed.m1[1],
          suitColor: suitA,
          tasksSolved: Math.ceil(seed.initialTasks / 2),
        },
        {
          id: `${seed.id}-M2`,
          name: seed.m2[0],
          callsign: seed.m2[1],
          suitColor: suitB,
          tasksSolved: Math.floor(seed.initialTasks / 2),
        },
      ],
      score: seed.initialScore,
      previousScore: seed.initialScore,
      rank: index + 1,
      previousRank: index + 1,
      status: 'active',
      tasksCompleted: seed.initialTasks,
      completedTaskIds: [],
      memberTaskMap: {},
      successfulSabotages: seed.id.endsWith('-04') ? 1 : 0,
    };
  });

  return sortAndRankTeams(raw);
}
