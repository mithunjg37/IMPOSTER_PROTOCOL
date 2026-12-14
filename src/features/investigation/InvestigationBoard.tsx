import React from 'react';
import { motion } from 'framer-motion';
import { Eye, Lock, Radio, Search } from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { ZONE_BY_ID } from '../../data/zones';
import type { ZoneId } from '../../types/game';
import { GlassPanel, StatusBadge } from '../../components/common/GlassPanel';

export const InvestigationBoard: React.FC<{ zoneId: ZoneId }> = ({ zoneId }) => {
  const { clues, currentRound, currentPhase } = useGame();
  const zone = ZONE_BY_ID[zoneId];

  const zoneClues = clues
    .filter((c) => c.zoneId === zoneId && c.revealed)
    .sort((a, b) => b.round - a.round);

  const pendingCount = clues.filter(
    (c) => c.zoneId === zoneId && !c.revealed && c.round <= currentRound
  ).length;

  return (
    <GlassPanel
      title="Zone Investigation Board"
      subtitle={`${zone.name} // Forensic clues narrow suspects without exposing source identities`}
      rightSlot={
        <StatusBadge tone={currentPhase === 'CLUE_REVELATION' ? 'amber' : 'cyan'} dot>
          {zoneClues.length} REVEALED
        </StatusBadge>
      }
    >
      {zoneClues.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-slate-950/50 py-10 text-center">
          <Lock className="h-7 w-7 text-slate-500" />
          <p className="mt-3 font-display text-xs font-bold tracking-wider text-slate-300 uppercase">
            Awaiting Phase B Clue Revelation
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-400">
            {pendingCount > 0
              ? `${pendingCount} encrypted forensic intercept(s) queued for Command Overwatch release.`
              : 'No forensic clues have been released in this zone yet.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {zoneClues.map((clue, idx) => (
            <motion.div
              key={clue.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="rounded-xl border border-amber-400/25 bg-gradient-to-br from-amber-500/8 via-slate-950/80 to-slate-950/95 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold text-amber-300">
                  <Search className="h-3 w-3" />
                  ROUND {clue.round} // {clue.category}
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                  <Radio className="h-2.5 w-2.5" />
                  {clue.signalStrength}% CONFIDENCE
                </span>
              </div>
              <h5 className="mt-2 font-display text-sm font-bold text-white">{clue.title}</h5>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{clue.description}</p>
              <div className="mt-3 flex items-center gap-1.5 font-mono text-[10px] text-slate-500">
                <Eye className="h-3 w-3" />
                SOURCE IDENTITY REDACTED BY PROTOCOL
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </GlassPanel>
  );
};
