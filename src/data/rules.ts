import type { EventRules, SabotageAction } from '../types/game';

export const DEFAULT_EVENT_RULES: EventRules = {
  totalRounds: 5,
  phaseDurationsSec: {
    ACTIVE_GAMEPLAY: 22 * 60, // 22 minutes
    CLUE_REVELATION: 3 * 60, // 3 minutes
    EMERGENCY_MEETING: 5 * 60, // 5 minutes
  },
  sabotageMaxCharge: 1000,
  sabotageChargePerSecond: 14, // Reaches 1000 in ~71s at 1x (fast enough to demo, configurable in Admin)
  sabotageCooldownSeconds: 45,
  sabotagePoints: 450,
  taskPointsMultiplier: 1,
  eliminationPenalty: 1000,
  eliminationMajorityThreshold: 0.5, // Must be strictly > 50% of valid votes
};

export const SABOTAGE_ACTIONS: SabotageAction[] = [
  {
    id: 'sab-comms-blackout',
    name: 'Comms Blackout',
    code: 'OP-BLK-01',
    description: 'Scrambles telemetry uplinks and injects noise into target compiler output.',
    severity: 'HIGH',
    chargeCost: 1000,
    pointsReward: 420,
  },
  {
    id: 'sab-reactor-drift',
    name: 'Reactor Phase Drift',
    code: 'OP-RCD-02',
    description: 'Destabilizes local power routing, delaying target terminal verification.',
    severity: 'CRITICAL',
    chargeCost: 1000,
    pointsReward: 500,
  },
  {
    id: 'sab-payload-corrupt',
    name: 'Cipher Payload Injection',
    code: 'OP-CPI-03',
    description: 'Corrupts target checksum buffer and spoofs local node diagnostics.',
    severity: 'CRITICAL',
    chargeCost: 1000,
    pointsReward: 480,
  },
  {
    id: 'sab-o2-throttle',
    name: 'O2 Valve Throttle',
    code: 'OP-O2T-04',
    description: 'Triggers sector pressure drop forcing target team into emergency bypass.',
    severity: 'HIGH',
    chargeCost: 1000,
    pointsReward: 450,
  },
];
