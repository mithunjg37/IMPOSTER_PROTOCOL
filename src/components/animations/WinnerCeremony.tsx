import React from 'react';
import { motion } from 'framer-motion';
import { Award, Crown, Medal, Sparkles, Trophy } from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { ZONE_BY_ID } from '../../data/zones';
import { AstronautCharacter } from '../characters/AstronautCharacter';
import { GlassPanel, StatusBadge } from '../common/GlassPanel';
import { SciFiButton } from '../common/SciFiButton';
import { GlobalLeaderboard } from '../leaderboard/GlobalLeaderboard';

export const WinnerCeremony: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const { teams, navigate } = useGame();
  const top3 = teams.slice(0, 3);

  const prizes = [
    {
      place: '1ST PLACE // GRAND CHAMPIONS',
      prize: '₹25,000 + Orbital Trophy + Fast-Track Internship Showcase',
      border: 'border-amber-400/60 bg-gradient-to-b from-amber-500/20 via-slate-950/85 to-slate-950',
      icon: <Crown className="h-7 w-7 text-amber-300" />,
    },
    {
      place: '2ND PLACE // SILVER VANGUARD',
      prize: '₹15,000 + Mechanical Keyboards + Commendation Crest',
      border: 'border-cyan-400/50 bg-gradient-to-b from-cyan-500/15 via-slate-950/85 to-slate-950',
      icon: <Trophy className="h-6 w-6 text-cyan-300" />,
    },
    {
      place: '3RD PLACE // BRONZE SENTINELS',
      prize: '₹10,000 + Tech Gear Bundle + Merit Certificate',
      border: 'border-violet-400/50 bg-gradient-to-b from-violet-500/15 via-slate-950/85 to-slate-950',
      icon: <Medal className="h-6 w-6 text-violet-300" />,
    },
  ];

  return (
    <div className={embedded ? 'space-y-6' : 'relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6'}>
      <GlassPanel
        title="Final Mission Protocol — Winners & Prize Ceremony"
        subtitle="Top three squads across all five installations"
        rightSlot={
          !embedded && (
            <SciFiButton size="sm" variant="cyan" onClick={() => navigate('landing')}>
              Return Home
            </SciFiButton>
          )
        }
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-400/35 bg-gradient-to-r from-amber-500/10 via-violet-500/10 to-cyan-500/10 p-5">
          <div>
            <StatusBadge tone="amber" dot>
              PROTOCOL ARCHIVE // FINAL RESULTS
            </StatusBadge>
            <h2 className="mt-2 font-display text-2xl font-black text-white sm:text-3xl">
              {top3[0]?.name} Claims Orbital Supremacy
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Combined rankings across all 60 squads, 5 zones, and 5 investigation rounds.
            </p>
          </div>
          <Sparkles className="h-10 w-10 text-amber-300" />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {top3.map((team, idx) => {
            const p = prizes[idx];
            const zone = ZONE_BY_ID[team.zoneId];
            return (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.12 }}
                className={`rounded-2xl border p-5 ${p.border}`}
              >
                <div className="flex items-center justify-between">
                  {p.icon}
                  <span className="font-mono text-xs font-bold text-slate-200">{zone.code}</span>
                </div>
                <div className="mt-3 font-mono text-[10px] font-bold tracking-wider text-amber-300">
                  {p.place}
                </div>
                <h3 className="mt-1 font-display text-xl font-black text-white">{team.name}</h3>
                <div className="mt-1 font-mono text-xs text-slate-300">
                  {team.members[0].name} &amp; {team.members[1].name}
                </div>

                <div className="my-4 flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-black/35 py-3">
                  <AstronautCharacter suitColor={team.members[0].suitColor} size={48} />
                  <AstronautCharacter suitColor={team.members[1].suitColor} size={48} />
                </div>

                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-slate-400">FINAL SCORE</span>
                  <span className="font-display text-xl font-black text-cyan-300">
                    {team.score} pts
                  </span>
                </div>
                <div className="mt-3 flex items-start gap-2 rounded-xl border border-white/10 bg-black/40 p-3 text-[11px] text-slate-200">
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <span>{p.prize}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </GlassPanel>

      <GlobalLeaderboard embedded />
    </div>
  );
};
