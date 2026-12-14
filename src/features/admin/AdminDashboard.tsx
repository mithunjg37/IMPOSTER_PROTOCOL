import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Award,
  Check,
  Compass,
  Eye,
  FastForward,
  FileText,
  Flame,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Trophy,
  Users,
  Vote,
  X,
} from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { ZONES, ZONE_BY_ID } from '../../data/zones';
import { getAdminVisibleRole } from '../../services/mock/roleAccessService';
import { summarizeZoneVotes } from '../../services/mock/votingService';
import type { Clue, ZoneId } from '../../types/game';
import { WinnerCeremony } from '../../components/animations/WinnerCeremony';
import { GlassPanel, StatusBadge } from '../../components/common/GlassPanel';
import { SciFiButton } from '../../components/common/SciFiButton';
import { GlobalLeaderboard } from '../../components/leaderboard/GlobalLeaderboard';
import { ZoneMapRenderer } from '../../components/maps/ZoneMapRenderer';

type AdminTab =
  | 'overview'
  | 'zones'
  | 'controls'
  | 'sabotage'
  | 'clues'
  | 'meeting'
  | 'scores'
  | 'results';

export const AdminDashboard: React.FC = () => {
  const {
    session,
    navigate,
    teams,
    tasks,
    clues,
    sabotageRequests,
    votes,
    eliminations,
    scoreAudit,
    currentRound,
    currentPhase,
    secondsRemaining,
    timerPaused,
    timerSpeed,
    rules,
    setTimerPaused,
    setTimerSpeed,
    startEvent,
    startRound,
    endCurrentPhase,
    advanceRound,
    resetMockEvent,
    updateRules,
    resolveSabotageRequest,
    addClue,
    updateClue,
    toggleClueReveal,
    simulateRemainingZoneVotes,
    resolveZoneMeetingNow,
    triggerAdminElimination,
    assignSpectatorZone,
    adjustTeamScore,
  } = useGame();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId>('zone-aegis');

  // Clue composer state
  const [newClueTitle, setNewClueTitle] = useState('');
  const [newClueDesc, setNewClueDesc] = useState('');
  const [newClueCategory, setNewClueCategory] = useState<Clue['category']>('TELEMETRY');
  const [newClueSignal, setNewClueSignal] = useState(80);
  const [editingClueId, setEditingClueId] = useState<string | null>(null);
  const [previewClue, setPreviewClue] = useState<Clue | null>(null);

  // Score adjustment state
  const [adjustTeamId, setAdjustTeamId] = useState('AEG-01');
  const [adjustDelta, setAdjustDelta] = useState(100);
  const [adjustReason, setAdjustReason] = useState('Bonus precision diagnostic');

  if (session?.kind !== 'admin') {
    return (
      <div className="relative z-10 mx-auto max-w-xl px-4 py-20 text-center">
        <GlassPanel danger title="Overwatch Clearance Required">
          <p className="text-sm text-slate-300">
            This command centre is restricted to event administrators. Use Admin credentials in the
            Airlock terminal.
          </p>
          <div className="mt-5">
            <SciFiButton variant="crimson" onClick={() => navigate('login')}>
              Authenticate as Admin
            </SciFiButton>
          </div>
        </GlassPanel>
      </div>
    );
  }

  const activeTeamsCount = teams.filter((t) => t.status === 'active').length;
  const eliminatedTeamsCount = teams.length - activeTeamsCount;
  const totalParticipants = teams.length * 2;
  const pendingSabotages = sabotageRequests.filter((r) => r.status === 'pending');

  const selectedZone = ZONE_BY_ID[selectedZoneId];
  const zoneTeams = teams.filter((t) => t.zoneId === selectedZoneId);
  const zoneClues = clues.filter((c) => c.zoneId === selectedZoneId);
  const roundTasks = tasks.filter((t) => t.round === currentRound);

  const navTabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: 'A. Overview', icon: <Activity className="h-3.5 w-3.5" /> },
    { id: 'zones', label: 'B. Five Zones', icon: <Compass className="h-3.5 w-3.5" /> },
    { id: 'controls', label: 'C. Game Control', icon: <Sliders className="h-3.5 w-3.5" /> },
    {
      id: 'sabotage',
      label: 'D. Sabotage',
      icon: <Flame className="h-3.5 w-3.5" />,
      badge: pendingSabotages.length,
    },
    { id: 'clues', label: 'E. Clues', icon: <FileText className="h-3.5 w-3.5" /> },
    { id: 'meeting', label: 'F. Meeting & Votes', icon: <Vote className="h-3.5 w-3.5" /> },
    { id: 'scores', label: 'G. Scores', icon: <Trophy className="h-3.5 w-3.5" /> },
    { id: 'results', label: 'H. Final Results', icon: <Award className="h-3.5 w-3.5" /> },
  ];

  const handleSaveClue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClueTitle.trim() || !newClueDesc.trim()) return;
    if (editingClueId) {
      updateClue(editingClueId, {
        title: newClueTitle.trim(),
        description: newClueDesc.trim(),
        category: newClueCategory,
        signalStrength: newClueSignal,
      });
      setEditingClueId(null);
    } else {
      addClue({
        zoneId: selectedZoneId,
        round: currentRound,
        title: newClueTitle.trim(),
        description: newClueDesc.trim(),
        category: newClueCategory,
        signalStrength: newClueSignal,
        revealed: false,
      });
    }
    setNewClueTitle('');
    setNewClueDesc('');
  };

  return (
    <div className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Admin Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <StatusBadge tone="crimson" dot>
            COMMAND OVERWATCH // FULL TELEMETRY
          </StatusBadge>
          <h1 className="mt-2 font-display text-2xl font-black tracking-wide text-white sm:text-3xl">
            IMPOSTER PROTOCOL ADMIN CENTRE
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SciFiButton
            size="sm"
            variant={timerPaused ? 'emerald' : 'ghost'}
            icon={timerPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            onClick={() => setTimerPaused(!timerPaused)}
          >
            {timerPaused ? 'Resume Timer' : 'Pause Timer'}
          </SciFiButton>
          <SciFiButton
            size="sm"
            variant="violet"
            icon={<FastForward className="h-3.5 w-3.5" />}
            onClick={endCurrentPhase}
          >
            End Current Phase
          </SciFiButton>
        </div>
      </div>

      {/* Section Navigation */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-slate-950/75 p-2">
        {navTabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs font-semibold transition ${
              tab === item.id
                ? 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* A. OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {[
              { label: 'Participants', value: totalParticipants, tone: 'text-cyan-300' },
              { label: 'Total Teams', value: teams.length, tone: 'text-white' },
              { label: 'Active Teams', value: activeTeamsCount, tone: 'text-emerald-300' },
              { label: 'Eliminated', value: eliminatedTeamsCount, tone: 'text-rose-400' },
              { label: 'Current Round', value: `${currentRound} / ${rules.totalRounds}`, tone: 'text-violet-300' },
              { label: 'Phase Timer', value: `${Math.floor(secondsRemaining / 60)}m ${secondsRemaining % 60}s`, tone: 'text-amber-300' },
            ].map((m) => (
              <div key={m.label} className="hud-glass rounded-2xl p-4">
                <div className="font-mono text-[10px] text-slate-400 uppercase">{m.label}</div>
                <div className={`mt-1 font-display text-2xl font-black ${m.tone}`}>{m.value}</div>
              </div>
            ))}
          </div>

          <GlobalLeaderboard embedded />
        </div>
      )}

      {/* B. FIVE ZONE MANAGEMENT */}
      {tab === 'zones' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setSelectedZoneId(z.id)}
                className={`rounded-xl border px-3.5 py-2 font-mono text-xs transition ${
                  selectedZoneId === z.id
                    ? 'border-cyan-400 bg-cyan-500/15 text-white'
                    : 'border-white/10 bg-slate-950/65 text-slate-400 hover:text-white'
                }`}
              >
                {z.code} — {z.name}
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <ZoneMapRenderer
                zone={selectedZone}
                roundTasks={roundTasks}
                completedTaskIds={[]}
                zoneTeams={zoneTeams}
              />
            </div>

            <div className="lg:col-span-7">
              <GlassPanel
                title={`${selectedZone.name} — Squads & Secret Roles`}
                subtitle="Admin-only visibility: secret Crewmate / Impostor assignments"
              >
                <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                  {zoneTeams.map((team) => {
                    const role = getAdminVisibleRole(team.id);
                    return (
                      <div
                        key={team.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/75 p-3"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-cyan-300">
                              {team.id}
                            </span>
                            <span className="font-display text-sm font-bold text-white">
                              {team.name}
                            </span>
                            <StatusBadge tone={role === 'impostor' ? 'crimson' : 'cyan'}>
                              {role.toUpperCase()}
                            </StatusBadge>
                            <StatusBadge tone={team.status === 'active' ? 'emerald' : 'slate'}>
                              {team.status.toUpperCase()}
                            </StatusBadge>
                          </div>
                          <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-slate-400">
                            <Users className="h-3 w-3" />
                            <span>
                              {team.members[0].name} ({team.members[0].tasksSolved}) &amp;{' '}
                              {team.members[1].name} ({team.members[1].tasksSolved})
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="text-right font-mono text-xs mr-2">
                            <div className="font-bold text-white">{team.score} pts</div>
                            <div className="text-[10px] text-slate-400">
                              {team.tasksCompleted} tasks • {team.successfulSabotages} sab
                            </div>
                          </div>

                          {team.status === 'eliminated' && (
                            <select
                              value={team.spectatorZoneId ?? team.zoneId}
                              onChange={(e) =>
                                assignSpectatorZone(team.id, e.target.value as ZoneId)
                              }
                              className="rounded-lg border border-amber-400/40 bg-slate-900 px-2 py-1 font-mono text-[11px] text-amber-200"
                              title="Assign post-elimination spectator zone"
                            >
                              {ZONES.map((z) => (
                                <option key={z.id} value={z.id}>
                                  Spectate: {z.code}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </GlassPanel>
            </div>
          </div>
        </div>
      )}

      {/* C. GAME CONTROL */}
      {tab === 'controls' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <GlassPanel
              title="Round & Phase Lifecycle Controls"
              subtitle={`Current: Round ${currentRound} • ${currentPhase}`}
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <SciFiButton variant="cyan" onClick={startEvent} icon={<Play className="h-4 w-4" />}>
                  Start / Restart Event
                </SciFiButton>
                <SciFiButton
                  variant={timerPaused ? 'emerald' : 'ghost'}
                  onClick={() => setTimerPaused(!timerPaused)}
                  icon={timerPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                >
                  {timerPaused ? 'Resume Timers' : 'Pause Timers'}
                </SciFiButton>
                <SciFiButton
                  variant="violet"
                  onClick={endCurrentPhase}
                  icon={<FastForward className="h-4 w-4" />}
                >
                  End Current Phase
                </SciFiButton>
                <SciFiButton
                  variant="emerald"
                  onClick={advanceRound}
                  icon={<FastForward className="h-4 w-4" />}
                >
                  Advance to Next Round
                </SciFiButton>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="mb-2 font-mono text-xs text-slate-400 uppercase">
                  Jump to Specific Round
                </div>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => startRound(r)}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-xs ${
                        currentRound === r
                          ? 'border-cyan-400 bg-cyan-500/20 text-white'
                          : 'border-white/10 bg-slate-900 text-slate-300'
                      }`}
                    >
                      Round {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="mb-2 font-mono text-xs text-slate-400 uppercase">
                  Simulation Clock Speed (Prototype QA)
                </div>
                <div className="flex gap-2">
                  {([1, 10, 60] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setTimerSpeed(spd)}
                      className={`rounded-lg border px-3 py-1.5 font-mono text-xs ${
                        timerSpeed === spd
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : 'border-white/10 bg-slate-900 text-slate-300'
                      }`}
                    >
                      {spd}x Speed
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-rose-500/20 pt-4">
                <SciFiButton
                  variant="crimson"
                  onClick={resetMockEvent}
                  icon={<RotateCcw className="h-4 w-4" />}
                >
                  Reset Mock Event State
                </SciFiButton>
              </div>
            </GlassPanel>
          </div>

          <div className="lg:col-span-6">
            <GlassPanel
              title="Configurable Event Parameters"
              subtitle="Live tuning for sabotage charge, cooldown, and elimination rules"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="font-mono text-[11px] text-slate-400">
                    Sabotage Charge / Sec
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={rules.sabotageChargePerSecond}
                    onChange={(e) =>
                      updateRules({ sabotageChargePerSecond: Number(e.target.value) || 1 })
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                  />
                </label>

                <label className="block">
                  <span className="font-mono text-[11px] text-slate-400">
                    Sabotage Cooldown (sec)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={600}
                    value={rules.sabotageCooldownSeconds}
                    onChange={(e) =>
                      updateRules({ sabotageCooldownSeconds: Number(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                  />
                </label>

                <label className="block">
                  <span className="font-mono text-[11px] text-slate-400">
                    Default Sabotage Points
                  </span>
                  <input
                    type="number"
                    min={50}
                    max={2000}
                    value={rules.sabotagePoints}
                    onChange={(e) =>
                      updateRules({ sabotagePoints: Number(e.target.value) || 450 })
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                  />
                </label>

                <label className="block">
                  <span className="font-mono text-[11px] text-slate-400">
                    Elimination Score Deduction
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={5000}
                    value={rules.eliminationPenalty}
                    onChange={(e) =>
                      updateRules({ eliminationPenalty: Number(e.target.value) || 1000 })
                    }
                    className="mt-1 w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                  />
                </label>
              </div>
              <p className="mt-4 font-mono text-xs text-slate-400">
                Round schedule defaults: 22m Active Gameplay • 3m Clue Revelation • 5m Emergency
                Meeting.
              </p>
            </GlassPanel>
          </div>
        </div>
      )}

      {/* D. SABOTAGE MANAGEMENT */}
      {tab === 'sabotage' && (
        <GlassPanel
          title="Sabotage Moderation Queue & History"
          subtitle="Source Impostor squads are visible strictly to Admin Overwatch"
        >
          <div className="space-y-3">
            {sabotageRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/80 p-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge
                      tone={
                        req.status === 'pending'
                          ? 'amber'
                          : req.status === 'approved'
                          ? 'crimson'
                          : 'slate'
                      }
                      dot={req.status === 'pending'}
                    >
                      {req.status.toUpperCase()}
                    </StatusBadge>
                    <span className="font-display text-sm font-bold text-white">
                      {req.actionName}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {ZONE_BY_ID[req.zoneId].code} • Round {req.round}
                    </span>
                  </div>
                  <div className="mt-1.5 font-mono text-xs text-slate-300">
                    Source: <strong className="text-rose-300">{req.sourceTeamId}</strong> → Target:{' '}
                    <strong className="text-cyan-300">{req.targetTeamId}</strong>
                  </div>
                </div>

                {req.status === 'pending' ? (
                  <div className="flex items-center gap-2">
                    <SciFiButton
                      size="sm"
                      variant="emerald"
                      icon={<Check className="h-3.5 w-3.5" />}
                      onClick={() => resolveSabotageRequest(req.id, 'approved')}
                    >
                      Approve
                    </SciFiButton>
                    <SciFiButton
                      size="sm"
                      variant="crimson"
                      icon={<X className="h-3.5 w-3.5" />}
                      onClick={() => resolveSabotageRequest(req.id, 'rejected')}
                    >
                      Reject
                    </SciFiButton>
                  </div>
                ) : (
                  <div className="font-mono text-xs text-slate-400">
                    {req.status === 'approved'
                      ? `+${req.pointsAwarded} pts awarded to ${req.sourceTeamId}`
                      : 'Blocked by Overwatch'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </GlassPanel>
      )}

      {/* E. CLUE MANAGEMENT */}
      {tab === 'clues' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {ZONES.map((z) => (
              <button
                key={z.id}
                type="button"
                onClick={() => setSelectedZoneId(z.id)}
                className={`rounded-xl border px-3 py-1.5 font-mono text-xs ${
                  selectedZoneId === z.id
                    ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                    : 'border-white/10 bg-slate-950 text-slate-400'
                }`}
              >
                {z.code} Clues ({clues.filter((c) => c.zoneId === z.id && c.revealed).length}/
                {clues.filter((c) => c.zoneId === z.id).length})
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <GlassPanel
                title={editingClueId ? 'Edit Zone Clue' : `Add Clue for ${selectedZone.code}`}
                subtitle="Clues must never reveal source team identity"
              >
                <form onSubmit={handleSaveClue} className="space-y-3">
                  <input
                    type="text"
                    value={newClueTitle}
                    onChange={(e) => setNewClueTitle(e.target.value)}
                    placeholder="Clue headline (e.g. Cryo Conduit Surge)"
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs text-white"
                    required
                  />
                  <textarea
                    rows={4}
                    value={newClueDesc}
                    onChange={(e) => setNewClueDesc(e.target.value)}
                    placeholder="Forensic description narrowing down suspects..."
                    className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs text-white"
                    required
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newClueCategory}
                      onChange={(e) => setNewClueCategory(e.target.value as Clue['category'])}
                      className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                    >
                      <option value="TELEMETRY">TELEMETRY</option>
                      <option value="ACCESS_LOG">ACCESS_LOG</option>
                      <option value="SIGNAL_DRIFT">SIGNAL_DRIFT</option>
                      <option value="BIOMETRIC">BIOMETRIC</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={newClueSignal}
                      onChange={(e) => setNewClueSignal(Number(e.target.value) || 80)}
                      className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <SciFiButton
                      type="submit"
                      size="sm"
                      variant="cyan"
                      icon={<Plus className="h-3.5 w-3.5" />}
                    >
                      {editingClueId ? 'Update Clue' : 'Add Clue'}
                    </SciFiButton>
                    {editingClueId && (
                      <SciFiButton
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingClueId(null);
                          setNewClueTitle('');
                          setNewClueDesc('');
                        }}
                      >
                        Cancel
                      </SciFiButton>
                    )}
                  </div>
                </form>
              </GlassPanel>
            </div>

            <div className="lg:col-span-7">
              <GlassPanel title={`${selectedZone.name} Clue Registry`}>
                <div className="space-y-3">
                  {zoneClues.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-white/10 bg-slate-950/75 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <StatusBadge tone={c.revealed ? 'emerald' : 'slate'}>
                            {c.revealed ? 'REVEALED' : 'HIDDEN'}
                          </StatusBadge>
                          <span className="font-mono text-[11px] text-amber-300">
                            R{c.round} • {c.category} ({c.signalStrength}%)
                          </span>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewClue(c)}
                            className="rounded-lg border border-white/15 px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:bg-white/10"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingClueId(c.id);
                              setNewClueTitle(c.title);
                              setNewClueDesc(c.description);
                              setNewClueCategory(c.category);
                              setNewClueSignal(c.signalStrength);
                            }}
                            className="rounded-lg border border-white/15 px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:bg-white/10"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleClueReveal(c.id)}
                            className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] text-cyan-200 hover:bg-cyan-500/25"
                          >
                            {c.revealed ? 'Hide' : 'Reveal Clue'}
                          </button>
                        </div>
                      </div>
                      <h5 className="mt-2 font-display text-sm font-bold text-white">{c.title}</h5>
                      <p className="mt-1 text-xs text-slate-300">{c.description}</p>
                    </div>
                  ))}
                </div>
              </GlassPanel>
            </div>
          </div>

          {previewClue && (
            <div className="rounded-2xl border border-amber-400/45 bg-amber-950/30 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-amber-300">
                  <Eye className="h-4 w-4" />
                  PARTICIPANT PREVIEW — {previewClue.title}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewClue(null)}
                  className="font-mono text-xs text-slate-300 hover:text-white"
                >
                  Close Preview
                </button>
              </div>
              <p className="mt-2 text-xs text-slate-200">{previewClue.description}</p>
            </div>
          )}
        </div>
      )}

      {/* F. EMERGENCY MEETING & ELIMINATION */}
      {tab === 'meeting' && (
        <div className="space-y-5">
          <GlassPanel
            danger
            title={`Automated Round ${currentRound} Tribunal Monitor`}
            subtitle={`Phase: ${currentPhase} • Majority rule >50% of valid zone votes`}
          >
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {ZONES.map((z) => {
                const summary = summarizeZoneVotes(
                  z.id,
                  teams,
                  votes,
                  currentRound,
                  rules.eliminationMajorityThreshold
                );
                const elim = eliminations.find(
                  (e) => e.round === currentRound && e.zoneId === z.id
                );

                return (
                  <div
                    key={z.id}
                    className="rounded-xl border border-white/10 bg-slate-950/75 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-white">{z.code}</span>
                      <StatusBadge tone={elim ? 'crimson' : 'amber'}>
                        {summary.totalVotesCast}/{summary.activeTeamCount} VOTES
                      </StatusBadge>
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-slate-400">{z.name}</p>
                    <div className="mt-3 space-y-1 font-mono text-xs text-slate-300">
                      <div>
                        Leader: <strong>{summary.leadingTeamId ?? 'None'}</strong> (
                        {summary.leadingVotes})
                      </div>
                      <div>
                        Threshold:{' '}
                        {summary.hasStrictMajority
                          ? 'Majority Reached'
                          : summary.isTie
                          ? 'Tied'
                          : 'No Majority'}
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <SciFiButton
                        size="sm"
                        variant="ghost"
                        onClick={() => simulateRemainingZoneVotes(z.id)}
                      >
                        Simulate Votes
                      </SciFiButton>
                      <SciFiButton
                        size="sm"
                        variant="crimson"
                        onClick={() => resolveZoneMeetingNow(z.id)}
                      >
                        Resolve Zone
                      </SciFiButton>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassPanel>

          <GlassPanel
            title="Direct Elimination & Post-Elimination Spectator Control"
            subtitle="Eliminates squad, deducts 1000 points, plays ejection sequence, and reveals role"
          >
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={adjustTeamId}
                onChange={(e) => setAdjustTeamId(e.target.value)}
                className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.id} — {t.name} ({t.status})
                  </option>
                ))}
              </select>
              <SciFiButton
                variant="crimson"
                size="sm"
                icon={<AlertOctagon className="h-3.5 w-3.5" />}
                onClick={() => triggerAdminElimination(adjustTeamId)}
              >
                Execute Ejection Protocol
              </SciFiButton>
            </div>
          </GlassPanel>
        </div>
      )}

      {/* G. SCORE MANAGEMENT */}
      {tab === 'scores' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <GlassPanel title="Manual Score Adjustment" subtitle="Task, sabotage, and penalty overrides">
              <div className="space-y-3">
                <select
                  value={adjustTeamId}
                  onChange={(e) => setAdjustTeamId(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id} — {t.name} ({t.score} pts)
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={adjustDelta}
                  onChange={(e) => setAdjustDelta(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                />
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="Adjustment reason"
                  className="w-full rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-xs text-white"
                />
                <SciFiButton
                  variant="cyan"
                  size="sm"
                  icon={<ShieldAlert className="h-3.5 w-3.5" />}
                  onClick={() => adjustTeamScore(adjustTeamId, adjustDelta, adjustReason)}
                >
                  Apply Score Adjustment
                </SciFiButton>
              </div>
            </GlassPanel>
          </div>

          <div className="lg:col-span-7">
            <GlassPanel title="Score Audit Telemetry Log">
              {scoreAudit.length === 0 ? (
                <p className="font-mono text-xs text-slate-400">
                  No score mutations recorded yet in this session. Complete tasks, approve sabotages,
                  or adjust scores to populate the audit feed.
                </p>
              ) : (
                <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                  {scoreAudit.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-950/75 px-3 py-2 font-mono text-xs"
                    >
                      <div>
                        <span className="font-bold text-white">{entry.teamId}</span>
                        <span className="mx-2 text-slate-500">•</span>
                        <span className="text-slate-300">{entry.reason}</span>
                      </div>
                      <span
                        className={
                          entry.delta >= 0 ? 'font-bold text-emerald-400' : 'font-bold text-rose-400'
                        }
                      >
                        {entry.delta >= 0 ? `+${entry.delta}` : entry.delta} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </GlassPanel>
          </div>
        </div>
      )}

      {/* H. FINAL RESULTS */}
      {tab === 'results' && <WinnerCeremony embedded />}
    </div>
  );
};
