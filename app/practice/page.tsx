import type { Metadata } from 'next';
import { PracticeView } from '@/components/practice/PracticeView';

export const metadata: Metadata = {
  title: 'Prática Livre — Typing Academy',
  description: 'Treine textos selecionados por dificuldade ou cole seu próprio conteúdo.',
};

export default function PracticePage() {
  return <PracticeView />;
}
