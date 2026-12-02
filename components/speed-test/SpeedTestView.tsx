'use client';

import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { TypingArena } from '@/components/typing/TypingArena';
import { PRACTICE_PASSAGES, getPassageForSpeedTest } from '@/lib/typing-engine/texts';
import type { DifficultyLevel, SpeedTestDuration } from '@/types/typing';

const DURATIONS: { value: SpeedTestDuration; label: string }[] = [
  { value: 15, label: '15s' },
  { value: 30, label: '30s' },
  { value: 60, label: '60s' },
  { value: 120, label: '2 min' },
  { value: 300, label: '5 min' },
  { value: 600, label: '10 min' },
];

const DIFFICULTIES: { value: DifficultyLevel; label: string }[] = [
  { value: 'beginner', label: 'Iniciante' },
  { value: 'intermediate', label: 'Intermediário' },
  { value: 'advanced', label: 'Avançado' },
  { value: 'expert', label: 'Especialista' },
];

export function SpeedTestView() {
  const { settings } = useAcademy();
  const [durationOverride, setDurationOverride] = useState<SpeedTestDuration | null>(null);
  const [difficultyOverride, setDifficultyOverride] = useState<DifficultyLevel | null>(null);
  const [rotationSeed, setRotationSeed] = useState(0);

  const duration = durationOverride ?? settings.defaultTestDuration;
  const difficulty = difficultyOverride ?? settings.difficulty;
  const setDuration = (val: SpeedTestDuration) => setDurationOverride(val);
  const setDifficulty = (val: DifficultyLevel) => setDifficultyOverride(val);

  const activeText = useMemo(() => {
    const matching = PRACTICE_PASSAGES.filter((p) => p.difficulty === difficulty);
    const pool = matching.length > 0 ? matching : PRACTICE_PASSAGES;
    const base = getPassageForSpeedTest(difficulty, duration);
    if (rotationSeed === 0) return base;

    const repeatCount = duration >= 300 ? 6 : duration >= 120 ? 3 : 2;
    const segments: string[] = [];
    for (let i = 0; i < repeatCount; i++) {
      segments.push(pool[(i + rotationSeed) % pool.length].text);
    }
    return {
      ...pool[rotationSeed % pool.length],
      text: segments.join('\n\n'),
    };
  }, [difficulty, duration, rotationSeed]);

  const durationLabel = DURATIONS.find((d) => d.value === duration)?.label ?? `${duration}s`;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Teste de Velocidade
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Avalie seu WPM, CPM e precisão real em sessões cronometradas com comparação automática frente aos seus recordes pessoais.
        </p>
      </div>

      {/* Configuration Bar */}
      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Duração:</span>
          <div
            role="group"
            aria-label="Duração do teste de velocidade"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-elevated)] p-1 border border-[var(--border-subtle)]"
          >
            {DURATIONS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setDuration(item.value)}
                className={`px-3 py-1.5 text-xs font-medium font-mono tabular-nums rounded-md transition-colors whitespace-nowrap ${
                  duration === item.value
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="speed-test-difficulty" className="text-xs font-medium text-[var(--text-secondary)]">
            Dificuldade:
          </label>
          <select
            id="speed-test-difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-primary)]"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setRotationSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Trocar Texto</span>
          </button>
        </div>
      </div>

      <TypingArena
        key={`${duration}-${difficulty}-${rotationSeed}`}
        title={`Teste de Velocidade — ${durationLabel}`}
        subtitle={`${activeText.title} · Dificuldade: ${
          DIFFICULTIES.find((d) => d.value === difficulty)?.label ?? difficulty
        }`}
        targetText={activeText.text}
        mode="speed-test"
        timedDurationSeconds={duration}
        onNextAction={{
          label: 'Novo Texto',
          onClick: () => setRotationSeed((s) => s + 1),
        }}
      />
    </div>
  );
}
