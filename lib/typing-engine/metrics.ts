export type CharStatus = 'correct' | 'incorrect' | 'pending';

export interface EvaluatedTypingState {
  statuses: CharStatus[];
  cursorIndex: number;
  correctChars: number;
  incorrectChars: number;
  wordsTyped: number;
  progressPercent: number;
  isComplete: boolean;
}

/**
 * Normalizes line endings and invisible Unicode formatting while preserving
 * paragraphs, accents, and standard punctuation.
 */
export function normalizeTargetText(input: string): string {
  return input
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Compares typed text against the target text character-by-character.
 */
export function evaluateTypingInput(
  targetText: string,
  typedText: string
): EvaluatedTypingState {
  const targetLen = targetText.length;
  const typedLen = Math.min(typedText.length, targetLen);
  const statuses: CharStatus[] = new Array<CharStatus>(targetLen);

  let correctChars = 0;
  let incorrectChars = 0;

  for (let i = 0; i < targetLen; i++) {
    if (i < typedLen) {
      if (typedText[i] === targetText[i]) {
        statuses[i] = 'correct';
        correctChars++;
      } else {
        statuses[i] = 'incorrect';
        incorrectChars++;
      }
    } else {
      statuses[i] = 'pending';
    }
  }

  const typedPrefix = typedText.slice(0, typedLen).trim();
  const wordsTyped =
    typedPrefix.length === 0 ? 0 : typedPrefix.split(/\s+/).filter(Boolean).length;

  const progressPercent =
    targetLen === 0 ? 0 : Math.min(100, Math.round((typedLen / targetLen) * 100));

  return {
    statuses,
    cursorIndex: typedLen,
    correctChars,
    incorrectChars,
    wordsTyped,
    progressPercent,
    isComplete: targetLen > 0 && typedLen >= targetLen,
  };
}

/**
 * Standard WPM formula: (correct characters / 5) / elapsed minutes.
 */
export function calculateWpm(correctChars: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0 || correctChars <= 0) return 0;
  const minutes = elapsedSeconds / 60;
  return Math.max(0, Math.round(correctChars / 5 / minutes));
}

/**
 * Net WPM penalizes uncorrected errors at the end of a test/exercise.
 */
export function calculateNetWpm(
  correctChars: number,
  uncorrectedErrors: number,
  elapsedSeconds: number
): number {
  if (elapsedSeconds <= 0) return 0;
  const minutes = elapsedSeconds / 60;
  const rawWords = (correctChars + uncorrectedErrors) / 5;
  const net = (rawWords - uncorrectedErrors) / minutes;
  return Math.max(0, Math.round(net));
}

/**
 * Characters Per Minute (CPM) based on total valid/typed characters.
 */
export function calculateCpm(charsCount: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0 || charsCount <= 0) return 0;
  const minutes = elapsedSeconds / 60;
  return Math.max(0, Math.round(charsCount / minutes));
}

/**
 * Real accuracy percentage based on correct keystrokes vs total keystrokes
 * (preventing duplicate error inflation or division by zero).
 */
export function calculateAccuracy(
  correctKeystrokes: number,
  totalKeystrokes: number
): number {
  if (totalKeystrokes <= 0) return 100;
  const clampedCorrect = Math.max(0, Math.min(correctKeystrokes, totalKeystrokes));
  const ratio = (clampedCorrect / totalKeystrokes) * 100;
  return Math.round(ratio * 10) / 10;
}

/**
 * Computes a 0-1000 lesson score combining accuracy and speed against targets.
 */
export function calculateLessonScore(
  wpm: number,
  accuracy: number,
  targetWpm: number,
  targetAccuracy: number
): { score: number; stars: 0 | 1 | 2 | 3 } {
  const accuracyFactor = Math.min(1.15, accuracy / Math.max(1, targetAccuracy));
  const speedFactor = Math.min(1.25, wpm / Math.max(1, targetWpm));
  const rawScore = Math.round((accuracyFactor * 0.6 + speedFactor * 0.4) * 750);
  const score = Math.max(0, Math.min(1000, rawScore));

  let stars: 0 | 1 | 2 | 3 = 0;
  if (accuracy >= targetAccuracy && wpm >= targetWpm) {
    stars = accuracy >= 97 && wpm >= targetWpm * 1.25 ? 3 : 2;
  } else if (accuracy >= Math.max(80, targetAccuracy - 5) && wpm >= targetWpm * 0.7) {
    stars = 1;
  }

  return { score, stars };
}

export function getPerformanceAssessment(
  wpm: number,
  accuracy: number
): { label: string; summary: string } {
  if (accuracy >= 98 && wpm >= 75) {
    return {
      label: 'Precisão de Especialista',
      summary: 'Ritmo sustentado de alto desempenho com controle rigoroso de erros.',
    };
  }
  if (accuracy >= 95 && wpm >= 55) {
    return {
      label: 'Desempenho Sólido',
      summary: 'Ótimo equilíbrio entre cadência de digitação e consistência mecânica.',
    };
  }
  if (accuracy >= 90 && wpm >= 35) {
    return {
      label: 'Em Evolução',
      summary: 'Base estável. Foque em manter a postura dos dedos para ganhar fluidez.',
    };
  }
  if (accuracy < 90) {
    return {
      label: 'Priorize a Precisão',
      summary: 'Reduza levemente o ritmo para eliminar falhas antes de acelerar.',
    };
  }
  return {
    label: 'Construindo Ritmo',
    summary: 'Boa precisão inicial. A prática contínua elevará sua velocidade natural.',
  };
}
