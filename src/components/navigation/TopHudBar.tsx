import React from 'react';
import {
  Activity,
  Award,
  Clock,
  LogOut,
  ShieldAlert,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { ZONE_BY_ID } from '../../data/zones';
import { StatusBadge } from '../common/GlassPanel';

function formatCountdown(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TopHudBar: React.FC = () => {
  const {
    view,
    navigate,
    session,
    logout,
    activeTeam,
    currentRound,
    currentPhase,
    secondsRemaining,
    timerPaused,
    rules,
    reducedMotion,
    setReducedMotion,
  } = useGame();

  const phaseLabel: Record<string, string> = {
    LOBBY: 'STANDBY',
    ACTIVE_GAMEPLAY: 'PHASE A // ACTIVE GAMEPLAY',
    CLUE_REVELATION: 'PHASE B // CLUE REVELATION',
    EMERGENCY_MEETING: 'PHASE C // EMERGENCY MEETING',
    EVENT_COMPLETE: 'PROTOCOL COMPLETE',
  };

  const phaseTone =
    currentPhase === 'EMERGENCY_MEETING'
      ? 'crimson'
      : currentPhase === 'CLUE_REVELATION'
      ? 'amber'
      : currentPhase === 'EVENT_COMPLETE'
      ? 'emerald'
      : 'cyan';

  const zone = activeTeam ? ZONE_BY_ID[activeTeam.zoneId] : null;

  return (
    <header className="sticky top-0 z-40 border-b border-cyan-500/20 bg-[#050916]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-400/40 bg-cyan-500/10 shadow-[0_0_18px_rgba(34,211,238,0.2)] transition group-hover:scale-105">
            <Activity className="h-5 w-5 text-cyan-300" />
          </div>
          <div>
            <div className="font-display text-sm font-extrabold tracking-[0.2em] text-white sm:text-base">
              IMPOSTER <span className="text-cyan-400">PROTOCOL</span>
            </div>
            <div className="font-mono text-[10px] tracking-widest text-slate-400">
              {zone ? `${zone.code} // ${zone.name}` : '5-ZONE SPACE INVESTIGATION'}
            </div>
          </div>
        </button>

        {/* Round & Phase Telemetry */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <StatusBadge tone="violet">
            ROUND {currentRound}/{rules.totalRounds}
          </StatusBadge>
          <StatusBadge tone={phaseTone} dot>
            {phaseLabel[currentPhase]}
          </StatusBadge>
          <div
            className={`flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
              currentPhase === 'EMERGENCY_MEETING'
                ? 'border-rose-400/50 bg-rose-500/15 text-rose-200'
                : 'border-cyan-400/30 bg-slate-900/80 text-cyan-200'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>{formatCountdown(secondsRemaining)}</span>
            {timerPaused && <span className="text-[10px] text-amber-300">(PAUSED)</span>}
          </div>
        </div>

        {/* Navigation Actions (NEVER displays team role) */}
        <nav className="flex flex-wrap items-center gap-2">
          {session?.kind === 'participant' && (
            <button
              type="button"
              onClick={() => navigate('participant')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                view === 'participant'
                  ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                  : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-cyan-400/40 hover:text-white'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Command Deck
            </button>
          )}

          {session?.kind === 'admin' && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                view === 'admin'
                  ? 'border-amber-400/60 bg-amber-500/15 text-amber-200'
                  : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-amber-400/40 hover:text-white'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Overwatch
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('leaderboard')}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
              view === 'leaderboard'
                ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-cyan-400/40 hover:text-white'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            Leaderboard
          </button>

          {currentPhase === 'EVENT_COMPLETE' && (
            <button
              type="button"
              onClick={() => navigate('results')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                view === 'results'
                  ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                  : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-emerald-400/40 hover:text-white'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              Final Podium
            </button>
          )}

          <button
            type="button"
            onClick={() => setReducedMotion(!reducedMotion)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition ${
              reducedMotion
                ? 'border-violet-400/50 bg-violet-500/15 text-violet-200'
                : 'border-white/10 bg-slate-900/60 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle Reduced Motion"
          >
            <Sparkles className="h-3 w-3" />
            {reducedMotion ? 'Motion: Low' : 'Motion: Full'}
          </button>

          {session ? (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-1.5 font-mono text-xs text-rose-200 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Exit
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('login')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/45 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs text-cyan-200 transition hover:bg-cyan-500/25"
            >
              Authenticate
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};
