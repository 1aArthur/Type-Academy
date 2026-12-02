import type { Metadata } from 'next';
import { StatisticsView } from '@/components/statistics/StatisticsView';

export const metadata: Metadata = {
  title: 'Estatísticas e Histórico — Typing Academy',
  description: 'Acompanhe evolução semanal, recordes pessoais e histórico completo de digitação.',
};

export default function StatisticsPage() {
  return <StatisticsView />;
}
