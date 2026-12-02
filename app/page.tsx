import type { Metadata } from 'next';
import { DashboardView } from '@/components/dashboard/DashboardView';

export const metadata: Metadata = {
  title: 'Dashboard — Typing Academy',
  description: 'Visão geral do seu desempenho em digitação, sequência ativa e evolução.',
};

export default function HomePage() {
  return <DashboardView />;
}
