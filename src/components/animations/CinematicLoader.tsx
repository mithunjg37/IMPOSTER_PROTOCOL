import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, Radio, X } from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';

export const CinematicLoader: React.FC = () => {
  const { isTransitioning, transitionLabel } = useGame();

  return (
    <AnimatePresence>
      {isTransitioning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#030610]/92 backdrop-blur-xl"
        >
          <div className="relative flex h-24 w-24 items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-full border-2 border-cyan-400/20 border-t-cyan-400"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 2.1, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-3 rounded-full border-2 border-violet-400/20 border-b-violet-400"
            />
            <Radio className="h-7 w-7 text-cyan-300" />
          </div>
          <p className="mt-5 font-display text-xs font-bold tracking-[0.3em] text-cyan-200 uppercase">
            {transitionLabel}
          </p>
          <div className="mt-3 h-1 w-48 overflow-hidden rounded-full bg-slate-800">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 0.65, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-1/2 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const ToastOverlay: React.FC = () => {
  const { toasts, dismissToast } = useGame();

  const toneClasses = {
    cyan: 'border-cyan-400/45 bg-slate-950/90 text-cyan-100',
    emerald: 'border-emerald-400/45 bg-slate-950/90 text-emerald-100',
    amber: 'border-amber-400/45 bg-slate-950/90 text-amber-100',
    crimson: 'border-rose-500/60 bg-rose-950/90 text-rose-100',
  };

  const icons = {
    cyan: <Info className="h-4 w-4 text-cyan-400" />,
    emerald: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
    amber: <Radio className="h-4 w-4 text-amber-400" />,
    crimson: <AlertTriangle className="h-4 w-4 text-rose-400" />,
  };

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-[85] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: 40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-2xl backdrop-blur-md ${toneClasses[toast.tone]}`}
          >
            <div className="mt-0.5 shrink-0">{icons[toast.tone]}</div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-[11px] font-bold tracking-wider uppercase">
                {toast.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-300">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
