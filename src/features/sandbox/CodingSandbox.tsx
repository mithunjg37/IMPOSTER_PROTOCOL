import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Code2,
  Play,
  RotateCcw,
  Send,
  Terminal,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useGame } from '../../app/providers/GameProvider';
import { runSimulatedCode, type SimulatedExecutionResult } from '../../services/mock/codeRunnerService';
import type { CodingTask, ProgrammingLanguage, Team } from '../../types/game';
import { GlassPanel, StatusBadge } from '../../components/common/GlassPanel';
import { SciFiButton } from '../../components/common/SciFiButton';

interface CodingSandboxProps {
  team: Team;
  roundTasks: CodingTask[];
  selectedStationSlot: number;
  onSelectStationSlot: (slot: number) => void;
}

export const CodingSandbox: React.FC<CodingSandboxProps> = ({
  team,
  roundTasks,
  selectedStationSlot,
  onSelectStationSlot,
}) => {
  const { completeCodingTask, currentPhase } = useGame();
  const activeTask = roundTasks[selectedStationSlot] ?? roundTasks[0];

  const [language, setLanguage] = useState<ProgrammingLanguage>('python');
  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  const [activeMemberId, setActiveMemberId] = useState<string>(team.members[0].id);
  const [execResult, setExecResult] = useState<SimulatedExecutionResult | null>(null);
  const [submissionMsg, setSubmissionMsg] = useState<string | null>(null);

  if (!activeTask) return null;

  const draftKey = `${activeTask.id}:${language}`;
  const code = codeDrafts[draftKey] ?? activeTask.starterCode[language];
  const setCode = (nextCode: string) =>
    setCodeDrafts((prev) => ({ ...prev, [draftKey]: nextCode }));

  const handleLanguageChange = (nextLang: ProgrammingLanguage) => {
    setLanguage(nextLang);
    setExecResult(null);
    setSubmissionMsg(null);
  };

  const handleStationSelect = (slot: number) => {
    onSelectStationSlot(slot);
    setExecResult(null);
    setSubmissionMsg(null);
  };

  const isCompleted = team.completedTaskIds.includes(activeTask.id);
  const isLocked = team.status === 'eliminated' || currentPhase !== 'ACTIVE_GAMEPLAY';

  const handleRunSample = () => {
    const res = runSimulatedCode(activeTask, language, code);
    setExecResult(res);
    setSubmissionMsg(null);
  };

  const handleSubmit = () => {
    const res = runSimulatedCode(activeTask, language, code);
    setExecResult(res);
    if (!res.passed) {
      setSubmissionMsg('Simulated checks failed. Fix diagnostics before logging task.');
      return;
    }
    const outcome = completeCodingTask(team.id, activeMemberId, activeTask.id);
    setSubmissionMsg(outcome.message);
  };

  const handleResetStarter = () => {
    setCode(activeTask.starterCode[language]);
    setExecResult(null);
    setSubmissionMsg(null);
  };

  return (
    <GlassPanel
      title="Terminal Coding Sandbox"
      subtitle="Simulated client-side diagnostic harness (no arbitrary remote execution)"
      rightSlot={
        <StatusBadge tone={isCompleted ? 'emerald' : isLocked ? 'amber' : 'cyan'} dot>
          {isCompleted
            ? 'TASK VERIFIED'
            : team.status === 'eliminated'
            ? 'SPECTATOR LOCKED'
            : currentPhase !== 'ACTIVE_GAMEPLAY'
            ? 'PAUSED DURING PHASE'
            : 'READY'}
        </StatusBadge>
      }
    >
      {/* Task Selector Tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {roundTasks.map((t, idx) => {
          const done = team.completedTaskIds.includes(t.id);
          const selected = idx === selectedStationSlot;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handleStationSelect(idx)}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 font-mono text-xs transition ${
                selected
                  ? 'border-cyan-400 bg-cyan-500/15 text-white'
                  : done
                  ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
                  : 'border-white/10 bg-slate-950/60 text-slate-300 hover:border-cyan-400/40'
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Code2 className="h-3.5 w-3.5 text-cyan-400" />
              )}
              <span>
                Node {idx + 1}: {t.title}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Problem Brief */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-xl border border-white/10 bg-slate-950/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-cyan-300">{activeTask.sectorTag}</span>
              <StatusBadge
                tone={
                  activeTask.difficulty === 'CRITICAL'
                    ? 'crimson'
                    : activeTask.difficulty === 'DIAGNOSTIC'
                    ? 'amber'
                    : 'cyan'
                }
              >
                {activeTask.difficulty}
              </StatusBadge>
            </div>
            <h4 className="mt-2 font-display text-base font-bold text-white">{activeTask.title}</h4>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{activeTask.description}</p>
            <div className="mt-3 rounded-lg border border-cyan-400/20 bg-slate-900/80 p-3 text-xs leading-relaxed text-slate-200">
              {activeTask.problemStatement}
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-slate-900/60 p-2.5">
                <div className="font-mono text-[10px] text-slate-400 uppercase">Sample Input</div>
                <code className="mt-1 block break-all font-mono text-xs text-cyan-200">
                  {activeTask.sampleInput}
                </code>
              </div>
              <div className="rounded-lg border border-white/10 bg-slate-900/60 p-2.5">
                <div className="font-mono text-[10px] text-slate-400 uppercase">Expected Output</div>
                <code className="mt-1 block break-all font-mono text-xs text-emerald-300">
                  {activeTask.expectedOutput}
                </code>
              </div>
            </div>
          </div>

          {/* Squad Member Attribution */}
          <div className="rounded-xl border border-white/10 bg-slate-950/70 p-4">
            <div className="mb-2 flex items-center gap-2 font-mono text-[11px] text-slate-400 uppercase">
              <UserCheck className="h-3.5 w-3.5 text-cyan-400" />
              Active Operative Submitting Task
            </div>
            <div className="grid grid-cols-2 gap-2">
              {team.members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMemberId(m.id)}
                  className={`rounded-xl border px-3 py-2 text-left transition ${
                    activeMemberId === m.id
                      ? 'border-cyan-400/60 bg-cyan-500/15 text-white'
                      : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="truncate font-mono text-xs font-semibold">{m.name}</div>
                  <div className="font-mono text-[10px] text-slate-400">
                    {m.callsign} • {m.tasksSolved} solved
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Code Editor & Simulated Console */}
        <div className="flex flex-col gap-3 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/80 px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-slate-400">LANGUAGE:</span>
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value as ProgrammingLanguage)}
                className="rounded-lg border border-cyan-400/30 bg-slate-900 px-2.5 py-1 font-mono text-xs text-cyan-200 focus:outline-none"
              >
                <option value="python">Python 3.12 (Simulated)</option>
                <option value="javascript">JavaScript ES2023 (Simulated)</option>
                <option value="cpp">C++20 (Simulated)</option>
                <option value="java">Java 21 (Simulated)</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleResetStarter}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 font-mono text-[11px] text-slate-300 transition hover:bg-white/10"
            >
              <RotateCcw className="h-3 w-3" />
              Reset Template
            </button>
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            rows={11}
            className="w-full rounded-xl border border-cyan-400/25 bg-[#03060f] p-4 font-mono text-xs leading-relaxed text-cyan-100 focus:border-cyan-400 focus:outline-none"
          />

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <SciFiButton
                variant="ghost"
                size="sm"
                icon={<Play className="h-3.5 w-3.5 text-cyan-300" />}
                onClick={handleRunSample}
              >
                Run Simulated Tests
              </SciFiButton>
              <SciFiButton
                variant={isCompleted ? 'emerald' : 'cyan'}
                size="sm"
                disabled={isCompleted || isLocked}
                icon={isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}
                onClick={handleSubmit}
              >
                {isCompleted ? 'Completed' : 'Submit Diagnostic'}
              </SciFiButton>
            </div>
            {submissionMsg && (
              <span className="font-mono text-[11px] text-emerald-300">{submissionMsg}</span>
            )}
          </div>

          {/* Simulated Console Output */}
          <div className="rounded-xl border border-white/10 bg-[#02040a] p-3.5">
            <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2">
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
                <Terminal className="h-3.5 w-3.5 text-cyan-400" />
                SIMULATED TELEMETRY CONSOLE
              </span>
              {execResult && (
                <span className="font-mono text-[10px] text-slate-400">
                  {execResult.runtimeMs} ms (simulated)
                </span>
              )}
            </div>

            {!execResult ? (
              <p className="font-mono text-xs text-slate-500">
                Run simulated checks or submit diagnostic to inspect test assertions.
              </p>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-2"
              >
                <div className="flex flex-wrap gap-2">
                  {execResult.checks.map((chk) => (
                    <span
                      key={chk.label}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] ${
                        chk.passed
                          ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-300'
                          : 'border-rose-400/35 bg-rose-500/10 text-rose-300'
                      }`}
                    >
                      {chk.passed ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <XCircle className="h-3 w-3" />
                      )}
                      {chk.label}
                    </span>
                  ))}
                </div>
                {execResult.stdout && (
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs text-emerald-300">
                    {execResult.stdout}
                  </pre>
                )}
                {execResult.stderr && (
                  <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs text-rose-300">
                    {execResult.stderr}
                  </pre>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </GlassPanel>
  );
};
