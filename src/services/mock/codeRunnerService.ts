import type { CodingTask, ProgrammingLanguage } from '../../types/game';

export interface SimulatedExecutionResult {
  passed: boolean;
  stdout: string;
  stderr: string;
  runtimeMs: number;
  checks: Array<{ label: string; passed: boolean }>;
}

/**
 * Simulated browser-only code evaluation.
 * Explicitly does NOT claim to securely compile/execute arbitrary code.
 */
export function runSimulatedCode(
  task: CodingTask,
  language: ProgrammingLanguage,
  code: string
): SimulatedExecutionResult {
  const trimmed = code.trim();
  if (trimmed.length < 24) {
    return {
      passed: false,
      stdout: '',
      stderr: `[SIMULATION DIAGNOSTIC] Buffer too short (${trimmed.length} chars). Write a complete ${language.toUpperCase()} implementation before submitting.`,
      runtimeMs: 8,
      checks: [
        { label: 'Syntax structure check', passed: false },
        { label: `Sample Input (${task.sampleInput})`, passed: false },
      ],
    };
  }

  const lower = trimmed.toLowerCase();
  const hasKeyword = task.validationKeywords.some((kw) => lower.includes(kw.toLowerCase()));
  const hasPlaceholderOnly =
    trimmed.split('\n').every((line) => line.trim().startsWith('//') || line.trim().startsWith('#') || line.trim() === '');

  if (hasPlaceholderOnly || !hasKeyword) {
    return {
      passed: false,
      stdout: `Simulated Runner (${language.toUpperCase()}) -> Output mismatch`,
      stderr: `Expected output "${task.expectedOutput}" for input ${task.sampleInput}, but logic verification did not match required algorithmic construct (${task.validationKeywords.join(', ')}).`,
      runtimeMs: task.simulatedRuntimeMs + 19,
      checks: [
        { label: 'Syntax structure check', passed: true },
        { label: `Sample Case #1 (${task.sampleInput})`, passed: false },
        { label: 'Edge-case telemetry assertion', passed: false },
      ],
    };
  }

  return {
    passed: true,
    stdout: `> Executing simulated ${language.toUpperCase()} test harness...\n> Input: ${task.sampleInput}\n> Output: ${task.expectedOutput}\n> Expected: ${task.expectedOutput}\n[STATUS] ALL SIMULATED CHECKS PASSED (${task.simulatedRuntimeMs} ms)`,
    stderr: '',
    runtimeMs: task.simulatedRuntimeMs,
    checks: [
      { label: 'Syntax structure check', passed: true },
      { label: `Sample Case #1 (${task.sampleInput})`, passed: true },
      { label: 'Edge-case telemetry assertion', passed: true },
    ],
  };
}
