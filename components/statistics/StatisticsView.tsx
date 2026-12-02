'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, BarChart3, Clock, Gauge, Target } from 'lucide-react';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { EvolutionChart } from '@/components/charts/PerformanceCharts';
import {
  computeDashboardSummary,
  computeEvolutionSeries,
  formatPracticeDuration,
} from '@/lib/statistics/analytics';
import type { PracticeMode, SpeedTestDuration } from '@/types/typing';

const MODE_NAMES: Record<PracticeMode, string> = {
  journey: 'Jornada',
  'speed-test': 'Teste de Velocidade',
  files: 'Arquivos',
  practice: 'Prática Livre',
};

const SPEED_DURATIONS: SpeedTestDuration[] = [15, 30, 60, 120, 300, 600];

export function StatisticsView() {
  const { hydrated, sessions, journeyProgress } = useAcademy();
  const [range, setRange] = useState<'7d' | '30d' | 'all'>('30d');
  const [modeFilter, setModeFilter] = useState<PracticeMode | 'all'>('all');

  const summary = useMemo(
    () => computeDashboardSummary(sessions, journeyProgress),
    [sessions, journeyProgress]
  );

  const evolution = useMemo(
    () => computeEvolutionSeries(sessions, range),
    [sessions, range]
  );

  const filteredSessions = useMemo(() => {
    const base =
      modeFilter === 'all' ? sessions : sessions.filter((s) => s.mode === modeFilter);
    return [...base].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [sessions, modeFilter]);

  const recordsByDuration = useMemo(() => {
    return SPEED_DURATIONS.map((sec) => {
      const matching = sessions.filter(
        (s) => s.mode === 'speed-test' && s.durationSeconds === sec
      );
      if (matching.length === 0) {
        return { duration: sec, bestWpm: null, bestAccuracy: null };
      }
      const top = matching.reduce((best, cur) => (cur.wpm > best.wpm ? cur : best));
      return {
        duration: sec,
        bestWpm: top.wpm,
        bestAccuracy: top.accuracy,
      };
    });
  }, [sessions]);

  if (!hydrated) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-28 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] animate-pulse" />
        <div className="h-64 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Estatísticas e Histórico
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Acompanhe sua evolução real semanal e mensal, recordes pessoais por duração e histórico completo de exercícios.
        </p>
      </div>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Melhor WPM</span>
            <Award className="h-4 w-4 text-[#00D9FF]" aria-hidden="true" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold font-mono tabular-nums text-[#00D9FF]">
            {summary.bestWpm}
          </p>
        </div>

        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Média de WPM</span>
            <Gauge className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
            {summary.averageWpm}
          </p>
        </div>

        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Média de Precisão</span>
            <Target className="h-4 w-4 text-[#00D9FF]" aria-hidden="true" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
            {summary.averageAccuracy}%
          </p>
        </div>

        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Total de Exercícios</span>
            <BarChart3 className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
            {summary.totalSessions}
          </p>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Tempo Acumulado</span>
            <Clock className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
          </div>
          <p className="mt-2.5 text-2xl font-semibold font-mono tabular-nums text-[var(--text-primary)]">
            {formatPracticeDuration(summary.totalPracticeSeconds)}
          </p>
        </div>
      </section>

      {/* Evolution Chart */}
      <section className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Evolução Semanal e Mensal
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Passe o cursor sobre os pontos para detalhar a média diária
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] p-1 border border-[var(--border-subtle)]">
            {(
              [
                { id: '7d', label: 'Semanal (7d)' },
                { id: '30d', label: 'Mensal (30d)' },
                { id: 'all', label: 'Todo Período' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRange(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  range === tab.id
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <EvolutionChart data={evolution} height={260} />
      </section>

      {/* Personal Records by Duration */}
      <section className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">
          Recordes Pessoais em Testes de Velocidade
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {recordsByDuration.map((rec) => {
            const label =
              rec.duration >= 60 ? `${rec.duration / 60} min` : `${rec.duration}s`;
            return (
              <div
                key={rec.duration}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-3.5"
              >
                <p className="text-xs text-[var(--text-muted)] font-mono">{label}</p>
                {rec.bestWpm !== null ? (
                  <>
                    <p className="mt-2 text-xl font-semibold font-mono tabular-nums text-[#00D9FF]">
                      {rec.bestWpm} <span className="text-xs font-normal">WPM</span>
                    </p>
                    <p className="mt-0.5 text-xs font-mono tabular-nums text-[var(--text-secondary)]">
                      {rec.bestAccuracy}% precisão
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-xs text-[var(--text-muted)]">Sem registro</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Session History Table */}
      <section className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Histórico de Sessões
          </h2>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-elevated)] p-1 border border-[var(--border-subtle)]">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'journey', label: 'Jornada' },
                { id: 'speed-test', label: 'Velocidade' },
                { id: 'files', label: 'Arquivos' },
                { id: 'practice', label: 'Prática' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setModeFilter(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  modeFilter === opt.id
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--border-subtle)] p-8 text-center">
            <p className="text-sm font-medium text-[var(--text-secondary)]">
              Nenhuma sessão encontrada nesta categoria
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Complete um exercício ou teste cronometrado para preencher seu histórico real.
            </p>
            <Link
              href="/speed-test"
              className="mt-4 inline-flex items-center rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 text-xs font-medium transition-colors"
            >
              Fazer Teste de Velocidade
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                  <th className="py-2.5 pr-4 font-medium">Atividade</th>
                  <th className="py-2.5 px-3 font-medium">Modo</th>
                  <th className="py-2.5 px-3 font-medium text-right">WPM</th>
                  <th className="py-2.5 px-3 font-medium text-right">CPM</th>
                  <th className="py-2.5 px-3 font-medium text-right">Precisão</th>
                  <th className="py-2.5 px-3 font-medium text-right">Erros</th>
                  <th className="py-2.5 px-3 font-medium text-right">Duração</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Data</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
                {filteredSessions.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[var(--bg-elevated)]/60 transition-colors"
                  >
                    <td className="py-3 pr-4 font-medium text-[var(--text-primary)] max-w-[240px] truncate">
                      {item.title}
                    </td>
                    <td className="py-3 px-3 text-[var(--text-muted)] whitespace-nowrap">
                      {MODE_NAMES[item.mode]}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#00D9FF]">
                      {item.wpm}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {item.cpm}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-primary)]">
                      {item.accuracy}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-red-400">
                      {item.totalMistakes}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[var(--text-muted)]">
                      {formatPracticeDuration(item.elapsedSeconds)}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                      {new Date(item.timestamp).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
