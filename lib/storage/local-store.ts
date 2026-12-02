import type {
  JourneyProgressMap,
  LessonProgress,
  TypingSessionResult,
  TypingSettings,
} from '@/types/typing';

const KEYS = {
  SESSIONS: 'typing-academy:v1:sessions',
  JOURNEY: 'typing-academy:v1:journey',
  SETTINGS: 'typing-academy:v1:settings',
} as const;

export const DEFAULT_SETTINGS: TypingSettings = {
  theme: 'dark',
  soundEnabled: true,
  animationsEnabled: true,
  defaultTestDuration: 60,
  difficulty: 'intermediate',
  errorMode: 'highlight',
  fontSize: 'lg',
  spacing: 'relaxed',
  areaLayout: 'focused',
};

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadSettings(): TypingSettings {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<TypingSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: TypingSettings): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage quota exceptions cleanly
  }
}

export function loadSessions(): TypingSessionResult[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEYS.SESSIONS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TypingSessionResult[]) : [];
  } catch {
    return [];
  }
}

export function appendSession(result: TypingSessionResult): TypingSessionResult[] {
  const existing = loadSessions();
  const updated = [result, ...existing].slice(0, 500);
  if (isBrowser()) {
    try {
      window.localStorage.setItem(KEYS.SESSIONS, JSON.stringify(updated));
    } catch {
      // Ignore quota exceptions cleanly
    }
  }
  return updated;
}

export function loadJourneyProgress(): JourneyProgressMap {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(KEYS.JOURNEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as JourneyProgressMap) : {};
  } catch {
    return {};
  }
}

export function saveLessonProgress(entry: LessonProgress): JourneyProgressMap {
  const current = loadJourneyProgress();
  const existing = current[entry.lessonId];

  const merged: LessonProgress = existing
    ? {
        lessonId: entry.lessonId,
        completed: existing.completed || entry.completed,
        bestWpm: Math.max(existing.bestWpm, entry.bestWpm),
        bestAccuracy: Math.max(existing.bestAccuracy, entry.bestAccuracy),
        score: Math.max(existing.score, entry.score),
        stars: Math.max(existing.stars, entry.stars) as 0 | 1 | 2 | 3,
        attempts: existing.attempts + 1,
        lastPracticedAt: entry.lastPracticedAt,
      }
    : entry;

  const updated: JourneyProgressMap = {
    ...current,
    [entry.lessonId]: merged,
  };

  if (isBrowser()) {
    try {
      window.localStorage.setItem(KEYS.JOURNEY, JSON.stringify(updated));
    } catch {
      // Ignore quota exceptions cleanly
    }
  }
  return updated;
}

export function clearAllTrainingData(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(KEYS.SESSIONS);
    window.localStorage.removeItem(KEYS.JOURNEY);
  } catch {
    // Ignore storage exceptions
  }
}
