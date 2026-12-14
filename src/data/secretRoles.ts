import type { TeamRole } from '../types/game';

/**
 * SIMULATED FRONTEND ROLE REGISTRY
 * ------------------------------------------------------------
 * SECURITY NOTE FOR FUTURE BACKEND INTEGRATION:
 * In production, team roles MUST NEVER be shipped in client bundles.
 * This map lives in an isolated module solely for the frontend prototype
 * so that:
 *   1. Shared participant UI components NEVER import or display team roles.
 *   2. Only the Admin Command Centre and the isolated `roleAccessService`
 *      (for the ALT + M secret sabotage gate) query this registry.
 *
 * Distribution: 4 Impostor teams + 8 Crewmate teams per 12-team zone
 * (20 Impostor teams, 40 Crewmate teams across 60 total teams).
 */
const SECRET_ROLE_MAP: Record<string, TeamRole> = {
  // Zone 1: Aegis (4 Impostors)
  'AEG-04': 'impostor',
  'AEG-07': 'impostor',
  'AEG-10': 'impostor',
  'AEG-12': 'impostor',

  // Zone 2: Nyx (4 Impostors)
  'NYX-04': 'impostor',
  'NYX-06': 'impostor',
  'NYX-08': 'impostor',
  'NYX-11': 'impostor',

  // Zone 3: Kestrel (4 Impostors)
  'KES-04': 'impostor',
  'KES-07': 'impostor',
  'KES-09': 'impostor',
  'KES-11': 'impostor',

  // Zone 4: Vesper (4 Impostors)
  'VES-04': 'impostor',
  'VES-06': 'impostor',
  'VES-09': 'impostor',
  'VES-12': 'impostor',

  // Zone 5: Helix (4 Impostors)
  'HEL-04': 'impostor',
  'HEL-07': 'impostor',
  'HEL-08': 'impostor',
  'HEL-10': 'impostor',
};

export function getSimulatedTeamRole(teamId: string): TeamRole {
  return SECRET_ROLE_MAP[teamId] ?? 'crewmate';
}

export function getAllSimulatedRoles(): Record<string, TeamRole> {
  return { ...SECRET_ROLE_MAP };
}
