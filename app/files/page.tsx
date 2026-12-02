import type { Metadata } from 'next';
import { FilesView } from '@/components/files/FilesView';

export const metadata: Metadata = {
  title: 'Digitação com Arquivos — Typing Academy',
  description: 'Importe arquivos TXT, PDF, DOCX ou MD e pratique digitação com seus próprios textos.',
};

export default function FilesPage() {
  return <FilesView />;
}
