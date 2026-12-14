import type { Clue, ZoneId } from '../types/game';

/**
 * Zone-specific clues per round.
 * CRITICAL RULE: Clues gradually narrow down suspect characteristics
 * (suit telemetry, terminal proximity, timing, packet signature)
 * WITHOUT EVER revealing the source team's name or ID.
 */
const CLUE_TEMPLATES: Array<{
  zoneId: ZoneId;
  round: number;
  title: string;
  description: string;
  category: Clue['category'];
  signalStrength: number;
}> = [
  // Zone 1: Aegis
  {
    zoneId: 'zone-aegis',
    round: 1,
    title: 'Cryo Corridor Thermal Spike',
    description: 'Unauthorized terminal override triggered near Cryo Propellant Vault 14 seconds before telemetry lag. Residual crimson/amber suit particulates detected.',
    category: 'TELEMETRY',
    signalStrength: 74,
  },
  {
    zoneId: 'zone-aegis',
    round: 2,
    title: 'Solar Wing Badge Echo',
    description: 'Two-member squad with zero calibration commits during minute 09–14 pinged Solar Wing Alpha diagnostic port.',
    category: 'ACCESS_LOG',
    signalStrength: 82,
  },
  {
    zoneId: 'zone-aegis',
    round: 3,
    title: 'Railgun Frequency Drift',
    description: 'Encrypted burst routed through even-numbered squad terminals; callsign suffix matched "4" or "7" or "10" or "12".',
    category: 'SIGNAL_DRIFT',
    signalStrength: 88,
  },

  // Zone 2: Nyx
  {
    zoneId: 'zone-nyx',
    round: 1,
    title: 'Smelter Valve Manual Override',
    description: 'Magma Conduit vent shuttered remotely while legitimate squads were compiling at Drill Rig Delta.',
    category: 'TELEMETRY',
    signalStrength: 71,
  },
  {
    zoneId: 'zone-nyx',
    round: 2,
    title: 'Isotope Airlock Boot Trace',
    description: 'Airlock log shows spoofed checksum packet originating from a squad whose first task remained incomplete.',
    category: 'ACCESS_LOG',
    signalStrength: 85,
  },
  {
    zoneId: 'zone-nyx',
    round: 3,
    title: 'Basalt Acoustic Echo',
    description: 'Boot-magnet frequency matches heavy-frame suits stationed near Crater and Cobalt sectors.',
    category: 'BIOMETRIC',
    signalStrength: 90,
  },

  // Zone 3: Kestrel
  {
    zoneId: 'zone-kestrel',
    round: 1,
    title: 'O2 Scrubber Pressure Dip',
    description: 'Brief nitrogen bleed detected inside Gene Sequencer Lab right after an encrypted uplink burst.',
    category: 'TELEMETRY',
    signalStrength: 76,
  },
  {
    zoneId: 'zone-kestrel',
    round: 2,
    title: 'Hydroponic Valve Tamper',
    description: 'Valve actuator logs indicate interference from a squad operating with anomalous zero-task score jumps.',
    category: 'SIGNAL_DRIFT',
    signalStrength: 84,
  },
  {
    zoneId: 'zone-kestrel',
    round: 3,
    title: 'Pollen Chamber Bio-Scan',
    description: 'Chlorophyll dust residue traced to suits exiting the east canopy bulkhead during blackout.',
    category: 'BIOMETRIC',
    signalStrength: 91,
  },

  // Zone 4: Vesper
  {
    zoneId: 'zone-vesper',
    round: 1,
    title: 'Qubit Parity Desync',
    description: 'Cryo-Qubit Vault lost 32 entangled frames immediately after a rogue subspace handshake.',
    category: 'SIGNAL_DRIFT',
    signalStrength: 79,
  },
  {
    zoneId: 'zone-vesper',
    round: 2,
    title: 'Tachyon Pylon Ghost Ping',
    description: 'Packet origin masked behind Warp Beacon Pier; team score climbed without matching task submissions.',
    category: 'ACCESS_LOG',
    signalStrength: 87,
  },
  {
    zoneId: 'zone-vesper',
    round: 3,
    title: 'Singularity Lens Shadow',
    description: 'Optical sensor captured dual silhouettes bypassing the north relay gate without badge auth.',
    category: 'BIOMETRIC',
    signalStrength: 92,
  },

  // Zone 5: Helix
  {
    zoneId: 'zone-helix',
    round: 1,
    title: 'Borehole Acoustic Anomaly',
    description: 'Hydrostatic sonar picked up unauthorized relay tapping along the Abyssal Sonar Deck.',
    category: 'TELEMETRY',
    signalStrength: 73,
  },
  {
    zoneId: 'zone-helix',
    round: 2,
    title: 'Ice Core Vault Frost Seal',
    description: 'Cryo latch cycled open remotely by a squad showing elevated sabotage charge telemetry.',
    category: 'ACCESS_LOG',
    signalStrength: 86,
  },
  {
    zoneId: 'zone-helix',
    round: 3,
    title: 'Geo-Reactor Thermal Trace',
    description: 'Residual heat signature matches two-operative squads stationed near lower trench terminals.',
    category: 'BIOMETRIC',
    signalStrength: 89,
  },
];

export function createInitialClues(): Clue[] {
  return CLUE_TEMPLATES.map((tpl, i) => ({
    id: `CLUE-${i + 1}`,
    zoneId: tpl.zoneId,
    round: tpl.round,
    title: tpl.title,
    description: tpl.description,
    category: tpl.category,
    signalStrength: tpl.signalStrength,
    revealed: false,
    createdAt: '2026-12-14T10:00:00Z',
  }));
}
