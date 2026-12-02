'use client';

import React, { useState } from 'react';
import type { EvolutionPoint, WpmSample } from '@/types/typing';

interface EvolutionChartProps {
  data: EvolutionPoint[];
  height?: number;
}

export function EvolutionChart({ data, height = 240 }: EvolutionChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 px-6 text-center"
      >
        <p className="text-sm font-medium text-[var(--text-secondary)]">
          Nenhum dado de evolução registrado ainda
        </p>
        <p className="mt-1 text-xs text-[var(--text-muted)] max-w-sm">
          Conclua uma lição da Jornada, prática livre ou teste de velocidade para visualizar sua curva real de WPM e precisão.
        </p>
      </div>
    );
  }

  const width = 640;
  const padLeft = 42;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 34;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxWpm = Math.max(40, ...data.map((d) => d.wpm)) * 1.15;

  const getX = (idx: number) =>
    data.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (data.length - 1)) * plotW;
  const getWpmY = (wpm: number) => padTop + plotH - (wpm / maxWpm) * plotH;
  const getAccY = (acc: number) => padTop + plotH - (Math.max(0, Math.min(100, acc)) / 100) * plotH;

  const wpmPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getWpmY(d.wpm).toFixed(1)}`)
    .join(' ');

  const accPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getAccY(d.accuracy).toFixed(1)}`)
    .join(' ');

  const areaPath =
    data.length > 1
      ? `${wpmPath} L ${getX(data.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const hovered = hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <div className="relative w-full">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
        <div className="flex items-center gap-5 text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#00D9FF]" aria-hidden="true" />
            <span>Velocidade (WPM)</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB]" aria-hidden="true" />
            <span>Precisão (%)</span>
          </span>
        </div>

        {hovered && (
          <div className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
            {hovered.label} · {hovered.wpm} WPM · {hovered.accuracy}% precisão ·{' '}
            {hovered.sessionsCount} {hovered.sessionsCount === 1 ? 'sessão' : 'sessões'}
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Gráfico de evolução de WPM e precisão"
      >
        <defs>
          <linearGradient id="wpmAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#00D9FF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padTop + plotH - ratio * plotH;
          const labelVal = Math.round(maxWpm * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="currentColor"
                className="text-[var(--border-subtle)]"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-[var(--text-muted)] text-[10px] font-mono tabular-nums"
              >
                {labelVal}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#wpmAreaGrad)" />}

        {/* Accuracy curve */}
        {data.length > 1 && (
          <path
            d={accPath}
            fill="none"
            stroke="#2563EB"
            strokeWidth="2"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        )}

        {/* WPM curve */}
        {data.length > 1 && (
          <path
            d={wpmPath}
            fill="none"
            stroke="#00D9FF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points & X axis labels */}
        {data.map((point, idx) => {
          const cx = getX(idx);
          const cyWpm = getWpmY(point.wpm);
          const cyAcc = getAccY(point.accuracy);
          const isHovered = hoveredIndex === idx;
          const showLabel =
            data.length <= 8 || idx === 0 || idx === data.length - 1 || idx % Math.ceil(data.length / 6) === 0;

          return (
            <g
              key={point.dateKey}
              onMouseEnter={() => setHoveredIndex(idx)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="cursor-pointer"
            >
              {isHovered && (
                <line
                  x1={cx}
                  y1={padTop}
                  x2={cx}
                  y2={padTop + plotH}
                  stroke="rgba(0,217,255,0.35)"
                  strokeWidth="1"
                />
              )}
              <circle
                cx={cx}
                cy={cyAcc}
                r={isHovered ? 4.5 : 3}
                fill="#2563EB"
              />
              <circle
                cx={cx}
                cy={cyWpm}
                r={isHovered ? 5.5 : 3.5}
                fill="#00D9FF"
                stroke="#05070B"
                strokeWidth="1.5"
              />
              {/* Invisible wider hit area for smooth hover */}
              <rect
                x={cx - 16}
                y={padTop}
                width={32}
                height={plotH + 20}
                fill="transparent"
              />
              {showLabel && (
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  className="fill-[var(--text-muted)] text-[10px] font-mono tabular-nums"
                >
                  {point.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function SessionTimelineChart({ samples }: { samples: WpmSample[] }) {
  if (samples.length === 0) {
    return (
      <div className="h-36 flex items-center justify-center rounded-lg border border-dashed border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
        Sessão muito breve para gerar curva por segundo.
      </div>
    );
  }

  const width = 560;
  const height = 160;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxWpm = Math.max(30, ...samples.map((s) => Math.max(s.wpm, s.rawWpm))) * 1.15;

  const getX = (idx: number) =>
    samples.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (samples.length - 1)) * plotW;
  const getY = (val: number) => padTop + plotH - (val / maxWpm) * plotH;

  const wpmPath = samples
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(s.wpm).toFixed(1)}`)
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto"
      role="img"
      aria-label="Curva de velocidade por segundo da sessão"
    >
      {[0, 0.5, 1].map((ratio) => {
        const y = padTop + plotH - ratio * plotH;
        return (
          <g key={ratio}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="currentColor"
              className="text-[var(--border-subtle)]"
              strokeWidth="1"
            />
            <text
              x={padLeft - 6}
              y={y + 3}
              textAnchor="end"
              className="fill-[var(--text-muted)] text-[10px] font-mono tabular-nums"
            >
              {Math.round(maxWpm * ratio)}
            </text>
          </g>
        );
      })}

      {samples.length > 1 && (
        <path
          d={wpmPath}
          fill="none"
          stroke="#00D9FF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {samples.map((s, idx) => (
        <g key={`${s.second}-${idx}`}>
          <circle cx={getX(idx)} cy={getY(s.wpm)} r={2.8} fill="#00D9FF" />
          {s.errors > 0 && (
            <circle cx={getX(idx)} cy={getY(s.wpm)} r={4.5} fill="none" stroke="#EF4444" strokeWidth="1.5" />
          )}
        </g>
      ))}

      <text
        x={padLeft}
        y={height - 6}
        className="fill-[var(--text-muted)] text-[10px] font-mono tabular-nums"
      >
        {samples[0]?.second ?? 0}s
      </text>
      <text
        x={width - padRight}
        y={height - 6}
        textAnchor="end"
        className="fill-[var(--text-muted)] text-[10px] font-mono tabular-nums"
      >
        {samples[samples.length - 1]?.second ?? 0}s
      </text>
    </svg>
  );
}
