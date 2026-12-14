import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, KeyRound, ShieldAlert, Terminal, Users } from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { AstronautCharacter } from '../../components/characters/AstronautCharacter';
import { GlassPanel, StatusBadge } from '../../components/common/GlassPanel';
import { SciFiButton } from '../../components/common/SciFiButton';

export const LoginPortal: React.FC = () => {
  const { loginParticipant, loginAdmin, navigate } = useGame();
  const [mode, setMode] = useState<'team' | 'admin'>('team');

  const [teamId, setTeamId] = useState('AEG-01');
  const [accessCode, setAccessCode] = useState('aeg-01#2026');
  const [adminId, setAdminId] = useState('ADMIN-01');
  const [adminPass, setAdminPass] = useState('ORBITAL-CMD');
  const [error, setError] = useState<string | null>(null);

  const handleTeamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginParticipant(teamId, accessCode);
    if (!res.ok) setError(res.error ?? 'Authentication failed.');
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginAdmin(adminId, adminPass);
    if (!res.ok) setError(res.error ?? 'Admin authentication failed.');
  };

  const fillDemoTeam = (id: string) => {
    setMode('team');
    setTeamId(id);
    setAccessCode(`${id.toLowerCase()}#2026`);
    setError(null);
  };

  return (
    <div className="relative z-10 mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-16">
      <button
        type="button"
        onClick={() => navigate('landing')}
        className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-slate-400 transition hover:text-cyan-300"
      >
        <ArrowLeft className="h-4 w-4" />
        RETURN TO ORBITAL ENTRY
      </button>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Auth Card */}
        <div className="lg:col-span-7">
          <GlassPanel
            title="Airlock Authentication Terminal"
            subtitle="Simulated frontend access control — select Participant or Overwatch mode"
            danger={mode === 'admin'}
          >
            {/* Mode Switcher */}
            <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-slate-950/70 p-1.5">
              <button
                type="button"
                onClick={() => {
                  setMode('team');
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 font-display text-xs font-bold tracking-wider uppercase transition ${
                  mode === 'team'
                    ? 'bg-cyan-500/20 text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.2)] ring-1 ring-cyan-400/50'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="h-4 w-4" />
                Team Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('admin');
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 font-display text-xs font-bold tracking-wider uppercase transition ${
                  mode === 'admin'
                    ? 'bg-rose-500/20 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.2)] ring-1 ring-rose-400/50'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <ShieldAlert className="h-4 w-4" />
                Admin Login
              </button>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 rounded-xl border border-rose-500/50 bg-rose-950/60 px-4 py-3 font-mono text-xs text-rose-200"
              >
                [AUTH_DENIED] {error}
              </motion.div>
            )}

            {mode === 'team' ? (
              <form onSubmit={handleTeamSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block font-mono text-xs tracking-wider text-slate-300 uppercase">
                    Team ID (e.g. AEG-01, NYX-04, KES-01)
                  </label>
                  <input
                    type="text"
                    value={teamId}
                    onChange={(e) => setTeamId(e.target.value)}
                    placeholder="AEG-01"
                    className="w-full rounded-xl border border-cyan-400/30 bg-slate-950/80 px-4 py-3 font-mono text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-xs tracking-wider text-slate-300 uppercase">
                    Squad Access Password
                  </label>
                  <input
                    type="password"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-cyan-400/30 bg-slate-950/80 px-4 py-3 font-mono text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    required
                  />
                </div>
                <SciFiButton
                  type="submit"
                  variant="cyan"
                  size="lg"
                  className="w-full"
                  icon={<KeyRound className="h-4 w-4" />}
                >
                  Authenticate Squad Terminal
                </SciFiButton>
              </form>
            ) : (
              <form onSubmit={handleAdminSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block font-mono text-xs tracking-wider text-rose-200 uppercase">
                    Overwatch Operator ID
                  </label>
                  <input
                    type="text"
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    className="w-full rounded-xl border border-rose-400/35 bg-slate-950/80 px-4 py-3 font-mono text-sm text-white focus:border-rose-400 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-xs tracking-wider text-rose-200 uppercase">
                    Command Passcode
                  </label>
                  <input
                    type="password"
                    value={adminPass}
                    onChange={(e) => setAdminPass(e.target.value)}
                    className="w-full rounded-xl border border-rose-400/35 bg-slate-950/80 px-4 py-3 font-mono text-sm text-white focus:border-rose-400 focus:outline-none"
                    required
                  />
                </div>
                <SciFiButton
                  type="submit"
                  variant="crimson"
                  size="lg"
                  className="w-full"
                  icon={<ShieldAlert className="h-4 w-4" />}
                >
                  Enter Command Overwatch
                </SciFiButton>
              </form>
            )}
          </GlassPanel>
        </div>

        {/* Demo Quick-Access & Instructions */}
        <div className="space-y-5 lg:col-span-5">
          <GlassPanel
            title="Prototype Quick-Load Presets"
            subtitle="Test Crewmate, Secret Impostor (ALT+M), or Admin flows"
          >
            <div className="space-y-3">
              <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/5 p-3.5">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="cyan">Demo Squad A</StatusBadge>
                  <span className="font-mono text-[11px] text-slate-400">Zone 1 // Aegis</span>
                </div>
                <p className="mt-2 font-mono text-xs text-slate-300">
                  ID: <strong className="text-white">AEG-01</strong> • Pass:{' '}
                  <strong className="text-white">aeg-01#2026</strong>
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Standard squad profile (Crewmate simulation). Earns points from coding tasks.
                </p>
                <div className="mt-3 flex gap-2">
                  <SciFiButton
                    size="sm"
                    variant="cyan"
                    onClick={() => loginParticipant('AEG-01', 'aeg-01#2026')}
                  >
                    Launch AEG-01
                  </SciFiButton>
                  <SciFiButton size="sm" variant="ghost" onClick={() => fillDemoTeam('AEG-01')}>
                    Fill Form
                  </SciFiButton>
                </div>
              </div>

              <div className="rounded-xl border border-violet-400/25 bg-violet-500/5 p-3.5">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="violet">Demo Squad B</StatusBadge>
                  <span className="font-mono text-[11px] text-slate-400">Zone 1 // Aegis</span>
                </div>
                <p className="mt-2 font-mono text-xs text-slate-300">
                  ID: <strong className="text-white">AEG-04</strong> • Pass:{' '}
                  <strong className="text-white">aeg-04#2026</strong>
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Identical UI — press <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-cyan-300">ALT + M</kbd> inside dashboard to unlock covert sabotage panel.
                </p>
                <div className="mt-3 flex gap-2">
                  <SciFiButton
                    size="sm"
                    variant="violet"
                    onClick={() => loginParticipant('AEG-04', 'aeg-04#2026')}
                  >
                    Launch AEG-04
                  </SciFiButton>
                  <SciFiButton size="sm" variant="ghost" onClick={() => fillDemoTeam('AEG-04')}>
                    Fill Form
                  </SciFiButton>
                </div>
              </div>

              <div className="rounded-xl border border-rose-400/30 bg-rose-500/5 p-3.5">
                <div className="flex items-center justify-between">
                  <StatusBadge tone="crimson">Overwatch Admin</StatusBadge>
                  <span className="font-mono text-[11px] text-slate-400">All 5 Zones</span>
                </div>
                <p className="mt-2 font-mono text-xs text-slate-300">
                  ID: <strong className="text-white">ADMIN-01</strong> • Pass:{' '}
                  <strong className="text-white">ORBITAL-CMD</strong>
                </p>
                <div className="mt-3">
                  <SciFiButton
                    size="sm"
                    variant="crimson"
                    icon={<Terminal className="h-3.5 w-3.5" />}
                    onClick={() => loginAdmin('ADMIN-01', 'ORBITAL-CMD')}
                  >
                    Instant Admin Access
                  </SciFiButton>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-4 border-t border-white/10 pt-4">
              <AstronautCharacter suitColor="cyan" size={50} float={false} />
              <AstronautCharacter suitColor="violet" size={50} float={false} />
              <p className="text-xs text-slate-400">
                Any of the 60 teams (<code className="text-cyan-300">AEG-01..12</code>,{' '}
                <code className="text-amber-300">NYX-01..12</code>,{' '}
                <code className="text-emerald-300">KES-01..12</code>,{' '}
                <code className="text-violet-300">VES-01..12</code>,{' '}
                <code className="text-sky-300">HEL-01..12</code>) can sign in using password{' '}
                <code className="text-white">&lt;lowercase-id&gt;#2026</code>.
              </p>
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
};
