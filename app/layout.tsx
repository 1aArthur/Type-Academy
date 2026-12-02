import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AcademyProvider } from '@/components/providers/AcademyProvider';
import { AppShell } from '@/components/layout/AppShell';

const displayFont = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
});

const bodyFont = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-body',
});

const monoFont = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Typing Academy — Plataforma de Digitação',
  description:
    'Plataforma profissional para ensinar, praticar e aprimorar velocidade e precisão de digitação com jornada progressiva, testes cronometrados e importação de arquivos.',
  openGraph: {
    title: 'Typing Academy — Plataforma de Digitação',
    description:
      'Aprenda digitação tátil, acompanhe seu WPM e precisão em tempo real e pratique com seus próprios documentos.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Typing Academy — Plataforma de Digitação',
    description:
      'Plataforma profissional para ensinar, praticar e aprimorar velocidade e precisão de digitação.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={`dark ${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#00D9FF]/25 selection:text-white" suppressHydrationWarning>
        <AcademyProvider>
          <AppShell>{children}</AppShell>
        </AcademyProvider>
      </body>
    </html>
  );
}
