import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { AlertOctagon, ShieldCheck, Skull, Trophy } from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { ZONE_BY_ID } from '../../data/zones';
import { AstronautCharacter } from '../characters/AstronautCharacter';
import { SciFiButton } from '../common/SciFiButton';

export const EjectionSequenceModal: React.FC = () => {
  const { activeEjection, dismissEjection, navigate, reducedMotion } = useGame();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const astronautRef = useRef<HTMLDivElement | null>(null);
  const [displayedPenalty, setDisplayedPenalty] = useState(0);

  useEffect(() => {
    if (!activeEjection || reducedMotion) return;

    const ctx = gsap.context(() => {
      const counter = { val: 0 };
      if (activeEjection.teamId) {
        gsap.to(counter, {
          val: activeEjection.pointsDeducted,
          duration: 1.4,
          delay: 0.4,
          ease: 'power2.out',
          onUpdate: () => setDisplayedPenalty(Math.round(counter.val)),
        });

        if (astronautRef.current) {
          gsap.fromTo(
            astronautRef.current,
            { x: -160, y: 10, rotation: -12, scale: 1.05, opacity: 1 },
            {
              x: 240,
              y: -30,
              rotation: 360,
              scale: 0.4,
              opacity: 0.25,
              duration: 3.4,
              ease: 'power1.inOut',
              repeat: -1,
            }
          );
        }
      }
    }, stageRef);

    return () => {
      ctx.revert();
    };
  }, [activeEjection, reducedMotion]);

  if (!activeEjection) return null;

  const penaltyToShow = reducedMotion ? activeEjection.pointsDeducted : displayedPenalty;

  const zone = ZONE_BY_ID[activeEjection.zoneId];
  const wasEliminated = Boolean(activeEjection.teamId);
  const isImpostor = activeEjection.revealedRole === 'impostor';

  return (
    <AnimatePresence>
      <motion.div
        ref={stageRef}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[95] flex items-center justify-center bg-[#090207]/94 p-4 backdrop-blur-xl"
      >
        {/* Dramatic Red Emergency Wash */}
        <div
          className={`pointer-events-none absolute inset-0 ${
            wasEliminated
              ? 'animate-alarm-flash bg-[radial-gradient(circle_at_center,rgba(244,63,94,0.34),transparent_70%)]'
              : 'bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.18),transparent_70%)]'
          }`}
        />

        <motion.div
          initial={{ scale: 0.9, y: 24 }}
          animate={{ scale: 1, y: 0 }}
          className="hud-glass-danger relative w-full max-w-2xl overflow-hidden rounded-3xl p-6 text-center sm:p-8"
        >
          {/* Step 1: Emergency Warning */}
          <div className="inline-flex items-center gap-2 rounded-full border border-rose-400/50 bg-rose-500/20 px-4 py-1 font-mono text-xs font-bold tracking-widest text-rose-200 uppercase">
            <AlertOctagon className="h-4 w-4 text-rose-400" />
            {zone.name} // AIRLOCK PROTOCOL
          </div>

          {wasEliminated ? (
            <>
              {/* Step 3: Team Name */}
              <h2 className="mt-4 font-display text-3xl font-black tracking-wider text-white sm:text-4xl">
                {activeEjection.teamName}
              </h2>
              <p className="mt-1 font-mono text-xs text-rose-200">
                SQUAD {activeEjection.teamId} EJECTED INTO DEEP SPACE
              </p>

              {/* Step 5: Character Ejection Animation Stage */}
              <div className="relative my-6 flex h-40 items-center justify-center overflow-hidden rounded-2xl border border-rose-500/35 bg-[#03050d]">
                <div className="absolute inset-0 hud-grid-bg opacity-40" />
                <div ref={astronautRef} className="relative z-10 flex items-center gap-3">
                  <AstronautCharacter
                    suitColor={isImpostor ? 'crimson' : 'cyan'}
                    size={76}
                    float={false}
                  />
                </div>
                <span className="absolute right-3 bottom-2 font-mono text-[10px] tracking-widest text-rose-300/70">
                  AIRLOCK DEPRESSURIZED // VELOCITY +140 M/S
                </span>
              </div>

              {/* Step 4 & 6: Score Deduction & Role Reveal */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-rose-400/35 bg-black/50 p-4">
                  <div className="font-mono text-[10px] text-slate-400 uppercase">
                    Score Deduction
                  </div>
                  <div className="mt-1 font-display text-3xl font-black text-rose-400">
                    -{penaltyToShow} PTS
                  </div>
                </div>

                <div
                  className={`rounded-xl border p-4 ${
                    isImpostor
                      ? 'border-rose-400/60 bg-rose-950/60'
                      : 'border-cyan-400/50 bg-cyan-950/50'
                  }`}
                >
                  <div className="font-mono text-[10px] text-slate-300 uppercase">
                    Confirmed Identity
                  </div>
                  <div className="mt-1 flex items-center justify-center gap-2 font-display text-2xl font-black uppercase">
                    {isImpostor ? (
                      <>
                        <Skull className="h-6 w-6 text-rose-400" />
                        <span className="text-rose-300">IMPOSTOR</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-6 w-6 text-cyan-300" />
                        <span className="text-cyan-200">CREWMATE</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="my-8 space-y-3">
              <h2 className="font-display text-2xl font-black text-white sm:text-3xl">
                NO SQUAD EJECTED
              </h2>
              <p className="mx-auto max-w-md text-sm text-slate-300">
                {activeEjection.reason === 'TIE'
                  ? 'Zone voting ended in a tie. By protocol, all active squads remain aboard.'
                  : 'No candidate received strictly more than 50% of valid ballots. Airlocks remain sealed.'}
              </p>
            </div>
          )}

          {/* Step 7: Updated Global Leaderboard */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <SciFiButton
              variant="cyan"
              icon={<Trophy className="h-4 w-4" />}
              onClick={() => {
                dismissEjection();
                navigate('leaderboard');
              }}
            >
              View Global Leaderboard
            </SciFiButton>
            <SciFiButton variant="ghost" onClick={dismissEjection}>
              Resume Command Deck
            </SciFiButton>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
