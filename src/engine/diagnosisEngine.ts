import { ARCHETYPES } from '../data/archetypes';
import { ATTRIBUTE_META, CATEGORIES } from '../data/categories';
import { COMBOS } from '../data/combos';
import { GAMES } from '../data/games';
import { SUB_ENTRIES_BY_GAME, SUB_ENTRY_MAP } from '../data/subentries';
import type {
  ArchetypeDefinition,
  ArchetypeId,
  AttributeKey,
  AttributeScore,
  CategoryStat,
  ContradictionNote,
  GameEntry,
  GameState,
  InsufferabilityResult,
  LaudoResult,
  MentalYearResult,
  UnlockedCombo,
} from '../types/laudo';

export const STATE_WEIGHTS: Record<GameState, number> = {
  unplayed: 0,
  played: 1,
  beaten: 3,
  completed: 5,
};

const SEVERITY_ORDER: Record<UnlockedCombo['severity'], number> = {
  critico: 0,
  grave: 1,
  leve: 2,
};

const GAMES_BY_ID = new Map<string, GameEntry>(GAMES.map((g) => [g.id, g]));

const PUNITIVE_GAME_IDS = new Set([
  'dark-souls',
  'elden-ring',
  'bloodborne',
  'sekiro',
  'lies-of-p',
  'demons-souls',
  'nioh',
  'cuphead',
  'celeste',
  'hollow-knight',
  'dead-cells',
  'battletoads',
  'ghosts-n-goblins',
  'contra',
]);

const ARCHETYPE_SUPPLY: Record<ArchetypeId, number> = (() => {
  const supply: Record<ArchetypeId, number> = {
    'masoquista-gourmet': 0,
    'depressivo-orquestrado': 0,
    'insalubre-social': 0,
    'assinante-de-boleto': 0,
    'clt-voluntario': 0,
    'procrastinador-medieval': 0,
    'viuvo-da-industria': 0,
    'sommelier-de-pixels': 0,
    'ansioso-recreativo': 0,
    'ditador-de-apartamento': 0,
    'piloto-de-sofa': 0,
    'turista-de-tutorial': 0,
  };
  for (const game of GAMES) {
    for (const [archId, affinity] of Object.entries(game.archetypes) as Array<
      [ArchetypeId, number]
    >) {
      supply[archId] += affinity;
    }
  }
  return supply;
})();

const ATTRIBUTE_CATALOG_AVG: Record<AttributeKey, number> = (() => {
  const totals: Record<AttributeKey, number> = {
    masoquismo: 0,
    pretensao: 0,
    nostalgia: 0,
    socializacao: 0,
    emocional: 0,
    financeiro: 0,
    validacao: 0,
    protagonista: 0,
  };
  for (const game of GAMES) {
    for (const [k, delta] of Object.entries(game.attributes) as Array<[AttributeKey, number]>) {
      totals[k] += delta;
    }
  }
  for (const key of Object.keys(totals) as AttributeKey[]) {
    totals[key] /= GAMES.length;
  }
  return totals;
})();

function clampInt(value: number, min = 0, max = 100): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function hashSelections(selections: Record<string, GameState>, patientName: string): string {
  const entries = Object.entries(selections)
    .filter(([, s]) => s !== 'unplayed')
    .sort(([a], [b]) => a.localeCompare(b));
  const raw = `${patientName.trim().toLowerCase()}|${entries.map(([k, v]) => `${k}:${v}`).join(',')}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = (hash >>> 0).toString(16).toUpperCase().padStart(6, '0').slice(0, 6);
  const year = new Date().getFullYear();
  return `LG-${year}-${code}`;
}

function getAttributeSeverityTag(key: AttributeKey, score: number): string {
  if (key === 'socializacao' || key === 'financeiro') {
    if (score <= 25) return 'COLAPSO';
    if (score <= 45) return 'CRÍTICO';
    if (score <= 65) return 'INSTÁVEL';
    return 'FUNCIONAL';
  }
  if (score >= 85) return 'TERMINAL';
  if (score >= 65) return 'ELEVADO';
  if (score >= 40) return 'MODERADO';
  return 'RESIDUAL';
}

function getEffectiveGameYear(
  game: GameEntry,
  subSelections: Record<string, GameState>,
): number {
  const gameSubs = SUB_ENTRIES_BY_GAME[game.id];
  if (!gameSubs || gameSubs.length === 0) return game.year;
  let maxSubYear = 0;
  for (const sub of gameSubs) {
    const s = subSelections[sub.id];
    if (s && s !== 'unplayed' && sub.year > maxSubYear) {
      maxSubYear = sub.year;
    }
  }
  return maxSubYear > 0 ? maxSubYear : game.year;
}

function computeAttributes(
  touchedEntries: Array<{ game: GameEntry; state: GameState; weight: number }>,
  counts: LaudoResult['counts'],
  subSelections: Record<string, GameState>,
  effectiveCompleted: number,
): AttributeScore[] {
  if (touchedEntries.length === 0) {
    return ATTRIBUTE_META.map((meta) => {
      const score = meta.invertedGood ? 95 : 0;
      return {
        key: meta.key,
        label: meta.label,
        shortLabel: meta.shortLabel,
        score,
        severityTag: getAttributeSeverityTag(meta.key, score),
      };
    });
  }

  const raw: Record<AttributeKey, number> = {
    masoquismo: 0,
    pretensao: 0,
    nostalgia: 0,
    socializacao: 0,
    emocional: 0,
    financeiro: 0,
    validacao: 0,
    protagonista: 0,
  };

  let totalWeight = 0;
  for (const { game, weight } of touchedEntries) {
    totalWeight += weight;
    const effectiveYear = getEffectiveGameYear(game, subSelections);
    for (const [k, delta] of Object.entries(game.attributes) as Array<[AttributeKey, number]>) {
      const multiplier = k === 'nostalgia' && effectiveYear >= 2012 ? 0.45 : 1;
      raw[k] += delta * weight * multiplier;
    }
  }

  const totalTouched = touchedEntries.length;
  const safeWeight = Math.max(0.01, totalWeight);
  const confidence = totalWeight / (totalWeight + 2.2);
  const completedRatio = counts.completed / totalTouched;
  const finishedRatio = (counts.beaten + counts.completed) / totalTouched;
  const platinumLog = Math.log1p(effectiveCompleted);

  return ATTRIBUTE_META.map((meta) => {
    const mean = raw[meta.key] / safeWeight;
    let effectiveMean = mean;

    if (meta.key === 'masoquismo') {
      effectiveMean += completedRatio * 1.4 + Math.min(1.6, platinumLog * 0.35);
    } else if (meta.key === 'protagonista') {
      effectiveMean += finishedRatio * 1.1 + completedRatio * 0.8;
    } else if (meta.key === 'socializacao') {
      effectiveMean -= completedRatio * 1.6 + Math.min(1.8, Math.log1p(totalTouched) * 0.35);
    }

    let score: number;
    if (meta.key === 'financeiro') {
      score = clampInt(86 + Math.tanh(effectiveMean / 4.2) * 76 * confidence, 4, 98);
    } else if (meta.key === 'socializacao') {
      score = clampInt(70 + Math.tanh(effectiveMean / 4.0) * 60 * confidence, 4, 98);
    } else {
      const scale = Math.max(1.0, ATTRIBUTE_CATALOG_AVG[meta.key]) * 1.15 + 1.4;
      const positiveMean = Math.max(0, effectiveMean);
      const negativeDrag = Math.min(0, effectiveMean) * 3.5;
      const curve = 1 - Math.exp(-positiveMean / scale);
      score = clampInt(10 + 88 * confidence * curve + negativeDrag, 5, 99);
    }

    return {
      key: meta.key,
      label: meta.label,
      shortLabel: meta.shortLabel,
      score,
      severityTag: getAttributeSeverityTag(meta.key, score),
    };
  });
}

function computeArchetypes(
  touchedEntries: Array<{ game: GameEntry; state: GameState; weight: number }>,
  counts: LaudoResult['counts'],
  subSelections: Record<string, GameState>,
  punitiveCompleted: number,
): Array<{ archetype: ArchetypeDefinition; score: number }> {
  const rawScores: Record<ArchetypeId, number> = {
    'masoquista-gourmet': 0,
    'depressivo-orquestrado': 0,
    'insalubre-social': 0,
    'assinante-de-boleto': 0,
    'clt-voluntario': 0,
    'procrastinador-medieval': 0,
    'viuvo-da-industria': 0,
    'sommelier-de-pixels': 0,
    'ansioso-recreativo': 0,
    'ditador-de-apartamento': 0,
    'piloto-de-sofa': 0,
    'turista-de-tutorial': 0,
  };

  let modernCount = 0;

  for (const { game, weight } of touchedEntries) {
    for (const [archId, affinity] of Object.entries(game.archetypes) as Array<
      [ArchetypeId, number]
    >) {
      rawScores[archId] += affinity * weight;
    }

    const effectiveYear = getEffectiveGameYear(game, subSelections);
    if (effectiveYear >= 2012) {
      modernCount += 1;
    }
  }

  const totalTouched = touchedEntries.length;
  const finished = counts.beaten + counts.completed;

  const scores: Record<ArchetypeId, number> = { ...rawScores };
  for (const id of Object.keys(ARCHETYPES) as ArchetypeId[]) {
    if (id === 'turista-de-tutorial') continue;
    const supply = Math.max(45, ARCHETYPE_SUPPLY[id]);
    scores[id] = (rawScores[id] / Math.pow(supply, 0.7)) * 18;
  }

  if (totalTouched === 0) {
    scores['turista-de-tutorial'] = 100;
  } else {
    const modernRatio = modernCount / totalTouched;
    if (modernRatio > 0.3) {
      const dampener = Math.max(0.22, 1 - (modernRatio - 0.3) * 1.25);
      scores['viuvo-da-industria'] *= dampener;
    }

    if (totalTouched <= 4 && finished === 0) {
      scores['turista-de-tutorial'] += 14;
    } else if (totalTouched >= 6 && finished / totalTouched < 0.12) {
      scores['turista-de-tutorial'] += totalTouched * 0.65;
    }

    // Extra affinity for 100% completionists in punitive / hardcore titles
    if (punitiveCompleted >= 3) {
      scores['masoquista-gourmet'] += Math.min(12, punitiveCompleted) * 0.65;
    }
  }

  return (Object.keys(ARCHETYPES) as ArchetypeId[])
    .map((id) => ({
      archetype: ARCHETYPES[id],
      score: Number(scores[id].toFixed(2)),
    }))
    .sort((a, b) => b.score - a.score);
}

function detectContradictions(
  selections: Record<string, GameState>,
  touchedEntries: Array<{ game: GameEntry; state: GameState; weight: number }>,
  counts: LaudoResult['counts'],
  attrMap: Record<AttributeKey, number>,
  effectiveCompleted: number,
): ContradictionNote[] {
  const notes: ContradictionNote[] = [];
  const hasAny = (ids: string[]) =>
    ids.some((id) => selections[id] && selections[id] !== 'unplayed');
  const hasBeatenOrMore = (ids: string[]) =>
    ids.some((id) => selections[id] === 'beaten' || selections[id] === 'completed');

  const hasSoulsBeaten = hasBeatenOrMore([
    'dark-souls',
    'elden-ring',
    'bloodborne',
    'sekiro',
    'lies-of-p',
  ]);
  const hasCozyBeaten = hasBeatenOrMore(['stardew-valley', 'animal-crossing', 'the-sims', 'kirby']);
  if (hasSoulsBeaten && hasCozyBeaten) {
    notes.push({
      id: 'souls-cozy',
      title: 'Bipolaridade Lúdica: Dor vs. Nabo',
      detail:
        'Zerou chefes punitivos e também campanhas fofinhas sem qualquer remorso. Seu sistema nervoso não confia em meio-termo.',
    });
  }

  const hasIndieBeaten = hasBeatenOrMore([
    'disco-elysium',
    'outer-wilds',
    'hollow-knight',
    'undertale',
  ]);
  const boletoOrGachaIds = [
    'fifa',
    'nba-2k',
    'fortnite',
    'genshin-impact',
    'honkai-star-rail',
    'nikke',
  ];
  const boletoPlayedCount = boletoOrGachaIds.filter(
    (id) => selections[id] && selections[id] !== 'unplayed',
  ).length;
  if (hasIndieBeaten && (hasBeatenOrMore(boletoOrGachaIds) || boletoPlayedCount >= 3)) {
    notes.push({
      id: 'snob-gacha',
      title: 'Hipocrisia Curatorial',
      detail:
        'Faz discurso inflamado sobre "jogos como obra de arte independente", mas entrega o cartão de crédito para roleta digital ou atualização anual.',
    });
  }

  const totalTouched = touchedEntries.length;
  const finished = counts.beaten + counts.completed;
  if (totalTouched >= 12 && finished / totalTouched <= 0.15) {
    notes.push({
      id: 'abandonment-syndrome',
      title: 'Síndrome da Tela Inicial',
      detail: `Marcou ${totalTouched} franquias, mas concluiu apenas ${finished}. Você se diverte mais comprando promoção e lendo menu do que jogando.`,
    });
  } else if (
    effectiveCompleted >= 8 &&
    (counts.completed / Math.max(1, totalTouched) >= 0.45 || effectiveCompleted >= 15)
  ) {
    notes.push({
      id: 'trophy-spreadsheet',
      title: 'Transtorno de Planilha de Troféus',
      detail: `Completou 100% em ${effectiveCompleted} jogos/franquias. Mesmo quando o jogo implora para acabar, você continua coletando 400 penas no mapa.`,
    });
  }

  if (attrMap.nostalgia >= 62 && hasAny(['valorant', 'fortnite', 'genshin-impact', 'roblox'])) {
    notes.push({
      id: 'retro-infiltrated',
      title: 'Saudosista Infiltrado',
      detail:
        'Reclama que a geração atual estragou os videogames, mas aparece escondido nos servidores de passe de batalha e loja diária.',
    });
  }

  return notes.slice(0, 3);
}

export function classifyMentalYear(year: number): {
  eraLabel: string;
  caption: string;
} {
  if (year <= 1990) {
    return {
      eraLabel: 'Era Fliperama & Cartucho Soprado',
      caption:
        'Ainda acha que save automático é frescura e guarda trauma de ficha presa na máquina.',
    };
  }
  if (year <= 1996) {
    return {
      eraLabel: 'Era Locadora 16-bit',
      caption:
        'Sua memória afetiva cheira a fita de Super Nintendo alugada na sexta à noite para devolver na segunda.',
    };
  }
  if (year <= 2001) {
    return {
      eraLabel: 'Era PS1 / N64',
      caption:
        'Acredita genuinamente que boneco feito de 12 triângulos tinha mais alma do que Ray Tracing.',
    };
  }
  if (year <= 2007) {
    return {
      eraLabel: 'Era PS2 / Lan House',
      caption:
        'Formado em mídia de 3 por R$ 10, corujão de lan house e Memory Card de 8 MB lotado.',
    };
  }
  if (year <= 2013) {
    return {
      eraLabel: 'Era PS3 / Xbox 360',
      caption:
        'Sente saudade de quando todo jogo tinha filtro sépia, tela dividida no sofá e DLC não custava um rim.',
    };
  }
  if (year <= 2019) {
    return {
      eraLabel: 'Era Mundo Aberto & Backlog',
      caption:
        'Viveu o auge das campanhas de 120 horas e acumulou promoções digitais que jamais vai instalar.',
    };
  }
  return {
    eraLabel: 'Era Pré-Venda & Patch Day-One',
    caption: 'Refém do hype de lançamento: paga preço cheio no dia 1 para testar beta em 4K.',
  };
}

function getWeightedGameYear(
  game: GameEntry,
  subSelections: Record<string, GameState>,
): number {
  const gameSubs = SUB_ENTRIES_BY_GAME[game.id];
  if (!gameSubs || gameSubs.length === 0) return game.year;

  let weightedYearSum = 0;
  let weightSum = 0;
  for (const sub of gameSubs) {
    const s = subSelections[sub.id];
    if (s && s !== 'unplayed') {
      const w = STATE_WEIGHTS[s];
      weightedYearSum += sub.year * w;
      weightSum += w;
    }
  }
  return weightSum > 0 ? weightedYearSum / weightSum : game.year;
}

function computeMentalYear(
  touchedEntries: Array<{ game: GameEntry; state: GameState; weight: number }>,
  subSelections: Record<string, GameState>,
): MentalYearResult {
  if (touchedEntries.length === 0) {
    return {
      year: new Date().getFullYear(),
      eraLabel: 'Sem Registro Histórico',
      caption: 'Nenhum sintoma datado ainda — ficha clínica em branco.',
    };
  }

  let totalWeightedYear = 0;
  let totalWeight = 0;
  for (const { game, weight } of touchedEntries) {
    const effectiveWeight = Math.max(0.1, weight);
    totalWeightedYear += getWeightedGameYear(game, subSelections) * effectiveWeight;
    totalWeight += effectiveWeight;
  }

  const year = Math.round(totalWeightedYear / Math.max(0.1, totalWeight));
  return {
    year,
    ...classifyMentalYear(year),
  };
}

export function classifyInsufferability(score: number): {
  classification: string;
  summary: string;
} {
  const s = clampInt(score, 0, 100);
  if (s >= 100) {
    return {
      classification: 'Administrador de fórum',
      summary:
        'Atingiu a forma final: modera discussões de internet às 3h da manhã e corrige a pronúncia de nomes japoneses em voz alta.',
    };
  }
  if (s >= 95) {
    return {
      classification: 'Inimigo do convívio humano',
      summary:
        'Já perdeu amizades reais defendendo a honra de estúdio bilionário e dificuldade artificial.',
    };
  }
  if (s >= 80) {
    return {
      classification: 'Socialmente exaustivo',
      summary:
        'O paciente apresenta risco elevado de transformar qualquer conversa casual em uma discussão sobre game design.',
    };
  }
  if (s >= 60) {
    return {
      classification: 'Socialmente inconveniente',
      summary:
        'Interrompe conversas normais para explicar a lore de franquia obscura que ninguém perguntou.',
    };
  }
  if (s >= 40) {
    return {
      classification: 'Portador de opiniões questionáveis',
      summary:
        'Já defendeu jogo ruim em roda de amigos usando o argumento de que "melhora depois de 40 horas".',
    };
  }
  if (s >= 20) {
    return {
      classification: 'Casual funcional',
      summary:
        'Joga por diversão e fecha o videogame sem abrir planilha. Um espécime cada vez mais raro na natureza.',
    };
  }
  return {
    classification: 'Civil desinformado',
    summary:
      'Ainda consegue participar de um churrasco sem citar taxa de quadros, latência ou nota no Metacritic.',
  };
}

function computeInsufferability(
  attrMap: Record<AttributeKey, number>,
  totalTouched: number,
  totalSubTouched: number,
  counts: LaudoResult['counts'],
  effectiveCompleted: number,
  unlockedCombos: UnlockedCombo[],
  contradictions: ContradictionNote[],
): InsufferabilityResult {
  if (totalTouched === 0) {
    return {
      score: 0,
      ...classifyInsufferability(0),
    };
  }

  const attrSignal =
    (attrMap.pretensao * 1.35 +
      attrMap.masoquismo * 1.25 +
      attrMap.validacao * 1.15 +
      attrMap.nostalgia * 1.05 +
      (100 - attrMap.socializacao) * 1.15 +
      attrMap.emocional * 0.65 +
      attrMap.protagonista * 0.65 +
      (100 - attrMap.financeiro) * 0.55) /
    7.8;

  const volumeSignal = Math.min(24, Math.log1p(totalTouched + totalSubTouched * 0.35) * 4.6);
  const completionSignal = Math.min(
    20,
    Math.log1p(effectiveCompleted) * 3.8 + (counts.completed / totalTouched) * 5.0,
  );
  const comboSignal = Math.min(
    22,
    unlockedCombos.reduce(
      (acc, c) => acc + (c.severity === 'critico' ? 3.2 : c.severity === 'grave' ? 1.8 : 1.0),
      0,
    ) +
      contradictions.length * 1.5,
  );

  const confidence = 0.45 + 0.55 * Math.min(1, totalTouched / 6);
  const rawScore = (attrSignal * 0.62 + volumeSignal + completionSignal + comboSignal) * confidence;
  const score = clampInt(rawScore, 0, 100);

  return {
    score,
    ...classifyInsufferability(score),
  };
}

function buildDiagnosisParagraphs(
  primary: ArchetypeDefinition,
  secondary: ArchetypeDefinition | null,
  attrMap: Record<AttributeKey, number>,
  counts: LaudoResult['counts'],
  totalTouched: number,
  unlockedCombos: UnlockedCombo[],
): { paragraphs: string[]; prescription: string; contraindication: string } {
  if (totalTouched === 0) {
    return {
      paragraphs: [
        'O paciente compareceu à triagem e entregou a ficha em branco. Ou nunca encostou em um controle na vida, ou está em fase aguda de negação clínica tentando esconder um histórico comprometedor.',
        'Na ausência de sintomas declarados, o conselho médico presume exposição clandestina a jogos de celular no banheiro.',
      ],
      prescription:
        'Marcar honestamente pelo menos três franquias do catálogo antes de tentar enganar o perito.',
      contraindication: 'Opinar em fórum de videogames usando apenas trailer de YouTube como referência.',
    };
  }

  const paragraphs: string[] = [primary.coreRoast];

  if (secondary) {
    paragraphs.push(primary.secondaryBridge.replace('{SECONDARY}', secondary.name));
  }

  // Attribute-driven clinical observation
  const extremeObservations: string[] = [];
  if (attrMap.masoquismo >= 75) {
    extremeObservations.push(
      `Seu índice de Masoquismo (${attrMap.masoquismo}%) indica que você confunde dificuldade punitiva com virtude moral.`,
    );
  }
  if (attrMap.pretensao >= 75) {
    extremeObservations.push(
      `Com ${attrMap.pretensao}% de Pretensão Intelectual, é altíssima a chance de você já ter usado o termo "design narrativo" sem ninguém pedir.`,
    );
  }
  if (attrMap.socializacao <= 30) {
    extremeObservations.push(
      `Capacidade de Socialização em estado crítico (${attrMap.socializacao}%): recomenda-se contato gradual com luz solar antes de responder mensagens.`,
    );
  }
  if (attrMap.financeiro <= 38) {
    extremeObservations.push(
      `Responsabilidade Financeira em ${attrMap.financeiro}%: seu extrato bancário apresenta trauma recorrente de microtransações e edições anuais.`,
    );
  }
  if (attrMap.emocional >= 78) {
    extremeObservations.push(
      `Comprometimento Emocional de ${attrMap.emocional}% — guarda mais luto por personagens fictícios do que por ex-colegas de trabalho.`,
    );
  }
  if (attrMap.nostalgia >= 75) {
    extremeObservations.push(
      `Nostalgia em ${attrMap.nostalgia}%: acredita que qualquer textura em alta resolução é inferior à sua memória afetiva de um cartucho soprado.`,
    );
  }

  if (extremeObservations.length > 0) {
    paragraphs.push(extremeObservations.slice(0, 2).join(' '));
  } else {
    const completionRatio = (counts.beaten + counts.completed) / totalTouched;
    if (completionRatio >= 0.7) {
      paragraphs.push(
        `Com taxa de conclusão de ${Math.round(completionRatio * 100)}% nas ${totalTouched} franquias marcadas, trata seu lazer com a seriedade de uma auditoria contábil.`,
      );
    } else {
      paragraphs.push(
        `Ao longo das ${totalTouched} franquias registradas (${counts.played} apenas testadas, ${counts.beaten} zeradas e ${counts.completed} em 100%), fica claro um padrão de apego seletivo sem qualquer supervisão clínica.`,
      );
    }
  }

  let contraindication =
    'Discutir nota de Metacritic ou guerra de consoles em mesa de bar após as 22h.';
  if (unlockedCombos.length > 0) {
    contraindication = `Evitar recaídas em "${unlockedCombos[0].title}" e desinstalar pelo menos um aplicativo de loja digital do celular.`;
  }

  return {
    paragraphs,
    prescription: primary.prescription,
    contraindication,
  };
}

export function evaluateLaudo(
  selections: Record<string, GameState>,
  patientName = 'Paciente Não Identificado',
  subSelections: Record<string, GameState> = {},
): LaudoResult {
  const safeName = patientName.trim() || 'Paciente Não Identificado';
  const counts = {
    unplayed: 0,
    played: 0,
    beaten: 0,
    completed: 0,
  };

  let totalSubTouched = 0;
  for (const [subId, subState] of Object.entries(subSelections)) {
    if (subState !== 'unplayed' && SUB_ENTRY_MAP.has(subId)) {
      totalSubTouched += 1;
    }
  }

  const touchedEntries: Array<{ game: GameEntry; state: GameState; weight: number }> = [];
  let effectiveCompleted = 0;
  let punitiveCompleted = 0;

  for (const game of GAMES) {
    const state: GameState = selections[game.id] ?? 'unplayed';
    counts[state] += 1;
    if (state !== 'unplayed') {
      const gameSubs = SUB_ENTRIES_BY_GAME[game.id];
      let weight = STATE_WEIGHTS[state];
      let gameCompletedCount = 0;

      if (gameSubs && gameSubs.length > 0) {
        let markedSubs = 0;
        let subWeightSum = 0;
        let completedSubs = 0;
        for (const sub of gameSubs) {
          const s = subSelections[sub.id];
          if (s && s !== 'unplayed') {
            markedSubs += 1;
            subWeightSum += STATE_WEIGHTS[s];
            if (s === 'completed') {
              completedSubs += 1;
            }
          }
        }
        if (markedSubs > 0) {
          weight = subWeightSum / gameSubs.length;
        }
        gameCompletedCount = completedSubs > 0 ? completedSubs : state === 'completed' ? 1 : 0;
      } else if (state === 'completed') {
        gameCompletedCount = 1;
      }

      effectiveCompleted += gameCompletedCount;
      if (PUNITIVE_GAME_IDS.has(game.id)) {
        punitiveCompleted += gameCompletedCount;
      }

      touchedEntries.push({
        game,
        state,
        weight,
      });
    }
  }

  const totalTouched = touchedEntries.length;
  const attributes = computeAttributes(touchedEntries, counts, subSelections, effectiveCompleted);
  const attrMap = attributes.reduce(
    (acc, item) => {
      acc[item.key] = item.score;
      return acc;
    },
    {} as Record<AttributeKey, number>,
  );

  const archetypeScores = computeArchetypes(
    touchedEntries,
    counts,
    subSelections,
    punitiveCompleted,
  );
  const primaryArchetype = archetypeScores[0].archetype;
  const secondaryCandidate = archetypeScores[1];
  const secondaryArchetype =
    totalTouched > 0 && secondaryCandidate && secondaryCandidate.score > 0
      ? secondaryCandidate.archetype
      : null;

  const unlockedCombos: UnlockedCombo[] = [];
  for (const rule of COMBOS) {
    const matchedIds = rule.match(selections, GAMES, subSelections);
    if (matchedIds && matchedIds.length > 0) {
      const matchedGames = matchedIds.map(
        (id) => SUB_ENTRY_MAP.get(id)?.entry.name ?? GAMES_BY_ID.get(id)?.name ?? id,
      );
      unlockedCombos.push({
        id: rule.id,
        title: rule.title,
        description: rule.description,
        severity: rule.severity,
        matchedGames,
      });
    }
  }
  unlockedCombos.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

  const contradictions = detectContradictions(
    selections,
    touchedEntries,
    counts,
    attrMap,
    effectiveCompleted,
  );
  const insufferability = computeInsufferability(
    attrMap,
    totalTouched,
    totalSubTouched,
    counts,
    effectiveCompleted,
    unlockedCombos,
    contradictions,
  );
  const mentalYear = computeMentalYear(touchedEntries, subSelections);

  const categoryStats: CategoryStat[] = CATEGORIES.map((cat) => {
    const catGames = GAMES.filter((g) => g.category === cat.id);
    let played = 0;
    let beaten = 0;
    let completed = 0;
    for (const g of catGames) {
      const s = selections[g.id] ?? 'unplayed';
      if (s === 'played') played += 1;
      else if (s === 'beaten') beaten += 1;
      else if (s === 'completed') completed += 1;
    }
    return {
      id: cat.id,
      code: cat.code,
      name: cat.name,
      shortName: cat.shortName,
      total: catGames.length,
      touched: played + beaten + completed,
      played,
      beaten,
      completed,
    };
  });

  const { paragraphs, prescription, contraindication } = buildDiagnosisParagraphs(
    primaryArchetype,
    secondaryArchetype,
    attrMap,
    counts,
    totalTouched,
    unlockedCombos,
  );

  const clinicalStamp =
    totalTouched === 0
      ? 'FICHA EM BRANCO'
      : unlockedCombos.some((c) => c.severity === 'critico')
        ? 'INAPTO PARA OPINAR'
        : primaryArchetype.stamp;

  const now = new Date();
  const issuedAt = now.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return {
    protocolId: hashSelections({ ...selections, ...subSelections }, safeName),
    issuedAt,
    patientName: safeName,
    totalGames: GAMES.length,
    totalTouched,
    totalSubTouched,
    counts,
    primaryArchetype,
    secondaryArchetype,
    archetypeScores,
    attributes,
    unlockedCombos,
    contradictions,
    insufferability,
    mentalYear,
    categoryStats,
    diagnosisParagraphs: paragraphs,
    prescription,
    contraindication,
    clinicalStamp,
  };
}

export function formatLaudoAsText(result: LaudoResult): string {
  const lines: string[] = [
    `📋 LAUDO GAMER — Protocolo ${result.protocolId}`,
    `Paciente: ${result.patientName}`,
    `Carimbo: [${result.clinicalStamp}]`,
    `🌡️ Índice de Insuportabilidade: ${result.insufferability.score}% — ${result.insufferability.classification}`,
    `🕰️ Ano Mental Gamer: ${result.mentalYear.year} — ${result.mentalYear.eraLabel}`,
    '',
    `🩺 Diagnóstico Principal: ${result.primaryArchetype.name}`,
    `   "${result.primaryArchetype.tagline}"`,
  ];

  if (result.secondaryArchetype) {
    lines.push(`🔁 Comorbidade Secundária: ${result.secondaryArchetype.name}`);
  }

  const subText =
    result.totalSubTouched > 0 ? ` + ${result.totalSubTouched} títulos específicos` : '';
  lines.push(
    `📊 Exposição ao Catálogo: ${result.totalTouched}/${result.totalGames} franquias${subText} (${result.counts.played} jogadas · ${result.counts.beaten} zeradas · ${result.counts.completed} em 100%)`,
    '',
    '📈 Indicadores Clínicos:',
    ...result.attributes.map((a) => `- ${a.shortLabel}: ${a.score}% (${a.severityTag})`),
  );

  if (result.unlockedCombos.length > 0) {
    lines.push(
      '',
      `⚠️ Comorbidades Desbloqueadas (${result.unlockedCombos.length}):`,
      ...result.unlockedCombos.slice(0, 6).map((c) => `• ${c.title}: ${c.description}`),
    );
  }

  lines.push(
    '',
    '📝 Parecer Final:',
    result.diagnosisParagraphs.join(' '),
    '',
    `💊 Prescrição Terapêutica: ${result.prescription}`,
    '',
    'Emitido por Laudo Gamer — Seus jogos são sintomas.',
  );

  return lines.join('\n');
}
