'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  FileText,
  Gauge,
  Keyboard,
  LayoutDashboard,
  Map,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { useAcademy } from '@/components/providers/AcademyProvider';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/journey', label: 'Jornada', icon: Map },
  { href: '/practice', label: 'Prática Livre', icon: Keyboard },
  { href: '/files', label: 'Arquivos', icon: FileText },
  { href: '/speed-test', label: 'Teste de Velocidade', icon: Gauge },
  { href: '/statistics', label: 'Estatísticas', icon: BarChart3 },
  { href: '/settings', label: 'Configurações', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { settings } = useAcademy();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((item) =>
    item.href === '/' ? pathname === '/' : pathname.startsWith(item.href)
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Mobile Header (strictly compact <=15% height) */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
        <Link
          href="/"
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF] rounded-md"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]/15 border border-[#00D9FF]/35 text-[#00D9FF]">
            <Keyboard className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold tracking-tight">Typing Academy</span>
        </Link>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[var(--text-muted)] hidden sm:inline whitespace-nowrap">
            {currentNav?.label ?? 'Plataforma'}
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={settings.animationsEnabled ? { opacity: 0, y: -8 } : false}
            animate={{ opacity: 1, y: 0 }}
            exit={settings.animationsEnabled ? { opacity: 0, y: -8 } : undefined}
            transition={{ duration: 0.15 }}
            className="lg:hidden fixed inset-x-0 top-[61px] bottom-0 z-40 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] p-4 overflow-y-auto"
          >
            <nav aria-label="Navegação principal mobile" className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#2563EB]/15 text-[#00D9FF] border border-[#00D9FF]/30'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-transparent'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Minimalist Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[var(--bg-surface)] border-r border-[var(--border-subtle)]">
        <div className="px-5 py-6 border-b border-[var(--border-subtle)]">
          <Link
            href="/"
            className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00D9FF] rounded-lg"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB]/15 border border-[#00D9FF]/30 text-[#00D9FF]">
              <Keyboard className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              Typing Academy
            </span>
          </Link>
        </div>

        <nav
          aria-label="Navegação principal"
          className="flex-1 px-3 py-5 flex flex-col gap-1 overflow-y-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#2563EB]/15 text-[var(--accent-cyan)] border border-[var(--accent-cyan)]/30'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-transparent'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-5 pt-4 pb-16 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
          <p className="font-medium text-[var(--text-secondary)]">Treinamento Tátil</p>
          <p className="mt-0.5">Dados salvos localmente</p>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <main className="flex-1 min-w-0">
        <motion.div
          key={pathname}
          initial={settings.animationsEnabled ? { opacity: 0, y: 6 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
