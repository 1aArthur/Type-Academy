import type { JourneyLevel, JourneyProgressMap } from '@/types/typing';

export const JOURNEY_LEVELS: JourneyLevel[] = [
  {
    id: 'level-1',
    number: 1,
    title: 'Nível 1 — Fundamentos',
    description: 'Postura ergonômica, teclas da linha inicial e coordenação individual dos dedos.',
    unlockRequirementText: 'Disponível inicialmente para iniciar sua jornada.',
    minPreviousLevelAccuracy: 0,
    minPreviousLevelWpm: 0,
    rewardTitle: 'Base da Linha Inicial Consolidada',
    lessons: [
      {
        id: 'l1-1',
        levelId: 'level-1',
        order: 1,
        title: 'Posição correta das mãos',
        subtitle: 'Referência tátil nas teclas F e J',
        focusKeys: ['F', 'J', 'D', 'K'],
        handGuidance: 'Posicione os indicadores sobre F e J, mantendo os demais dedos relaxados na linha central.',
        targetWpm: 18,
        targetAccuracy: 90,
        text: 'fff jjj fjf jfj ddd kkk dkd kdk fjd kfj dfj kjd ff jj dd kk fd jk df kj fjf jfj dkd kdk',
      },
      {
        id: 'l1-2',
        levelId: 'level-1',
        order: 2,
        title: 'Teclas da linha inicial',
        subtitle: 'Domínio de A, S, D, F e J, K, L, Ç',
        focusKeys: ['A', 'S', 'D', 'F', 'J', 'K', 'L', 'Ç'],
        handGuidance: 'Cada dedo retorna à sua tecla de repouso imediatamente após pressionar a letra.',
        targetWpm: 22,
        targetAccuracy: 90,
        text: 'asdf jklç asdf jklç fdsa çlkj fdsa çlkj sala fala kada laça fada sada laka jaca falsa calda',
      },
      {
        id: 'l1-3',
        levelId: 'level-1',
        order: 3,
        title: 'Exercícios básicos de ritmo',
        subtitle: 'Alternância entre mão esquerda e direita com G e H',
        focusKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
        handGuidance: 'Use o indicador esquerdo para G e o indicador direito para H sem deslocar o punho.',
        targetWpm: 24,
        targetAccuracy: 92,
        text: 'fala galo haja sala fada gaha jaca lada gala hada falsa galga halda sada jada fala haja',
      },
      {
        id: 'l1-4',
        levelId: 'level-1',
        order: 4,
        title: 'Coordenação dos dedos',
        subtitle: 'Sequências simétricas e controle de espaçamento',
        focusKeys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ç', 'Espaço'],
        handGuidance: 'Pressione a barra de espaço sempre com o polegar dominante em ritmo constante.',
        targetWpm: 26,
        targetAccuracy: 92,
        text: 'a fada fala; a sala cala; o galo ladra; cada fala gera calma; da falha nasce a garra',
      },
    ],
  },
  {
    id: 'level-2',
    number: 2,
    title: 'Nível 2 — Desenvolvimento',
    description: 'Expansão para fileiras superior e inferior, combinações frequentes e frases curtas.',
    unlockRequirementText: 'Conclua todas as lições do Nível 1 com média mínima de 90% de precisão.',
    minPreviousLevelAccuracy: 90,
    minPreviousLevelWpm: 20,
    rewardTitle: 'Alcance Completo do Teclado Alfabético',
    lessons: [
      {
        id: 'l2-1',
        levelId: 'level-2',
        order: 1,
        title: 'Letras superiores (QWERTY)',
        subtitle: 'Alcance preciso da fileira acima da linha inicial',
        focusKeys: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
        handGuidance: 'Estenda apenas o dedo correspondente até a fileira superior e retorne à linha base.',
        targetWpm: 28,
        targetAccuracy: 91,
        text: 'quero poder escrever tudo o que penso com ritmo fluido e postura firme no teclado inteiro',
      },
      {
        id: 'l2-2',
        levelId: 'level-2',
        order: 2,
        title: 'Letras inferiores (ZXCVBNM)',
        subtitle: 'Controle da fileira inferior sem olhar para baixo',
        focusKeys: ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
        handGuidance: 'Recolha os dedos em arco suave para alcançar a linha inferior mantendo os olhos na tela.',
        targetWpm: 30,
        targetAccuracy: 91,
        text: 'vamos combinar novas maneiras de buscar excelência máxima com calma e zero pressa no movimento',
      },
      {
        id: 'l2-3',
        levelId: 'level-2',
        order: 3,
        title: 'Combinações de letras',
        subtitle: 'Dígrafos e encontros consonantais comuns',
        focusKeys: ['CH', 'LH', 'NH', 'QU', 'TR', 'PR'],
        handGuidance: 'Antecipe o próximo caractere durante a leitura da sílaba para evitar pausas bruscas.',
        targetWpm: 32,
        targetAccuracy: 92,
        text: 'trabalho tranquilo ilumina caminhos claros quando olhamos para detalhes pequenos com atenção plena',
      },
      {
        id: 'l2-4',
        levelId: 'level-2',
        order: 4,
        title: 'Palavras simples e frases curtas',
        subtitle: 'Transição fluida entre leitura e digitação contínua',
        focusKeys: ['Todas as letras'],
        handGuidance: 'Leia sempre uma palavra à frente do cursor enquanto seus dedos completam a palavra atual.',
        targetWpm: 35,
        targetAccuracy: 92,
        text: 'A prática diária transforma esforço em memória muscular. Cada tecla certa fortalece sua confiança.',
      },
    ],
  },
  {
    id: 'level-3',
    number: 3,
    title: 'Nível 3 — Intermediário',
    description: 'Textos estruturados, pontuação precisa, numerais, maiúsculas e acentuação completa.',
    unlockRequirementText: 'Conclua o Nível 2 com média mínima de 91% de precisão e 28 WPM.',
    minPreviousLevelAccuracy: 91,
    minPreviousLevelWpm: 28,
    rewardTitle: 'Domínio Ortográfico e Numérico',
    lessons: [
      {
        id: 'l3-1',
        levelId: 'level-3',
        order: 1,
        title: 'Pontuação e pausas',
        subtitle: 'Uso ágil de vírgulas, pontos, dois-pontos e aspas',
        focusKeys: [',', '.', ';', ':', '?', '!'],
        handGuidance: 'Use o dedo mínimo direito para os sinais de pontuação sem perder o alinhamento central.',
        targetWpm: 38,
        targetAccuracy: 93,
        text: 'Você sabia? A pontuação organiza ideias, define pausas reais e evita ruídos na leitura: simples, claro e direto!',
      },
      {
        id: 'l3-2',
        levelId: 'level-3',
        order: 2,
        title: 'Números e dados',
        subtitle: 'Fileira numérica superior integrada ao texto',
        focusKeys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
        handGuidance: 'Mantenha a referência tátil com o dedo médio ou anelar antes de retornar à linha inicial.',
        targetWpm: 38,
        targetAccuracy: 93,
        text: 'Em 2026, 48 equipes registraram 135 sessões semanais com 97% de aproveitamento nos testes de 60 segundos.',
      },
      {
        id: 'l3-3',
        levelId: 'level-3',
        order: 3,
        title: 'Maiúsculas e acentuação',
        subtitle: 'Alternância de Shift e acentos agudo, circunflexo e til',
        focusKeys: ['Shift', 'Á', 'É', 'Í', 'Ó', 'Ú', 'Ã', 'Õ', 'Ê'],
        handGuidance: 'Pressione o Shift com a mão oposta à letra maiúscula para preservar a velocidade.',
        targetWpm: 40,
        targetAccuracy: 93,
        text: 'Atenção, precisão e constância são pilares da comunicação técnica em português: Brasil, São Paulo e Florianópolis.',
      },
      {
        id: 'l3-4',
        levelId: 'level-3',
        order: 4,
        title: 'Textos maiores',
        subtitle: 'Sustentação de cadência ao longo de múltiplos períodos',
        focusKeys: ['Texto completo'],
        handGuidance: 'Respire de forma regular e evite tensionar os ombros durante parágrafos mais longos.',
        targetWpm: 42,
        targetAccuracy: 94,
        text: 'Escrever com fluidez no ambiente digital reduz a distância entre pensamento e execução. Quando o teclado deixa de ser um obstáculo, sua atenção permanece inteira na clareza do argumento, na escolha exata das palavras e na revisão cuidadosa do resultado final.',
      },
    ],
  },
  {
    id: 'level-4',
    number: 4,
    title: 'Nível 4 — Avançado',
    description: 'Textos complexos, digitação contínua de alta cadência e eliminação de vícios motores.',
    unlockRequirementText: 'Conclua o Nível 3 com média mínima de 93% de precisão e 38 WPM.',
    minPreviousLevelAccuracy: 93,
    minPreviousLevelWpm: 38,
    rewardTitle: 'Fluidez Profissional Contínua',
    lessons: [
      {
        id: 'l4-1',
        levelId: 'level-4',
        order: 1,
        title: 'Textos complexos',
        subtitle: 'Vocabulário analítico e estruturas subordinadas',
        focusKeys: ['Vocabulário denso', 'Pontuação mista'],
        handGuidance: 'Mantenha cadência uniforme mesmo diante de palavras longas ou incomuns.',
        targetWpm: 48,
        targetAccuracy: 94,
        text: 'A arquitetura de sistemas distribuídos exige observabilidade rigorosa, contratos explícitos entre serviços e tolerância determinística a falhas transitórias de rede.',
      },
      {
        id: 'l4-2',
        levelId: 'level-4',
        order: 2,
        title: 'Digitação contínua',
        subtitle: 'Resistência cognitiva e ritmo estável sem quedas',
        focusKeys: ['Fluxo longo', 'Cadência'],
        handGuidance: 'Evite acelerações bruscas em palavras fáceis seguidas de travamentos em palavras raras.',
        targetWpm: 52,
        targetAccuracy: 95,
        text: 'Profissionais que dominam a digitação tátil economizam dezenas de horas todos os meses ao redigir especificações, responder mensagens críticas e estruturar relatórios executivos. A consistência rítmica vale mais do que picos isolados de pressa.',
      },
      {
        id: 'l4-3',
        levelId: 'level-4',
        order: 3,
        title: 'Precisão avançada',
        subtitle: 'Combinações atípicas e símbolos entre parênteses',
        focusKeys: ['()', '-', '/', '%'],
        handGuidance: 'Concentre-se em zerar retrocessos (Backspace) ao inserir símbolos e siglas.',
        targetWpm: 54,
        targetAccuracy: 96,
        text: 'Relatório Q4 (versão 2.4): taxa de conversão subiu 14,8% após otimização de latência (de 240ms para 92ms) em 100% das rotas críticas.',
      },
      {
        id: 'l4-4',
        levelId: 'level-4',
        order: 4,
        title: 'Redução de erros',
        subtitle: 'Controle cirúrgico em sequências propensas a trocas',
        focusKeys: ['Alta precisão'],
        handGuidance: 'Priorize 96%+ de precisão; cada erro evitado economiza dois toques extras.',
        targetWpm: 56,
        targetAccuracy: 96,
        text: 'Desenvolver disciplina motora significa substituir correções impulsivas por execução deliberada. Ao identificar quais letras geram hesitação, o treinamento direcionado elimina gargalos com rapidez mensurável.',
      },
    ],
  },
  {
    id: 'level-5',
    number: 5,
    title: 'Nível 5 — Especialista',
    description: 'Desafios de alta velocidade, textos técnicos especializados e precisão de nível competitivo.',
    unlockRequirementText: 'Conclua o Nível 4 com média mínima de 94% de precisão e 48 WPM.',
    minPreviousLevelAccuracy: 94,
    minPreviousLevelWpm: 48,
    rewardTitle: 'Maestria em Velocidade e Precisão',
    lessons: [
      {
        id: 'l5-1',
        levelId: 'level-5',
        order: 1,
        title: 'Testes de velocidade pura',
        subtitle: 'Aceleração sustentada acima de 65 WPM',
        focusKeys: ['Velocidade alta'],
        handGuidance: 'Mantenha os dedos próximos às teclas com curso mínimo de movimento.',
        targetWpm: 65,
        targetAccuracy: 95,
        text: 'Velocidade real nasce da economia de movimento: toques leves, postura neutra e antecipação visual constante permitem sustentar mais de trezentos caracteres por minuto com conforto absoluto.',
      },
      {
        id: 'l5-2',
        levelId: 'level-5',
        order: 2,
        title: 'Desafios cronometrados intensos',
        subtitle: 'Leitura dinâmica e resposta imediata sob pressão',
        focusKeys: ['Ritmo contínuo', 'Zero hesitação'],
        handGuidance: 'Não interrompa o fluxo diante de pequenas dúvidas; confie no mapa espacial já consolidado.',
        targetWpm: 70,
        targetAccuracy: 96,
        text: 'Sob pressão temporal, a calma distingue o especialista: mantenha o ritmo respiratório estável, evite rigidez nos antebraços e execute cada frase como uma unidade contínua de movimento preciso.',
      },
      {
        id: 'l5-3',
        levelId: 'level-5',
        order: 3,
        title: 'Textos técnicos avançados',
        subtitle: 'Sintaxe de engenharia, termos em inglês e símbolos',
        focusKeys: ['{}', '[]', '()', '_', '=', '->'],
        handGuidance: 'Equilibre a extensão do dedo mínimo direito para chaves e colchetes sem perder a linha base.',
        targetWpm: 62,
        targetAccuracy: 96,
        text: 'const metrics = evaluateTypingInput(targetText, typedText); // Calcula WPM líquido, precisão real (98.4%) e progressPercent em O(n).',
      },
      {
        id: 'l5-4',
        levelId: 'level-5',
        order: 4,
        title: 'Alta precisão de especialista',
        subtitle: 'Avaliação final: ritmo elevado com 98% de exatidão',
        focusKeys: ['Maestria completa'],
        handGuidance: 'Execute o texto completo mantendo precisão próxima da perfeição do primeiro ao último caractere.',
        targetWpm: 75,
        targetAccuracy: 98,
        text: 'A maestria na digitação combina engenharia ergonômica, leitura antecipatória e controle absoluto de precisão. Ao concluir esta etapa final, você demonstra domínio pleno do teclado para produzir com agilidade, clareza e consistência profissional.',
      },
    ],
  },
];

export function getAllLessons() {
  return JOURNEY_LEVELS.flatMap((level) => level.lessons);
}

export function findLessonById(lessonId: string) {
  for (const level of JOURNEY_LEVELS) {
    const lesson = level.lessons.find((item) => item.id === lessonId);
    if (lesson) {
      return { level, lesson };
    }
  }
  return null;
}

export function getLevelStats(level: JourneyLevel, progressMap: JourneyProgressMap) {
  const totalLessons = level.lessons.length;
  let completedLessons = 0;
  let totalWpm = 0;
  let totalAccuracy = 0;
  let totalScore = 0;

  for (const lesson of level.lessons) {
    const record = progressMap[lesson.id];
    if (record?.completed) {
      completedLessons++;
      totalWpm += record.bestWpm;
      totalAccuracy += record.bestAccuracy;
      totalScore += record.score;
    }
  }

  const averageWpm = completedLessons > 0 ? Math.round(totalWpm / completedLessons) : 0;
  const averageAccuracy =
    completedLessons > 0 ? Math.round((totalAccuracy / completedLessons) * 10) / 10 : 0;
  const progressPercent = Math.round((completedLessons / totalLessons) * 100);
  const isCompleted = completedLessons === totalLessons;

  return {
    totalLessons,
    completedLessons,
    averageWpm,
    averageAccuracy,
    totalScore,
    progressPercent,
    isCompleted,
  };
}

/**
 * Strictly enforces progressive unlocking: Level N (N > 1) requires Level N-1
 * to be 100% completed AND meet minimum accuracy & WPM thresholds.
 */
export function isLevelUnlocked(
  levelNumber: number,
  progressMap: JourneyProgressMap
): { unlocked: boolean; reason?: string } {
  if (levelNumber <= 1) {
    return { unlocked: true };
  }

  const targetLevel = JOURNEY_LEVELS.find((l) => l.number === levelNumber);
  const previousLevel = JOURNEY_LEVELS.find((l) => l.number === levelNumber - 1);

  if (!targetLevel || !previousLevel) {
    return { unlocked: false, reason: 'Nível anterior não encontrado.' };
  }

  const prevStats = getLevelStats(previousLevel, progressMap);

  if (!prevStats.isCompleted) {
    return {
      unlocked: false,
      reason: `Conclua todas as ${prevStats.totalLessons} lições do Nível ${previousLevel.number} (${prevStats.completedLessons}/${prevStats.totalLessons} concluídas).`,
    };
  }

  if (prevStats.averageAccuracy < targetLevel.minPreviousLevelAccuracy) {
    return {
      unlocked: false,
      reason: `Alcance média mínima de ${targetLevel.minPreviousLevelAccuracy}% de precisão no Nível ${previousLevel.number} (atual: ${prevStats.averageAccuracy}%).`,
    };
  }

  if (prevStats.averageWpm < targetLevel.minPreviousLevelWpm) {
    return {
      unlocked: false,
      reason: `Alcance média mínima de ${targetLevel.minPreviousLevelWpm} WPM no Nível ${previousLevel.number} (atual: ${prevStats.averageWpm} WPM).`,
    };
  }

  return { unlocked: true };
}

/**
 * Enforces sequential lesson unlocking within an unlocked level.
 */
export function isLessonUnlocked(
  lessonId: string,
  progressMap: JourneyProgressMap
): boolean {
  const found = findLessonById(lessonId);
  if (!found) return false;
  const { level, lesson } = found;

  const levelStatus = isLevelUnlocked(level.number, progressMap);
  if (!levelStatus.unlocked) return false;

  if (lesson.order === 1) return true;

  const previousLesson = level.lessons.find((l) => l.order === lesson.order - 1);
  if (!previousLesson) return true;

  return Boolean(progressMap[previousLesson.id]?.completed);
}
