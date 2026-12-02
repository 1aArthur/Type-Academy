import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { JourneyView } from '@/components/journey/JourneyView';

export const metadata: Metadata = {
  title: 'Modo Jornada — Typing Academy',
  description: 'Cinco níveis progressivos de digitação tátil, da linha inicial até a maestria.',
};

export default function JourneyPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] animate-pulse" />
      }
    >
      <JourneyView />
    </Suspense>
  );
}
