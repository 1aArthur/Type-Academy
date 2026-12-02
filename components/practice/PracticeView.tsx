'use client';

import React, { useMemo, useState } from 'react';
import { Check, Edit3 } from 'lucide-react';
import { useAcademy } from '@/components/providers/AcademyProvider';
import { TypingArena } from '@/components/typing/TypingArena';
import { PRACTICE_PASSAGES } from '@/lib/typing-engine/texts';
import type { DifficultyLevel } from '@/types/typing';

const DIFFICULTY_OPTIONS: { id: DifficultyLevel | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'beginner', label: 'Iniciante' },
  { id: 'intermediate', label: 'Intermediário' },
  { id: 'advanced', label: 'Avançado' },
  { id: 'expert', label: 'Especialista' },
];

export function PracticeView() {
  const { settings } = useAcademy();
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>(
    settings.difficulty
  );
  const [selectedPassageId, setSelectedPassageId] = useState<string>(
    PRACTICE_PASSAGES.find((p) => p.difficulty === settings.difficulty)?.id ??
      PRACTICE_PASSAGES[0].id
  );
  const [customMode, setCustomMode] = useState(false);
  const [customDraft, setCustomDraft] = useState(
    'Digite ou cole aqui qualquer parágrafo técnico, artigo ou anotação para praticar no seu ritmo.'
  );
  const [activeCustomText, setActiveCustomText] = useState(
    'Digite ou cole aqui qualquer parágrafo técnico, artigo ou anotação para praticar no seu ritmo.'
  );

  const filteredPassages = useMemo(() => {
    if (difficultyFilter === 'all') return PRACTICE_PASSAGES;
    return PRACTICE_PASSAGES.filter((p) => p.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const activePassage = useMemo(
    () =>
      PRACTICE_PASSAGES.find((p) => p.id === selectedPassageId) ??
      filteredPassages[0] ??
      PRACTICE_PASSAGES[0],
    [selectedPassageId, filteredPassages]
  );

  const applyCustomText = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customDraft.trim();
    if (cleaned.length < 10) return;
    setActiveCustomText(cleaned);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Prática Livre
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Treine sem pressão de cronômetro regressivo, escolhendo textos por nível ou inserindo seu próprio conteúdo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCustomMode((prev) => !prev)}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium transition-colors ${
            customMode
              ? 'border-[#00D9FF]/50 bg-[#00D9FF]/12 text-[#00D9FF]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{customMode ? 'Usar Textos da Biblioteca' : 'Usar Texto Personalizado'}</span>
        </button>
      </div>

      {customMode ? (
        <form
          onSubmit={applyCustomText}
          className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3"
        >
          <label
            htmlFor="custom-practice-text"
            className="block text-sm font-medium text-[var(--text-primary)]"
          >
            Cole ou escreva seu texto de treinamento (mínimo 10 caracteres)
          </label>
          <textarea
            id="custom-practice-text"
            value={customDraft}
            onChange={(e) => setCustomDraft(e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[#00D9FF] focus:outline-none"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
              {customDraft.trim().length} caracteres
            </span>
            <button
              type="submit"
              disabled={customDraft.trim().length < 10}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white px-4 py-2 text-xs font-medium transition-colors"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Aplicar Texto</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Filtrar por dificuldade
            </span>
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[var(--bg-elevated)] p-1 border border-[var(--border-subtle)]">
              {DIFFICULTY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDifficultyFilter(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    difficultyFilter === opt.id
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {filteredPassages.map((passage) => {
              const selected = passage.id === activePassage.id;
              return (
                <button
                  key={passage.id}
                  type="button"
                  onClick={() => setSelectedPassageId(passage.id)}
                  className={`text-left rounded-lg border p-3.5 transition-colors ${
                    selected
                      ? 'border-[#00D9FF]/60 bg-[#00D9FF]/8'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 hover:border-[var(--border-strong)]'
                  }`}
                >
                  <p className="text-[11px] text-[var(--text-muted)]">{passage.category}</p>
                  <p className="mt-1 text-sm font-medium text-[var(--text-primary)] line-clamp-1">
                    {passage.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <TypingArena
        title={customMode ? 'Prática com Texto Personalizado' : activePassage.title}
        subtitle={
          customMode
            ? 'Texto definido manualmente'
            : `${activePassage.category} · Nível ${activePassage.difficulty}`
        }
        targetText={customMode ? activeCustomText : activePassage.text}
        mode="practice"
      />
    </div>
  );
}
