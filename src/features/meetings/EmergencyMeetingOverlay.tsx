import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  MessageSquare,
  Send,
  ShieldAlert,
  Sparkles,
  Vote,
} from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { ZONE_BY_ID } from '../../data/zones';
import { summarizeZoneVotes } from '../../services/mock/votingService';
import type { Team } from '../../types/game';
import { AstronautCharacter } from '../../components/characters/AstronautCharacter';
import { GlassPanel, StatusBadge } from '../../components/common/GlassPanel';
import { SciFiButton } from '../../components/common/SciFiButton';

interface EmergencyMeetingOverlayProps {
  team: Team;
}

export const EmergencyMeetingOverlay: React.FC<EmergencyMeetingOverlayProps> = ({ team }) => {
  const {
    teams,
    votes,
    currentRound,
    secondsRemaining,
    eliminations,
    rules,
    castVote,
    simulateRemainingZoneVotes,
    resolveZoneMeetingNow,
  } = useGame();

  const [selectedTarget, setSelectedTarget] = useState<string | 'SKIP' | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Array<{ id: string; sender: string; text: string }>>([
    {
      id: 'm1',
      sender: 'SYSTEM // TRIBUNAL',
      text: 'Scheduled Emergency Meeting initiated. Review Phase B clues and cast 1 ballot per active squad.',
    },
    {
      id: 'm2',
      sender: 'SECTOR TELEMETRY',
      text: 'Elimination requires strictly >50% of valid ballots cast in this zone. Ties result in no ejection.',
    },
  ]);

  const effectiveZoneId = team.status === 'eliminated' && team.spectatorZoneId ? team.spectatorZoneId : team.zoneId;
  const zone = ZONE_BY_ID[effectiveZoneId];
  const zoneTeams = teams.filter((t) => t.zoneId === effectiveZoneId);
  const activeZoneTeams = zoneTeams.filter((t) => t.status === 'active');

  const summary = summarizeZoneVotes(
    effectiveZoneId,
    teams,
    votes,
    currentRound,
    rules.eliminationMajorityThreshold
  );

  const myVote = votes.find(
    (v) => v.round === currentRound && v.voterTeamId === team.id
  );
  const roundElimination = eliminations.find(
    (e) => e.round === currentRound && e.zoneId === effectiveZoneId
  );

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || team.status === 'eliminated') return;
    setMessages((prev) => [
      ...prev,
      { id: `msg-${Date.now()}`, sender: `${team.name} (${team.id})`, text: chatInput.trim() },
    ]);
    setChatInput('');
  };

  const handleCastVote = () => {
    if (!selectedTarget || team.status === 'eliminated') return;
    castVote(team.id, selectedTarget);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-5"
    >
      {/* Red Emergency Alarm Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-rose-500/60 bg-gradient-to-r from-rose-950/90 via-red-950/80 to-rose-950/90 p-5 shadow-[0_0_50px_rgba(244,63,94,0.25)]">
        <div className="animate-alarm-flash pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(244,63,94,0.35),transparent_70%)]" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-rose-400/50 bg-rose-500/20">
              <AlertTriangle className="h-6 w-6 text-rose-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone="crimson" dot>
                  AUTOMATED SCHEDULE // PHASE C
                </StatusBadge>
                <span className="font-mono text-xs text-rose-200">{zone.name}</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-black tracking-wider text-white sm:text-2xl">
                EMERGENCY MEETING TRIBUNAL
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-xl border border-rose-400/40 bg-black/50 px-4 py-2 text-right font-mono">
              <div className="text-[10px] text-rose-300 uppercase">Ballots Submitted</div>
              <div className="text-lg font-bold text-white">
                {summary.totalVotesCast} / {summary.activeTeamCount}
              </div>
            </div>
            <div className="rounded-xl border border-rose-400/40 bg-black/50 px-4 py-2 text-right font-mono">
              <div className="text-[10px] text-rose-300 uppercase">Meeting Timer</div>
              <div className="text-lg font-bold text-rose-200">
                {Math.floor(secondsRemaining / 60)}m {secondsRemaining % 60}s
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Voting + Discussion Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Voting Grid */}
        <div className="lg:col-span-8">
          <GlassPanel
            danger
            title={`Zone Tribunal Ballot (${zone.code})`}
            subtitle="Majority rule: strictly >50% of valid zone votes required for ejection"
            rightSlot={
              myVote ? (
                <StatusBadge tone="emerald" dot>
                  VOTE LOCKED: {myVote.targetTeamId}
                </StatusBadge>
              ) : (
                <StatusBadge tone="amber" dot>
                  {team.status === 'eliminated' ? 'SPECTATOR VIEW' : 'BALLOT PENDING'}
                </StatusBadge>
              )
            }
          >
            {roundElimination && (
              <div className="mb-4 rounded-xl border border-rose-400/45 bg-rose-950/60 p-4 font-mono text-xs text-rose-100">
                {roundElimination.teamName ? (
                  <span>
                    <strong>TRIBUNAL RESULT:</strong> {roundElimination.teamName} was ejected (
                    {roundElimination.voteCount}/{roundElimination.totalValidVotes} votes) • Role
                    revealed:{' '}
                    <strong className="uppercase">{roundElimination.revealedRole}</strong> • -
                    {roundElimination.pointsDeducted} pts.
                  </span>
                ) : (
                  <span>
                    <strong>TRIBUNAL RESULT:</strong>{' '}
                    {roundElimination.reason === 'TIE'
                      ? 'Vote ended in a tie — no squad ejected.'
                      : 'No squad achieved >50% majority — no ejection.'}
                  </span>
                )}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {zoneTeams.map((candidate) => {
                const isEliminated = candidate.status === 'eliminated';
                const voteInfo = summary.tallyByTeam.find((t) => t.teamId === candidate.id);
                const votesForCandidate = voteInfo?.votes ?? 0;
                const pct = voteInfo ? Math.round(voteInfo.percentage) : 0;
                const isSelected = selectedTarget === candidate.id;
                const hasVoted = votes.some(
                  (v) => v.round === currentRound && v.voterTeamId === candidate.id
                );

                return (
                  <button
                    key={candidate.id}
                    type="button"
                    disabled={isEliminated || team.status === 'eliminated' || Boolean(roundElimination)}
                    onClick={() => setSelectedTarget(candidate.id)}
                    className={`relative flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition ${
                      isEliminated
                        ? 'cursor-not-allowed border-white/5 bg-slate-950/40 opacity-45'
                        : isSelected
                        ? 'border-rose-400 bg-rose-500/20 shadow-[0_0_20px_rgba(244,63,94,0.25)]'
                        : 'border-white/10 bg-slate-950/65 hover:border-rose-400/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <AstronautCharacter
                        suitColor={candidate.members[0].suitColor}
                        size={38}
                        float={false}
                        eliminated={isEliminated}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-display text-xs font-bold text-white">
                            {candidate.name}
                          </span>
                          {candidate.id === team.id && (
                            <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-mono text-[9px] text-cyan-300">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {candidate.id} • {isEliminated ? 'EJECTED' : hasVoted ? 'VOTED ✓' : 'THINKING...'}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-right font-mono">
                      <div className="text-xs font-bold text-rose-200">{votesForCandidate} votes</div>
                      <div className="text-[10px] text-slate-400">{pct}%</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Skip & Action Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={team.status === 'eliminated' || Boolean(roundElimination)}
                  onClick={() => setSelectedTarget('SKIP')}
                  className={`rounded-xl border px-3.5 py-2 font-mono text-xs transition ${
                    selectedTarget === 'SKIP'
                      ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                      : 'border-white/15 bg-slate-900/70 text-slate-300 hover:border-amber-400/40'
                  }`}
                >
                  SKIP VOTE ({summary.skipVotes})
                </button>

                <SciFiButton
                  variant="crimson"
                  size="sm"
                  disabled={!selectedTarget || team.status === 'eliminated' || Boolean(roundElimination)}
                  icon={<Vote className="h-3.5 w-3.5" />}
                  onClick={handleCastVote}
                >
                  {myVote ? 'Update Ballot' : 'Submit Vote'}
                </SciFiButton>
              </div>

              {/* Prototype Simulation Controls for Live Testing */}
              {!roundElimination && (
                <div className="flex flex-wrap items-center gap-2">
                  <SciFiButton
                    variant="ghost"
                    size="sm"
                    icon={<Sparkles className="h-3.5 w-3.5 text-amber-300" />}
                    onClick={() => simulateRemainingZoneVotes(effectiveZoneId)}
                  >
                    Simulate Zone Ballots
                  </SciFiButton>
                  <SciFiButton
                    variant="violet"
                    size="sm"
                    icon={<ShieldAlert className="h-3.5 w-3.5" />}
                    onClick={() => resolveZoneMeetingNow(effectiveZoneId)}
                  >
                    Tally &amp; Resolve
                  </SciFiButton>
                </div>
              )}
            </div>

            {/* Majority Threshold Progress */}
            <div className="mt-4 rounded-xl border border-white/10 bg-black/40 p-3 font-mono text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300">
                <span>
                  Leading Candidate:{' '}
                  <strong className="text-white">
                    {summary.leadingTeamId ?? 'None'} ({summary.leadingVotes} votes)
                  </strong>
                </span>
                <span>
                  Majority Status:{' '}
                  {summary.isTie ? (
                    <span className="text-amber-300">TIE (NO ELIMINATION)</span>
                  ) : summary.hasStrictMajority ? (
                    <span className="text-rose-300">STRICT MAJORITY REACHED (&gt;50%)</span>
                  ) : (
                    <span className="text-slate-400">BELOW 50% THRESHOLD</span>
                  )}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  style={{
                    width: `${Math.min(100, (summary.totalVotesCast / Math.max(1, activeZoneTeams.length)) * 100)}%`,
                  }}
                  className="h-full bg-gradient-to-r from-rose-500 to-amber-400 transition-all duration-300"
                />
              </div>
            </div>
          </GlassPanel>
        </div>

        {/* Zone Discussion Channel */}
        <div className="lg:col-span-4">
          <GlassPanel
            title="Zone Comms Channel"
            subtitle="Simulated live tribunal discussion"
            rightSlot={<CheckCircle2 className="h-4 w-4 text-rose-400" />}
          >
            <div className="flex h-72 flex-col justify-between">
              <div className="space-y-2.5 overflow-y-auto pr-1">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-white/10 bg-slate-950/75 p-2.5 text-xs"
                  >
                    <div className="font-mono text-[10px] font-bold text-cyan-300">{m.sender}</div>
                    <p className="mt-1 text-slate-200">{m.text}</p>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendChat} className="mt-3 flex gap-2 border-t border-white/10 pt-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={team.status === 'eliminated'}
                  placeholder={
                    team.status === 'eliminated' ? 'Spectator mode — chat muted' : 'Share deduction...'
                  }
                  className="flex-1 rounded-xl border border-white/15 bg-slate-950/90 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-rose-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={team.status === 'eliminated'}
                  className="rounded-xl border border-rose-400/40 bg-rose-500/20 px-3 py-2 text-rose-200 transition hover:bg-rose-500/30 disabled:opacity-40"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
            <div className="mt-2 flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
              <MessageSquare className="h-3 w-3" />
              Channel isolated strictly to {zone.name}.
            </div>
          </GlassPanel>
        </div>
      </div>
    </motion.div>
  );
};
