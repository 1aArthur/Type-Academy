import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateActiveStreakDays,
  compareWithPreviousRecords,
  computeDashboardSummary,
  computeEvolutionSeries,
} from './analytics';
import type { TypingSessionResult } from '@/types/typing';

function makeSession(overrides: Partial<TypingSessionResult>): TypingSessionResult {
  return {
    id: 's1',
    mode: 'speed-test',
    title: 'Teste 60s',
    wpm: 60,
    netWpm: 58,
    cpm: 300,
    accuracy: 96,
    correctChars: 290,
    incorrectChars: 2,
    totalKeystrokes: 302,
    totalMistakes: 12,
    totalChars: 292,
    wordsTyped: 55,
    durationSeconds: 60,
    elapsedSeconds: 60,
    timestamp: '2026-12-02T10:00:00.000Z',
    wpmTimeline: [],
    ...overrides,
  };
}

test('computeDashboardSummary returns zeroed real state when no sessions exist', () => {
  const summary = computeDashboardSummary([], {});
  assert.equal(summary.averageWpm, 0);
  assert.equal(summary.bestWpm, 0);
  assert.equal(summary.averageAccuracy, 0);
  assert.equal(summary.totalWordsTyped, 0);
  assert.equal(summary.streakDays, 0);
  assert.equal(summary.lastSession, null);
});

test('calculateActiveStreakDays counts consecutive active days up to reference date', () => {
  const ref = new Date('2026-12-02T15:00:00.000Z');
  const sessions = [
    makeSession({ id: '1', timestamp: '2026-12-02T09:00:00.000Z' }),
    makeSession({ id: '2', timestamp: '2026-12-01T14:00:00.000Z' }),
    makeSession({ id: '3', timestamp: '2026-11-30T11:00:00.000Z' }),
    makeSession({ id: '4', timestamp: '2026-11-27T11:00:00.000Z' }),
  ];
  assert.equal(calculateActiveStreakDays(sessions, ref), 3);
});

test('compareWithPreviousRecords detects new personal record', () => {
  const prior = [
    makeSession({ id: 'a', mode: 'speed-test', durationSeconds: 60, wpm: 54, accuracy: 95 }),
    makeSession({ id: 'b', mode: 'speed-test', durationSeconds: 30, wpm: 80, accuracy: 99 }),
  ];
  const cmp = compareWithPreviousRecords(prior, {
    mode: 'speed-test',
    durationSeconds: 60,
    wpm: 62,
    accuracy: 97,
  });
  assert.equal(cmp.previousBestWpm, 54);
  assert.equal(cmp.wpmDelta, 8);
  assert.equal(cmp.isNewWpmRecord, true);
});

test('computeEvolutionSeries aggregates sessions by day', () => {
  const sessions = [
    makeSession({ id: '1', timestamp: '2026-12-01T10:00:00.000Z', wpm: 50, accuracy: 94 }),
    makeSession({ id: '2', timestamp: '2026-12-01T16:00:00.000Z', wpm: 60, accuracy: 96 }),
    makeSession({ id: '3', timestamp: '2026-12-02T10:00:00.000Z', wpm: 70, accuracy: 98 }),
  ];
  const series = computeEvolutionSeries(sessions, 'all');
  assert.equal(series.length, 2);
  assert.equal(series[0].wpm, 55);
  assert.equal(series[1].wpm, 70);
});
