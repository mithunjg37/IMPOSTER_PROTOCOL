import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameProvider, useGame } from './app/providers/GameProvider';
import { CinematicLoader, ToastOverlay } from './components/animations/CinematicLoader';
import { EjectionSequenceModal } from './components/animations/EjectionSequenceModal';
import { StarfieldCanvas } from './components/animations/StarfieldCanvas';
import { WinnerCeremony } from './components/animations/WinnerCeremony';
import { GlobalLeaderboard } from './components/leaderboard/GlobalLeaderboard';
import { TopHudBar } from './components/navigation/TopHudBar';
import { AdminDashboard } from './features/admin/AdminDashboard';
import { LoginPortal } from './features/authentication/LoginPortal';
import { LandingPage } from './features/landing/LandingPage';
import { ParticipantDashboard } from './features/participant/ParticipantDashboard';

const AppRouter: React.FC = () => {
  const { view, currentPhase } = useGame();

  const renderView = () => {
    switch (view) {
      case 'landing':
        return <LandingPage />;
      case 'login':
        return <LoginPortal />;
      case 'participant':
        return <ParticipantDashboard />;
      case 'leaderboard':
        return <GlobalLeaderboard />;
      case 'admin':
        return <AdminDashboard />;
      case 'results':
        return <WinnerCeremony />;
    }
  };

  return (
    <div className="relative min-h-screen bg-[#040711] text-slate-100">
      <StarfieldCanvas alarmMode={currentPhase === 'EMERGENCY_MEETING'} />
      <div className="scanlines-overlay fixed inset-0 z-[1]" aria-hidden="true" />

      <TopHudBar />

      <main className="relative z-10 pb-14">
        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      <CinematicLoader />
      <ToastOverlay />
      <EjectionSequenceModal />
    </div>
  );
};

export function App() {
  return (
    <GameProvider>
      <AppRouter />
    </GameProvider>
  );
}

export default App;
