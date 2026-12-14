import React, { useState } from 'react';
import { motion } from 'framer-motion';
import type { SuitColor } from '../../types/game';

const SUIT_HEX: Record<SuitColor, { body: string; shade: string; glow: string }> = {
  cyan: { body: '#06b6d4', shade: '#0e7490', glow: 'rgba(34,211,238,0.45)' },
  crimson: { body: '#e11d48', shade: '#9f1239', glow: 'rgba(244,63,94,0.45)' },
  violet: { body: '#8b5cf6', shade: '#5b21b6', glow: 'rgba(139,92,246,0.45)' },
  amber: { body: '#f59e0b', shade: '#b45309', glow: 'rgba(245,158,11,0.45)' },
  emerald: { body: '#10b981', shade: '#047857', glow: 'rgba(16,185,129,0.45)' },
  cobalt: { body: '#3b82f6', shade: '#1d4ed8', glow: 'rgba(59,130,246,0.45)' },
  coral: { body: '#fb7185', shade: '#be123c', glow: 'rgba(251,113,133,0.45)' },
  silver: { body: '#94a3b8', shade: '#475569', glow: 'rgba(148,163,184,0.4)' },
  teal: { body: '#14b8a6', shade: '#0f766e', glow: 'rgba(20,184,166,0.45)' },
  indigo: { body: '#6366f1', shade: '#3730a3', glow: 'rgba(99,102,241,0.45)' },
  lime: { body: '#84cc16', shade: '#4d7c0f', glow: 'rgba(132,204,22,0.45)' },
  rose: { body: '#f43f5e', shade: '#be123c', glow: 'rgba(244,63,94,0.45)' },
};

interface AstronautCharacterProps {
  suitColor?: SuitColor;
  size?: number;
  label?: string;
  lookX?: number; // -1..1 cursor influence
  lookY?: number; // -1..1 cursor influence
  float?: boolean;
  eliminated?: boolean;
  className?: string;
}

/**
 * Original stylized space-suit operative inspired by Among Us silhouettes
 * without copying proprietary game artwork.
 */
export const AstronautCharacter: React.FC<AstronautCharacterProps> = ({
  suitColor = 'cyan',
  size = 86,
  label,
  lookX = 0,
  lookY = 0,
  float = true,
  eliminated = false,
  className = '',
}) => {
  const [hovered, setHovered] = useState(false);
  const palette = SUIT_HEX[suitColor];
  const visorOffsetX = Math.max(-4, Math.min(4, lookX * 4));
  const visorOffsetY = Math.max(-3, Math.min(3, lookY * 3));

  return (
    <motion.div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      animate={
        float
          ? {
              y: hovered ? -10 : [0, -6, 0],
              rotate: hovered ? 5 : [0, 1.8, 0, -1.8, 0],
              scale: hovered ? 1.07 : 1,
            }
          : { scale: hovered ? 1.06 : 1 }
      }
      transition={
        float
          ? {
              y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
              scale: { type: 'spring', stiffness: 320, damping: 20 },
            }
          : { type: 'spring', stiffness: 320, damping: 20 }
      }
      className={`inline-flex flex-col items-center select-none ${
        eliminated ? 'opacity-45 grayscale' : ''
      } ${className}`}
    >
      <svg
        width={size}
        height={size * 1.15}
        viewBox="0 0 100 115"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{
          filter: eliminated ? 'none' : `drop-shadow(0 8px 18px ${palette.glow})`,
        }}
      >
        {/* Helmet antenna */}
        <line x1="50" y1="14" x2="50" y2="5" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="4" r="3.5" fill={hovered ? '#22d3ee' : '#94a3b8'} />

        {/* Oxygen Backpack */}
        <rect
          x="10"
          y="34"
          width="19"
          height="46"
          rx="8"
          fill={palette.shade}
          stroke="#0f172a"
          strokeWidth="3.5"
        />
        <rect x="14" y="40" width="5" height="24" rx="2.5" fill="rgba(255,255,255,0.16)" />

        {/* Main Torso & Legs */}
        <path
          d="M27 36 C27 18, 77 18, 77 36 L77 79 C77 83, 74 86, 70 86 L67 86 L67 101 C67 106, 56 106, 56 101 L56 87 L46 87 L46 101 C46 106, 35 106, 35 101 L35 86 L34 86 C30 86, 27 83, 27 79 Z"
          fill={palette.body}
          stroke="#090d1a"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Suit Shading */}
        <path
          d="M32 68 C45 78, 63 78, 73 67 L73 80 C73 82, 71 83, 69 83 L34 83 C32 83, 31 81, 31 79 Z"
          fill={palette.shade}
          opacity="0.6"
        />

        {/* Chest Telemetry Strip */}
        <rect x="40" y="64" width="24" height="8" rx="4" fill="#0f172a" opacity="0.65" />
        <circle cx="46" cy="68" r="1.8" fill={hovered ? '#22d3ee' : '#38bdf8'} />
        <rect x="51" y="66.8" width="9" height="2.4" rx="1.2" fill="#94a3b8" />

        {/* Visor Frame */}
        <g transform={`translate(${visorOffsetX}, ${visorOffsetY})`}>
          <rect
            x="40"
            y="30"
            width="42"
            height="24"
            rx="12"
            fill="#0b1526"
            stroke="#090d1a"
            strokeWidth="3.5"
          />
          {/* Visor Glass Gradient */}
          <rect
            x="43"
            y="33"
            width="36"
            height="18"
            rx="9"
            fill="url(#visorGrad)"
          />
          {/* Specular Reflection */}
          <ellipse cx="67" cy="38" rx="8" ry="3.2" fill="#e0f2fe" opacity="0.85" />
          <circle cx="52" cy="43" r="1.8" fill="#bae6fd" opacity="0.55" />
        </g>

        <defs>
          <linearGradient id="visorGrad" x1="43" y1="33" x2="79" y2="51" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#67e8f9" />
            <stop offset="55%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
      </svg>
      {label && (
        <span className="mt-1 rounded-full border border-white/10 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-slate-200">
          {label}
        </span>
      )}
    </motion.div>
  );
};
