import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Compass,
  Eye,
  Layers,
  Map as MapIcon,
  Shield,
  Terminal,
  Trophy,
  Users,
} from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { ZONE_BY_ID } from '../../data/zones';
import { canAccessSabotageProtocol } from '../../services/mock/roleAccessService';
import { AstronautCharacter } from '../../components/characters/AstronautCharacter';
import { GlassPanel, StatusBadge } from '../../components/common/GlassPanel';
import { SciFiButton } from '../../components/common/SciFiButton';
import { ZoneMapRenderer } from '../../components/maps/ZoneMapRenderer';
import { InvestigationBoard } from '../investigation/InvestigationBoard';
import { EmergencyMeetingOverlay } from '../meetings/EmergencyMeetingOverlay';
import { SecretSabotageModal } from '../sabotage/SecretSabotageModal';
import { CodingSandbox } from '../sandbox/CodingSandbox';

export const ParticipantDashboard: React.FC = () => {
  const { activeTeam, teams, tasks, currentRound, currentPhase, navigate, clues } = useGame();

  const [selectedStationSlot, setSelectedStationSlot] = useState(0);
  const [activeTab, setActiveTab] = useState<'operations' | 'investigation'>('operations');
  const [sabotageOpen, setSabotageOpen] = useState(false);

  // Isolated ALT + M secret keyboard shortcut for Impostor squads only
  useEffect(() => {
    if (!activeTeam) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'm') {
        if (canAccessSabotageProtocol(activeTeam.id)) {
          e.preventDefault();
          setSabotageOpen((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTeam]);

  if (!activeTeam) {
    return (
      <div className="relative z-10 mx-auto max-w-xl px-4 py-20 text-center">
        <GlassPanel title="No Active Squad Session">
          <p className="text-sm text-slate-300">
            Authenticate with your Team ID and squad password to enter your assigned zone deck.
          </p>
          <div className="mt-5">
            <SciFiButton variant="cyan" onClick={() => navigate('login')}>
              Open Authentication Terminal
            </SciFiButton>
          </div>
        </GlassPanel>
      </div>
    );
  }

  const displayZoneId =
    activeTeam.status === 'eliminated' && activeTeam.spectatorZoneId
      ? activeTeam.spectatorZoneId
      : activeTeam.zoneId;
  const zone = ZONE_BY_ID[displayZoneId];
  const zoneTeams = teams.filter((t) => t.zoneId === displayZoneId);
  const roundTasks = tasks.filter((t) => t.round === currentRound);
  const completedInRound = roundTasks.filter((t) =>
    activeTeam.completedTaskIds.includes(t.id)
  ).length;
  const revealedZoneClues = clues.filter((c) => c.zoneId === displayZoneId && c.revealed).length;

  return (
    <div className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Eliminated / Spectator Transfer Notice */}
      {activeTeam.status === 'eliminated' && (
        <div className="rounded-2xl border border-rose-500/45 bg-rose-950/50 p-4 text-sm text-rose-100">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Eye className="h-5 w-5 text-rose-300" />
              <div>
                <div className="font-display text-xs font-bold tracking-wider uppercase">
                  Squad Eliminated — Spectator Transfer Active
                </div>
                <p className="text-xs text-rose-200/80">
                  {activeTeam.spectatorZoneId
                    ? `Transferred to observe ${zone.name}. Gameplay, coding submissions, and voting privileges remain permanently disabled.`
                    : 'Gameplay privileges disabled. Awaiting optional spectator zone transfer from Admin Overwatch.'}
                </p>
              </div>
            </div>
            <StatusBadge tone="crimson">SPECTATOR ONLY</StatusBadge>
          </div>
        </div>
      )}

      {/* Top Squad Telemetry Bar — 100% Identical for Crewmates and Impostors */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="hud-glass rounded-2xl p-5 lg:col-span-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-cyan-500/15 px-2 py-0.5 font-mono text-xs font-bold text-cyan-300">
                  {activeTeam.id}
                </span>
                <StatusBadge
                  tone={activeTeam.status === 'active' ? 'emerald' : 'crimson'}
                  dot
                >
                  {activeTeam.status === 'active' ? 'ACTIVE OPERATIVES' : 'ELIMINATED'}
                </StatusBadge>
              </div>
              <h1 className="mt-2 font-display text-2xl font-black tracking-wide text-white">
                {activeTeam.name}
              </h1>
              <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-slate-400">
                <Compass className="h-3.5 w-3.5 text-cyan-400" />
                {zone.code} // {zone.name}
              </p>
            </div>

            <div className="text-right">
              <div className="font-mono text-[10px] text-slate-400 uppercase">Current Score</div>
              <div className="font-display text-3xl font-black text-cyan-300">
                {activeTeam.score}
              </div>
              <div className="font-mono text-[11px] text-slate-400">
                Global Rank #{activeTeam.rank}
              </div>
            </div>
          </div>

          {/* Two Team Members */}
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
            {activeTeam.members.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-slate-950/70 p-2.5"
              >
                <AstronautCharacter suitColor={member.suitColor} size={40} float={false} />
                <div className="min-w-0">
                  <div className="truncate font-display text-xs font-bold text-white">
                    {member.name}
                  </div>
                  <div className="font-mono text-[10px] text-slate-400">
                    {member.callsign} • {member.tasksSolved} tasks
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Round Progress & Quick Access */}
        <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
          <div className="hud-glass flex flex-col justify-between rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-slate-400 uppercase">Round Tasks</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-white">
                {completedInRound} / {roundTasks.length}
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <motion.div
                  animate={{
                    width: `${(completedInRound / Math.max(1, roundTasks.length)) * 100}%`,
                  }}
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                />
              </div>
              <p className="mt-2 font-mono text-[10px] text-slate-400">
                Total Career Tasks: {activeTeam.tasksCompleted}
              </p>
            </div>
          </div>

          <div className="hud-glass flex flex-col justify-between rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-slate-400 uppercase">Zone Intel</span>
              <Layers className="h-4 w-4 text-amber-400" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-white">{revealedZoneClues}</div>
              <p className="mt-1 text-xs text-slate-300">
                Forensic clues revealed in {zone.code}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('investigation')}
              className="mt-2 text-left font-mono text-[11px] text-amber-300 hover:underline"
            >
              Open Investigation Board →
            </button>
          </div>

          <div className="hud-glass flex flex-col justify-between rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] text-slate-400 uppercase">Rankings</span>
              <Trophy className="h-4 w-4 text-cyan-400" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-white">#{activeTeam.rank}</div>
              <p className="mt-1 text-xs text-slate-300">Across 60 squads in 5 zones</p>
            </div>
            <SciFiButton
              size="sm"
              variant="cyan"
              onClick={() => navigate('leaderboard')}
              className="mt-2 w-full"
            >
              Global Leaderboard
            </SciFiButton>
          </div>
        </div>
      </div>

      {/* Automatic Phase C Emergency Meeting Tribunal */}
      {currentPhase === 'EMERGENCY_MEETING' ? (
        <EmergencyMeetingOverlay team={activeTeam} />
      ) : (
        <>
          {/* Phase Navigation Tabs (Operations vs Investigation) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-white/10 bg-slate-950/75 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('operations')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-display text-xs font-bold tracking-wider uppercase transition ${
                  activeTab === 'operations'
                    ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/50'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                Zone Map &amp; Coding Sandbox
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('investigation')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-display text-xs font-bold tracking-wider uppercase transition ${
                  activeTab === 'investigation'
                    ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                Investigation Clues ({revealedZoneClues})
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
              <Users className="h-3.5 w-3.5 text-cyan-400" />
              <span>
                {zoneTeams.filter((t) => t.status === 'active').length} active squads in {zone.code}
              </span>
            </div>
          </div>

          {activeTab === 'operations' ? (
            <div className="space-y-6">
              {/* Independent Zone Map + Zone Roster */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <ZoneMapRenderer
                    zone={zone}
                    roundTasks={roundTasks}
                    completedTaskIds={activeTeam.completedTaskIds}
                    zoneTeams={zoneTeams}
                    activeStationSlot={selectedStationSlot}
                    onSelectStation={(slot) => setSelectedStationSlot(slot)}
                  />
                </div>

                <div className="lg:col-span-5">
                  <GlassPanel
                    title={`${zone.code} Squad Manifest`}
                    subtitle="All squads in your zone (roles classified)"
                  >
                    <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
                      {zoneTeams.map((squad) => (
                        <div
                          key={squad.id}
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
                            squad.id === activeTeam.id
                              ? 'border-cyan-400/50 bg-cyan-500/10'
                              : squad.status === 'eliminated'
                              ? 'border-white/5 bg-slate-950/40 opacity-50'
                              : 'border-white/10 bg-slate-950/65'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <AstronautCharacter
                              suitColor={squad.members[0].suitColor}
                              size={30}
                              float={false}
                              eliminated={squad.status === 'eliminated'}
                            />
                            <div className="min-w-0">
                              <div className="truncate font-display text-xs font-bold text-white">
                                {squad.name}{' '}
                                {squad.id === activeTeam.id && (
                                  <span className="text-cyan-300">(YOU)</span>
                                )}
                              </div>
                              <div className="truncate font-mono text-[10px] text-slate-400">
                                {squad.members[0].name} &amp; {squad.members[1].name}
                              </div>
                            </div>
                          </div>
                          <div className="shrink-0 text-right font-mono text-[11px]">
                            <div className="text-slate-200">{squad.score} pts</div>
                            <div
                              className={
                                squad.status === 'active' ? 'text-emerald-400' : 'text-rose-400'
                              }
                            >
                              {squad.status.toUpperCase()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </GlassPanel>
                </div>
              </div>

              {/* Interactive Coding Challenge Interface */}
              <CodingSandbox
                team={activeTeam}
                roundTasks={roundTasks}
                selectedStationSlot={selectedStationSlot}
                onSelectStationSlot={setSelectedStationSlot}
              />
            </div>
          ) : (
            <InvestigationBoard zoneId={displayZoneId} />
          )}
        </>
      )}

      {/* Phase B Clue Banner Reminder */}
      {currentPhase === 'CLUE_REVELATION' && activeTab === 'operations' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/45 bg-amber-500/10 px-5 py-3.5">
          <div className="flex items-center gap-2.5 text-amber-100">
            <Terminal className="h-4 w-4 text-amber-300" />
            <span className="font-mono text-xs">
              PHASE B ACTIVE: New forensic clues released on your Investigation Board before the
              scheduled Emergency Meeting.
            </span>
          </div>
          <SciFiButton
            size="sm"
            variant="ghost"
            onClick={() => setActiveTab('investigation')}
          >
            Inspect Clues
          </SciFiButton>
        </div>
      )}

      {/* Secret Impostor Sabotage Panel (Strictly gated inside component + ALT+M) */}
      <SecretSabotageModal
        team={activeTeam}
        open={sabotageOpen}
        onClose={() => setSabotageOpen(false)}
      />
    </div>
  );
};
