export type TeamRole = 'crewmate' | 'impostor';

export type ZoneId =
  | 'zone-aegis'
  | 'zone-nyx'
  | 'zone-kestrel'
  | 'zone-vesper'
  | 'zone-helix';

export type RoundPhase =
  | 'LOBBY'
  | 'ACTIVE_GAMEPLAY'
  | 'CLUE_REVELATION'
  | 'EMERGENCY_MEETING'
  | 'EVENT_COMPLETE';

export type ProgrammingLanguage = 'python' | 'javascript' | 'cpp' | 'java';

export type SuitColor =
  | 'cyan'
  | 'crimson'
  | 'violet'
  | 'amber'
  | 'emerald'
  | 'cobalt'
  | 'coral'
  | 'silver'
  | 'teal'
  | 'indigo'
  | 'lime'
  | 'rose';

export interface ZoneLandmark {
  id: string;
  name: string;
  code: string;
  description: string;
  x: number; // 0..100 SVG coordinate
  y: number; // 0..100 SVG coordinate
}

export interface ZoneTaskStation {
  id: string;
  label: string;
  sector: string;
  x: number;
  y: number;
  taskIndex: number; // 0, 1, 2 mapped to the round's tasks
}

export interface ZoneConfig {
  id: ZoneId;
  code: string;
  name: string;
  subtitle: string;
  environment: string;
  accentHex: string;
  secondaryHex: string;
  badgeClass: string;
  bgGradient: string;
  svgLayoutVariant: 'orbital-ring' | 'asteroid-cavern' | 'bio-dome' | 'quantum-relay' | 'sub-ice';
  landmarks: ZoneLandmark[];
  taskStations: ZoneTaskStation[];
}

export interface TeamMember {
  id: string;
  name: string;
  callsign: string;
  suitColor: SuitColor;
  tasksSolved: number;
}

export interface Team {
  id: string;
  accessCode: string; // simulated team password
  name: string;
  zoneId: ZoneId;
  spectatorZoneId?: ZoneId;
  members: [TeamMember, TeamMember];
  score: number;
  previousScore: number;
  rank: number;
  previousRank: number;
  status: 'active' | 'eliminated';
  tasksCompleted: number;
  completedTaskIds: string[];
  memberTaskMap: Record<string, string>; // taskId -> memberId
  successfulSabotages: number;
  eliminatedInRound?: number;
  revealedRoleOnElimination?: TeamRole;
}

export interface CodingTask {
  id: string;
  round: number;
  stationSlot: number; // 0..2
  title: string;
  sectorTag: string;
  difficulty: 'CALIBRATION' | 'DIAGNOSTIC' | 'CRITICAL';
  points: number;
  description: string;
  problemStatement: string;
  sampleInput: string;
  expectedOutput: string;
  starterCode: Record<ProgrammingLanguage, string>;
  validationKeywords: string[];
  simulatedRuntimeMs: number;
}

export interface SabotageAction {
  id: string;
  name: string;
  code: string;
  description: string;
  severity: 'HIGH' | 'CRITICAL';
  chargeCost: number;
  pointsReward: number;
}

export interface SabotageRequest {
  id: string;
  sourceTeamId: string;
  targetTeamId: string;
  zoneId: ZoneId;
  actionId: string;
  actionName: string;
  status: 'pending' | 'approved' | 'rejected';
  round: number;
  createdAt: string;
  resolvedAt?: string;
  pointsAwarded: number;
}

export interface Clue {
  id: string;
  zoneId: ZoneId;
  round: number;
  title: string;
  description: string;
  category: 'TELEMETRY' | 'ACCESS_LOG' | 'SIGNAL_DRIFT' | 'BIOMETRIC';
  signalStrength: number; // 1..100
  revealed: boolean;
  createdAt: string;
}

export interface VoteRecord {
  id: string;
  round: number;
  zoneId: ZoneId;
  voterTeamId: string;
  targetTeamId: string | 'SKIP';
  submittedAt: string;
}

export interface EliminationEvent {
  id: string;
  round: number;
  zoneId: ZoneId;
  teamId: string | null;
  teamName: string | null;
  revealedRole?: TeamRole;
  pointsDeducted: number;
  voteCount: number;
  totalValidVotes: number;
  reason: 'MAJORITY_ELIMINATED' | 'NO_MAJORITY' | 'TIE' | 'ADMIN_OVERRIDE';
  spectatorZoneId?: ZoneId;
}

export interface ScoreAuditEntry {
  id: string;
  teamId: string;
  teamName: string;
  zoneId: ZoneId;
  delta: number;
  reason: string;
  category: 'TASK' | 'SABOTAGE' | 'ELIMINATION' | 'ADMIN_ADJUSTMENT';
  round: number;
  timestamp: string;
}

export interface EventRules {
  totalRounds: number;
  phaseDurationsSec: {
    ACTIVE_GAMEPLAY: number; // default 22 * 60 = 1320
    CLUE_REVELATION: number; // default 3 * 60 = 180
    EMERGENCY_MEETING: number; // default 5 * 60 = 300
  };
  sabotageMaxCharge: number; // default 1000
  sabotageChargePerSecond: number; // configurable
  sabotageCooldownSeconds: number;
  sabotagePoints: number;
  taskPointsMultiplier: number;
  eliminationPenalty: number; // default 1000
  eliminationMajorityThreshold: number; // default 0.5 (strictly > 50%)
}

export type AppView =
  | 'landing'
  | 'login'
  | 'participant'
  | 'leaderboard'
  | 'admin'
  | 'results';

export type AuthSession =
  | { kind: 'participant'; teamId: string }
  | { kind: 'admin'; operatorName: string }
  | null;
