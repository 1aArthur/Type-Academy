'use client';

import React, { useState } from 'react';
import { CheckCircle2, Moon, RotateCcw, Sun, Trash2 } from 'lucide-react';
import { useAcademy } from '@/components/providers/AcademyProvider';
import type {
  DifficultyLevel,
  ErrorCorrectionMode,
  SpeedTestDuration,
  TypingAreaLayout,
  TypingFontSize,
  TypingSpacing,
} from '@/types/typing';

export function SettingsView() {
  const { settings, updateSettings, resetSettings, resetAllProgress } = useAcademy();
  const [confirmClearData, setConfirmClearData] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);

  const notifySaved = (message: string) => {
    setSavedFeedback(message);
    window.setTimeout(() => {
      setSavedFeedback((prev) => (prev === message ? null : prev));
    }, 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Configurações
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Personalize aparência, comportamento do motor de digitação, sons e parâmetros padrão dos testes.
          </p>
        </div>

        {savedFeedback && (
          <div
            role="status"
            className="inline-flex items-center gap-2 rounded-lg border border-[#00D9FF]/35 bg-[#00D9FF]/10 px-3 py-1.5 text-xs font-medium text-[#00D9FF]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{savedFeedback}</span>
          </div>
        )}
      </div>

      {/* Appearance & Feedback */}
      <section className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-5">
        <h2 className="text-base font-semibold text-[var(--text-primary)] pb-3 border-b border-[var(--border-subtle)]">
          Aparência e Feedback Sensorial
        </h2>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">Tema visual</p>
            <p className="text-xs text-[var(--text-muted)]">
              Modo escuro profundo (#05070B) como padrão ou tema claro de alto contraste.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] p-1 border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                updateSettings({ theme: 'dark' });
                notifySaved('Tema escuro ativado');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Escuro</span>
            </button>
            <button
              type="button"
              onClick={() => {
                updateSettings({ theme: 'light' });
                notifySaved('Tema claro ativado');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                settings.theme === 'light'
                  ? 'bg-[#2563EB] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Claro</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-3 border-t border-[var(--border-subtle)]">
          <div>
            <label htmlFor="toggle-sound" className="text-sm font-medium text-[var(--text-primary)]">
              Sons de feedback
            </label>
            <p className="text-xs text-[var(--text-muted)]">
              Resposta sonora discreta para acertos, erros e conclusão de exercícios.
            </p>
          </div>
          <button
            id="toggle-sound"
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            onClick={() => {
              updateSettings({ soundEnabled: !settings.soundEnabled });
              notifySaved(
                !settings.soundEnabled ? 'Sons ativados' : 'Sons desativados'
              );
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              settings.soundEnabled
                ? 'bg-[#00D9FF]/15 border-[#00D9FF]/45 text-[#00D9FF]'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)]'
            }`}
          >
            {settings.soundEnabled ? 'Ativado' : 'Desativado'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 pt-3 border-t border-[var(--border-subtle)]">
          <div>
            <label htmlFor="toggle-animations" className="text-sm font-medium text-[var(--text-primary)]">
              Animações de interface
            </label>
            <p className="text-xs text-[var(--text-muted)]">
              Transições suaves entre páginas e elementos de feedback visual.
            </p>
          </div>
          <button
            id="toggle-animations"
            type="button"
            role="switch"
            aria-checked={settings.animationsEnabled}
            onClick={() => {
              updateSettings({ animationsEnabled: !settings.animationsEnabled });
              notifySaved(
                !settings.animationsEnabled ? 'Animações ativadas' : 'Animações reduzidas'
              );
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              settings.animationsEnabled
                ? 'bg-[#00D9FF]/15 border-[#00D9FF]/45 text-[#00D9FF]'
                : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-muted)]'
            }`}
          >
            {settings.animationsEnabled ? 'Ativadas' : 'Desativadas'}
          </button>
        </div>
      </section>

      {/* Training & Typing Engine Parameters */}
      <section className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-5">
        <h2 className="text-base font-semibold text-[var(--text-primary)] pb-3 border-b border-[var(--border-subtle)]">
          Parâmetros de Treinamento e Correção
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="setting-duration"
              className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
            >
              Duração padrão dos testes
            </label>
            <select
              id="setting-duration"
              value={settings.defaultTestDuration}
              onChange={(e) => {
                updateSettings({
                  defaultTestDuration: Number(e.target.value) as SpeedTestDuration,
                });
                notifySaved('Duração padrão atualizada');
              }}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value={15}>15 segundos</option>
              <option value={30}>30 segundos</option>
              <option value={60}>60 segundos</option>
              <option value={120}>2 minutos</option>
              <option value={300}>5 minutos</option>
              <option value={600}>10 minutos</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="setting-difficulty"
              className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
            >
              Dificuldade padrão
            </label>
            <select
              id="setting-difficulty"
              value={settings.difficulty}
              onChange={(e) => {
                updateSettings({ difficulty: e.target.value as DifficultyLevel });
                notifySaved('Dificuldade atualizada');
              }}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="beginner">Iniciante</option>
              <option value="intermediate">Intermediário</option>
              <option value="advanced">Avançado</option>
              <option value="expert">Especialista</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="setting-error-mode"
              className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
            >
              Correção de erros durante a digitação
            </label>
            <select
              id="setting-error-mode"
              value={settings.errorMode}
              onChange={(e) => {
                updateSettings({ errorMode: e.target.value as ErrorCorrectionMode });
                notifySaved('Modo de correção atualizado');
              }}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="highlight">
                Destaque em tempo real (permite continuar ou corrigir com Backspace)
              </option>
              <option value="stop-on-error">
                Bloquear avanço até corrigir o caractere esperado
              </option>
              <option value="auto-skip-space">
                Correção assistida ao pressionar Espaço perto do fim da palavra
              </option>
            </select>
          </div>
        </div>
      </section>

      {/* Typography & Typing Area Layout */}
      <section className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-5">
        <h2 className="text-base font-semibold text-[var(--text-primary)] pb-3 border-b border-[var(--border-subtle)]">
          Tipografia e Layout da Área de Digitação
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label
              htmlFor="setting-font-size"
              className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
            >
              Tamanho da fonte
            </label>
            <select
              id="setting-font-size"
              value={settings.fontSize}
              onChange={(e) => {
                updateSettings({ fontSize: e.target.value as TypingFontSize });
                notifySaved('Tamanho da fonte atualizado');
              }}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="sm">Pequena</option>
              <option value="md">Média</option>
              <option value="lg">Grande</option>
              <option value="xl">Extra Grande</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="setting-spacing"
              className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
            >
              Espaçamento do texto
            </label>
            <select
              id="setting-spacing"
              value={settings.spacing}
              onChange={(e) => {
                updateSettings({ spacing: e.target.value as TypingSpacing });
                notifySaved('Espaçamento atualizado');
              }}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="normal">Compacto</option>
              <option value="relaxed">Confortável</option>
              <option value="wide">Amplo</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="setting-layout"
              className="block text-sm font-medium text-[var(--text-primary)] mb-1.5"
            >
              Layout da área
            </label>
            <select
              id="setting-layout"
              value={settings.areaLayout}
              onChange={(e) => {
                updateSettings({ areaLayout: e.target.value as TypingAreaLayout });
                notifySaved('Layout atualizado');
              }}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="focused">Focado (Centralizado)</option>
              <option value="split">Equilibrado</option>
              <option value="wide">Largura Total</option>
            </select>
          </div>
        </div>
      </section>

      {/* Maintenance & Local Data */}
      <section className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            resetSettings();
            notifySaved('Configurações restauradas ao padrão');
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Restaurar Padrões</span>
        </button>

        {!confirmClearData ? (
          <button
            type="button"
            onClick={() => setConfirmClearData(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/35 bg-red-500/10 px-4 py-2 text-xs font-medium text-red-400 hover:bg-red-500/20 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Limpar Histórico e Jornada</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-red-300">Confirmar exclusão definitiva?</span>
            <button
              type="button"
              onClick={() => {
                resetAllProgress();
                setConfirmClearData(false);
                notifySaved('Dados locais apagados');
              }}
              className="rounded-lg bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 text-xs font-medium"
            >
              Sim, apagar tudo
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearData(false)}
              className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]"
            >
              Cancelar
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
