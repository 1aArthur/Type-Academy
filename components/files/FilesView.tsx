'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  FileText,
  Play,
  Trash2,
  Upload,
} from 'lucide-react';
import { TypingArena } from '@/components/typing/TypingArena';
import {
  buildTrainingExcerpt,
  parseUploadedFile,
  type ExerciseSizePreset,
} from '@/lib/file-parser/parser';
import type { ParsedDocument } from '@/types/typing';

const SIZE_PRESETS: { id: ExerciseSizePreset; label: string; detail: string }[] = [
  { id: 'short', label: 'Curto', detail: '~60 palavras' },
  { id: 'medium', label: 'Médio', detail: '~150 palavras' },
  { id: 'long', label: 'Longo', detail: '~350 palavras' },
  { id: 'full', label: 'Completo', detail: 'Sem corte' },
];

export function FilesView() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [documentData, setDocumentData] = useState<ParsedDocument | null>(null);
  const [startParagraph, setStartParagraph] = useState(0);
  const [endParagraph, setEndParagraph] = useState(0);
  const [sizePreset, setSizePreset] = useState<ExerciseSizePreset>('medium');
  const [trainingActive, setTrainingActive] = useState(false);

  const handleFile = async (file: File) => {
    setLoading(true);
    setErrorMessage(null);
    setTrainingActive(false);

    try {
      const parsed = await parseUploadedFile(file);
      setDocumentData(parsed);
      setStartParagraph(0);
      setEndParagraph(Math.max(0, parsed.paragraphs.length - 1));
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Não foi possível ler o arquivo selecionado.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const selectedExcerpt = useMemo(() => {
    if (!documentData) return '';
    return buildTrainingExcerpt(documentData, startParagraph, endParagraph, sizePreset);
  }, [documentData, startParagraph, endParagraph, sizePreset]);

  const excerptWords = useMemo(
    () => (selectedExcerpt ? selectedExcerpt.split(/\s+/).filter(Boolean).length : 0),
    [selectedExcerpt]
  );

  if (trainingActive && documentData && selectedExcerpt) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setTrainingActive(false)}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ajustar Trecho ou Arquivo</span>
          </button>

          <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
            {documentData.fileName} · Parágrafos {startParagraph + 1}–{endParagraph + 1} ·{' '}
            {excerptWords} palavras
          </span>
        </div>

        <TypingArena
          title={`Arquivo: ${documentData.fileName}`}
          subtitle={`Trecho selecionado (${excerptWords} palavras · ${selectedExcerpt.length} caracteres)`}
          targetText={selectedExcerpt}
          mode="files"
          onNextAction={{
            label: 'Escolher Outro Trecho',
            onClick: () => setTrainingActive(false),
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
          Digitação com Arquivos
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Importe documentos TXT, PDF, DOCX ou MD diretamente no navegador, selecione o trecho desejado e treine preservando parágrafos e pontuação.
        </p>
      </div>

      {/* Dropzone & Upload Button */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          dragging
            ? 'border-[#00D9FF] bg-[#00D9FF]/8'
            : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.pdf,.docx,.md"
          onChange={handleFileChange}
          className="sr-only"
          id="document-upload-input"
          aria-label="Selecionar arquivo para importação"
        />

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#2563EB]/15 border border-[#00D9FF]/30 text-[#00D9FF]">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </div>

        <h2 className="mt-4 text-base font-semibold text-[var(--text-primary)]">
          {loading ? 'Extraindo conteúdo do documento...' : 'Arraste e solte seu arquivo aqui'}
        </h2>
        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Formatos compatíveis: TXT, PDF, DOCX e MD. Processamento local no navegador.
        </p>

        <div className="mt-5 flex justify-center">
          <button
            type="button"
            disabled={loading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white px-5 py-2.5 text-sm font-medium transition-colors"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? 'Processando...' : 'Selecionar Arquivo'}</span>
          </button>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-5 mx-auto max-w-lg rounded-lg border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-300 flex items-center justify-center gap-2"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Document Inspector & Excerpt Configurator */}
      {documentData && (
        <section className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {documentData.fileName}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)] font-mono tabular-nums">
                {documentData.fileType.toUpperCase()} · {documentData.paragraphs.length}{' '}
                {documentData.paragraphs.length === 1 ? 'parágrafo' : 'parágrafos'} ·{' '}
                {documentData.wordCount.toLocaleString('pt-BR')} palavras ·{' '}
                {documentData.charCount.toLocaleString('pt-BR')} caracteres
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDocumentData(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-red-400 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Remover</span>
            </button>
          </div>

          {/* Range and Size Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                Seleção de trechos por parágrafo
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="start-paragraph"
                    className="block text-[11px] text-[var(--text-muted)] mb-1"
                  >
                    Parágrafo inicial
                  </label>
                  <select
                    id="start-paragraph"
                    value={startParagraph}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setStartParagraph(val);
                      if (val > endParagraph) setEndParagraph(val);
                    }}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  >
                    {documentData.paragraphs.map((p, idx) => (
                      <option key={idx} value={idx}>
                        Parágrafo {idx + 1} ({p.slice(0, 28)}...)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="end-paragraph"
                    className="block text-[11px] text-[var(--text-muted)] mb-1"
                  >
                    Parágrafo final
                  </label>
                  <select
                    id="end-paragraph"
                    value={endParagraph}
                    onChange={(e) => setEndParagraph(Number(e.target.value))}
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)]"
                  >
                    {documentData.paragraphs.map((p, idx) => (
                      <option key={idx} value={idx} disabled={idx < startParagraph}>
                        Parágrafo {idx + 1} ({p.slice(0, 28)}...)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                Tamanho do exercício
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SIZE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSizePreset(preset.id)}
                    className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                      sizePreset === preset.id
                        ? 'border-[#00D9FF]/60 bg-[#00D9FF]/10 text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <p className="text-xs font-medium">{preset.label}</p>
                    <p className="text-[11px] opacity-80">{preset.detail}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Preview of Selected Excerpt */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--text-secondary)]">
                Pré-visualização do trecho para prática
              </span>
              <span className="font-mono tabular-nums text-[var(--text-muted)]">
                {excerptWords} palavras · {selectedExcerpt.length} caracteres
              </span>
            </div>
            <div className="max-h-56 overflow-y-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 font-typing text-sm text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed">
              {selectedExcerpt}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setTrainingActive(true)}
              disabled={!selectedExcerpt}
              className="inline-flex items-center gap-2 rounded-lg bg-[#00D9FF] hover:opacity-90 text-[#05070B] px-5 py-2.5 text-sm font-semibold transition-opacity"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>Iniciar Treinamento com Texto Selecionado</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
