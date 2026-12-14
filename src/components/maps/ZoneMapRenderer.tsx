import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Cpu, MapPin, Radio } from 'lucide-react';
import type { CodingTask, Team, ZoneConfig, ZoneLandmark } from '../../types/game';

interface ZoneMapRendererProps {
  zone: ZoneConfig;
  roundTasks: CodingTask[];
  completedTaskIds: string[];
  zoneTeams?: Team[];
  activeStationSlot?: number;
  onSelectStation?: (stationSlot: number) => void;
  compact?: boolean;
}

const AegisBackdrop: React.FC = () => (
  <g>
    {/* Deep orbital void + planetary curve */}
    <defs>
      <radialGradient id="aegisGlow" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.24" />
        <stop offset="100%" stopColor="#020617" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#aegisGlow)" />
    <path d="M-10 105 Q 50 75 110 105" fill="none" stroke="#38bdf8" strokeOpacity="0.22" strokeWidth="1.2" />
    {/* Outer Titanium Ring */}
    <circle cx="50" cy="50" r="36" fill="none" stroke="#22d3ee" strokeWidth="3.5" strokeOpacity="0.22" />
    <circle cx="50" cy="50" r="36" fill="none" stroke="#67e8f9" strokeWidth="0.6" strokeDasharray="3 2" />
    {/* Solar Wings */}
    <rect x="6" y="18" width="19" height="14" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.8" />
    <line x1="6" y1="25" x2="25" y2="25" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="0.5" />
    <rect x="75" y="18" width="19" height="14" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.8" />
    <line x1="75" y1="25" x2="94" y2="25" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="0.5" />
    {/* Spokes */}
    <line x1="50" y1="14" x2="50" y2="86" stroke="#38bdf8" strokeWidth="2.2" strokeOpacity="0.3" />
    <line x1="14" y1="50" x2="86" y2="50" stroke="#38bdf8" strokeWidth="2.2" strokeOpacity="0.3" />
    {/* Central Command Spire */}
    <polygon points="50,38 61,50 50,62 39,50" fill="#0c192c" stroke="#22d3ee" strokeWidth="1.2" />
  </g>
);

const NyxBackdrop: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="nyxLava" cx="52%" cy="54%" r="48%">
        <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.25" />
        <stop offset="65%" stopColor="#be123c" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#020617" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#nyxLava)" />
    {/* Irregular Asteroid Cavern Walls */}
    <polygon
      points="12,16 38,8 70,12 90,26 88,68 72,88 30,90 10,70"
      fill="#110b10"
      fillOpacity="0.7"
      stroke="#f59e0b"
      strokeOpacity="0.42"
      strokeWidth="1.2"
    />
    {/* Magma Fissure River */}
    <path
      d="M 14 48 Q 36 38, 53 54 T 88 60"
      fill="none"
      stroke="#f97316"
      strokeWidth="2.8"
      strokeOpacity="0.55"
    />
    <path
      d="M 14 48 Q 36 38, 53 54 T 88 60"
      fill="none"
      stroke="#fde047"
      strokeWidth="0.7"
      strokeDasharray="2 2"
    />
    {/* Mine Cart Rail */}
    <path d="M 24 76 L 52 54 L 78 28" fill="none" stroke="#94a3b8" strokeWidth="1.1" strokeDasharray="2 1.5" />
    {/* Drill Rig Triangle */}
    <polygon points="80,20 88,36 72,36" fill="#1e1b24" stroke="#f59e0b" strokeWidth="0.9" />
  </g>
);

const KestrelBackdrop: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="kesBio" cx="50%" cy="46%" r="50%">
        <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#020617" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#kesBio)" />
    {/* Geodesic Outer Dome */}
    <polygon
      points="50,8 84,26 88,62 50,90 12,62 16,26"
      fill="#041917"
      fillOpacity="0.7"
      stroke="#10b981"
      strokeOpacity="0.5"
      strokeWidth="1.3"
    />
    {/* Geodesic Ribs */}
    <circle cx="50" cy="48" r="24" fill="none" stroke="#34d399" strokeOpacity="0.3" strokeWidth="0.8" />
    <line x1="16" y1="26" x2="88" y2="62" stroke="#14b8a6" strokeOpacity="0.2" strokeWidth="0.7" />
    <line x1="84" y1="26" x2="12" y2="62" stroke="#14b8a6" strokeOpacity="0.2" strokeWidth="0.7" />
    {/* Hydroponic Canals */}
    <rect x="15" y="42" width="16" height="20" rx="4" fill="#064e3b" fillOpacity="0.45" stroke="#34d399" strokeWidth="0.7" />
    <rect x="69" y="42" width="16" height="20" rx="4" fill="#064e3b" fillOpacity="0.45" stroke="#34d399" strokeWidth="0.7" />
    {/* Central Atrium Tree Ring */}
    <circle cx="50" cy="45" r="10" fill="#065f46" fillOpacity="0.5" stroke="#6ee7b7" strokeWidth="1" />
  </g>
);

const VesperBackdrop: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="vesVoid" cx="50%" cy="48%" r="48%">
        <stop offset="0%" stopColor="#ec4899" stopOpacity="0.26" />
        <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#020617" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#vesVoid)" />
    {/* Accretion Ellipses */}
    <ellipse cx="50" cy="48" rx="40" ry="18" transform="rotate(-18 50 48)" fill="none" stroke="#a855f7" strokeOpacity="0.45" strokeWidth="1.2" />
    <ellipse cx="50" cy="48" rx="34" ry="14" transform="rotate(24 50 48)" fill="none" stroke="#ec4899" strokeOpacity="0.35" strokeWidth="0.9" />
    {/* Singularity Core */}
    <circle cx="50" cy="48" r="11" fill="#030014" stroke="#c084fc" strokeWidth="1.4" />
    {/* Quantum Bridges */}
    <path d="M50 14 L50 37 M20 66 L41 53 M80 66 L59 53" stroke="#a855f7" strokeWidth="2.2" strokeOpacity="0.5" />
    {/* Pylon Diamonds */}
    <polygon points="50,9 56,16 50,23 44,16" fill="#1e1035" stroke="#c084fc" strokeWidth="0.8" />
    <rect x="13" y="59" width="14" height="14" rx="2" fill="#1e1035" stroke="#c084fc" strokeWidth="0.8" />
    <rect x="73" y="59" width="14" height="14" rx="2" fill="#1e1035" stroke="#ec4899" strokeWidth="0.8" />
  </g>
);

const HelixBackdrop: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="helIce" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
        <stop offset="60%" stopColor="#1d4ed8" stopOpacity="0.16" />
        <stop offset="100%" stopColor="#020617" stopOpacity="0.4" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#helIce)" />
    {/* Ice Strata Horizontal Layers */}
    <path d="M0 24 Q 30 20, 50 25 T 100 22" fill="none" stroke="#7dd3fc" strokeOpacity="0.32" strokeWidth="0.9" />
    <path d="M0 44 Q 25 48, 50 42 T 100 46" fill="none" stroke="#38bdf8" strokeOpacity="0.25" strokeWidth="0.8" />
    <path d="M0 68 Q 35 64, 65 70 T 100 66" fill="none" stroke="#6366f1" strokeOpacity="0.3" strokeWidth="0.8" />
    {/* Vertical Borehole Shaft */}
    <rect x="44" y="6" width="12" height="82" rx="3" fill="#071326" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="1" />
    {/* Lateral Sub-Ice Chambers */}
    <polygon points="10,38 38,34 38,56 10,52" fill="#08162b" stroke="#38bdf8" strokeWidth="0.9" />
    <polygon points="62,34 90,38 90,52 62,56" fill="#08162b" stroke="#60a5fa" strokeWidth="0.9" />
    {/* Geo-Reactor Abyssal Lock */}
    <circle cx="50" cy="78" r="11" fill="#0c1530" stroke="#6366f1" strokeWidth="1.2" />
    {/* Sonar Arcs */}
    <path d="M 18 46 A 14 14 0 0 1 32 46" fill="none" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="0.7" />
  </g>
);

export const ZoneMapRenderer: React.FC<ZoneMapRendererProps> = ({
  zone,
  roundTasks,
  completedTaskIds,
  zoneTeams = [],
  activeStationSlot,
  onSelectStation,
  compact = false,
}) => {
  const [hoveredLandmark, setHoveredLandmark] = useState<ZoneLandmark | null>(null);

  const renderBackdrop = () => {
    switch (zone.svgLayoutVariant) {
      case 'orbital-ring':
        return <AegisBackdrop />;
      case 'asteroid-cavern':
        return <NyxBackdrop />;
      case 'bio-dome':
        return <KestrelBackdrop />;
      case 'quantum-relay':
        return <VesperBackdrop />;
      case 'sub-ice':
        return <HelixBackdrop />;
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br ${zone.bgGradient} ${
        compact ? 'p-3' : 'p-4'
      }`}
    >
      {/* Header strip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="rounded border px-2 py-0.5 font-mono text-[10px] font-bold"
              style={{
                borderColor: `${zone.accentHex}66`,
                color: zone.accentHex,
                backgroundColor: `${zone.accentHex}18`,
              }}
            >
              {zone.code}
            </span>
            <h4 className="font-display text-sm font-bold tracking-wider text-white">
              {zone.name}
            </h4>
          </div>
          <p className="mt-0.5 font-mono text-[11px] text-slate-400">
            {zone.subtitle} • {zone.environment}
          </p>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-300">
          <Radio className="h-3.5 w-3.5 animate-pulse" style={{ color: zone.accentHex }} />
          <span>{zoneTeams.filter((t) => t.status === 'active').length} ACTIVE SQUADS</span>
        </div>
      </div>

      {/* Interactive SVG Map Surface */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-[#040814]/85">
        <svg viewBox="0 0 100 100" className="h-full w-full select-none">
          {/* Coordinate grid */}
          <defs>
            <pattern id={`grid-${zone.id}`} width="10" height="10" patternUnits="userSpaceOnUse">
              <path
                d="M 10 0 L 0 0 0 10"
                fill="none"
                stroke={zone.accentHex}
                strokeOpacity="0.08"
                strokeWidth="0.25"
              />
            </pattern>
          </defs>
          <rect width="100" height="100" fill={`url(#grid-${zone.id})`} />

          {/* Unique Zone Architecture */}
          {renderBackdrop()}

          {/* Landmarks */}
          {zone.landmarks.map((lm) => (
            <g
              key={lm.id}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredLandmark(lm)}
              onMouseLeave={() => setHoveredLandmark(null)}
            >
              <circle
                cx={lm.x}
                cy={lm.y}
                r="2.4"
                fill="#0f172a"
                stroke={zone.secondaryHex}
                strokeWidth="0.7"
              />
              <text
                x={lm.x}
                y={lm.y + 5.2}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="2.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {lm.code}
              </text>
            </g>
          ))}

          {/* Interactive Task Stations */}
          {zone.taskStations.map((st) => {
            const linkedTask = roundTasks.find((t) => t.stationSlot === st.taskIndex);
            const isCompleted = linkedTask ? completedTaskIds.includes(linkedTask.id) : false;
            const isSelected = activeStationSlot === st.taskIndex;

            return (
              <g
                key={st.id}
                className={onSelectStation ? 'cursor-pointer' : ''}
                onClick={() => onSelectStation?.(st.taskIndex)}
              >
                {!isCompleted && (
                  <circle
                    cx={st.x}
                    cy={st.y}
                    r="5.2"
                    fill={zone.accentHex}
                    fillOpacity="0.16"
                  />
                )}
                <circle
                  cx={st.x}
                  cy={st.y}
                  r="3.6"
                  fill={isCompleted ? '#10b981' : isSelected ? '#ffffff' : '#0f172a'}
                  stroke={isCompleted ? '#34d399' : zone.accentHex}
                  strokeWidth="1.1"
                />
                <text
                  x={st.x}
                  y={st.y + 1.1}
                  textAnchor="middle"
                  fill={isCompleted || isSelected ? '#020617' : zone.accentHex}
                  fontSize="3"
                  fontWeight="bold"
                  fontFamily="Orbitron, sans-serif"
                >
                  {isCompleted ? '✓' : st.taskIndex + 1}
                </text>
                <rect
                  x={st.x - 13}
                  y={st.y - 8.5}
                  width="26"
                  height="4.2"
                  rx="1"
                  fill="#020617"
                  fillOpacity="0.82"
                  stroke={isSelected ? '#ffffff' : zone.accentHex}
                  strokeOpacity="0.45"
                  strokeWidth="0.3"
                />
                <text
                  x={st.x}
                  y={st.y - 5.6}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="2.3"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {st.label.slice(0, 16)}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Landmark Tooltip */}
        {hoveredLandmark && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="pointer-events-none absolute bottom-3 left-3 max-w-xs rounded-xl border border-cyan-400/35 bg-slate-950/92 px-3 py-2 shadow-xl backdrop-blur-md"
          >
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-cyan-300">
              <MapPin className="h-3 w-3" />
              {hoveredLandmark.name} ({hoveredLandmark.code})
            </div>
            <p className="mt-0.5 text-[11px] text-slate-300">{hoveredLandmark.description}</p>
          </motion.div>
        )}
      </div>

      {/* Station Quick-Launch Pills */}
      {!compact && (
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {zone.taskStations.map((st) => {
            const linkedTask = roundTasks.find((t) => t.stationSlot === st.taskIndex);
            const done = linkedTask ? completedTaskIds.includes(linkedTask.id) : false;
            const active = activeStationSlot === st.taskIndex;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStation?.(st.taskIndex)}
                className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition ${
                  active
                    ? 'border-cyan-300 bg-cyan-500/15 text-white'
                    : done
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                    : 'border-white/10 bg-slate-950/60 text-slate-300 hover:border-cyan-400/40'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate font-mono text-[11px] font-semibold">
                    {st.taskIndex + 1}. {st.label}
                  </div>
                  <div className="truncate font-mono text-[10px] text-slate-400">{st.sector}</div>
                </div>
                {done ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Cpu className="h-4 w-4 shrink-0 text-cyan-400" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
