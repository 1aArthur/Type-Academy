import type { Metadata } from 'next';
import { SpeedTestView } from '@/components/speed-test/SpeedTestView';

export const metadata: Metadata = {
  title: 'Teste de Velocidade — Typing Academy',
  description: 'Avalie WPM, CPM e precisão em testes cronometrados de 15 segundos a 10 minutos.',
};

export default function SpeedTestPage() {
  return <SpeedTestView />;
}
