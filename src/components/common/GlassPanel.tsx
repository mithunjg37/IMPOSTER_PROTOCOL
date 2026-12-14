import React from 'react';

interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  danger?: boolean;
  title?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}

export const GlassPanel: React.FC<GlassPanelProps> = ({
  children,
  className = '',
  danger = false,
  title,
  subtitle,
  rightSlot,
}) => {
  return (
    <section
      className={`relative overflow-hidden rounded-2xl ${danger ? 'hud-glass-danger' : 'hud-glass'} ${className}`}
    >
      {/* Subtle top neon hairline */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${
          danger ? 'via-rose-400/60' : 'via-cyan-400/50'
        } to-transparent`}
      />
      {(title || rightSlot) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <div>
            {title && (
              <h3 className="font-display text-sm font-bold tracking-widest text-slate-100 uppercase">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-0.5 font-mono text-xs text-slate-400">{subtitle}</p>
            )}
          </div>
          {rightSlot && <div className="flex items-center gap-2">{rightSlot}</div>}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
};

export const StatusBadge: React.FC<{
  tone?: 'cyan' | 'emerald' | 'amber' | 'crimson' | 'violet' | 'slate';
  children: React.ReactNode;
  dot?: boolean;
}> = ({ tone = 'cyan', children, dot = false }) => {
  const styles: Record<string, string> = {
    cyan: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-300',
    emerald: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300',
    amber: 'border-amber-400/35 bg-amber-500/10 text-amber-300',
    crimson: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
    violet: 'border-violet-400/35 bg-violet-500/10 text-violet-300',
    slate: 'border-slate-600/50 bg-slate-800/60 text-slate-300',
  };
  const dotColors: Record<string, string> = {
    cyan: 'bg-cyan-400',
    emerald: 'bg-emerald-400',
    amber: 'bg-amber-400',
    crimson: 'bg-rose-400',
    violet: 'bg-violet-400',
    slate: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wider uppercase ${styles[tone]}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColors[tone]} animate-pulse`} />}
      {children}
    </span>
  );
};
