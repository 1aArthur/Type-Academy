import type { Metadata } from 'next';
import { SettingsView } from '@/components/settings/SettingsView';

export const metadata: Metadata = {
  title: 'Configurações — Typing Academy',
  description: 'Personalize tema, sons, correção de erros, fontes e layout da plataforma.',
};

export default function SettingsPage() {
  return <SettingsView />;
}
