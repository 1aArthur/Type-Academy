'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { SessionTimelineChart } from '@/components/charts/PerformanceCharts';
import { playKeyFeedback } from '@/lib/sound/key-audio';
import { compareWithPreviousRecords, formatPracticeDuration } from '@/lib/statistics/analytics';
import {
  calculateAccuracy,
  calculateCpm,
  calculateNetWpm,
  calculateWpm,
  evaluateTypingInput,
  getPerformanceAssessment,
  normalizeTargetText,
} from '@/lib/typing-engine/metrics';
import type {
  PracticeMode,
  RecordComparison,
  TypingFontSize,
  TypingSessionResult,
  TypingSpacing,
  WpmSample,
} from '@/types/typing';

interface TypingLineData {
  index: number;
  text: string;
  startOffset: number;
  hasNewlineAfter: boolean;
}

interface TypingLineProps {
  line: TypingLineData;
  typedSlice: string;
  isActiveLine: boolean;
  cursorInLine: number;
  isComplete: boolean;
  fontSizeClass: string;
  spacingClass: string;
}

const FONT_SIZE_CLASSES: Record<TypingFontSize, string> = {
  sm: 'text-base leading-relaxed',
  md: 'text-lg leading-relaxed',
  lg: 'text-xl leading-relaxed',
  xl: 'text-2xl leading-loose',
};

const SPACING_CLASSES: Record<TypingSpacing, string> = {
  normal: 'tracking-normal leading-relaxed',
  relaxed: 'tracking-[0.02em] leading-loose',
  wide: 'tracking-[0.05em] leading-[2.1]',
};

/**
 * Memoized line renderer ensures O(1) React updates during typing even on
 * multi-thousand-word documents (PDF/DOCX/long essays).
 */
const TypingLine = React.memo(function TypingLine({
  line,
  typedSlice,
  isActiveLine,
  cursorInLine,
  isComplete,
  fontSizeClass,
  spacingClass,
}: TypingLineProps) {
  const chars = line.text.split('');

  return (
    <div className={`font-typing whitespace-pre-wrap break-words ${fontSizeClass} ${spacingClass}`}>
      {chars.map((char, idx) => {
        const isCursor = isActiveLine && !isComplete && idx === cursorInLine;
        const hasTyped = idx < typedSlice.length;
        const isCorrect = hasTyped && typedSlice[idx] === char;
        const isIncorrect = hasTyped && typedSlice[idx] !== char;

        let charClass = 'text-[var(--text-muted)]';
        if (isCorrect) {
          charClass = 'text-[var(--text-primary)]';
        } else if (isIncorrect) {
          charClass =
            char === ' '
              ? 'bg-red-500/30 text-red-300 underline decoration-red-400 decoration-2'
              : 'text-red-400 bg-red-500/15 underline decoration-red-400 decoration-2 rounded-[2px]';
        }

        const displayChar = char === ' ' && isIncorrect ? '·' : char;

        return (
          <span key={idx} className={`relative ${charClass}`}>
            {isCursor && (
              <span
                aria-hidden="true"
                className="typing-caret absolute -left-[1px] top-[10%] bottom-[10%] w-[2px] bg-[#00D9FF] rounded-full"
              />
            )}
            {displayChar}
          </span>
        );
      })}
      {line.hasNewlineAfter && (
        <span
          className={`relative inline-block px-1 text-xs align-middle ${
            typedSlice.length > chars.length
              ? typedSlice[chars.length] === '\n'
                ? 'text-[#00D9FF]/70'
                : 'text-red-400 bg-red-500/15 rounded'
              : 'text-[var(--text-muted)]/50'
          }`}
        >
          {isActiveLine && !isComplete && cursorInLine === chars.length && (
            <span
              aria-hidden="true"
              className="typing-caret absolute left-0 top-[10%] bottom-[10%] w-[2px] bg-[#00D9FF] rounded-full"
            />
          )}
          ↵
        </span>
      )}
    </div>
  );
});

export interface TypingArenaProps {
  title: string;
  subtitle?: string;
  targetText: string;
  mode: PracticeMode;
  timedDurationSeconds?: number;
  levelId?: string;
  lessonId?: string;
  guidanceText?: string;
  focusKeys?: string[];
  onCompleteSession?: (result: TypingSessionResult) => void;
  onNextAction?: { label: string; onClick: () => void };
}

export function TypingArena(props: TypingArenaProps) {
  const arenaKey = `${props.targetText}::${props.timedDurationSeconds ?? 0}`;
  return <TypingArenaInner key={arenaKey} {...props} />;
}

function TypingArenaInner({
  title,
  subtitle,
  targetText,
  mode,
  timedDurationSeconds,
  levelId,
  lessonId,
  guidanceText,
  focusKeys,
  onCompleteSession,
  onNextAction,
}: TypingArenaProps) {
  const { settings, updateSettings, sessions, recordSession } = useAcademy();

  const normalizedText = useMemo(() => normalizeTargetText(targetText), [targetText]);

  const lines = useMemo<TypingLineData[]>(() => {
    const rawLines = normalizedText.split('\n');
    const result: TypingLineData[] = [];
    let offset = 0;
    for (let i = 0; i < rawLines.length; i++) {
      const lineText = rawLines[i];
      const hasNewlineAfter = i < rawLines.length - 1;
      result.push({
        index: i,
        text: lineText,
        startOffset: offset,
        hasNewlineAfter,
      });
      offset += lineText.length + (hasNewlineAfter ? 1 : 0);
    }
    return result;
  }, [normalizedText]);

  const [typedText, setTypedText] = useState('');
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'finished'>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [wpmTimeline, setWpmTimeline] = useState<WpmSample[]>([]);
  const [finalResult, setFinalResult] = useState<TypingSessionResult | null>(null);
  const [recordComparison, setRecordComparison] = useState<RecordComparison | null>(null);
  const [blockedErrorNotice, setBlockedErrorNotice] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const activeStartRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef<number>(0);
  const lastSampledSecondRef = useRef<number>(0);
  const recordedRef = useRef<boolean>(false);

  // Refs holding latest counters for interval sampling without restarting timer
  const liveMetricsRef = useRef({
    correctChars: 0,
    totalTyped: 0,
    mistakes: 0,
  });

  const evaluated = useMemo(
    () => evaluateTypingInput(normalizedText, typedText),
    [normalizedText, typedText]
  );

  useEffect(() => {
    liveMetricsRef.current = {
      correctChars: evaluated.correctChars,
      totalTyped: typedText.length,
      mistakes: totalMistakes,
    };
  }, [evaluated.correctChars, typedText.length, totalMistakes]);

  const resetSession = useCallback(() => {
    setTypedText('');
    setStatus('idle');
    setElapsedMs(0);
    setTotalKeystrokes(0);
    setCorrectKeystrokes(0);
    setTotalMistakes(0);
    setWpmTimeline([]);
    setFinalResult(null);
    setRecordComparison(null);
    setBlockedErrorNotice(false);
    activeStartRef.current = null;
    accumulatedMsRef.current = 0;
    lastSampledSecondRef.current = 0;
    recordedRef.current = false;
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, []);

  const finalizeSession = useCallback(
    (finalElapsedMs?: number) => {
      if (recordedRef.current) return;
      recordedRef.current = true;

      const resolvedMs =
        finalElapsedMs ??
        accumulatedMsRef.current +
          (activeStartRef.current ? Date.now() - activeStartRef.current : 0);
      const elapsedSeconds = Math.max(1, Math.round((resolvedMs / 1000) * 10) / 10);

      const finalEval = evaluateTypingInput(normalizedText, typedText);
      const wpm = calculateWpm(finalEval.correctChars, elapsedSeconds);
      const netWpm = calculateNetWpm(
        finalEval.correctChars,
        finalEval.incorrectChars,
        elapsedSeconds
      );
      const cpm = calculateCpm(finalEval.correctChars, elapsedSeconds);
      const accuracy = calculateAccuracy(correctKeystrokes, totalKeystrokes);

      const sessionObj: TypingSessionResult = {
        id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        mode,
        title,
        wpm,
        netWpm,
        cpm,
        accuracy,
        correctChars: finalEval.correctChars,
        incorrectChars: finalEval.incorrectChars,
        totalKeystrokes,
        totalMistakes,
        totalChars: typedText.length,
        wordsTyped: finalEval.wordsTyped,
        durationSeconds: timedDurationSeconds ?? Math.round(elapsedSeconds),
        elapsedSeconds: Math.round(elapsedSeconds),
        timestamp: new Date().toISOString(),
        wpmTimeline,
        levelId,
        lessonId,
        difficulty: settings.difficulty,
      };

      const comparison = compareWithPreviousRecords(sessions, sessionObj);
      setRecordComparison(comparison);
      setFinalResult(sessionObj);
      setStatus('finished');

      if (settings.soundEnabled) {
        playKeyFeedback('complete');
      }

      if (totalKeystrokes > 0) {
        recordSession(sessionObj);
        onCompleteSession?.(sessionObj);
      }
    },
    [
      correctKeystrokes,
      lessonId,
      levelId,
      mode,
      normalizedText,
      onCompleteSession,
      recordSession,
      sessions,
      settings.difficulty,
      settings.soundEnabled,
      timedDurationSeconds,
      title,
      totalKeystrokes,
      totalMistakes,
      typedText,
      wpmTimeline,
    ]
  );

  // Timer & per-second WPM sampling
  useEffect(() => {
    if (status !== 'running') return;

    const interval = window.setInterval(() => {
      const now = Date.now();
      const totalMs =
        accumulatedMsRef.current +
        (activeStartRef.current ? now - activeStartRef.current : 0);
      setElapsedMs(totalMs);

      const currentSec = Math.floor(totalMs / 1000);
      if (currentSec > lastSampledSecondRef.current) {
        lastSampledSecondRef.current = currentSec;
        const snap = liveMetricsRef.current;
        setWpmTimeline((prev) => [
          ...prev,
          {
            second: currentSec,
            wpm: calculateWpm(snap.correctChars, currentSec),
            rawWpm: calculateWpm(snap.totalTyped, currentSec),
            errors: snap.mistakes,
          },
        ]);
      }

      if (timedDurationSeconds && totalMs >= timedDurationSeconds * 1000) {
        window.clearInterval(interval);
        finalizeSession(timedDurationSeconds * 1000);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [status, timedDurationSeconds, finalizeSession]);

  const handlePauseToggle = () => {
    if (status === 'running') {
      if (activeStartRef.current) {
        accumulatedMsRef.current += Date.now() - activeStartRef.current;
        activeStartRef.current = null;
      }
      setStatus('paused');
    } else if (status === 'paused') {
      activeStartRef.current = Date.now();
      setStatus('running');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (status === 'finished' || status === 'paused') return;

    let nextValue = e.target.value;
    if (nextValue.length > normalizedText.length) {
      nextValue = nextValue.slice(0, normalizedText.length);
    }

    if (status === 'idle' && nextValue.length > 0) {
      activeStartRef.current = Date.now();
      setStatus('running');
    }

    // Handle deletion (Backspace) cleanly without adding duplicate errors
    if (nextValue.length < typedText.length) {
      setBlockedErrorNotice(false);
      setTypedText(nextValue);
      return;
    }

    // Character(s) added
    const addedSegment = nextValue.slice(typedText.length);
    if (addedSegment.length === 0) return;

    const currentIdx = typedText.length;
    const expectedChar = normalizedText[currentIdx];
    const typedChar = addedSegment[0];

    // Optional error mode: stop-on-error blocks advancing on wrong keystroke
    if (settings.errorMode === 'stop-on-error' && typedChar !== expectedChar) {
      setTotalKeystrokes((k) => k + 1);
      setTotalMistakes((m) => m + 1);
      setBlockedErrorNotice(true);
      if (settings.soundEnabled) playKeyFeedback('error');
      return;
    }

    // Optional auto-skip-space: if user presses space slightly early before word end, or double-space
    if (
      settings.errorMode === 'auto-skip-space' &&
      typedChar === ' ' &&
      expectedChar !== ' ' &&
      currentIdx > 0
    ) {
      const nextSpaceIdx = normalizedText.indexOf(' ', currentIdx);
      if (nextSpaceIdx !== -1 && nextSpaceIdx - currentIdx <= 3) {
        const autoFilled = normalizedText.slice(currentIdx, nextSpaceIdx + 1);
        const adjustedNext = typedText + autoFilled;
        setTotalKeystrokes((k) => k + 1);
        setCorrectKeystrokes((c) => c + 1);
        setTypedText(adjustedNext);
        if (settings.soundEnabled) playKeyFeedback('correct');
        if (adjustedNext.length >= normalizedText.length) {
          finalizeSession();
        }
        return;
      }
    }

    setBlockedErrorNotice(false);
    let newCorrect = 0;
    let newMistakes = 0;
    for (let i = 0; i < addedSegment.length; i++) {
      const targetChar = normalizedText[currentIdx + i];
      if (addedSegment[i] === targetChar) {
        newCorrect++;
      } else {
        newMistakes++;
      }
    }

    setTotalKeystrokes((k) => k + addedSegment.length);
    setCorrectKeystrokes((c) => c + newCorrect);
    setTotalMistakes((m) => m + newMistakes);
    setTypedText(nextValue);

    if (settings.soundEnabled) {
      playKeyFeedback(newMistakes > 0 ? 'error' : 'correct');
    }

    if (nextValue.length >= normalizedText.length) {
      finalizeSession();
    }
  };

  const elapsedSeconds = Math.max(0, elapsedMs / 1000);
  const liveWpm = calculateWpm(evaluated.correctChars, elapsedSeconds);
  const liveCpm = calculateCpm(evaluated.correctChars, elapsedSeconds);
  const liveAccuracy = calculateAccuracy(correctKeystrokes, totalKeystrokes);
  const remainingSeconds = timedDurationSeconds
    ? Math.max(0, Math.ceil(timedDurationSeconds - elapsedSeconds))
    : null;

  const expectedChar = normalizedText[evaluated.cursorIndex];
  const expectedCharLabel =
    expectedChar === undefined
      ? 'Concluído'
      : expectedChar === ' '
        ? 'Espaço'
        : expectedChar === '\n'
          ? 'Enter (↵)'
          : expectedChar;

  const activeLineIndex = useMemo(() => {
    const idx = evaluated.cursorIndex;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (idx >= lines[i].startOffset) {
        return i;
      }
    }
    return 0;
  }, [evaluated.cursorIndex, lines]);

  const fontSizeClass = FONT_SIZE_CLASSES[settings.fontSize];
  const spacingClass = SPACING_CLASSES[settings.spacing];
  const containerMaxWidth =
    settings.areaLayout === 'wide'
      ? 'max-w-full'
      : settings.areaLayout === 'split'
        ? 'max-w-5xl'
        : 'max-w-4xl';

  if (status === 'finished' && finalResult) {
    const assessment = getPerformanceAssessment(finalResult.wpm, finalResult.accuracy);

    return (
      <section
        aria-label="Resultados da sessão de digitação"
        className={`${containerMaxWidth} mx-auto rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-xs font-medium text-[#00D9FF]">{assessment.label}</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {title} — Concluído
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">{assessment.summary}</p>
          </div>

          {recordComparison?.isNewWpmRecord && (
            <div className="inline-flex items-center gap-2 rounded-lg bg-[#00D9FF]/12 border border-[#00D9FF]/35 px-3 py-2 text-xs font-medium text-[#00D9FF]">
              <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Novo Recorde Pessoal</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 py-6 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-xs text-[var(--text-muted)]">Velocidade Final</p>
            <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-[#00D9FF]">
              {finalResult.wpm} <span className="text-xs font-normal text-[var(--text-muted)]">WPM</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Precisão Final</p>
            <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
              {finalResult.accuracy}%
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Ritmo (CPM)</p>
            <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
              {finalResult.cpm}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Caracteres</p>
            <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
              {finalResult.totalChars}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Erros Cometidos</p>
            <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-red-400">
              {finalResult.totalMistakes}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-muted)]">Palavras Digitadas</p>
            <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
              {finalResult.wordsTyped}
            </p>
          </div>
        </div>

        {/* Comparison with previous personal records */}
        <div className="py-5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="text-[var(--text-secondary)]">
            {recordComparison?.previousBestWpm !== null && recordComparison ? (
              <span>
                Recorde anterior neste formato:{' '}
                <strong className="font-mono tabular-nums text-[var(--text-primary)]">
                  {recordComparison.previousBestWpm} WPM
                </strong>{' '}
                (
                <span
                  className={
                    recordComparison.wpmDelta >= 0 ? 'text-[#00D9FF]' : 'text-[var(--text-muted)]'
                  }
                >
                  {recordComparison.wpmDelta >= 0
                    ? `+${recordComparison.wpmDelta}`
                    : recordComparison.wpmDelta}{' '}
                  WPM
                </span>
                )
              </span>
            ) : (
              <span>Primeiro registro oficial salvo neste formato de exercício.</span>
            )}
          </div>
          <div className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Tempo total: {formatPracticeDuration(finalResult.elapsedSeconds)} · WPM líquido:{' '}
            {finalResult.netWpm}
          </div>
        </div>

        <div className="py-6">
          <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-3">
            Desempenho por segundo
          </h3>
          <SessionTimelineChart samples={finalResult.wpmTimeline} />
        </div>

        <div className="pt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={resetSession}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2.5 text-sm font-medium transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Praticar Novamente</span>
          </button>

          {onNextAction && (
            <button
              type="button"
              onClick={onNextAction.onClick}
              className="inline-flex items-center gap-2 rounded-lg bg-[#00D9FF]/15 hover:bg-[#00D9FF]/25 border border-[#00D9FF]/40 text-[#00D9FF] px-4 py-2.5 text-sm font-medium transition-colors"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{onNextAction.label}</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={`Área de digitação: ${title}`}
      className={`${containerMaxWidth} mx-auto flex flex-col gap-4`}
    >
      {/* Header + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] truncate">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
            aria-label={settings.soundEnabled ? 'Desativar sons de teclado' : 'Ativar sons de teclado'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            {settings.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#00D9FF]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Som</span>
          </button>

          {(status === 'running' || status === 'paused') && (
            <button
              type="button"
              onClick={handlePauseToggle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              {status === 'paused' ? (
                <>
                  <Play className="h-3.5 w-3.5 text-[#00D9FF]" aria-hidden="true" />
                  <span>Retomar</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pausar</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={resetSession}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reiniciar</span>
          </button>

          {status !== 'idle' && (
            <button
              type="button"
              onClick={() => finalizeSession()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-3 py-2 text-xs font-medium transition-colors"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Finalizar</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Telemetry Bar */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-5 py-3.5">
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">WPM</p>
          <p className="text-lg font-semibold font-mono tabular-nums text-[#00D9FF]">
            {liveWpm}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">CPM</p>
          <p className="text-lg font-semibold font-mono tabular-nums text-[var(--text-primary)]">
            {liveCpm}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">Precisão</p>
          <p className="text-lg font-semibold font-mono tabular-nums text-[var(--text-primary)]">
            {liveAccuracy}%
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">Acertos / Erros</p>
          <p className="text-lg font-semibold font-mono tabular-nums">
            <span className="text-[var(--text-primary)]">{evaluated.correctChars}</span>
            <span className="text-[var(--text-muted)]"> / </span>
            <span className={evaluated.incorrectChars > 0 ? 'text-red-400' : 'text-[var(--text-muted)]'}>
              {evaluated.incorrectChars}
            </span>
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">
            {remainingSeconds !== null ? 'Restante' : 'Tempo'}
          </p>
          <p className="text-lg font-semibold font-mono tabular-nums text-[var(--text-primary)]">
            {remainingSeconds !== null
              ? `${remainingSeconds}s`
              : `${Math.floor(elapsedSeconds)}s`}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-[var(--text-muted)]">Progresso</p>
          <p className="text-lg font-semibold font-mono tabular-nums text-[var(--text-primary)]">
            {evaluated.progressPercent}%
          </p>
        </div>
      </div>

      {/* Progress Track */}
      <div
        className="h-1.5 w-full rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden"
        role="progressbar"
        aria-valuenow={evaluated.progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progresso do texto"
      >
        <div
          className="h-full bg-gradient-to-r from-[#2563EB] to-[#00D9FF] transition-all duration-150"
          style={{ width: `${evaluated.progressPercent}%` }}
        />
      </div>

      {/* Guidance & Focus Keys (for Journey lessons) */}
      {(guidanceText || (focusKeys && focusKeys.length > 0)) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-5 py-3 text-xs text-[var(--text-secondary)]">
          {guidanceText && <span>{guidanceText}</span>}
          {focusKeys && focusKeys.length > 0 && (
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-[var(--text-muted)] mr-1">Teclas foco:</span>
              {focusKeys.map((key) => (
                <kbd
                  key={key}
                  className="px-1.5 py-0.5 rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-[11px]"
                >
                  {key}
                </kbd>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Central Typing Surface */}
      <div
        onClick={() => inputRef.current?.focus()}
        data-testid="typing-surface"
        className="relative rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] focus-within:border-[#00D9FF]/50 p-6 sm:p-8 cursor-text transition-colors"
      >
        <textarea
          ref={inputRef}
          value={typedText}
          onChange={handleInputChange}
          aria-label="Campo de entrada de digitação"
          autoFocus
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          disabled={status === 'paused'}
          className="sr-only"
          data-testid="typing-input"
        />

        {status === 'paused' && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl bg-[var(--bg-canvas)]/90 backdrop-blur-xs p-6 text-center">
            <p className="text-lg font-semibold text-[var(--text-primary)]">Sessão Pausada</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Clique em Retomar para continuar exatamente de onde parou.
            </p>
            <button
              type="button"
              onClick={handlePauseToggle}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#00D9FF] text-[#05070B] px-4 py-2 text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Retomar Digitação</span>
            </button>
          </div>
        )}

        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-2 select-none">
          {lines.map((line) => {
            const lineStart = line.startOffset;
            const lineEndWithNewline =
              lineStart + line.text.length + (line.hasNewlineAfter ? 1 : 0);
            const typedSlice = typedText.slice(lineStart, lineEndWithNewline);
            const isActiveLine = line.index === activeLineIndex;
            const cursorInLine = Math.max(0, evaluated.cursorIndex - lineStart);

            return (
              <TypingLine
                key={line.index}
                line={line}
                typedSlice={typedSlice}
                isActiveLine={isActiveLine}
                cursorInLine={cursorInLine}
                isComplete={evaluated.isComplete}
                fontSizeClass={fontSizeClass}
                spacingClass={spacingClass}
              />
            );
          })}
        </div>

        {/* Bottom Interactive Hint Strip */}
        <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-4 text-[var(--text-muted)]">
            <span>
              Próximo esperado:{' '}
              <kbd className="ml-1 px-2 py-0.5 rounded border border-[#00D9FF]/40 bg-[#00D9FF]/10 font-mono text-[#00D9FF]">
                {expectedCharLabel}
              </kbd>
            </span>

            {blockedErrorNotice && (
              <span className="inline-flex items-center gap-1.5 text-red-400 font-medium">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Corrija o caractere antes de avançar</span>
              </span>
            )}
          </div>

          <span className="text-[var(--text-muted)]">
            {status === 'idle'
              ? 'Clique na área acima e comece a digitar para iniciar o cronômetro'
              : `Modo de erro: ${
                  settings.errorMode === 'stop-on-error'
                    ? 'Bloqueio em erro'
                    : settings.errorMode === 'auto-skip-space'
                      ? 'Correção assistida de espaço'
                      : 'Destaque em tempo real'
                }`}
          </span>
        </div>
      </div>
    </section>
  );
}
