'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import {
  appendSession,
  clearAllTrainingData,
  DEFAULT_SETTINGS,
  loadJourneyProgress,
  loadSessions,
  loadSettings,
  saveLessonProgress,
  saveSettings,
} from '@/lib/storage/local-store';
import { calculateLessonScore } from '@/lib/typing-engine/metrics';
import { findLessonById } from '@/lib/typing-engine/lessons';
import type {
  JourneyProgressMap,
  TypingSessionResult,
  TypingSettings,
} from '@/types/typing';

interface AcademyStoreSnapshot {
  hydrated: boolean;
  settings: TypingSettings;
  sessions: TypingSessionResult[];
  journeyProgress: JourneyProgressMap;
}

const SERVER_SNAPSHOT: AcademyStoreSnapshot = {
  hydrated: false,
  settings: DEFAULT_SETTINGS,
  sessions: [],
  journeyProgress: {},
};

let clientSnapshot: AcademyStoreSnapshot | null = null;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function getClientSnapshot(): AcademyStoreSnapshot {
  if (!clientSnapshot) {
    clientSnapshot = {
      hydrated: true,
      settings: loadSettings(),
      sessions: loadSessions(),
      journeyProgress: loadJourneyProgress(),
    };
  }
  return clientSnapshot;
}

function getServerSnapshot(): AcademyStoreSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

interface AcademyContextValue extends AcademyStoreSnapshot {
  updateSettings: (patch: Partial<TypingSettings>) => void;
  resetSettings: () => void;
  recordSession: (session: TypingSessionResult) => void;
  resetAllProgress: () => void;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

export function AcademyProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  useEffect(() => {
    if (!snapshot.hydrated || typeof document === 'undefined') return;
    const root = document.documentElement;
    if (snapshot.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [snapshot.hydrated, snapshot.settings.theme]);

  const updateSettings = useCallback((patch: Partial<TypingSettings>) => {
    const current = getClientSnapshot();
    const nextSettings = { ...current.settings, ...patch };
    saveSettings(nextSettings);
    clientSnapshot = { ...current, settings: nextSettings };
    emitChange();
  }, []);

  const resetSettings = useCallback(() => {
    const current = getClientSnapshot();
    saveSettings(DEFAULT_SETTINGS);
    clientSnapshot = { ...current, settings: DEFAULT_SETTINGS };
    emitChange();
  }, []);

  const recordSession = useCallback((session: TypingSessionResult) => {
    const current = getClientSnapshot();
    const nextSessions = appendSession(session);
    let nextJourney = current.journeyProgress;

    if (session.mode === 'journey' && session.lessonId) {
      const found = findLessonById(session.lessonId);
      if (found) {
        const { lesson } = found;
        const { score, stars } = calculateLessonScore(
          session.wpm,
          session.accuracy,
          lesson.targetWpm,
          lesson.targetAccuracy
        );
        const passed =
          session.accuracy >= Math.max(80, lesson.targetAccuracy - 5) &&
          session.wpm >= Math.round(lesson.targetWpm * 0.65);

        nextJourney = saveLessonProgress({
          lessonId: lesson.id,
          completed: passed,
          bestWpm: session.wpm,
          bestAccuracy: session.accuracy,
          score,
          stars,
          attempts: 1,
          lastPracticedAt: session.timestamp,
        });
      }
    }

    clientSnapshot = {
      ...current,
      sessions: nextSessions,
      journeyProgress: nextJourney,
    };
    emitChange();
  }, []);

  const resetAllProgress = useCallback(() => {
    const current = getClientSnapshot();
    clearAllTrainingData();
    clientSnapshot = {
      ...current,
      sessions: [],
      journeyProgress: {},
    };
    emitChange();
  }, []);

  const value = useMemo<AcademyContextValue>(
    () => ({
      ...snapshot,
      updateSettings,
      resetSettings,
      recordSession,
      resetAllProgress,
    }),
    [snapshot, updateSettings, resetSettings, recordSession, resetAllProgress]
  );

  return <AcademyContext.Provider value={value}>{children}</AcademyContext.Provider>;
}

export function useAcademy(): AcademyContextValue {
  const ctx = useContext(AcademyContext);
  if (!ctx) {
    throw new Error('useAcademy deve ser usado dentro de AcademyProvider');
  }
  return ctx;
}
