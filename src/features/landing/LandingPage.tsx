import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import {
  ChevronRight,
  Clock,
  Code2,
  Compass,
  Layers,
  Lock,
  Radio,
  Rocket,
  Shield,
  ShieldAlert,
  Trophy,
  Users,
} from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { ZONES } from '../../data/zones';
import { AstronautCharacter } from '../../components/characters/AstronautCharacter';
import { GlassPanel, StatusBadge } from '../../components/common/GlassPanel';
import { SciFiButton } from '../../components/common/SciFiButton';
import { SplineEmbed } from '../../components/common/SplineEmbed';

export const LandingPage: React.FC = () => {
  const { navigate, session, reducedMotion } = useGame();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [hoveredCta, setHoveredCta] = useState<string | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const shipRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setPointer({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // GSAP cinematic entrance & continuous spacecraft drift
  useEffect(() => {
    if (reducedMotion || !heroRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.11,
        ease: 'power3.out',
      });
      if (shipRef.current) {
        gsap.to(shipRef.current, {
          y: -14,
          rotation: 1.5,
          duration: 4.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, heroRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const handleEnterEvent = () => {
    if (session?.kind === 'participant') navigate('participant');
    else if (session?.kind === 'admin') navigate('admin');
    else navigate('login');
  };

  return (
    <div ref={heroRef} className="relative z-10 overflow-hidden">
      {/* Parallax Planetary & Nebula Backdrop */}
      <div
        aria-hidden="true"
        style={{
          transform: reducedMotion
            ? undefined
            : `translate3d(${pointer.x * -18}px, ${pointer.y * -14}px, 0)`,
        }}
        className="pointer-events-none fixed inset-0 z-0 transition-transform duration-300 ease-out"
      >
        <div className="absolute -top-32 right-[8%] h-80 w-80 rounded-full bg-gradient-to-br from-cyan-500/25 via-indigo-600/20 to-transparent blur-3xl" />
        <div className="absolute bottom-[-8%] left-[4%] h-96 w-96 rounded-full bg-gradient-to-tr from-violet-600/20 via-rose-500/15 to-transparent blur-3xl" />
        {/* Distant Ringed Planet */}
        <div className="absolute top-24 right-[6%] hidden h-56 w-56 rounded-full border border-cyan-300/15 bg-gradient-to-br from-indigo-900/45 via-slate-950/90 to-cyan-950/60 shadow-[inset_-24px_-24px_50px_rgba(0,0,0,0.85),0_0_60px_rgba(34,211,238,0.12)] lg:block">
          <div className="absolute top-1/2 -left-14 h-12 w-84 -translate-y-1/2 -rotate-18 rounded-full border border-cyan-300/20" />
        </div>
      </div>

      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-4 pt-10 pb-16 sm:px-6 lg:pt-16 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Title, CTAs, Telemetry Brief */}
          <div className="lg:col-span-7">
            <div className="hero-stagger mb-5 flex flex-wrap items-center gap-2.5">
              <StatusBadge tone="cyan" dot>
                COLLEGIATE CYBER-INVESTIGATION PROTOCOL
              </StatusBadge>
              <StatusBadge tone="crimson">5 ZONES // 120 OPERATIVES // 5 ROUNDS</StatusBadge>
            </div>

            <h1 className="hero-stagger font-display text-4xl leading-[1.06] font-black tracking-tight text-white sm:text-6xl lg:text-7xl">
              IMPOSTER{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                PROTOCOL
              </span>
            </h1>

            <p className="hero-stagger mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Board five isolated deep-space installations. Decode engineering challenges with your
              squadmate, intercept telemetry anomalies, and survive automated emergency tribunals—while
              covert Impostor squads strike from the shadows.
            </p>

            {/* Primary CTA Buttons */}
            <div className="hero-stagger mt-8 flex flex-wrap items-center gap-3.5">
              <div
                onMouseEnter={() => setHoveredCta('enter')}
                onMouseLeave={() => setHoveredCta(null)}
              >
                <SciFiButton
                  variant="cyan"
                  size="lg"
                  icon={<Rocket className="h-4 w-4" />}
                  onClick={handleEnterEvent}
                >
                  Enter Event
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </SciFiButton>
              </div>

              <div
                onMouseEnter={() => setHoveredCta('team')}
                onMouseLeave={() => setHoveredCta(null)}
              >
                <SciFiButton
                  variant="violet"
                  size="lg"
                  icon={<Users className="h-4 w-4" />}
                  onClick={() => navigate('login')}
                >
                  Team Login
                </SciFiButton>
              </div>

              <div
                onMouseEnter={() => setHoveredCta('admin')}
                onMouseLeave={() => setHoveredCta(null)}
              >
                <SciFiButton
                  variant="crimson"
                  size="lg"
                  icon={<ShieldAlert className="h-4 w-4" />}
                  onClick={() => navigate('login')}
                >
                  Admin Login
                </SciFiButton>
              </div>

              <SciFiButton
                variant="ghost"
                size="lg"
                icon={<Trophy className="h-4 w-4 text-amber-300" />}
                onClick={() => navigate('leaderboard')}
              >
                Leaderboard
              </SciFiButton>
            </div>

            {/* Key Event Telemetry Cards */}
            <div className="hero-stagger mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Independent Zones', value: '05', icon: <Compass className="h-4 w-4 text-cyan-400" /> },
                { label: 'Squads (2 Each)', value: '60', icon: <Users className="h-4 w-4 text-violet-400" /> },
                { label: 'Rounds × 30 Min', value: '05', icon: <Clock className="h-4 w-4 text-amber-400" /> },
                { label: 'Global Leaderboard', value: 'LIVE', icon: <Trophy className="h-4 w-4 text-emerald-400" /> },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="hud-glass rounded-xl p-3.5 transition hover:border-cyan-400/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                      {stat.label}
                    </span>
                    {stat.icon}
                  </div>
                  <div className="mt-1.5 font-display text-2xl font-bold text-white">
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Animated Spacecraft + Cursor-Reactive Crew */}
          <div className="hero-stagger relative lg:col-span-5">
            <div
              style={{
                transform: reducedMotion
                  ? undefined
                  : `translate3d(${pointer.x * 12}px, ${pointer.y * 10}px, 0)`,
              }}
              className="hud-glass relative overflow-hidden rounded-3xl p-6 transition-transform duration-200 ease-out"
            >
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-cyan-300">
                <span className="flex items-center gap-1.5">
                  <Radio className="h-3.5 w-3.5 animate-pulse" />
                  FLEET CARRIER // AEGIS-IX
                </span>
                <span className="text-slate-400">
                  {hoveredCta === 'admin'
                    ? 'OVERWATCH ALERT'
                    : hoveredCta === 'team'
                    ? 'CREW READY'
                    : hoveredCta === 'enter'
                    ? 'LAUNCH SEQUENCE'
                    : 'SCANNING SECTORS'}
                </span>
              </div>

              {/* Custom Futuristic Spacecraft Vector Illustration */}
              <div className="relative flex h-56 items-center justify-center rounded-2xl border border-cyan-400/15 bg-gradient-to-b from-slate-950/90 to-indigo-950/40">
                <svg
                  ref={shipRef}
                  viewBox="0 0 420 200"
                  className="h-44 w-full max-w-sm drop-shadow-[0_0_25px_rgba(34,211,238,0.28)]"
                  fill="none"
                >
                  {/* Thruster Plumes */}
                  <path
                    d="M52 88 L12 80 L28 96 L8 104 L52 110 Z"
                    fill="url(#thrusterGrad)"
                    className="animate-thruster"
                  />
                  <path
                    d="M68 122 L36 118 L48 128 L30 134 L68 138 Z"
                    fill="url(#thrusterGrad)"
                    className="animate-thruster"
                  />

                  {/* Rear Wings */}
                  <path d="M105 70 L70 30 L165 56 Z" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
                  <path d="M105 130 L70 170 L165 144 Z" fill="#1e293b" stroke="#8b5cf6" strokeWidth="1.5" />

                  {/* Main Hull */}
                  <path
                    d="M78 78 L255 58 L358 95 L388 102 L358 112 L255 142 L78 122 Z"
                    fill="url(#hullGrad)"
                    stroke="#38bdf8"
                    strokeWidth="2"
                  />

                  {/* Cockpit Canopy */}
                  <path
                    d="M250 74 L322 92 L322 108 L250 124 Z"
                    fill="url(#canopyGrad)"
                    stroke="#67e8f9"
                    strokeWidth="1.5"
                  />

                  {/* Hull Neon Accent Line */}
                  <path d="M98 100 L240 100" stroke="#22d3ee" strokeWidth="2.5" strokeDasharray="10 6" />
                  <circle cx="145" cy="84" r="4" fill="#f43f5e" />
                  <circle cx="165" cy="84" r="4" fill="#22d3ee" />
                  <circle cx="185" cy="84" r="4" fill="#10b981" />

                  <defs>
                    <linearGradient id="hullGrad" x1="78" y1="58" x2="388" y2="142" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#0f172a" />
                      <stop offset="55%" stopColor="#1e293b" />
                      <stop offset="100%" stopColor="#312e81" />
                    </linearGradient>
                    <linearGradient id="canopyGrad" x1="250" y1="74" x2="322" y2="124" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity="0.7" />
                    </linearGradient>
                    <linearGradient id="thrusterGrad" x1="10" y1="100" x2="70" y2="100" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
                      <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#e0f2fe" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              {/* Cursor-Reactive Astronaut Crew */}
              <div className="mt-5 flex items-end justify-around rounded-2xl border border-white/10 bg-slate-950/60 px-3 py-4">
                <AstronautCharacter
                  suitColor="cyan"
                  size={66}
                  label="ALPHA-01"
                  lookX={pointer.x}
                  lookY={pointer.y}
                />
                <AstronautCharacter
                  suitColor={hoveredCta === 'admin' ? 'crimson' : 'violet'}
                  size={74}
                  label={hoveredCta === 'admin' ? 'ALERT' : 'RECON-02'}
                  lookX={pointer.x}
                  lookY={pointer.y}
                />
                <AstronautCharacter
                  suitColor="amber"
                  size={66}
                  label="TECH-03"
                  lookX={pointer.x}
                  lookY={pointer.y}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EVENT ARCHITECTURE & 5 INDEPENDENT ZONES */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <StatusBadge tone="violet">FIVE INDEPENDENT ARENAS</StatusBadge>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              Separate Installations. Distinct Topologies.
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-400">
            10–12 two-member teams operate inside each isolated zone (8 Crewmate squads, 4 Impostor
            squads per zone), unified under one Global Leaderboard.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          {ZONES.map((zone, idx) => (
            <motion.div
              key={zone.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
              whileHover={{ y: -4 }}
              className="hud-glass flex flex-col justify-between rounded-2xl p-4 transition hover:border-cyan-400/45"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold" style={{ color: zone.accentHex }}>
                    {zone.code}
                  </span>
                  <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-400">
                    12 TEAMS
                  </span>
                </div>
                <h3 className="mt-2 font-display text-sm font-bold tracking-wide text-white">
                  {zone.name}
                </h3>
                <p className="mt-1 text-xs text-slate-400">{zone.environment}</p>
              </div>
              <div className="mt-4 border-t border-white/10 pt-3 font-mono text-[11px] text-slate-300">
                {zone.landmarks.length} Landmarks • 3 Coding Nodes
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ROUND PHASES + SPLINE 3D CORE */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <GlassPanel
              title="30-Minute Round Lifecycle"
              subtitle="Automated schedule across 5 consecutive rounds"
            >
              <div className="space-y-4">
                {[
                  {
                    phase: 'PHASE A // ACTIVE GAMEPLAY',
                    duration: '22 MINUTES',
                    tone: 'border-cyan-400/35 bg-cyan-500/5',
                    icon: <Code2 className="h-5 w-5 text-cyan-300" />,
                    desc: 'Two-member squads solve coding tasks in the sandbox to earn Crewmate points. Covert Impostor squads charge sabotage meters (0–1000) via ALT + M.',
                  },
                  {
                    phase: 'PHASE B // CLUE REVELATION',
                    duration: '3 MINUTES',
                    tone: 'border-amber-400/35 bg-amber-500/5',
                    icon: <Layers className="h-5 w-5 text-amber-300" />,
                    desc: 'Command Overwatch reveals zone-specific forensic clues that narrow down Impostor anomalies without ever leaking source team identities.',
                  },
                  {
                    phase: 'PHASE C // EMERGENCY MEETING',
                    duration: '5 MINUTES',
                    tone: 'border-rose-400/40 bg-rose-500/5',
                    icon: <Shield className="h-5 w-5 text-rose-300" />,
                    desc: 'Automated zone-wide tribunal. Each active squad casts 1 vote. Strict >50% majority triggers ejection, -1000 pts, and role reveal.',
                  },
                ].map((item) => (
                  <div
                    key={item.phase}
                    className={`flex gap-4 rounded-xl border p-4 ${item.tone}`}
                  >
                    <div className="mt-0.5 shrink-0">{item.icon}</div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-xs font-bold tracking-wider text-white">
                          {item.phase}
                        </span>
                        <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-200">
                          {item.duration}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </GlassPanel>
          </div>

          <div className="lg:col-span-5">
            <SplineEmbed title="Orbital Telemetry Core" />
            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/50 px-4 py-3 text-xs text-slate-400">
              <span className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-cyan-400" />
                Frontend Prototype Simulation
              </span>
              <span className="font-mono text-[11px] text-cyan-300">NO BACKEND REQUIRED</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
