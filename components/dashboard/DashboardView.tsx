'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  FileText,
  Flame,
  Gauge,
  Keyboard,
  Map,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { EvolutionChart } from '@/components/charts/PerformanceCharts';
import {
  computeDashboardSummary,
  computeEvolutionSeries,
  formatPracticeDuration,
} from '@/lib/statistics/analytics';
import { JOURNEY_LEVELS, isLessonUnlocked } from '@/lib/typing-engine/lessons';

const MODE_LABELS: Record<string, string> = {
  journey: 'Jornada',
  'speed-test': 'Teste de Velocidade',
  files: 'Digitação com Arquivos',
  practice: 'Prática Livre',
};

export function DashboardView() {
  const { hydrated, sessions, journeyProgress } = useAcademy();
  const [chartRange, setChartRange] = useState<'7d' | '30d' | 'all'>('30d');

  const summary = useMemo(
    () => computeDashboardSummary(sessions, journeyProgress),
    [sessions, journeyProgress]
  );

  const evolutionData = useMemo(
    () => computeEvolutionSeries(sessions, chartRange),
    [sessions, chartRange]
  );

  const nextLesson = (() => {
    for (const level of JOURNEY_LEVELS) {
      for (const lesson of level.lessons) {
        if (!journeyProgress[lesson.id]?.completed && isLessonUnlocked(lesson.id, journeyProgress)) {
          return { level, lesson };
        }
      }
    }
    return { level: JOURNEY_LEVELS[0], lesson: JOURNEY_LEVELS[0].lessons[0] };
  })();

  if (!hydrated) {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Carregando painel">
        <div className="h-36 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#00D9FF]">
            Plataforma de Treinamento em Digitação
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] text-balance">
            Domine velocidade, ritmo e precisão em cada toque
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
            Evolua por cinco níveis estruturados, meça seu WPM real em testes cronometrados ou importe seus próprios documentos para treinar com textos do seu dia a dia.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/journey"
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap"
          >
            <span>{summary.completedLessons > 0 ? 'Continuar Jornada' : 'Iniciar Jornada'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/speed-test"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[#00D9FF]/50 text-[var(--text-primary)] px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap"
          >
            <Gauge className="h-4 w-4 text-[#00D9FF]" aria-hidden="true" />
            <span>Teste Rápido</span>
          </Link>
        </div>
      </section>

      {/* Primary KPI Metrics Strip */}
      <section aria-label="Indicadores principais">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Velocidade Média</span>
              <TrendingUp className="h-4 w-4 text-[#00D9FF]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
              {summary.averageWpm}{' '}
              <span className="text-xs font-normal text-[var(--text-muted)]">WPM</span>
            </p>
          </div>

          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Precisão Média</span>
              <Target className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
              {summary.averageAccuracy}%
            </p>
          </div>

          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Palavras Digitadas</span>
              <Keyboard className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
              {summary.totalWordsTyped.toLocaleString('pt-BR')}
            </p>
          </div>

          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Tempo de Prática</span>
              <Clock className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
              {formatPracticeDuration(summary.totalPracticeSeconds)}
            </p>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Sequência Ativa</span>
              <Flame className="h-4 w-4 text-[#00D9FF]" aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
              {summary.streakDays}{' '}
              <span className="text-xs font-normal text-[var(--text-muted)]">
                {summary.streakDays === 1 ? 'dia' : 'dias'}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* Evolution Chart + Journey / Last Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Evolução de Desempenho
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Média real de velocidade e precisão ao longo das sessões
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] p-1 border border-[var(--border-subtle)]">
              {(
                [
                  { id: '7d', label: '7 dias' },
                  { id: '30d', label: '30 dias' },
                  { id: 'all', label: 'Tudo' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setChartRange(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    chartRange === tab.id
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <EvolutionChart data={evolutionData} height={240} />
        </div>

        <div className="flex flex-col gap-6">
          {/* Overall Journey Progress */}
          <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Progresso da Jornada
              </h2>
              <span className="text-sm font-semibold font-mono tabular-nums text-[#00D9FF]">
                {summary.journeyPercentage}%
              </span>
            </div>

            <div
              className="mt-3 h-2 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden"
              role="progressbar"
              aria-valuenow={summary.journeyPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progresso geral da jornada"
            >
              <div
                className="h-full bg-gradient-to-r from-[#2563EB] to-[#00D9FF] transition-all duration-300"
                style={{ width: `${summary.journeyPercentage}%` }}
              />
            </div>

            <p className="mt-3 text-xs text-[var(--text-muted)] font-mono tabular-nums">
              {summary.completedLessons} de {summary.totalLessons} lições concluídas
            </p>

            <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
              <p className="text-xs text-[var(--text-muted)]">Próxima lição recomendada</p>
              <p className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                {nextLesson.level.title.split('—')[0].trim()} · {nextLesson.lesson.title}
              </p>
              <Link
                href={`/journey?lesson=${nextLesson.lesson.id}`}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#00D9FF] hover:underline"
              >
                <span>Abrir lição</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Last Activity */}
          <div className="flex-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Última Atividade
            </h2>

            {summary.lastSession ? (
              <div className="mt-3 space-y-2.5">
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                  {summary.lastSession.title}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {MODE_LABELS[summary.lastSession.mode] ?? summary.lastSession.mode} ·{' '}
                  {new Date(summary.lastSession.timestamp).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
                <div className="pt-2 grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)]">
                  <div>
                    <p className="text-[11px] text-[var(--text-muted)]">WPM</p>
                    <p className="text-base font-semibold font-mono tabular-nums text-[#00D9FF]">
                      {summary.lastSession.wpm}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[var(--text-muted)]">Precisão</p>
                    <p className="text-base font-semibold font-mono tabular-nums text-[var(--text-primary)]">
                      {summary.lastSession.accuracy}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[var(--text-muted)]">Duração</p>
                    <p className="text-base font-semibold font-mono tabular-nums text-[var(--text-primary)]">
                      {formatPracticeDuration(summary.lastSession.elapsedSeconds)}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-3 text-xs text-[var(--text-muted)] leading-relaxed">
                Nenhuma atividade concluída ainda. Selecione um dos modos de treinamento abaixo para registrar seu primeiro resultado real.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick Mode Shortcuts */}
      <section aria-label="Atalhos para modos de treinamento">
        <h2 className="text-base font-semibold text-[var(--text-primary)] mb-3">
          Modos de Treinamento
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/journey"
            className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#00D9FF]/45 p-5 transition-colors flex flex-col justify-between"
          >
            <div>
              <Map className="h-5 w-5 text-[#00D9FF]" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                Modo Jornada
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">
                Currículo em 5 níveis progressivos, da linha inicial até precisão de especialista.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#00D9FF]">
              <span>Acessar níveis</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>

          <Link
            href="/speed-test"
            className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#00D9FF]/45 p-5 transition-colors flex flex-col justify-between"
          >
            <div>
              <Gauge className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                Teste de Velocidade
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">
                Desafios cronometrados de 15s até 10 minutos com métricas reais e recordes.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#00D9FF]">
              <span>Iniciar teste</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>

          <Link
            href="/files"
            className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#00D9FF]/45 p-5 transition-colors flex flex-col justify-between"
          >
            <div>
              <FileText className="h-5 w-5 text-[#00D9FF]" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                Digitação com Arquivos
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">
                Importe documentos TXT, PDF, DOCX ou MD e pratique com trechos reais.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#00D9FF]">
              <span>Importar arquivo</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>

          <Link
            href="/practice"
            className="group rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[#00D9FF]/45 p-5 transition-colors flex flex-col justify-between"
          >
            <div>
              <Keyboard className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                Prática Livre
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">
                Treine passagens curadas por dificuldade ou cole qualquer texto personalizado.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#00D9FF]">
              <span>Praticar agora</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
