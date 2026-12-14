import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertOctagon, CheckCircle2, Clock, Crosshair, Flame, ShieldOff, X } from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { SABOTAGE_ACTIONS } from '../../data/rules';
import { canAccessSabotageProtocol } from '../../services/mock/roleAccessService';
import type { Team } from '../../types/game';
import { StatusBadge } from '../../components/common/GlassPanel';
import { SciFiButton } from '../../components/common/SciFiButton';

interface SecretSabotageModalProps {
  team: Team;
  open: boolean;
  onClose: () => void;
}

/**
 * COVERT IMPOSTOR INTERFACE (ALT + M)
 * Strictly gated by `canAccessSabotageProtocol(team.id)`.
 * Supports Escape to close. Never rendered for Crewmates.
 */
export const SecretSabotageModal: React.FC<SecretSabotageModalProps> = ({
  team,
  open,
  onClose,
}) => {
  const {
    teams,
    rules,
    currentPhase,
    sabotageChargeByTeam,
    sabotageCooldownByTeam,
    sabotageRequests,
    submitSabotageRequest,
  } = useGame();

  const [selectedTargetId, setSelectedTargetId] = useState<string>('');
  const [selectedActionId, setSelectedActionId] = useState<string>(SABOTAGE_ACTIONS[0].id);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const isAuthorizedImpostor = canAccessSabotageProtocol(team.id);

  const eligibleTargets = teams.filter(
    (t) => t.zoneId === team.zoneId && t.id !== team.id && t.status === 'active'
  );
  const effectiveTargetId =
    selectedTargetId && eligibleTargets.some((t) => t.id === selectedTargetId)
      ? selectedTargetId
      : eligibleTargets[0]?.id ?? '';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, open]);

  if (!isAuthorizedImpostor) return null;

  const charge = Math.round(sabotageChargeByTeam[team.id] ?? 0);
  const cooldown = Math.round(sabotageCooldownByTeam[team.id] ?? 0);
  const chargePct = Math.min(100, (charge / rules.sabotageMaxCharge) * 100);
  const canLaunch =
    currentPhase === 'ACTIVE_GAMEPLAY' &&
    team.status === 'active' &&
    charge >= rules.sabotageMaxCharge &&
    cooldown <= 0 &&
    Boolean(effectiveTargetId);

  const myHistory = sabotageRequests.filter((r) => r.sourceTeamId === team.id);

  const handleLaunch = () => {
    const res = submitSabotageRequest(team.id, effectiveTargetId, selectedActionId);
    setFeedback({ ok: res.ok, text: res.message });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.92, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 14, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="hud-glass-danger relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl p-6"
          >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rose-500/30 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <StatusBadge tone="crimson" dot>
                    COVERT OVERRIDE // ALT+M
                  </StatusBadge>
                  <span className="font-mono text-[11px] text-rose-300/80">
                    ESC TO CONCEAL TERMINAL
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl font-black tracking-wider text-rose-100 uppercase">
                  Sabotage Control Matrix
                </h2>
                <p className="mt-0.5 text-xs text-rose-200/75">
                  Points for your squad are awarded ONLY from approved sabotages, not coding tasks.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-rose-400/35 bg-rose-950/60 p-2 text-rose-200 transition hover:bg-rose-800/60"
                aria-label="Close Sabotage Panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Charge Meter & Cooldown */}
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-rose-500/30 bg-black/50 p-4 sm:col-span-2">
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="flex items-center gap-1.5 text-rose-200">
                    <Flame className="h-4 w-4 text-rose-400" />
                    SABOTAGE CAPACITOR
                  </span>
                  <span className="font-bold text-white">
                    {charge} / {rules.sabotageMaxCharge}
                  </span>
                </div>
                <div className="mt-2.5 h-3.5 w-full overflow-hidden rounded-full bg-rose-950/70 p-0.5 ring-1 ring-rose-500/30">
                  <motion.div
                    animate={{ width: `${chargePct}%` }}
                    transition={{ duration: 0.35 }}
                    className={`h-full rounded-full ${
                      charge >= rules.sabotageMaxCharge
                        ? 'bg-gradient-to-r from-rose-500 via-red-400 to-amber-300 shadow-[0_0_16px_rgba(244,63,94,0.8)]'
                        : 'bg-gradient-to-r from-rose-800 to-rose-500'
                    }`}
                  />
                </div>
                <p className="mt-2 font-mono text-[11px] text-rose-200/70">
                  {charge >= rules.sabotageMaxCharge
                    ? 'CAPACITOR FULL — READY TO DEPLOY SABOTAGE REQUEST'
                    : `Charging at +${rules.sabotageChargePerSecond}/s during Active Gameplay`}
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-rose-500/30 bg-black/50 p-4">
                <span className="flex items-center gap-1.5 font-mono text-xs text-rose-200">
                  <Clock className="h-4 w-4 text-amber-400" />
                  RELAY COOLDOWN
                </span>
                <div className="my-1 font-display text-2xl font-bold text-white">
                  {cooldown > 0 ? `${cooldown}s` : 'CLEAR'}
                </div>
                <span className="font-mono text-[10px] text-slate-400">
                  Phase: {currentPhase}
                </span>
              </div>
            </div>

            {/* Target & Action Selection */}
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              <div>
                <h4 className="mb-2.5 flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-rose-200 uppercase">
                  <Crosshair className="h-3.5 w-3.5 text-rose-400" />
                  1. Select Eligible Target in Zone ({eligibleTargets.length})
                </h4>
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {eligibleTargets.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTargetId(t.id)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                        effectiveTargetId === t.id
                          ? 'border-rose-400 bg-rose-500/20 text-white'
                          : 'border-white/10 bg-black/45 text-slate-300 hover:border-rose-400/40'
                      }`}
                    >
                      <div>
                        <div className="font-display text-xs font-bold">{t.name}</div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {t.id} • {t.tasksCompleted} tasks • {t.score} pts
                        </div>
                      </div>
                      {effectiveTargetId === t.id && (
                        <span className="rounded bg-rose-500/30 px-2 py-0.5 font-mono text-[10px] text-rose-100">
                          LOCKED
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-2.5 flex items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-rose-200 uppercase">
                  <AlertOctagon className="h-3.5 w-3.5 text-rose-400" />
                  2. Select Sabotage Vector
                </h4>
                <div className="space-y-2">
                  {SABOTAGE_ACTIONS.map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => setSelectedActionId(act.id)}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        selectedActionId === act.id
                          ? 'border-rose-400 bg-rose-500/20 text-white'
                          : 'border-white/10 bg-black/45 text-slate-300 hover:border-rose-400/40'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-xs font-bold">{act.name}</span>
                        <span className="font-mono text-[10px] text-amber-300">
                          +{act.pointsReward} PTS IF APPROVED
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-300/80">{act.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Submit Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rose-500/25 pt-4">
              <div className="text-xs">
                {feedback ? (
                  <span className={feedback.ok ? 'text-emerald-300' : 'text-amber-300'}>
                    {feedback.text}
                  </span>
                ) : (
                  <span className="font-mono text-[11px] text-slate-400">
                    Requests route to Admin Overwatch for simulated approval.
                  </span>
                )}
              </div>
              <SciFiButton
                variant="crimson"
                disabled={!canLaunch}
                icon={<ShieldOff className="h-4 w-4" />}
                onClick={handleLaunch}
              >
                Transmit Sabotage Request
              </SciFiButton>
            </div>

            {/* Sabotage History */}
            <div className="mt-5 rounded-xl border border-white/10 bg-black/45 p-4">
              <h4 className="mb-2.5 font-mono text-xs font-bold tracking-wider text-rose-200 uppercase">
                Sabotage Transmission Log ({myHistory.length})
              </h4>
              {myHistory.length === 0 ? (
                <p className="font-mono text-xs text-slate-500">
                  No sabotage transmissions logged by your squad yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {myHistory.map((req) => (
                    <div
                      key={req.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-slate-950/75 px-3 py-2 font-mono text-xs"
                    >
                      <div>
                        <span className="font-bold text-white">{req.actionName}</span>
                        <span className="mx-2 text-slate-500">→</span>
                        <span className="text-rose-200">{req.targetTeamId}</span>
                        <span className="ml-2 text-[10px] text-slate-500">Round {req.round}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {req.status === 'approved' && (
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            APPROVED (+{req.pointsAwarded})
                          </span>
                        )}
                        {req.status === 'pending' && (
                          <StatusBadge tone="amber" dot>
                            PENDING REVIEW
                          </StatusBadge>
                        )}
                        {req.status === 'rejected' && (
                          <StatusBadge tone="slate">REJECTED</StatusBadge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
