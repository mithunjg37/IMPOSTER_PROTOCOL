import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Box, Globe } from 'lucide-react';

interface SplineEmbedProps {
  sceneUrl?: string;
  title?: string;
  className?: string;
}

/**
 * Interactive 3D Spline Showcase Element.
 * Supports toggling an optional live Spline Cloud iframe embed while defaulting
 * to an offline-safe interactive 3D Orbital Core viewport so the platform renders
 * flawlessly in both sandboxed/offline demos and live internet deployments.
 */
export const SplineEmbed: React.FC<SplineEmbedProps> = ({
  sceneUrl = 'https://my.spline.design/cubic-5e018c2e39a841455f7f29947b4d7c10/',
  title = 'Orbital Telemetry Core',
  className = '',
}) => {
  const [liveSpline, setLiveSpline] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 18, ry: nx * 18 });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className={`relative overflow-hidden rounded-2xl border border-cyan-400/25 bg-slate-950/70 shadow-2xl ${className}`}
    >
      <div className="flex items-center justify-between border-b border-white/10 bg-slate-900/70 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Box className="h-4 w-4 text-cyan-400" />
          <span className="font-mono text-xs tracking-wider text-cyan-200 uppercase">
            3D // {title}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setLiveSpline((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-md border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 font-mono text-[10px] text-cyan-300 transition hover:bg-cyan-500/20"
          title="Toggle external Spline Cloud iframe"
        >
          <Globe className="h-3 w-3" />
          {liveSpline ? 'HOLOGRAM CORE' : 'SPLINE LIVE EMBED'}
        </button>
      </div>

      <div className="relative h-72 w-full sm:h-80">
        {liveSpline ? (
          <iframe
            src={sceneUrl}
            title={title}
            className="h-full w-full border-0"
            loading="lazy"
            allow="autoplay; fullscreen"
          />
        ) : (
          <div className="hud-grid-bg relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.16),rgba(139,92,246,0.08)_45%,transparent_75%)]">
            {/* Interactive 3D orbital rings reacting to pointer */}
            <motion.div
              animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative flex h-52 w-52 items-center justify-center"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-cyan-400/45 shadow-[0_0_30px_rgba(34,211,238,0.2)]"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 13, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-4 rounded-full border-2 border-dashed border-violet-400/50"
              />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-9 rounded-full border border-rose-400/40"
              />

              {/* Central planet / singularity core */}
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/35 via-indigo-600/55 to-violet-900/90 shadow-[0_0_50px_rgba(34,211,238,0.45)] ring-1 ring-cyan-300/60">
                <div className="h-10 w-10 rounded-full bg-cyan-300/30 blur-md" />
                <span className="absolute font-display text-[10px] font-bold tracking-[0.22em] text-cyan-100">
                  CORE-05
                </span>
              </div>

              {/* Orbiting zone satellites */}
              {[0, 72, 144, 216, 288].map((deg, idx) => (
                <div
                  key={deg}
                  style={{
                    transform: `rotate(${deg}deg) translateX(102px)`,
                  }}
                  className="absolute h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee]"
                >
                  <span className="absolute -top-4 -left-2 font-mono text-[9px] text-cyan-200/80">
                    Z{idx + 1}
                  </span>
                </div>
              ))}
            </motion.div>

            <div className="pointer-events-none absolute right-4 bottom-3 left-4 flex items-center justify-between font-mono text-[10px] text-slate-400">
              <span>SPLINE-READY VIEWPORT // MOVE CURSOR TO ORBIT</span>
              <span className="text-cyan-300">5 ZONES SYNCHRONIZED</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
