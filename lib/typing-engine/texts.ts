import type { DifficultyLevel } from '@/types/typing';

export interface PracticePassage {
  id: string;
  title: string;
  category: string;
  difficulty: DifficultyLevel;
  text: string;
}

export const PRACTICE_PASSAGES: PracticePassage[] = [
  {
    id: 'p-beg-1',
    title: 'Postura e Ritmo Inicial',
    category: 'Fundamentos',
    difficulty: 'beginner',
    text: 'Aprender a digitar com calma cria uma base sólida para toda a vida profissional. Mantenha os ombros relaxados, os pés apoiados no chão e os olhos direcionados para a tela. Cada palavra digitada sem pressa fortalece o mapa mental das teclas e evita erros repetitivos no futuro.',
  },
  {
    id: 'p-beg-2',
    title: 'Clareza na Escrita Digital',
    category: 'Produtividade',
    difficulty: 'beginner',
    text: 'Quando escrevemos mensagens curtas e diretas, facilitamos o trabalho de toda a equipe. Boas frases começam com ideias simples, palavras conhecidas e pausas bem marcadas. Praticar dez minutos por dia traz avanços visíveis já nas primeiras semanas.',
  },
  {
    id: 'p-int-1',
    title: 'Engenharia de Produto Moderna',
    category: 'Tecnologia',
    difficulty: 'intermediate',
    text: 'Equipes de software de alto desempenho combinam entregas frequentes com atenção rigorosa aos detalhes de interface. Reduzir a latência perceptível, estruturar componentes independentes e validar cálculos críticos garante experiências rápidas, previsíveis e confiáveis para cada usuário.',
  },
  {
    id: 'p-int-2',
    title: 'Gestão do Tempo e Foco Profundo',
    category: 'Produtividade',
    difficulty: 'intermediate',
    text: 'Em rotinas repletas de notificações, reservar blocos contínuos de atenção torna-se um diferencial estratégico. Ao eliminar distrações visuais e manter ferramentas responsivas ao alcance dos dedos, transformamos tarefas complexas em fluxos fluidos de criação.',
  },
  {
    id: 'p-adv-1',
    title: 'Arquitetura Orientada à Precisão',
    category: 'Tecnologia',
    difficulty: 'advanced',
    text: 'Sistemas modernos operam sob restrições reais de memória, largura de banda e tempo de resposta. Ao separar lógica pura de camadas de apresentação, engenheiros conseguem testar regras determinísticas em milissegundos e evoluir interfaces sem introduzir regressões silenciosas em produção.',
  },
  {
    id: 'p-adv-2',
    title: 'Design de Interfaces e Tipografia',
    category: 'Design',
    difficulty: 'advanced',
    text: 'A legibilidade de uma plataforma não depende apenas do contraste entre fundo e texto, mas também do espaçamento entre linhas, da largura confortável de leitura e da previsibilidade dos estados interativos. Superfícies discretas valorizam o conteúdo central sem competir pela atenção.',
  },
  {
    id: 'p-exp-1',
    title: 'Telemetria e Código TypeScript',
    category: 'Programação',
    difficulty: 'expert',
    text: 'export function aggregateMetrics(samples: readonly WpmSample[]): Record<string, number> { return samples.reduce((acc, item) => ({ ...acc, peak: Math.max(acc.peak ?? 0, item.wpm), errors: (acc.errors ?? 0) + item.errors }), { peak: 0, errors: 0 }); }',
  },
  {
    id: 'p-exp-2',
    title: 'Performance em Sistemas Web Críticos',
    category: 'Engenharia',
    difficulty: 'expert',
    text: 'Otimizar renderizações em 60 quadros por segundo exige evitar recálculos desnecessários em árvores grandes de elementos, isolar estados voláteis de entrada e aplicar estruturas imutáveis apenas onde o custo de alocação permanece desprezível mesmo em hardware modesto.',
  },
];

export function getPassageForSpeedTest(
  difficulty: DifficultyLevel,
  durationSeconds: number
): PracticePassage {
  const matching = PRACTICE_PASSAGES.filter((p) => p.difficulty === difficulty);
  const pool = matching.length > 0 ? matching : PRACTICE_PASSAGES;
  const primary = pool[0];

  // For longer speed tests (2m, 5m, 10m), concatenate varied passages so user never runs out of text
  const repeatCount = durationSeconds >= 300 ? 6 : durationSeconds >= 120 ? 3 : 2;
  const segments: string[] = [];
  for (let i = 0; i < repeatCount; i++) {
    segments.push(pool[i % pool.length].text);
  }

  return {
    ...primary,
    text: segments.join('\n\n'),
  };
}
