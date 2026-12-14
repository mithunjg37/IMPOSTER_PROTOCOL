import { getSimulatedTeamRole } from '../../data/secretRoles';
import type { EliminationEvent, Team, VoteRecord, ZoneId } from '../../types/game';

export interface ZoneVoteSummary {
  zoneId: ZoneId;
  activeTeamCount: number;
  totalVotesCast: number;
  skipVotes: number;
  tallyByTeam: Array<{ teamId: string; teamName: string; votes: number; percentage: number }>;
  leadingTeamId: string | null;
  leadingVotes: number;
  isTie: boolean;
  hasStrictMajority: boolean; // strictly > 50% of valid votes
}

export function summarizeZoneVotes(
  zoneId: ZoneId,
  teams: Team[],
  votes: VoteRecord[],
  round: number,
  majorityThreshold = 0.5
): ZoneVoteSummary {
  const zoneActiveTeams = teams.filter((t) => t.zoneId === zoneId && t.status === 'active');
  const roundVotes = votes.filter((v) => v.zoneId === zoneId && v.round === round);

  const counts: Record<string, number> = {};
  let skipVotes = 0;

  for (const vote of roundVotes) {
    if (vote.targetTeamId === 'SKIP') {
      skipVotes += 1;
    } else {
      counts[vote.targetTeamId] = (counts[vote.targetTeamId] ?? 0) + 1;
    }
  }

  const totalVotesCast = roundVotes.length;
  const tallyByTeam = Object.entries(counts)
    .map(([teamId, count]) => {
      const team = teams.find((t) => t.id === teamId);
      return {
        teamId,
        teamName: team?.name ?? teamId,
        votes: count,
        percentage: totalVotesCast > 0 ? (count / totalVotesCast) * 100 : 0,
      };
    })
    .sort((a, b) => b.votes - a.votes);

  const top = tallyByTeam[0];
  const second = tallyByTeam[1];
  const isTie = Boolean(top && second && top.votes === second.votes);
  const hasStrictMajority = Boolean(
    top &&
      !isTie &&
      totalVotesCast > 0 &&
      top.votes / totalVotesCast > majorityThreshold
  );

  return {
    zoneId,
    activeTeamCount: zoneActiveTeams.length,
    totalVotesCast,
    skipVotes,
    tallyByTeam,
    leadingTeamId: top ? top.teamId : null,
    leadingVotes: top ? top.votes : 0,
    isTie,
    hasStrictMajority,
  };
}

export function resolveZoneElimination(
  zoneId: ZoneId,
  teams: Team[],
  votes: VoteRecord[],
  round: number,
  penalty: number,
  majorityThreshold = 0.5
): EliminationEvent {
  const summary = summarizeZoneVotes(zoneId, teams, votes, round, majorityThreshold);

  if (summary.totalVotesCast === 0 || !summary.leadingTeamId) {
    return {
      id: `ELIM-${round}-${zoneId}`,
      round,
      zoneId,
      teamId: null,
      teamName: null,
      pointsDeducted: 0,
      voteCount: 0,
      totalValidVotes: summary.totalVotesCast,
      reason: 'NO_MAJORITY',
    };
  }

  if (summary.isTie) {
    return {
      id: `ELIM-${round}-${zoneId}`,
      round,
      zoneId,
      teamId: null,
      teamName: null,
      pointsDeducted: 0,
      voteCount: summary.leadingVotes,
      totalValidVotes: summary.totalVotesCast,
      reason: 'TIE',
    };
  }

  if (!summary.hasStrictMajority) {
    return {
      id: `ELIM-${round}-${zoneId}`,
      round,
      zoneId,
      teamId: null,
      teamName: null,
      pointsDeducted: 0,
      voteCount: summary.leadingVotes,
      totalValidVotes: summary.totalVotesCast,
      reason: 'NO_MAJORITY',
    };
  }

  const target = teams.find((t) => t.id === summary.leadingTeamId);
  return {
    id: `ELIM-${round}-${zoneId}`,
    round,
    zoneId,
    teamId: summary.leadingTeamId,
    teamName: target?.name ?? summary.leadingTeamId,
    revealedRole: getSimulatedTeamRole(summary.leadingTeamId),
    pointsDeducted: penalty,
    voteCount: summary.leadingVotes,
    totalValidVotes: summary.totalVotesCast,
    reason: 'MAJORITY_ELIMINATED',
  };
}
