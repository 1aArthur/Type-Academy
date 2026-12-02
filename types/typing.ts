export type PracticeMode = 'journey' | 'speed-test' | 'files' | 'practice';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type ErrorCorrectionMode = 'highlight' | 'stop-on-error' | 'auto-skip-space';

export type TypingFontSize = 'sm' | 'md' | 'lg' | 'xl';

export type TypingSpacing = 'normal' | 'relaxed' | 'wide';

export type TypingAreaLayout = 'focused' | 'split' | 'wide';

export type ThemeMode = 'dark' | 'light';

export type SpeedTestDuration = 15 | 30 | 60 | 120 | 300 | 600;

export interface TypingSettings {
  theme: ThemeMode;
  soundEnabled: boolean;
  animationsEnabled: boolean;
  defaultTestDuration: SpeedTestDuration;
  difficulty: DifficultyLevel;
  errorMode: ErrorCorrectionMode;
  fontSize: TypingFontSize;
  spacing: TypingSpacing;
  areaLayout: TypingAreaLayout;
}

export interface WpmSample {
  second: number;
  wpm: number;
  rawWpm: number;
  errors: number;
}

export interface TypingSessionResult {
  id: string;
  mode: PracticeMode;
  title: string;
  wpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  totalKeystrokes: number;
  totalMistakes: number;
  totalChars: number;
  wordsTyped: number;
  durationSeconds: number;
  elapsedSeconds: number;
  timestamp: string;
  wpmTimeline: WpmSample[];
  levelId?: string;
  lessonId?: string;
  difficulty?: DifficultyLevel;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  bestWpm: number;
  bestAccuracy: number;
  score: number;
  stars: 0 | 1 | 2 | 3;
  attempts: number;
  lastPracticedAt: string;
}

export type JourneyProgressMap = Record<string, LessonProgress>;

export interface JourneyLesson {
  id: string;
  levelId: string;
  order: number;
  title: string;
  subtitle: string;
  focusKeys: string[];
  handGuidance: string;
  targetWpm: number;
  targetAccuracy: number;
  text: string;
}

export interface JourneyLevel {
  id: string;
  number: number;
  title: string;
  description: string;
  unlockRequirementText: string;
  minPreviousLevelAccuracy: number;
  minPreviousLevelWpm: number;
  rewardTitle: string;
  lessons: JourneyLesson[];
}

export interface ParsedDocument {
  fileName: string;
  fileType: 'txt' | 'pdf' | 'docx' | 'md';
  fileSizeBytes: number;
  fullText: string;
  paragraphs: string[];
  wordCount: number;
  charCount: number;
}

export interface RecordComparison {
  previousBestWpm: number | null;
  wpmDelta: number;
  isNewWpmRecord: boolean;
  previousBestAccuracy: number | null;
  accuracyDelta: number;
}

export interface DashboardSummary {
  averageWpm: number;
  bestWpm: number;
  averageAccuracy: number;
  totalWordsTyped: number;
  totalPracticeSeconds: number;
  totalSessions: number;
  streakDays: number;
  journeyPercentage: number;
  completedLessons: number;
  totalLessons: number;
  lastSession: TypingSessionResult | null;
}

export interface EvolutionPoint {
  label: string;
  dateKey: string;
  wpm: number;
  accuracy: number;
  sessionsCount: number;
}
