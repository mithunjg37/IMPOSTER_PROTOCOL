import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createInitialClues } from '../../data/clues';
import { DEFAULT_EVENT_RULES, SABOTAGE_ACTIONS } from '../../data/rules';
import { CODING_TASKS } from '../../data/tasks';
import { createInitialTeams } from '../../data/teams';
import { ZONES } from '../../data/zones';
import { canAccessSabotageProtocol, getAdminVisibleRole } from '../../services/mock/roleAccessService';
import { resolveZoneElimination } from '../../services/mock/votingService';
import type {
  AppView,
  AuthSession,
  Clue,
  CodingTask,
  EliminationEvent,
  EventRules,
  RoundPhase,
  SabotageRequest,
  ScoreAuditEntry,
  Team,
  VoteRecord,
  ZoneId,
} from '../../types/game';

interface ToastNotification {
  id: string;
  title: string;
  message: string;
  tone: 'cyan' | 'emerald' | 'amber' | 'crimson';
}

interface GameContextValue {
  view: AppView;
  navigate: (nextView: AppView) => void;
  isTransitioning: boolean;
  transitionLabel: string;
  session: AuthSession;
  loginParticipant: (teamId: string, accessCode: string) => { ok: boolean; error?: string };
  loginAdmin: (operatorCode: string, passcode: string) => { ok: boolean; error?: string };
  logout: () => void;

  eventStarted: boolean;
  currentRound: number;
  currentPhase: RoundPhase;
  secondsRemaining: number;
  timerPaused: boolean;
  timerSpeed: 1 | 10 | 60;
  setTimerPaused: (paused: boolean) => void;
  setTimerSpeed: (speed: 1 | 10 | 60) => void;

  rules: EventRules;
  updateRules: (partial: Partial<EventRules>) => void;

  teams: Team[];
  activeTeam: Team | null;
  tasks: CodingTask[];
  clues: Clue[];
  sabotageRequests: SabotageRequest[];
  votes: VoteRecord[];
  eliminations: EliminationEvent[];
  scoreAudit: ScoreAuditEntry[];
  activeEjection: EliminationEvent | null;
  dismissEjection: () => void;

  // Sabotage state (only ticked/used via isolated sabotage gate)
  sabotageChargeByTeam: Record<string, number>;
  sabotageCooldownByTeam: Record<string, number>;
  submitSabotageRequest: (sourceTeamId: string, targetTeamId: string, actionId: string) => { ok: boolean; message: string };
  resolveSabotageRequest: (requestId: string, decision: 'approved' | 'rejected') => void;

  // Task completion
  completeCodingTask: (teamId: string, memberId: string, taskId: string) => { ok: boolean; pointsAwarded: number; message: string };

  // Clues
  addClue: (clue: Omit<Clue, 'id' | 'createdAt'>) => void;
  updateClue: (clueId: string, patch: Partial<Pick<Clue, 'title' | 'description' | 'category' | 'signalStrength' | 'revealed'>>) => void;
  toggleClueReveal: (clueId: string) => void;

  // Voting & Meeting
  castVote: (voterTeamId: string, targetTeamId: string | 'SKIP') => void;
  simulateRemainingZoneVotes: (zoneId: ZoneId, biasTargetTeamId?: string) => void;
  resolveZoneMeetingNow: (zoneId: ZoneId) => void;
  triggerAdminElimination: (teamId: string) => void;
  assignSpectatorZone: (teamId: string, spectatorZoneId: ZoneId) => void;

  // Admin Game Controls
  startEvent: () => void;
  startRound: (roundNum?: number) => void;
  endCurrentPhase: () => void;
  advanceRound: () => void;
  resetMockEvent: () => void;
  adjustTeamScore: (teamId: string, delta: number, reason: string) => void;

  // UI Preferences & Notifications
  reducedMotion: boolean;
  setReducedMotion: (val: boolean) => void;
  toasts: ToastNotification[];
  pushToast: (toast: Omit<ToastNotification, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

function rerankTeams(list: Team[]): Team[] {
  const sorted = [...list].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
    if (b.score !== a.score) return b.score - a.score;
    return b.tasksCompleted - a.tasksCompleted;
  });
  return sorted.map((team, idx) => ({
    ...team,
    rank: idx + 1,
  }));
}

function createInitialSabotageRequests(): SabotageRequest[] {
  return [
    {
      id: 'SAB-REQ-01',
      sourceTeamId: 'NYX-04',
      targetTeamId: 'NYX-02',
      zoneId: 'zone-nyx',
      actionId: 'sab-comms-blackout',
      actionName: 'Comms Blackout',
      status: 'pending',
      round: 1,
      createdAt: new Date(Date.now() - 120000).toISOString(),
      pointsAwarded: 0,
    },
    {
      id: 'SAB-REQ-02',
      sourceTeamId: 'AEG-07',
      targetTeamId: 'AEG-03',
      zoneId: 'zone-aegis',
      actionId: 'sab-reactor-drift',
      actionName: 'Reactor Phase Drift',
      status: 'approved',
      round: 1,
      createdAt: new Date(Date.now() - 360000).toISOString(),
      resolvedAt: new Date(Date.now() - 300000).toISOString(),
      pointsAwarded: 500,
    },
  ];
}

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [view, setView] = useState<AppView>('landing');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionLabel, setTransitionLabel] = useState('INITIALIZING TELEMETRY...');
  const [session, setSession] = useState<AuthSession>(null);

  const [rules, setRules] = useState<EventRules>(DEFAULT_EVENT_RULES);
  const [eventStarted, setEventStarted] = useState(true);
  const [currentRound, setCurrentRound] = useState(1);
  const [currentPhase, setCurrentPhase] = useState<RoundPhase>('ACTIVE_GAMEPLAY');
  const [secondsRemaining, setSecondsRemaining] = useState(DEFAULT_EVENT_RULES.phaseDurationsSec.ACTIVE_GAMEPLAY);
  const [timerPaused, setTimerPaused] = useState(false);
  const [timerSpeed, setTimerSpeed] = useState<1 | 10 | 60>(1);

  const [teams, setTeams] = useState<Team[]>(() => createInitialTeams());
  const [clues, setClues] = useState<Clue[]>(() => createInitialClues());
  const [sabotageRequests, setSabotageRequests] = useState<SabotageRequest[]>(() => createInitialSabotageRequests());
  const [votes, setVotes] = useState<VoteRecord[]>([]);
  const [eliminations, setEliminations] = useState<EliminationEvent[]>([]);
  const [scoreAudit, setScoreAudit] = useState<ScoreAuditEntry[]>([]);
  const [activeEjection, setActiveEjection] = useState<EliminationEvent | null>(null);

  const [sabotageChargeByTeam, setSabotageChargeByTeam] = useState<Record<string, number>>(() => ({
    'AEG-04': 1000, // Ready right away for demo testing!
    'AEG-07': 640,
    'NYX-04': 520,
    'KES-04': 900,
    'VES-04': 820,
    'HEL-04': 760,
  }));
  const [sabotageCooldownByTeam, setSabotageCooldownByTeam] = useState<Record<string, number>>({});

  const [reducedMotion, setReducedMotion] = useState(false);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastNotification, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const navigate = useCallback((nextView: AppView) => {
    const labels: Record<AppView, string> = {
      landing: 'RETURNING TO ORBITAL ENTRY...',
      login: 'OPENING AUTHENTICATION AIRLOCK...',
      participant: 'SYNCING ZONE COMMAND DECK...',
      leaderboard: 'COMPILING GLOBAL TELEMETRY...',
      admin: 'ELEVATING TO COMMAND OVERWATCH...',
      results: 'LOADING MISSION ARCHIVE...',
    };
    setTransitionLabel(labels[nextView]);
    setIsTransitioning(true);
    setTimeout(() => {
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      setTimeout(() => setIsTransitioning(false), 320);
    }, 260);
  }, []);

  const applyScoreDelta = useCallback(
    (
      teamId: string,
      delta: number,
      reason: string,
      category: ScoreAuditEntry['category']
    ) => {
      setTeams((prev) => {
        const snapshot = prev.map((t) => ({
          ...t,
          previousScore: t.score,
          previousRank: t.rank,
        }));
        const updated = snapshot.map((t) => {
          if (t.id !== teamId) return t;
          return {
            ...t,
            score: Math.max(0, t.score + delta),
          };
        });
        return rerankTeams(updated);
      });

      setTeams((latest) => {
        const target = latest.find((t) => t.id === teamId);
        if (target) {
          setScoreAudit((prev) => [
            {
              id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              teamId,
              teamName: target.name,
              zoneId: target.zoneId,
              delta,
              reason,
              category,
              round: currentRound,
              timestamp: new Date().toISOString(),
            },
            ...prev.slice(0, 80),
          ]);
        }
        return latest;
      });
    },
    [currentRound]
  );

  // Phase transition logic
  const transitionToNextPhase = useCallback(() => {
    setCurrentPhase((prevPhase) => {
      if (prevPhase === 'ACTIVE_GAMEPLAY') {
        // Auto-reveal any unrevealed clues for the current round
        setClues((prevClues) =>
          prevClues.map((c) => (c.round === currentRound ? { ...c, revealed: true } : c))
        );
        setSecondsRemaining(rules.phaseDurationsSec.CLUE_REVELATION);
        pushToast({
          title: `ROUND ${currentRound} // PHASE B`,
          message: 'Clue Revelation initiated. Zone investigation boards updated.',
          tone: 'amber',
        });
        return 'CLUE_REVELATION';
      }
      if (prevPhase === 'CLUE_REVELATION') {
        setSecondsRemaining(rules.phaseDurationsSec.EMERGENCY_MEETING);
        pushToast({
          title: `EMERGENCY MEETING`,
          message: `Scheduled Round ${currentRound} Tribunal is now active across all 5 zones.`,
          tone: 'crimson',
        });
        return 'EMERGENCY_MEETING';
      }
      if (prevPhase === 'EMERGENCY_MEETING') {
        if (currentRound < rules.totalRounds) {
          const nextRound = currentRound + 1;
          setCurrentRound(nextRound);
          setSecondsRemaining(rules.phaseDurationsSec.ACTIVE_GAMEPLAY);
          pushToast({
            title: `ROUND ${nextRound} ACTIVE`,
            message: 'All zones resumed active coding & telemetry operations.',
            tone: 'cyan',
          });
          return 'ACTIVE_GAMEPLAY';
        }
        setSecondsRemaining(0);
        pushToast({
          title: 'EVENT CONCLUDED',
          message: 'All 5 rounds completed. Final leaderboard locked.',
          tone: 'emerald',
        });
        return 'EVENT_COMPLETE';
      }
      return prevPhase;
    });
  }, [currentRound, pushToast, rules.phaseDurationsSec, rules.totalRounds]);

  const transitionRef = useRef(transitionToNextPhase);
  useEffect(() => {
    transitionRef.current = transitionToNextPhase;
  }, [transitionToNextPhase]);

  // Countdown + Sabotage Charge & Cooldown tick
  useEffect(() => {
    if (!eventStarted || timerPaused || currentPhase === 'LOBBY' || currentPhase === 'EVENT_COMPLETE') {
      return;
    }

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        const next = prev - timerSpeed;
        if (next <= 0) {
          setTimeout(() => transitionRef.current(), 0);
          return 0;
        }
        return next;
      });

      if (currentPhase === 'ACTIVE_GAMEPLAY') {
        setSabotageChargeByTeam((prev) => {
          const next: Record<string, number> = { ...prev };
          for (const teamId of Object.keys(next)) {
            if (!canAccessSabotageProtocol(teamId)) continue;
            const cooldown = sabotageCooldownByTeam[teamId] ?? 0;
            if (cooldown <= 0 && next[teamId] < rules.sabotageMaxCharge) {
              next[teamId] = Math.min(
                rules.sabotageMaxCharge,
                next[teamId] + rules.sabotageChargePerSecond * timerSpeed
              );
            }
          }
          return next;
        });

        setSabotageCooldownByTeam((prev) => {
          const next: Record<string, number> = {};
          for (const [teamId, sec] of Object.entries(prev)) {
            if (sec > 0) {
              next[teamId] = Math.max(0, sec - timerSpeed);
            }
          }
          return next;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [
    eventStarted,
    timerPaused,
    currentPhase,
    timerSpeed,
    rules.sabotageMaxCharge,
    rules.sabotageChargePerSecond,
    sabotageCooldownByTeam,
  ]);

  const loginParticipant = useCallback(
    (teamId: string, accessCode: string) => {
      const cleanId = teamId.trim().toUpperCase();
      const found = teams.find((t) => t.id === cleanId);
      if (!found) {
        return { ok: false, error: 'Unknown Team ID. Check your mission briefing (e.g. AEG-01).' };
      }
      if (found.accessCode.toLowerCase() !== accessCode.trim().toLowerCase()) {
        return { ok: false, error: 'Invalid Access Passcode for this squad.' };
      }
      setSession({ kind: 'participant', teamId: found.id });
      // Ensure impostor teams have an initialized sabotage meter entry
      if (canAccessSabotageProtocol(found.id)) {
        setSabotageChargeByTeam((prev) => ({
          ...prev,
          [found.id]: prev[found.id] ?? 1000,
        }));
      }
      navigate('participant');
      pushToast({
        title: `SQUAD AUTHENTICATED // ${found.id}`,
        message: `Connected to ${found.name} terminal.`,
        tone: 'cyan',
      });
      return { ok: true };
    },
    [navigate, pushToast, teams]
  );

  const loginAdmin = useCallback(
    (operatorCode: string, passcode: string) => {
      if (operatorCode.trim().toUpperCase() !== 'ADMIN-01' || passcode.trim() !== 'ORBITAL-CMD') {
        return { ok: false, error: 'Invalid Overwatch credentials. Use ADMIN-01 / ORBITAL-CMD.' };
      }
      setSession({ kind: 'admin', operatorName: 'Command Director' });
      navigate('admin');
      pushToast({
        title: 'OVERWATCH LINK ESTABLISHED',
        message: 'Full 5-zone administrative telemetry unlocked.',
        tone: 'amber',
      });
      return { ok: true };
    },
    [navigate, pushToast]
  );

  const logout = useCallback(() => {
    setSession(null);
    navigate('landing');
  }, [navigate]);

  const activeTeam = useMemo(() => {
    if (session?.kind !== 'participant') return null;
    return teams.find((t) => t.id === session.teamId) ?? null;
  }, [session, teams]);

  const completeCodingTask = useCallback(
    (teamId: string, memberId: string, taskId: string) => {
      const task = CODING_TASKS.find((t) => t.id === taskId);
      const team = teams.find((t) => t.id === teamId);
      if (!task || !team) {
        return { ok: false, pointsAwarded: 0, message: 'Task or team not found.' };
      }
      if (team.status === 'eliminated') {
        return { ok: false, pointsAwarded: 0, message: 'Eliminated squads are in spectator-only mode.' };
      }
      if (team.completedTaskIds.includes(taskId)) {
        return { ok: false, pointsAwarded: 0, message: 'This station task has already been verified by your squad.' };
      }

      const isCrewmate = !canAccessSabotageProtocol(teamId);
      const pointsAwarded = isCrewmate ? Math.round(task.points * rules.taskPointsMultiplier) : 0;

      setTeams((prev) => {
        const snapshot = prev.map((t) => ({
          ...t,
          previousScore: t.score,
          previousRank: t.rank,
        }));
        const updated = snapshot.map((t) => {
          if (t.id !== teamId) return t;
          const nextMembers: [Team['members'][0], Team['members'][1]] = [
            t.members[0].id === memberId
              ? { ...t.members[0], tasksSolved: t.members[0].tasksSolved + 1 }
              : t.members[0],
            t.members[1].id === memberId
              ? { ...t.members[1], tasksSolved: t.members[1].tasksSolved + 1 }
              : t.members[1],
          ];
          return {
            ...t,
            score: t.score + pointsAwarded,
            tasksCompleted: t.tasksCompleted + 1,
            completedTaskIds: [...t.completedTaskIds, taskId],
            memberTaskMap: { ...t.memberTaskMap, [taskId]: memberId },
            members: nextMembers,
          };
        });
        return rerankTeams(updated);
      });

      if (pointsAwarded > 0) {
        setScoreAudit((prev) => [
          {
            id: `AUD-${Date.now()}`,
            teamId,
            teamName: team.name,
            zoneId: team.zoneId,
            delta: pointsAwarded,
            reason: `Completed ${task.title}`,
            category: 'TASK',
            round: currentRound,
            timestamp: new Date().toISOString(),
          },
          ...prev.slice(0, 80),
        ]);
      }

      pushToast({
        title: 'STATION DIAGNOSTIC VERIFIED',
        message: `${task.title} logged for ${team.name}.`,
        tone: 'emerald',
      });

      return {
        ok: true,
        pointsAwarded,
        message: 'Diagnostic checksum verified and logged to zone telemetry.',
      };
    },
    [currentRound, pushToast, rules.taskPointsMultiplier, teams]
  );

  const submitSabotageRequest = useCallback(
    (sourceTeamId: string, targetTeamId: string, actionId: string) => {
      if (!canAccessSabotageProtocol(sourceTeamId)) {
        return { ok: false, message: 'Unauthorized telemetry access.' };
      }
      if (currentPhase !== 'ACTIVE_GAMEPLAY') {
        return { ok: false, message: 'Sabotage uplinks are only open during Active Gameplay.' };
      }
      const source = teams.find((t) => t.id === sourceTeamId);
      const target = teams.find((t) => t.id === targetTeamId);
      const action = SABOTAGE_ACTIONS.find((a) => a.id === actionId);

      if (!source || !target || !action || source.status !== 'active' || target.status !== 'active') {
        return { ok: false, message: 'Invalid or eliminated target squad.' };
      }
      if (source.zoneId !== target.zoneId || source.id === target.id) {
        return { ok: false, message: 'Target must be another active squad in your zone.' };
      }

      const charge = sabotageChargeByTeam[sourceTeamId] ?? 0;
      const cooldown = sabotageCooldownByTeam[sourceTeamId] ?? 0;
      if (cooldown > 0) {
        return { ok: false, message: `Relay cooling down (${cooldown}s remaining).` };
      }
      if (charge < rules.sabotageMaxCharge) {
        return { ok: false, message: `Sabotage capacitor requires ${rules.sabotageMaxCharge} charge.` };
      }

      const req: SabotageRequest = {
        id: `SAB-${Date.now().toString().slice(-5)}`,
        sourceTeamId,
        targetTeamId,
        zoneId: source.zoneId,
        actionId: action.id,
        actionName: action.name,
        status: 'pending',
        round: currentRound,
        createdAt: new Date().toISOString(),
        pointsAwarded: 0,
      };

      setSabotageRequests((prev) => [req, ...prev]);
      setSabotageChargeByTeam((prev) => ({ ...prev, [sourceTeamId]: 0 }));
      setSabotageCooldownByTeam((prev) => ({
        ...prev,
        [sourceTeamId]: rules.sabotageCooldownSeconds,
      }));

      return {
        ok: true,
        message: `Sabotage payload (${action.name}) queued against ${target.name}. Awaiting moderator review.`,
      };
    },
    [
      currentPhase,
      currentRound,
      rules.sabotageCooldownSeconds,
      rules.sabotageMaxCharge,
      sabotageChargeByTeam,
      sabotageCooldownByTeam,
      teams,
    ]
  );

  const resolveSabotageRequest = useCallback(
    (requestId: string, decision: 'approved' | 'rejected') => {
      const targetReq = sabotageRequests.find((r) => r.id === requestId);
      if (!targetReq || targetReq.status !== 'pending') return;

      const action = SABOTAGE_ACTIONS.find((a) => a.id === targetReq.actionId);
      const reward =
        decision === 'approved' ? action?.pointsReward ?? rules.sabotagePoints : 0;

      setSabotageRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? {
                ...r,
                status: decision,
                resolvedAt: new Date().toISOString(),
                pointsAwarded: reward,
              }
            : r
        )
      );

      if (decision === 'approved') {
        setTeams((prev) => {
          const snapshot = prev.map((t) => ({
            ...t,
            previousScore: t.score,
            previousRank: t.rank,
          }));
          const updated = snapshot.map((t) =>
            t.id === targetReq.sourceTeamId
              ? {
                  ...t,
                  score: t.score + reward,
                  successfulSabotages: t.successfulSabotages + 1,
                }
              : t
          );
          return rerankTeams(updated);
        });

        const srcTeam = teams.find((t) => t.id === targetReq.sourceTeamId);
        setScoreAudit((prev) => [
          {
            id: `AUD-${Date.now()}`,
            teamId: targetReq.sourceTeamId,
            teamName: srcTeam?.name ?? targetReq.sourceTeamId,
            zoneId: targetReq.zoneId,
            delta: reward,
            reason: `Approved Sabotage: ${targetReq.actionName}`,
            category: 'SABOTAGE',
            round: targetReq.round,
            timestamp: new Date().toISOString(),
          },
          ...prev.slice(0, 80),
        ]);
      }

      pushToast({
        title: decision === 'approved' ? 'SABOTAGE EXECUTED' : 'SABOTAGE INTERCEPTED',
        message: `${targetReq.actionName} (${targetReq.id}) marked ${decision.toUpperCase()}.`,
        tone: decision === 'approved' ? 'crimson' : 'cyan',
      });
    },
    [pushToast, rules.sabotagePoints, sabotageRequests, teams]
  );

  const addClue = useCallback(
    (clue: Omit<Clue, 'id' | 'createdAt'>) => {
      const next: Clue = {
        ...clue,
        id: `CLUE-${Date.now().toString().slice(-5)}`,
        createdAt: new Date().toISOString(),
      };
      setClues((prev) => [next, ...prev]);
      pushToast({
        title: 'CLUE LOGGED',
        message: `${next.title} added to ${next.zoneId.toUpperCase()}.`,
        tone: 'amber',
      });
    },
    [pushToast]
  );

  const updateClue = useCallback(
    (
      clueId: string,
      patch: Partial<Pick<Clue, 'title' | 'description' | 'category' | 'signalStrength' | 'revealed'>>
    ) => {
      setClues((prev) => prev.map((c) => (c.id === clueId ? { ...c, ...patch } : c)));
    },
    []
  );

  const toggleClueReveal = useCallback((clueId: string) => {
    setClues((prev) => prev.map((c) => (c.id === clueId ? { ...c, revealed: !c.revealed } : c)));
  }, []);

  const castVote = useCallback(
    (voterTeamId: string, targetTeamId: string | 'SKIP') => {
      const voter = teams.find((t) => t.id === voterTeamId);
      if (!voter || voter.status !== 'active') return;

      setVotes((prev) => {
        const filtered = prev.filter(
          (v) => !(v.round === currentRound && v.voterTeamId === voterTeamId)
        );
        return [
          ...filtered,
          {
            id: `VOTE-${currentRound}-${voterTeamId}`,
            round: currentRound,
            zoneId: voter.zoneId,
            voterTeamId,
            targetTeamId,
            submittedAt: new Date().toISOString(),
          },
        ];
      });

      pushToast({
        title: 'BALLOT ENCRYPTED',
        message: `${voter.name} submitted tribunal vote.`,
        tone: 'cyan',
      });
    },
    [currentRound, pushToast, teams]
  );

  const simulateRemainingZoneVotes = useCallback(
    (zoneId: ZoneId, biasTargetTeamId?: string) => {
      const zoneActive = teams.filter((t) => t.zoneId === zoneId && t.status === 'active');
      const existingVoterIds = new Set(
        votes.filter((v) => v.round === currentRound && v.zoneId === zoneId).map((v) => v.voterTeamId)
      );

      const simulated: VoteRecord[] = [];
      for (const voter of zoneActive) {
        if (existingVoterIds.has(voter.id)) continue;
        let chosen: string | 'SKIP' = 'SKIP';
        if (biasTargetTeamId && biasTargetTeamId !== voter.id) {
          chosen = biasTargetTeamId;
        } else {
          const candidates = zoneActive.filter((t) => t.id !== voter.id);
          if (candidates.length > 0 && Math.random() > 0.2) {
            chosen = candidates[Math.floor(Math.random() * candidates.length)].id;
          }
        }
        simulated.push({
          id: `VOTE-${currentRound}-${voter.id}`,
          round: currentRound,
          zoneId,
          voterTeamId: voter.id,
          targetTeamId: chosen,
          submittedAt: new Date().toISOString(),
        });
      }

      if (simulated.length > 0) {
        setVotes((prev) => [...prev, ...simulated]);
        pushToast({
          title: 'ZONE BALLOTS SIMULATED',
          message: `Recorded ${simulated.length} simulated ballots in ${zoneId.toUpperCase()}.`,
          tone: 'amber',
        });
      }
    },
    [currentRound, pushToast, teams, votes]
  );

  const executeElimination = useCallback(
    (event: EliminationEvent) => {
      setEliminations((prev) => {
        const withoutSame = prev.filter(
          (e) => !(e.round === event.round && e.zoneId === event.zoneId)
        );
        return [event, ...withoutSame];
      });

      if (event.teamId) {
        const eliminatedId = event.teamId;
        setTeams((prev) => {
          const snapshot = prev.map((t) => ({
            ...t,
            previousScore: t.score,
            previousRank: t.rank,
          }));
          const updated = snapshot.map((t) => {
            if (t.id !== eliminatedId) return t;
            return {
              ...t,
              status: 'eliminated' as const,
              score: Math.max(0, t.score - event.pointsDeducted),
              eliminatedInRound: event.round,
              revealedRoleOnElimination: event.revealedRole,
            };
          });
          return rerankTeams(updated);
        });

        setScoreAudit((prev) => [
          {
            id: `AUD-${Date.now()}`,
            teamId: eliminatedId,
            teamName: event.teamName ?? eliminatedId,
            zoneId: event.zoneId,
            delta: -event.pointsDeducted,
            reason: `Tribunal Ejection (Round ${event.round})`,
            category: 'ELIMINATION',
            round: event.round,
            timestamp: new Date().toISOString(),
          },
          ...prev.slice(0, 80),
        ]);
      }

      setActiveEjection(event);
    },
    []
  );

  const resolveZoneMeetingNow = useCallback(
    (zoneId: ZoneId) => {
      const outcome = resolveZoneElimination(
        zoneId,
        teams,
        votes,
        currentRound,
        rules.eliminationPenalty,
        rules.eliminationMajorityThreshold
      );
      executeElimination(outcome);
    },
    [
      currentRound,
      executeElimination,
      rules.eliminationMajorityThreshold,
      rules.eliminationPenalty,
      teams,
      votes,
    ]
  );

  const triggerAdminElimination = useCallback(
    (teamId: string) => {
      const target = teams.find((t) => t.id === teamId);
      if (!target || target.status === 'eliminated') return;

      executeElimination({
        id: `ELIM-ADM-${Date.now()}`,
        round: currentRound,
        zoneId: target.zoneId,
        teamId: target.id,
        teamName: target.name,
        revealedRole: getAdminVisibleRole(target.id),
        pointsDeducted: rules.eliminationPenalty,
        voteCount: 0,
        totalValidVotes: 0,
        reason: 'ADMIN_OVERRIDE',
      });
    },
    [currentRound, executeElimination, rules.eliminationPenalty, teams]
  );

  const assignSpectatorZone = useCallback(
    (teamId: string, spectatorZoneId: ZoneId) => {
      setTeams((prev) =>
        prev.map((t) => (t.id === teamId ? { ...t, spectatorZoneId } : t))
      );
      const zoneName = ZONES.find((z) => z.id === spectatorZoneId)?.name ?? spectatorZoneId;
      pushToast({
        title: 'SPECTATOR TRANSFER ASSIGNED',
        message: `${teamId} assigned to observe ${zoneName} (gameplay privileges remain revoked).`,
        tone: 'amber',
      });
    },
    [pushToast]
  );

  const dismissEjection = useCallback(() => {
    setActiveEjection(null);
  }, []);

  const startEvent = useCallback(() => {
    setEventStarted(true);
    setCurrentRound(1);
    setCurrentPhase('ACTIVE_GAMEPLAY');
    setSecondsRemaining(rules.phaseDurationsSec.ACTIVE_GAMEPLAY);
    setTimerPaused(false);
    pushToast({
      title: 'IMPOSTER PROTOCOL LAUNCHED',
      message: 'Round 1 Active Gameplay started across all 5 zones.',
      tone: 'cyan',
    });
  }, [pushToast, rules.phaseDurationsSec.ACTIVE_GAMEPLAY]);

  const startRound = useCallback(
    (roundNum?: number) => {
      const target = Math.min(rules.totalRounds, Math.max(1, roundNum ?? currentRound));
      setEventStarted(true);
      setCurrentRound(target);
      setCurrentPhase('ACTIVE_GAMEPLAY');
      setSecondsRemaining(rules.phaseDurationsSec.ACTIVE_GAMEPLAY);
      setTimerPaused(false);
      pushToast({
        title: `ROUND ${target} STARTED`,
        message: 'Active Gameplay timers initialized.',
        tone: 'cyan',
      });
    },
    [currentRound, pushToast, rules.phaseDurationsSec.ACTIVE_GAMEPLAY, rules.totalRounds]
  );

  const endCurrentPhase = useCallback(() => {
    transitionToNextPhase();
  }, [transitionToNextPhase]);

  const advanceRound = useCallback(() => {
    if (currentRound < rules.totalRounds) {
      startRound(currentRound + 1);
    } else {
      setCurrentPhase('EVENT_COMPLETE');
      setSecondsRemaining(0);
      pushToast({
        title: 'FINAL PROTOCOL REACHED',
        message: 'Event marked complete. Winners podium ready.',
        tone: 'emerald',
      });
    }
  }, [currentRound, pushToast, rules.totalRounds, startRound]);

  const resetMockEvent = useCallback(() => {
    setTeams(createInitialTeams());
    setClues(createInitialClues());
    setSabotageRequests(createInitialSabotageRequests());
    setVotes([]);
    setEliminations([]);
    setScoreAudit([]);
    setActiveEjection(null);
    setCurrentRound(1);
    setCurrentPhase('ACTIVE_GAMEPLAY');
    setSecondsRemaining(rules.phaseDurationsSec.ACTIVE_GAMEPLAY);
    setTimerPaused(false);
    setSabotageChargeByTeam({
      'AEG-04': 1000,
      'AEG-07': 640,
      'NYX-04': 520,
      'KES-04': 900,
      'VES-04': 820,
      'HEL-04': 760,
    });
    setSabotageCooldownByTeam({});
    pushToast({
      title: 'MOCK EVENT RESET',
      message: 'All 60 squads, clues, votes, and timers restored to baseline.',
      tone: 'amber',
    });
  }, [pushToast, rules.phaseDurationsSec.ACTIVE_GAMEPLAY]);

  const adjustTeamScore = useCallback(
    (teamId: string, delta: number, reason: string) => {
      applyScoreDelta(teamId, delta, reason || 'Admin manual adjustment', 'ADMIN_ADJUSTMENT');
      pushToast({
        title: 'SCORE UPDATED',
        message: `${teamId} ${delta >= 0 ? '+' : ''}${delta} pts (${reason}).`,
        tone: delta >= 0 ? 'emerald' : 'crimson',
      });
    },
    [applyScoreDelta, pushToast]
  );

  const updateRules = useCallback((partial: Partial<EventRules>) => {
    setRules((prev) => ({
      ...prev,
      ...partial,
      phaseDurationsSec: {
        ...prev.phaseDurationsSec,
        ...(partial.phaseDurationsSec ?? {}),
      },
    }));
  }, []);

  const value: GameContextValue = {
    view,
    navigate,
    isTransitioning,
    transitionLabel,
    session,
    loginParticipant,
    loginAdmin,
    logout,
    eventStarted,
    currentRound,
    currentPhase,
    secondsRemaining,
    timerPaused,
    timerSpeed,
    setTimerPaused,
    setTimerSpeed,
    rules,
    updateRules,
    teams,
    activeTeam,
    tasks: CODING_TASKS,
    clues,
    sabotageRequests,
    votes,
    eliminations,
    scoreAudit,
    activeEjection,
    dismissEjection,
    sabotageChargeByTeam,
    sabotageCooldownByTeam,
    submitSabotageRequest,
    resolveSabotageRequest,
    completeCodingTask,
    addClue,
    updateClue,
    toggleClueReveal,
    castVote,
    simulateRemainingZoneVotes,
    resolveZoneMeetingNow,
    triggerAdminElimination,
    assignSpectatorZone,
    startEvent,
    startRound,
    endCurrentPhase,
    advanceRound,
    resetMockEvent,
    adjustTeamScore,
    reducedMotion,
    setReducedMotion,
    toasts,
    pushToast,
    dismissToast,
  };

  return (
    <GameContext.Provider value={value}>
      <div className={reducedMotion ? 'reduced-motion' : ''}>{children}</div>
    </GameContext.Provider>
  );
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
