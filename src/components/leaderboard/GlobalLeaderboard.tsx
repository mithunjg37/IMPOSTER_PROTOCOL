import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Minus, Search, Trophy } from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { ZONES, ZONE_BY_ID } from '../../data/zones';
import type { ZoneId } from '../../types/game';
import { GlassPanel, StatusBadge } from '../common/GlassPanel';

export const GlobalLeaderboard: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { teams, activeTeam, currentRound, currentPhase } = useGame();
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState<ZoneId | 'ALL'>('ALL');

  const filteredTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teams.filter((t) => {
      if (zoneFilter !== 'ALL' && t.zoneId !== zoneFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.members.some((m) => m.name.toLowerCase().includes(q))
      );
    });
  }, [search, teams, zoneFilter]);

  const topThree = teams.slice(0, 3);

  return (
    <div className={embedded ? 'space-y-4' : 'relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6'}>
      {!embedded && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <StatusBadge tone="cyan" dot>
              UNIFIED 5-ZONE TELEMETRY // ROUND {currentRound}
            </StatusBadge>
            <h1 className="mt-2 font-display text-3xl font-black tracking-wide text-white">
              GLOBAL LEADERBOARD
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              All 60 two-member squads across 5 independent zones ranked on one unified ladder ({currentPhase}).
            </p>
          </div>

          <div className="grid w-full grid-cols-1 gap-2.5 sm:w-auto sm:grid-cols-3">
            {topThree.map((t, i) => (
              <div
                key={t.id}
                className="hud-glass rounded-xl px-3.5 py-2.5 text-center"
              >
                <div className="font-mono text-[10px] text-amber-300">#{i + 1} LEADER</div>
                <div className="truncate font-display text-xs font-bold text-white sm:max-w-[130px]">
                  {t.name}
                </div>
                <div className="font-mono text-sm font-bold text-cyan-300">{t.score} pts</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <GlassPanel
        title="Unified Global Standings"
        subtitle={`Showing ${filteredTeams.length} of ${teams.length} squads • Animated rank & score deltas`}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search squad or member..."
                className="rounded-lg border border-white/15 bg-slate-950/80 py-1.5 pr-3 pl-8 font-mono text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value as ZoneId | 'ALL')}
              className="rounded-lg border border-white/15 bg-slate-950/80 px-2.5 py-1.5 font-mono text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              <option value="ALL">All 5 Zones</option>
              {ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.code} — {z.name}
                </option>
              ))}
            </select>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 font-mono text-[11px] text-slate-400 uppercase">
                <th className="py-3 pr-3">Rank</th>
                <th className="py-3 pr-3">Move</th>
                <th className="py-3 pr-3">Squad</th>
                <th className="py-3 pr-3">Zone</th>
                <th className="py-3 pr-3 text-right">Score</th>
                <th className="py-3 pr-3 text-right">Tasks</th>
                <th className="py-3 pr-3 text-right">Sabotages</th>
                <th className="py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTeams.map((team) => {
                const zone = ZONE_BY_ID[team.zoneId];
                const rankDelta = team.previousRank - team.rank;
                const scoreDelta = team.score - team.previousScore;
                const isMe = activeTeam?.id === team.id;

                return (
                  <motion.tr
                    key={team.id}
                    layout
                    transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                    className={`transition-colors ${
                      isMe
                        ? 'bg-cyan-500/12'
                        : scoreDelta > 0
                        ? 'bg-emerald-500/6'
                        : scoreDelta < 0
                        ? 'bg-rose-500/8'
                        : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-display text-sm font-black text-white">
                      <span className="inline-flex items-center gap-1.5">
                        {team.rank <= 3 && <Trophy className="h-3.5 w-3.5 text-amber-400" />}#
                        {team.rank}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px]">
                      {rankDelta > 0 ? (
                        <span className="inline-flex items-center gap-0.5 text-emerald-400">
                          <ArrowUpRight className="h-3.5 w-3.5" />+{rankDelta}
                        </span>
                      ) : rankDelta < 0 ? (
                        <span className="inline-flex items-center gap-0.5 text-rose-400">
                          <ArrowDownRight className="h-3.5 w-3.5" />
                          {rankDelta}
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-slate-500">
                          <Minus className="h-3 w-3" />
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-cyan-300">{team.id}</span>
                        <span className="font-display font-bold text-white">{team.name}</span>
                        {isMe && (
                          <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[9px] text-cyan-200">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="font-mono text-[10px] text-slate-400">
                        {team.members[0].name} &amp; {team.members[1].name}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className="rounded border px-2 py-0.5 font-mono text-[10px]"
                        style={{
                          borderColor: `${zone.accentHex}55`,
                          color: zone.accentHex,
                          backgroundColor: `${zone.accentHex}15`,
                        }}
                      >
                        {zone.code}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono font-bold text-white">
                      <span>{team.score}</span>
                      {scoreDelta !== 0 && (
                        <span
                          className={`ml-1.5 text-[10px] ${
                            scoreDelta > 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          ({scoreDelta > 0 ? `+${scoreDelta}` : scoreDelta})
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono text-slate-200">
                      {team.tasksCompleted}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-mono text-slate-200">
                      {team.successfulSabotages}
                    </td>
                    <td className="py-2.5 text-right">
                      <StatusBadge tone={team.status === 'active' ? 'emerald' : 'crimson'}>
                        {team.status === 'active' ? 'ACTIVE' : 'ELIMINATED'}
                      </StatusBadge>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassPanel>
    </div>
  );
};
