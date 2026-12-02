import { getAllLessons } from '@/lib/typing-engine/lessons';
import type {
  DashboardSummary,
  EvolutionPoint,
  JourneyProgressMap,
  RecordComparison,
  TypingSessionResult,
} from '@/types/typing';

function toLocalDateKey(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function calculateActiveStreakDays(
  sessions: TypingSessionResult[],
  referenceDate: Date = new Date()
): number {
  if (sessions.length === 0) return 0;

  const uniqueDays = new Set<string>();
  for (const session of sessions) {
    const key = toLocalDateKey(session.timestamp);
    if (key) uniqueDays.add(key);
  }

  if (uniqueDays.size === 0) return 0;

  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const todayKey = toLocalDateKey(today.toISOString());
  const yesterdayKey = toLocalDateKey(yesterday.toISOString());

  let cursor: Date | null = null;
  if (uniqueDays.has(todayKey)) {
    cursor = today;
  } else if (uniqueDays.has(yesterdayKey)) {
    cursor = yesterday;
  } else {
    return 0;
  }

  let streak = 0;
  while (cursor) {
    const key = toLocalDateKey(cursor.toISOString());
    if (!uniqueDays.has(key)) break;
    streak++;
    const prev: Date = new Date(cursor.getTime());
    prev.setDate(cursor.getDate() - 1);
    cursor = prev;
  }

  return streak;
}

export function computeDashboardSummary(
  sessions: TypingSessionResult[],
  journeyProgress: JourneyProgressMap,
  referenceDate: Date = new Date()
): DashboardSummary {
  const allLessons = getAllLessons();
  const totalLessons = allLessons.length;
  const completedLessons = allLessons.filter(
    (lesson) => journeyProgress[lesson.id]?.completed
  ).length;
  const journeyPercentage =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  if (sessions.length === 0) {
    return {
      averageWpm: 0,
      bestWpm: 0,
      averageAccuracy: 0,
      totalWordsTyped: 0,
      totalPracticeSeconds: 0,
      totalSessions: 0,
      streakDays: 0,
      journeyPercentage,
      completedLessons,
      totalLessons,
      lastSession: null,
    };
  }

  let wpmSum = 0;
  let accuracySum = 0;
  let bestWpm = 0;
  let totalWordsTyped = 0;
  let totalPracticeSeconds = 0;

  for (const s of sessions) {
    wpmSum += s.wpm;
    accuracySum += s.accuracy;
    if (s.wpm > bestWpm) bestWpm = s.wpm;
    totalWordsTyped += s.wordsTyped;
    totalPracticeSeconds += s.elapsedSeconds;
  }

  const sorted = [...sessions].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return {
    averageWpm: Math.round(wpmSum / sessions.length),
    bestWpm,
    averageAccuracy: Math.round((accuracySum / sessions.length) * 10) / 10,
    totalWordsTyped,
    totalPracticeSeconds,
    totalSessions: sessions.length,
    streakDays: calculateActiveStreakDays(sessions, referenceDate),
    journeyPercentage,
    completedLessons,
    totalLessons,
    lastSession: sorted[0] ?? null,
  };
}

export function computeEvolutionSeries(
  sessions: TypingSessionResult[],
  range: '7d' | '30d' | 'all'
): EvolutionPoint[] {
  if (sessions.length === 0) return [];

  const now = Date.now();
  const cutoffMs =
    range === '7d'
      ? now - 7 * 24 * 60 * 60 * 1000
      : range === '30d'
        ? now - 30 * 24 * 60 * 60 * 1000
        : 0;

  const filtered = sessions
    .filter((s) => new Date(s.timestamp).getTime() >= cutoffMs)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const grouped = new Map<
    string,
    { wpmSum: number; accuracySum: number; count: number }
  >();

  for (const item of filtered) {
    const dateKey = toLocalDateKey(item.timestamp);
    if (!dateKey) continue;
    const prev = grouped.get(dateKey) ?? { wpmSum: 0, accuracySum: 0, count: 0 };
    grouped.set(dateKey, {
      wpmSum: prev.wpmSum + item.wpm,
      accuracySum: prev.accuracySum + item.accuracy,
      count: prev.count + 1,
    });
  }

  return Array.from(grouped.entries()).map(([dateKey, agg]) => {
    const [, month, day] = dateKey.split('-');
    return {
      dateKey,
      label: `${day}/${month}`,
      wpm: Math.round(agg.wpmSum / agg.count),
      accuracy: Math.round((agg.accuracySum / agg.count) * 10) / 10,
      sessionsCount: agg.count,
    };
  });
}

export function compareWithPreviousRecords(
  priorSessions: TypingSessionResult[],
  current: Pick<TypingSessionResult, 'mode' | 'durationSeconds' | 'wpm' | 'accuracy'>
): RecordComparison {
  const relevant = priorSessions.filter((s) =>
    current.mode === 'speed-test'
      ? s.mode === 'speed-test' && s.durationSeconds === current.durationSeconds
      : s.mode === current.mode
  );

  if (relevant.length === 0) {
    return {
      previousBestWpm: null,
      wpmDelta: 0,
      isNewWpmRecord: true,
      previousBestAccuracy: null,
      accuracyDelta: 0,
    };
  }

  const previousBestWpm = Math.max(...relevant.map((r) => r.wpm));
  const previousBestAccuracy = Math.max(...relevant.map((r) => r.accuracy));

  return {
    previousBestWpm,
    wpmDelta: current.wpm - previousBestWpm,
    isNewWpmRecord: current.wpm > previousBestWpm,
    previousBestAccuracy,
    accuracyDelta: Math.round((current.accuracy - previousBestAccuracy) * 10) / 10,
  };
}

export function formatPracticeDuration(totalSeconds: number): string {
  if (totalSeconds <= 0) return '0m';
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}
