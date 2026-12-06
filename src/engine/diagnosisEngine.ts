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
  LaudoResult,
  UnlockedCombo,
} from '../types/laudo';

export const STATE_WEIGHTS: Record<GameState, number> = {
  unplayed: 0,
  played: 1.0,
  beaten: 2.2,
  completed: 3.8,
};

const SEVERITY_ORDER: Record<UnlockedCombo['severity'], number> = {
  critico: 0,
  grave: 1,
  leve: 2,
};

const GAMES_BY_ID = new Map<string, GameEntry>(GAMES.map((g) => [g.id, g]));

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

function computeAttributes(
  touchedEntries: Array<{ game: GameEntry; state: GameState; weight: number }>,
  counts: LaudoResult['counts'],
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
    for (const [k, delta] of Object.entries(game.attributes) as Array<[AttributeKey, number]>) {
      raw[k] += delta * weight;
    }
  }

  // Behavioral modifiers from 4-state completion habits
  raw.masoquismo += effectiveCompleted * 3.5;
  raw.validacao += effectiveCompleted * 4.5 + counts.beaten * 1.2;
  raw.socializacao -= effectiveCompleted * 2.2;
  raw.protagonista += counts.beaten * 1.4 + effectiveCompleted * 2.4;

  const scaleDenom = 28 + totalWeight * 0.42;
  const invDenom = 24 + totalWeight * 0.48;

  return ATTRIBUTE_META.map((meta) => {
    const val = raw[meta.key];
    let score: number;

    if (meta.invertedGood) {
      const base = meta.key === 'socializacao' ? 72 : 80;
      const shift = Math.tanh(val / invDenom) * 62;
      score = clampInt(base + shift, 4, 98);
    } else {
      const positivePart = Math.max(0, val);
      const negativeDrag = Math.min(0, val) * 0.25;
      const curve = 1 - Math.exp(-positivePart / scaleDenom);
      const base = 12 + Math.min(8, touchedEntries.length * 0.35);
      score = clampInt(base + curve * 86 + negativeDrag, 5, 99);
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
  effectiveCompleted: number,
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

    const gameSubs = SUB_ENTRIES_BY_GAME[game.id];
    let effectiveYear = game.year;
    if (gameSubs && gameSubs.length > 0) {
      let maxSubYear = 0;
      for (const sub of gameSubs) {
        const s = subSelections[sub.id];
        if (s && s !== 'unplayed' && sub.year > maxSubYear) {
          maxSubYear = sub.year;
        }
      }
      if (maxSubYear > 0) {
        effectiveYear = maxSubYear;
      }
    }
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

    // Extra affinity for 100% completionists in masoquismo/validacao archetypes
    if (effectiveCompleted >= 5) {
      scores['masoquista-gourmet'] += Math.min(25, effectiveCompleted) * 0.55;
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
): ContradictionNote[] {
  const notes: ContradictionNote[] = [];
  const hasAny = (ids: string[]) =>
    ids.some((id) => selections[id] && selections[id] !== 'unplayed');

  const hasSouls = hasAny(['dark-souls', 'elden-ring', 'bloodborne', 'sekiro', 'lies-of-p']);
  const hasCozy = hasAny(['stardew-valley', 'animal-crossing', 'the-sims', 'kirby']);
  if (hasSouls && hasCozy) {
    notes.push({
      id: 'souls-cozy',
      title: 'Bipolaridade Lúdica: Dor vs. Nabo',
      detail:
        'Oscila entre apanhar de chefe sem camisa e regar plantação fofinha antes de dormir. Seu sistema nervoso não confia em meio-termo.',
    });
  }

  const hasIndieSnob = hasAny(['disco-elysium', 'outer-wilds', 'hollow-knight', 'undertale']);
  const hasBoletoOrGacha = hasAny([
    'fifa',
    'nba-2k',
    'fortnite',
    'genshin-impact',
    'honkai-star-rail',
    'nikke',
  ]);
  if (hasIndieSnob && hasBoletoOrGacha) {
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
  } else if (counts.completed >= 8 && counts.completed / Math.max(1, totalTouched) >= 0.55) {
    notes.push({
      id: 'trophy-spreadsheet',
      title: 'Transtorno de Planilha de Troféus',
      detail: `Completou 100% em ${counts.completed} franquias. Mesmo quando o jogo implora para acabar, você continua coletando 400 penas no mapa.`,
    });
  }

  if (attrMap.nostalgia >= 68 && hasAny(['valorant', 'fortnite', 'genshin-impact', 'roblox'])) {
    notes.push({
      id: 'retro-infiltrated',
      title: 'Saudosista Infiltrado',
      detail:
        'Reclama que a geração atual estragou os videogames, mas aparece escondido nos servidores de passe de batalha e loja diária.',
    });
  }

  return notes.slice(0, 3);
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

  for (const game of GAMES) {
    const state: GameState = selections[game.id] ?? 'unplayed';
    counts[state] += 1;
    if (state !== 'unplayed') {
      const gameSubs = SUB_ENTRIES_BY_GAME[game.id];
      let weight = STATE_WEIGHTS[state];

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
        if (completedSubs > 0) {
          effectiveCompleted += completedSubs;
        } else if (state === 'completed') {
          effectiveCompleted += 1;
        }
      } else if (state === 'completed') {
        effectiveCompleted += 1;
      }

      touchedEntries.push({
        game,
        state,
        weight,
      });
    }
  }

  const totalTouched = touchedEntries.length;
  const attributes = computeAttributes(touchedEntries, counts, effectiveCompleted);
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
    effectiveCompleted,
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

  const contradictions = detectContradictions(selections, touchedEntries, counts, attrMap);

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
