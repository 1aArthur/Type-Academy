'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Lock,
  Play,
  Star,
} from 'lucide-react';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { TypingArena } from '@/components/typing/TypingArena';
import {
  JOURNEY_LEVELS,
  findLessonById,
  getLevelStats,
  isLessonUnlocked,
  isLevelUnlocked,
} from '@/lib/typing-engine/lessons';

export function JourneyView() {
  const { journeyProgress } = useAcademy();
  const searchParams = useSearchParams();
  const [selectedLessonId, setSelectedLessonId] = useState<string | null | undefined>(undefined);

  const requestedLesson = searchParams.get('lesson');
  const activeLessonId =
    selectedLessonId !== undefined
      ? selectedLessonId
      : requestedLesson && isLessonUnlocked(requestedLesson, journeyProgress)
        ? requestedLesson
        : null;

  const setActiveLessonId = (id: string | null) => setSelectedLessonId(id);

  const activeData = useMemo(
    () => (activeLessonId ? findLessonById(activeLessonId) : null),
    [activeLessonId]
  );

  const nextAvailableLessonId = useMemo(() => {
    if (!activeData) return null;
    const all = JOURNEY_LEVELS.flatMap((l) => l.lessons);
    const currentIndex = all.findIndex((l) => l.id === activeData.lesson.id);
    if (currentIndex === -1 || currentIndex + 1 >= all.length) return null;
    const candidate = all[currentIndex + 1];
    return isLessonUnlocked(candidate.id, journeyProgress) ? candidate.id : null;
  }, [activeData, journeyProgress]);

  if (activeData) {
    const { level, lesson } = activeData;
    const progress = journeyProgress[lesson.id];

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveLessonId(null)}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Voltar para a Jornada</span>
          </button>

          <div className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
            {level.title} · Meta: {lesson.targetWpm} WPM · {lesson.targetAccuracy}% precisão
            {progress?.completed ? ` · Melhor: ${progress.bestWpm} WPM (${progress.score} pts)` : ''}
          </div>
        </div>

        <TypingArena
          title={`${lesson.order}. ${lesson.title}`}
          subtitle={`${level.title} — ${lesson.subtitle}`}
          targetText={lesson.text}
          mode="journey"
          levelId={level.id}
          lessonId={lesson.id}
          guidanceText={lesson.handGuidance}
          focusKeys={lesson.focusKeys}
          onNextAction={
            nextAvailableLessonId
              ? {
                  label: 'Próxima Lição',
                  onClick: () => setActiveLessonId(nextAvailableLessonId),
                }
              : {
                  label: 'Ver Níveis da Jornada',
                  onClick: () => setActiveLessonId(null),
                }
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Modo Jornada
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Aprendizado progressivo organizado em cinco níveis. Cada etapa desbloqueia somente após cumprir os critérios de precisão e ritmo anteriores.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {JOURNEY_LEVELS.map((level) => {
          const unlockStatus = isLevelUnlocked(level.number, journeyProgress);
          const stats = getLevelStats(level, journeyProgress);

          return (
            <section
              key={level.id}
              aria-label={level.title}
              className={`pb-8 border-b border-[var(--border-subtle)] last:border-b-0 transition-opacity ${
                unlockStatus.unlocked ? 'opacity-100' : 'opacity-75'
              }`}
            >
              {/* Level Header */}
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-5">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    {unlockStatus.unlocked ? (
                      <span className="font-medium text-[#00D9FF]">
                        {stats.isCompleted ? 'Nível Concluído' : 'Disponível'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-muted)]">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Bloqueado</span>
                      </span>
                    )}
                    <span aria-hidden="true" className="text-[var(--text-muted)]">
                      ·
                    </span>
                    <span className="text-[var(--text-muted)] font-mono tabular-nums">
                      {stats.completedLessons}/{stats.totalLessons} lições
                    </span>
                    {stats.totalScore > 0 && (
                      <>
                        <span aria-hidden="true" className="text-[var(--text-muted)]">
                          ·
                        </span>
                        <span className="text-[var(--text-secondary)] font-mono tabular-nums">
                          {stats.totalScore} pts
                        </span>
                      </>
                    )}
                  </div>

                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                    {level.title}
                  </h2>
                  <p className="text-sm text-[var(--text-muted)]">{level.description}</p>
                </div>

                <div className="md:w-64 shrink-0 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">Progresso do nível</span>
                    <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                      {stats.progressPercent}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#2563EB] to-[#00D9FF] transition-all duration-300"
                      style={{ width: `${stats.progressPercent}%` }}
                    />
                  </div>
                  {stats.isCompleted ? (
                    <p className="inline-flex items-center gap-1.5 text-xs text-[#00D9FF]">
                      <Award className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{level.rewardTitle}</span>
                    </p>
                  ) : (
                    <p className="text-xs text-[var(--text-muted)]">
                      {unlockStatus.unlocked ? level.unlockRequirementText : unlockStatus.reason}
                    </p>
                  )}
                </div>
              </div>

              {/* Individual Lessons Grid */}
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {level.lessons.map((lesson) => {
                  const lessonUnlocked = isLessonUnlocked(lesson.id, journeyProgress);
                  const record = journeyProgress[lesson.id];

                  return (
                    <div
                      key={lesson.id}
                      className={`rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-4 ${
                        lessonUnlocked
                          ? 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors'
                          : 'bg-[var(--bg-surface)]/45 border-[var(--border-subtle)] opacity-75'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono tabular-nums">
                            <span>Lição {level.number}.{lesson.order}</span>
                            <span aria-hidden="true">·</span>
                            <span>Meta {lesson.targetWpm} WPM</span>
                            <span aria-hidden="true">·</span>
                            <span>{lesson.targetAccuracy}%</span>
                          </div>
                          <h3 className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                            {lesson.title}
                          </h3>
                          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                            {lesson.subtitle}
                          </p>
                        </div>

                        {record?.completed ? (
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 text-[#00D9FF]"
                            aria-label="Lição concluída"
                          />
                        ) : !lessonUnlocked ? (
                          <Lock
                            className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
                            aria-label="Lição bloqueada"
                          />
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
                        {record ? (
                          <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                            <span>{record.bestWpm} WPM</span>
                            <span>{record.bestAccuracy}%</span>
                            <span className="inline-flex items-center gap-0.5 text-[#00D9FF]">
                              {Array.from({ length: 3 }).map((_, idx) => (
                                <Star
                                  key={idx}
                                  className={`h-3 w-3 ${
                                    idx < record.stars ? 'fill-[#00D9FF]' : 'opacity-25'
                                  }`}
                                  aria-hidden="true"
                                />
                              ))}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-[var(--text-muted)]">
                            {lessonUnlocked
                              ? 'Pronta para praticar'
                              : 'Conclua a lição anterior'}
                          </span>
                        )}

                        <button
                          type="button"
                          disabled={!lessonUnlocked}
                          onClick={() => setActiveLessonId(lesson.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                            lessonUnlocked
                              ? 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                              : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] cursor-not-allowed'
                          }`}
                        >
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{record?.completed ? 'Repetir' : 'Praticar'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
