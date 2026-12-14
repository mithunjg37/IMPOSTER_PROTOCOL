import { getSimulatedTeamRole } from '../../data/secretRoles';
import type { TeamRole } from '../../types/game';

/**
 * Isolated Role Access Service.
 * Strictly separated from normal participant UI state so that
 * shared participant HUD components never receive role data.
 *
 * In a production deployment, this check would happen exclusively
 * via an authenticated server-side endpoint.
 */
export function canAccessSabotageProtocol(teamId: string | null | undefined): boolean {
  if (!teamId) return false;
  return getSimulatedTeamRole(teamId) === 'impostor';
}

export function getAdminVisibleRole(teamId: string): TeamRole {
  return getSimulatedTeamRole(teamId);
}
