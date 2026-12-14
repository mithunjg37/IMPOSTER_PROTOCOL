import React from 'react';
import { motion } from 'framer-motion';

interface SciFiButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'cyan' | 'crimson' | 'violet' | 'ghost' | 'emerald';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  pulse?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<SciFiButtonProps['variant']>, string> = {
  cyan:
    'bg-gradient-to-r from-cyan-500/20 via-sky-500/20 to-blue-600/25 border-cyan-400/50 text-cyan-100 hover:border-cyan-300 hover:shadow-[0_0_28px_rgba(34,211,238,0.4)]',
  crimson:
    'bg-gradient-to-r from-rose-600/25 via-red-600/20 to-rose-700/30 border-rose-400/55 text-rose-100 hover:border-rose-300 hover:shadow-[0_0_28px_rgba(244,63,94,0.45)]',
  violet:
    'bg-gradient-to-r from-violet-600/25 via-purple-600/20 to-indigo-600/25 border-violet-400/50 text-violet-100 hover:border-violet-300 hover:shadow-[0_0_28px_rgba(139,92,246,0.4)]',
  emerald:
    'bg-gradient-to-r from-emerald-500/20 via-teal-500/20 to-emerald-600/25 border-emerald-400/50 text-emerald-100 hover:border-emerald-300 hover:shadow-[0_0_28px_rgba(16,185,129,0.4)]',
  ghost:
    'bg-slate-900/50 border-slate-700/70 text-slate-200 hover:border-cyan-400/45 hover:bg-slate-800/70 hover:text-cyan-100',
};

const SIZE_CLASSES: Record<NonNullable<SciFiButtonProps['size']>, string> = {
  sm: 'px-3 py-1.5 text-xs gap-1.5',
  md: 'px-4 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3.5 text-base gap-2.5',
};

export const SciFiButton: React.FC<SciFiButtonProps> = ({
  variant = 'cyan',
  size = 'md',
  icon,
  pulse = false,
  children,
  className = '',
  disabled,
  onClick,
  type = 'button',
  ...rest
}) => {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { scale: 1.025, y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 450, damping: 26 }}
      className={`group relative inline-flex items-center justify-center overflow-hidden rounded-lg border font-display font-semibold tracking-wider uppercase transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 disabled:cursor-not-allowed disabled:opacity-45 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${pulse ? 'animate-pulse' : ''} ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {/* Animated specular sweep */}
      {!disabled && (
        <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
      )}
      {/* Corner micro-reticles */}
      <span className="pointer-events-none absolute top-0 left-0 h-1.5 w-1.5 border-t border-l border-current opacity-70" />
      <span className="pointer-events-none absolute right-0 bottom-0 h-1.5 w-1.5 border-r border-b border-current opacity-70" />
      {icon && <span className="relative z-10 flex items-center">{icon}</span>}
      <span className="relative z-10 flex items-center gap-1.5">{children}</span>
    </motion.button>
  );
};
