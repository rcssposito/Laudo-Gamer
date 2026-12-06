import { describe, expect, it } from 'vitest';
import { CATEGORIES } from '../../data/categories';
import { COMBOS } from '../../data/combos';
import { GAMES } from '../../data/games';
import { ALL_SUB_ENTRIES, SUB_ENTRIES_BY_GAME, SUB_ENTRY_MAP } from '../../data/subentries';
import { matchesNormalizedQuery, normalizeSearchText } from '../../lib/searchNormalize';
import type { GameState } from '../../types/laudo';
import {
  STATE_WEIGHTS,
  classifyInsufferability,
  classifyMentalYear,
  evaluateLaudo,
  formatLaudoAsText,
} from '../diagnosisEngine';

describe('Catálogo histórico de 200 franquias', () => {
  it('possui exatamente 200 franquias únicas distribuídas em 10 categorias de 20 jogos', () => {
    expect(GAMES).toHaveLength(200);
    expect(CATEGORIES).toHaveLength(10);

    const ids = new Set(GAMES.map((g) => g.id));
    expect(ids.size).toBe(200);

    for (const cat of CATEGORIES) {
      const catGames = GAMES.filter((g) => g.category === cat.id);
      expect(catGames).toHaveLength(20);
    }
  });

  it('todas as combinações referenciam apenas IDs válidos do catálogo e sub-entradas', () => {
    const ids = new Set(GAMES.map((g) => g.id));
    for (const combo of COMBOS) {
      for (const refId of combo.referencedGameIds) {
        expect(ids.has(refId)).toBe(true);
      }
      for (const refSubId of combo.referencedSubIds ?? []) {
        expect(SUB_ENTRY_MAP.has(refSubId)).toBe(true);
      }
    }
  });

  it('sub-entradas de sequências e prequels possuem IDs únicos e pais válidos', () => {
    const parentIds = new Set(GAMES.map((g) => g.id));
    const subIds = new Set<string>();

    for (const [gameId, entries] of Object.entries(SUB_ENTRIES_BY_GAME)) {
      expect(parentIds.has(gameId)).toBe(true);
      expect(entries && entries.length > 0).toBe(true);
      for (const entry of entries ?? []) {
        expect(subIds.has(entry.id)).toBe(false);
        subIds.add(entry.id);
      }
    }

    expect(subIds.size).toBe(ALL_SUB_ENTRIES.length);
    expect(Object.keys(SUB_ENTRIES_BY_GAME).length).toBeGreaterThanOrEqual(145);
    expect(ALL_SUB_ENTRIES.length).toBeGreaterThanOrEqual(600);
  });
});

describe('Motor de diagnóstico combinatório', () => {
  it('retorna todos os 8 atributos clínicos como inteiros finitos em [0, 100]', () => {
    const sampleProfiles: Array<{
      name: string;
      selections: Record<string, GameState>;
      subSelections?: Record<string, GameState>;
    }> = [
      {
        name: 'Masoquista Souls',
        selections: {
          'dark-souls': 'completed',
          'elden-ring': 'completed',
          bloodborne: 'completed',
          'final-fantasy': 'completed',
          nier: 'completed',
        },
        subSelections: {
          'dark-souls:ds1': 'completed',
          'dark-souls:ds3': 'completed',
        },
      },
      {
        name: 'Cozy & Indie',
        selections: {
          'stardew-valley': 'completed',
          'animal-crossing': 'completed',
          'hollow-knight': 'completed',
          celeste: 'completed',
          'disco-elysium': 'beaten',
        },
      },
      {
        name: 'Competitivo & Gacha',
        selections: {
          fifa: 'played',
          fortnite: 'played',
          'call-of-duty': 'played',
          'league-of-legends': 'played',
          'genshin-impact': 'played',
        },
      },
      {
        name: 'Retrô Clássico',
        selections: {
          chrono: 'completed',
          'mega-man': 'completed',
          castlevania: 'beaten',
          'super-mario': 'completed',
          zelda: 'completed',
        },
      },
    ];

    for (const profile of sampleProfiles) {
      const result = evaluateLaudo(profile.selections, profile.name, profile.subSelections);
      expect(result.attributes).toHaveLength(8);
      for (const attr of result.attributes) {
        expect(Number.isInteger(attr.score)).toBe(true);
        expect(attr.score).toBeGreaterThanOrEqual(0);
        expect(attr.score).toBeLessThanOrEqual(100);
      }
    }
  });

  it('mantém monotonicidade na pontuação do arquétipo ao evoluir Joguei -> Zerei -> 100%', () => {
    const played = evaluateLaudo({
      'dark-souls': 'played',
      bloodborne: 'played',
      sekiro: 'played',
    });
    const beaten = evaluateLaudo({
      'dark-souls': 'beaten',
      bloodborne: 'beaten',
      sekiro: 'beaten',
    });
    const completed = evaluateLaudo({
      'dark-souls': 'completed',
      bloodborne: 'completed',
      sekiro: 'completed',
    });

    const getSoulsScore = (res: ReturnType<typeof evaluateLaudo>) =>
      res.archetypeScores.find((a) => a.archetype.id === 'masoquista-gourmet')?.score ?? 0;

    expect(getSoulsScore(beaten)).toBeGreaterThan(getSoulsScore(played));
    expect(getSoulsScore(completed)).toBeGreaterThan(getSoulsScore(beaten));
    expect(completed.primaryArchetype.id).toBe('masoquista-gourmet');
  });

  it('seleciona arquétipos primário e secundário distintos para perfis mistos', () => {
    const result = evaluateLaudo({
      'dark-souls': 'completed',
      bloodborne: 'beaten',
      'final-fantasy': 'completed',
      nier: 'beaten',
      persona: 'beaten',
    });

    expect(result.secondaryArchetype).not.toBeNull();
    expect(result.primaryArchetype.id).not.toBe(result.secondaryArchetype?.id);
  });

  it('desbloqueia ofensas secretas exatas e não dispara falso positivo', () => {
    const npc = evaluateLaudo({
      fifa: 'played',
      fortnite: 'played',
      'call-of-duty': 'played',
    });
    expect(npc.unlockedCombos.some((c) => c.title === 'NPC de fábrica')).toBe(true);
    expect(npc.unlockedCombos.some((c) => c.title === 'Inimigo da própria felicidade')).toBe(
      false,
    );

    const souls = evaluateLaudo({
      'dark-souls': 'beaten',
      sekiro: 'beaten',
      bloodborne: 'played',
    });
    expect(souls.unlockedCombos.some((c) => c.title === 'Inimigo da própria felicidade')).toBe(true);

    const clt = evaluateLaudo({
      'the-sims': 'played',
      'animal-crossing': 'beaten',
      'stardew-valley': 'completed',
    });
    expect(clt.unlockedCombos.some((c) => c.title === 'CLT até na fantasia')).toBe(true);

    const sedexPlayedOnly = evaluateLaudo({ 'death-stranding': 'played' });
    expect(
      sedexPlayedOnly.unlockedCombos.some((c) => c.title === 'Sedex com crise existencial'),
    ).toBe(false);

    const sedexBeaten = evaluateLaudo({ 'death-stranding': 'beaten' });
    expect(sedexBeaten.unlockedCombos.some((c) => c.title === 'Sedex com crise existencial')).toBe(
      true,
    );
  });

  it('lida com casos extremos: 0 jogos, 1 jogo e todos os 200 jogos em 100%', () => {
    const empty = evaluateLaudo({}, 'Fantasma');
    expect(empty.totalTouched).toBe(0);
    expect(empty.clinicalStamp).toBe('FICHA EM BRANCO');
    expect(empty.secondaryArchetype).toBeNull();

    const single = evaluateLaudo({ kirby: 'beaten' }, 'Paciente Minimalista');
    expect(single.totalTouched).toBe(1);
    expect(single.diagnosisParagraphs.length).toBeGreaterThan(0);
    expect(formatLaudoAsText(single)).toContain('Paciente Minimalista');

    const allCompleted: Record<string, GameState> = {};
    for (const g of GAMES) {
      allCompleted[g.id] = 'completed';
    }
    const maxOut = evaluateLaudo(allCompleted, 'Acumulador Máximo');
    expect(maxOut.totalTouched).toBe(200);
    expect(maxOut.unlockedCombos.some((c) => c.title === 'Escravo de troféu digital')).toBe(true);
    expect(
      maxOut.unlockedCombos.some((c) => c.title === 'Enciclopédia humana sem vida social'),
    ).toBe(true);
    for (const attr of maxOut.attributes) {
      expect(attr.score).toBeGreaterThanOrEqual(0);
      expect(attr.score).toBeLessThanOrEqual(100);
    }
  });

  it('avalia combinações específicas de sequências e prequels e mantém retrocompatibilidade', () => {
    const skyrimOnly = evaluateLaudo(
      { 'elder-scrolls': 'beaten' },
      'Dovahkiin',
      { 'elder-scrolls:skyrim': 'beaten' },
    );
    expect(skyrimOnly.totalSubTouched).toBe(1);
    expect(skyrimOnly.unlockedCombos.some((c) => c.title === 'Só jogou Skyrim')).toBe(true);

    const elderVeteran = evaluateLaudo(
      { 'elder-scrolls': 'beaten' },
      'Veterano de Tamriel',
      { 'elder-scrolls:skyrim': 'beaten', 'elder-scrolls:morrowind': 'beaten' },
    );
    expect(elderVeteran.unlockedCombos.some((c) => c.title === 'Só jogou Skyrim')).toBe(false);

    const dsTrilogy = evaluateLaudo(
      { 'dark-souls': 'completed' },
      'Undead',
      {
        'dark-souls:ds1': 'completed',
        'dark-souls:ds2': 'beaten',
        'dark-souls:ds3': 'completed',
      },
    );
    expect(dsTrilogy.unlockedCombos.some((c) => c.title === 'Sobreviveu a Dark Souls II')).toBe(
      true,
    );
    expect(dsTrilogy.unlockedCombos.some((c) => c.title === 'Trilogia da Dor Completa')).toBe(true);

    const prequelObsessed = evaluateLaudo(
      {
        'red-dead': 'beaten',
        'metal-gear': 'beaten',
        'batman-arkham': 'beaten',
        'devil-may-cry': 'beaten',
      },
      'Cronologista',
      {
        'red-dead:rdr2': 'beaten',
        'metal-gear:mgs3': 'beaten',
        'batman-arkham:origins': 'beaten',
        'devil-may-cry:dmc3': 'beaten',
      },
    );
    expect(
      prequelObsessed.unlockedCombos.some((c) => c.title === 'Ordem Cronológica Compulsiva'),
    ).toBe(true);

    const preOrderBuyer = evaluateLaudo(
      {
        'resident-evil': 'beaten',
        gta: 'played',
        'octopath-traveler': 'played',
      },
      'Day-One',
      {
        'resident-evil:requiem': 'beaten',
        'gta:gta6': 'played',
        'octopath-traveler:ot0': 'played',
      },
    );
    expect(
      preOrderBuyer.unlockedCombos.some((c) => c.title === 'Comprador de Pré-Venda'),
    ).toBe(true);
  });

  it('normaliza numerais romanos, abreviações e acentos na busca', () => {
    expect(matchesNormalizedQuery('Octopath Traveler II', normalizeSearchText('octopath 2'))).toBe(
      true,
    );
    expect(matchesNormalizedQuery('Grand Theft Auto VI', normalizeSearchText('gta 6'))).toBe(true);
    expect(matchesNormalizedQuery('Ghost of Yōtei', normalizeSearchText('yotei'))).toBe(true);
    expect(matchesNormalizedQuery('Resident Evil Requiem', normalizeSearchText('requiem'))).toBe(
      true,
    );
    expect(matchesNormalizedQuery('Dark Souls III', normalizeSearchText('dark souls 3'))).toBe(
      true,
    );
  });

  it('evita viés de Viúvo da Indústria e classifica corretamente múltiplos perfis', () => {
    const viuvoTotalSupply = GAMES.reduce(
      (sum, g) => sum + (g.archetypes['viuvo-da-industria'] ?? 0),
      0,
    );
    expect(viuvoTotalSupply).toBeLessThanOrEqual(140);

    // Jogador eclético mainstream não deve cair em Viúvo da Indústria
    const eclectic = evaluateLaudo({
      'super-mario': 'beaten',
      zelda: 'beaten',
      gta: 'beaten',
      'red-dead': 'completed',
      'elder-scrolls': 'beaten',
      'the-witcher': 'beaten',
      'resident-evil': 'beaten',
      'god-of-war': 'beaten',
      'final-fantasy': 'played',
      'elden-ring': 'beaten',
      'spider-man': 'beaten',
      'cyberpunk-2077': 'beaten',
      'ghost-of-tsushima': 'beaten',
      'the-last-of-us': 'beaten',
      'hollow-knight': 'beaten',
    });
    expect(eclectic.primaryArchetype.id).not.toBe('viuvo-da-industria');

    // Jogador que marca lançamentos modernos dentro de franquias clássicas não deve virar Viúvo
    const modernSubEntries = evaluateLaudo(
      {
        'final-fantasy': 'beaten',
        'resident-evil': 'beaten',
        zelda: 'beaten',
        'street-fighter': 'played',
        gta: 'played',
        doom: 'beaten',
      },
      'Modernista',
      {
        'final-fantasy:ff16': 'beaten',
        'resident-evil:requiem': 'beaten',
        'zelda:totk': 'beaten',
        'street-fighter:sf6': 'played',
        'gta:gta6': 'played',
        'doom:eternal': 'beaten',
      },
    );
    expect(modernSubEntries.primaryArchetype.id).not.toBe('viuvo-da-industria');

    // Perfis equivalentes aos 4 arquétipos de exemplo
    expect(
      evaluateLaudo(
        {
          'dark-souls': 'completed',
          'elden-ring': 'completed',
          bloodborne: 'completed',
          sekiro: 'beaten',
          'lies-of-p': 'beaten',
          'demons-souls': 'beaten',
          'final-fantasy': 'completed',
          nier: 'completed',
          'kingdom-hearts': 'beaten',
          persona: 'beaten',
          'hollow-knight': 'completed',
          'death-stranding': 'beaten',
        },
        'Arthur Silva',
        {
          'dark-souls:ds1': 'completed',
          'dark-souls:ds2': 'beaten',
          'dark-souls:ds3': 'completed',
        },
      ).primaryArchetype.id,
    ).toBe('masoquista-gourmet');

    expect(['sommelier-de-pixels', 'clt-voluntario']).toContain(
      evaluateLaudo({
        'stardew-valley': 'completed',
        'animal-crossing': 'completed',
        'the-sims': 'beaten',
        minecraft: 'played',
        factorio: 'beaten',
        'hollow-knight': 'completed',
        celeste: 'completed',
        undertale: 'beaten',
        'outer-wilds': 'beaten',
        'disco-elysium': 'beaten',
        hades: 'completed',
        balatro: 'played',
      }).primaryArchetype.id,
    );

    expect(['assinante-de-boleto', 'insalubre-social']).toContain(
      evaluateLaudo({
        fifa: 'played',
        fortnite: 'played',
        'call-of-duty': 'played',
        'league-of-legends': 'played',
        valorant: 'played',
        'nba-2k': 'played',
        'genshin-impact': 'played',
        'honkai-star-rail': 'played',
        nikke: 'played',
        gta: 'beaten',
        'elder-scrolls': 'played',
      }).primaryArchetype.id,
    );

    expect(
      evaluateLaudo(
        {
          chrono: 'completed',
          'mega-man': 'completed',
          castlevania: 'beaten',
          'earthworm-jim': 'beaten',
          'final-fantasy': 'beaten',
          'dragon-quest': 'beaten',
          'street-fighter': 'played',
          'king-of-fighters': 'played',
          'top-gear': 'completed',
          contra: 'beaten',
          'metal-slug': 'beaten',
          'super-mario': 'completed',
          zelda: 'completed',
          gta: 'beaten',
        },
        'Cláudio CRT',
        {
          'chrono:trigger': 'completed',
          'mega-man:mm2': 'completed',
          'mega-man:x': 'completed',
          'castlevania:sotn': 'beaten',
          'final-fantasy:ff6': 'beaten',
          'street-fighter:sf2': 'played',
          'gta:vice-city': 'beaten',
          'gta:san-andreas': 'beaten',
        },
      ).primaryArchetype.id,
    ).toBe('viuvo-da-industria');

    // Perfis dedicados por arquétipo
    expect(
      evaluateLaudo({
        'resident-evil': 'beaten',
        'silent-hill': 'beaten',
        'dead-space': 'beaten',
        outlast: 'beaten',
      }).primaryArchetype.id,
    ).toBe('ansioso-recreativo');

    expect(
      evaluateLaudo({
        'need-for-speed': 'beaten',
        'gran-turismo': 'beaten',
        forza: 'beaten',
        'assetto-corsa': 'beaten',
      }).primaryArchetype.id,
    ).toBe('piloto-de-sofa');

    expect(
      evaluateLaudo({
        civilization: 'beaten',
        stellaris: 'beaten',
        'crusader-kings': 'beaten',
        'total-war': 'beaten',
      }).primaryArchetype.id,
    ).toBe('ditador-de-apartamento');

    expect(
      evaluateLaudo({
        'final-fantasy': 'beaten',
        'kingdom-hearts': 'beaten',
        nier: 'beaten',
        persona: 'beaten',
      }).primaryArchetype.id,
    ).toBe('depressivo-orquestrado');

    expect(
      evaluateLaudo({
        'elder-scrolls': 'beaten',
        'red-dead': 'beaten',
        'the-witcher': 'beaten',
        'assassins-creed': 'beaten',
      }).primaryArchetype.id,
    ).toBe('procrastinador-medieval');

    expect(
      evaluateLaudo({
        'stardew-valley': 'beaten',
        'animal-crossing': 'beaten',
        'farming-simulator': 'beaten',
        'the-sims': 'beaten',
      }).primaryArchetype.id,
    ).toBe('clt-voluntario');

    expect(
      evaluateLaudo({
        'league-of-legends': 'played',
        dota: 'played',
        valorant: 'played',
        'counter-strike': 'played',
      }).primaryArchetype.id,
    ).toBe('insalubre-social');

    expect(
      evaluateLaudo({
        fifa: 'played',
        'nba-2k': 'played',
        madden: 'played',
        pes: 'played',
      }).primaryArchetype.id,
    ).toBe('assinante-de-boleto');

    expect(
      evaluateLaudo({
        'hollow-knight': 'beaten',
        celeste: 'beaten',
        undertale: 'beaten',
        'outer-wilds': 'beaten',
      }).primaryArchetype.id,
    ).toBe('sommelier-de-pixels');
  });

  it('inclui FIFA / EA Sports FC nas sub-entradas, busca por EA FC e pondera profundidade ao zerar/platinar sequências', () => {
    const fifaSubs = SUB_ENTRIES_BY_GAME['fifa'] ?? [];
    expect(fifaSubs).toHaveLength(37);
    const fifaIds = new Set(fifaSubs.map((s) => s.id));
    for (const id of [
      'fifa:fifa-94',
      'fifa:fifa-98',
      'fifa:fifa-23',
      'fifa:street-1',
      'fifa:ea-fc-24',
      'fifa:ea-fc-25',
      'fifa:ea-fc-26',
      'fifa:ea-fc-27',
    ]) {
      expect(fifaIds.has(id)).toBe(true);
    }

    expect(matchesNormalizedQuery('EA Sports FC 27', normalizeSearchText('eafc 27'))).toBe(true);
    expect(matchesNormalizedQuery('EA Sports FC 25', normalizeSearchText('ea fc 25'))).toBe(true);

    const getBoletoScore = (res: ReturnType<typeof evaluateLaudo>) =>
      res.archetypeScores.find((a) => a.archetype.id === 'assinante-de-boleto')?.score ?? 0;

    const singlePlayed = evaluateLaudo(
      { fifa: 'played' },
      'Teste FIFA',
      { 'fifa:ea-fc-25': 'played' },
    );
    const multiPlayed = evaluateLaudo(
      { fifa: 'played' },
      'Teste FIFA',
      {
        'fifa:ea-fc-24': 'played',
        'fifa:ea-fc-25': 'played',
        'fifa:ea-fc-26': 'played',
      },
    );
    const multiBeaten = evaluateLaudo(
      { fifa: 'beaten' },
      'Teste FIFA',
      {
        'fifa:ea-fc-24': 'beaten',
        'fifa:ea-fc-25': 'beaten',
        'fifa:ea-fc-26': 'completed',
      },
    );

    expect(getBoletoScore(multiPlayed)).toBeGreaterThan(getBoletoScore(singlePlayed));
    expect(getBoletoScore(multiBeaten)).toBeGreaterThan(getBoletoScore(multiPlayed));
  });

  it('escala o peso da franquia proporcionalmente aos títulos marcados e conta platinas de sequências sem duplicar o pai', () => {
    const getPilotoScore = (res: ReturnType<typeof evaluateLaudo>) =>
      res.archetypeScores.find((a) => a.archetype.id === 'piloto-de-sofa')?.score ?? 0;

    // Burnout possui 5 sub-entradas: platinar 1/5 deve valer exatamente 1/5 de platinar 5/5 (ou marcar o pai direto)
    const oneOfFive = evaluateLaudo(
      { burnout: 'completed' },
      'Teste Proporcional',
      { 'burnout:b3': 'completed' },
    );
    const fiveOfFive = evaluateLaudo(
      { burnout: 'completed' },
      'Teste Proporcional',
      {
        'burnout:b1': 'completed',
        'burnout:b2': 'completed',
        'burnout:b3': 'completed',
        'burnout:revenge': 'completed',
        'burnout:paradise': 'completed',
      },
    );
    const parentDirect = evaluateLaudo({ burnout: 'completed' }, 'Teste Proporcional');

    expect(getPilotoScore(fiveOfFive)).toBeCloseTo(getPilotoScore(oneOfFive) * 5, 1);
    expect(getPilotoScore(fiveOfFive)).toBeCloseTo(getPilotoScore(parentDirect), 1);

    // 9 platinas individuais distribuídas em 3 franquias pai em 'completed' NÃO devem duplicar para 12
    const nineSubPlatinums = evaluateLaudo(
      {
        'dark-souls': 'completed',
        'resident-evil': 'completed',
        burnout: 'completed',
      },
      'Quase Escravo',
      {
        'dark-souls:ds1': 'completed',
        'dark-souls:ds2': 'completed',
        'dark-souls:ds3': 'completed',
        'resident-evil:re1': 'completed',
        'resident-evil:re2': 'completed',
        'resident-evil:re4': 'completed',
        'burnout:b1': 'completed',
        'burnout:b2': 'completed',
        'burnout:b3': 'completed',
      },
    );
    expect(
      nineSubPlatinums.unlockedCombos.some((c) => c.title === 'Escravo de troféu digital'),
    ).toBe(false);

    // A 10ª platina individual dentro das mesmas 3 franquias desbloqueia 'Escravo de troféu digital'
    const tenSubPlatinums = evaluateLaudo(
      {
        'dark-souls': 'completed',
        'resident-evil': 'completed',
        burnout: 'completed',
      },
      'Escravo Confirmado',
      {
        'dark-souls:ds1': 'completed',
        'dark-souls:ds2': 'completed',
        'dark-souls:ds3': 'completed',
        'resident-evil:re1': 'completed',
        'resident-evil:re2': 'completed',
        'resident-evil:re4': 'completed',
        'burnout:b1': 'completed',
        'burnout:b2': 'completed',
        'burnout:b3': 'completed',
        'burnout:paradise': 'completed',
      },
    );
    expect(
      tenSubPlatinums.unlockedCombos.some((c) => c.title === 'Escravo de troféu digital'),
    ).toBe(true);
  });

  it('usa pesos 0/1/3/5 e evita saturação dos 8 atributos em perfis com muitos jogos', () => {
    expect(STATE_WEIGHTS).toEqual({
      unplayed: 0,
      played: 1,
      beaten: 3,
      completed: 5,
    });

    // Perfil eclético com 100 franquias variadas não deve saturar todos os atributos em 99%
    const eclectic100: Record<string, GameState> = {};
    GAMES.slice(0, 100).forEach((game, idx) => {
      eclectic100[game.id] = idx % 5 === 0 ? 'completed' : idx % 2 === 0 ? 'beaten' : 'played';
    });
    const eclecticRes = evaluateLaudo(eclectic100, 'Eclético 100');
    const saturatedCount = eclecticRes.attributes.filter((a) => a.score >= 95).length;
    expect(saturatedCount).toBeLessThanOrEqual(2);

    // Especialista em Souls recentes deve pontuar alto em masoquismo e baixo em nostalgia
    const soulsSpecialist = evaluateLaudo({
      'dark-souls': 'completed',
      'elden-ring': 'completed',
      bloodborne: 'completed',
      sekiro: 'completed',
      'lies-of-p': 'completed',
    });
    const getAttr = (res: ReturnType<typeof evaluateLaudo>, key: string) =>
      res.attributes.find((a) => a.key === key)?.score ?? 0;

    expect(getAttr(soulsSpecialist, 'masoquismo')).toBeGreaterThanOrEqual(80);
    expect(getAttr(soulsSpecialist, 'nostalgia')).toBeLessThan(45);

    // Git gud single-player em 100% não deve inflar Necessidade de Validação
    const gitGudOnly = evaluateLaudo({
      'dark-souls': 'completed',
      'elden-ring': 'completed',
      bloodborne: 'completed',
      sekiro: 'completed',
      cuphead: 'completed',
      'hollow-knight': 'completed',
    });
    expect(getAttr(gitGudOnly, 'masoquismo')).toBeGreaterThanOrEqual(80);
    expect(getAttr(gitGudOnly, 'validacao')).toBeLessThanOrEqual(15);

    // Competitivos/online/PvP devem pontuar alto em Necessidade de Validação
    const competitivePvp = evaluateLaudo({
      valorant: 'played',
      'league-of-legends': 'played',
      dota: 'played',
      'counter-strike': 'beaten',
      fortnite: 'played',
      fifa: 'played',
    });
    expect(getAttr(competitivePvp, 'validacao')).toBeGreaterThanOrEqual(70);
  });

  it('calcula e classifica o Índice de Insuportabilidade Gamer em todas as 7 faixas', () => {
    expect(classifyInsufferability(0).classification).toBe('Civil desinformado');
    expect(classifyInsufferability(25).classification).toBe('Casual funcional');
    expect(classifyInsufferability(50).classification).toBe('Portador de opiniões questionáveis');
    expect(classifyInsufferability(70).classification).toBe('Socialmente inconveniente');
    expect(classifyInsufferability(88).classification).toBe('Socialmente exaustivo');
    expect(classifyInsufferability(97).classification).toBe('Inimigo do convívio humano');
    expect(classifyInsufferability(100).classification).toBe('Administrador de fórum');

    const empty = evaluateLaudo({}, 'Vazio');
    expect(empty.insufferability.score).toBe(0);
    expect(empty.insufferability.classification).toBe('Civil desinformado');

    const lightCasual = evaluateLaudo({
      'mario-kart': 'played',
      'wii-sports': 'played',
      'just-dance': 'played',
    });
    expect(lightCasual.insufferability.score).toBeLessThan(40);

    const hardcore = evaluateLaudo({
      'dark-souls': 'completed',
      'elden-ring': 'completed',
      bloodborne: 'completed',
      sekiro: 'completed',
      'demons-souls': 'completed',
      'final-fantasy': 'completed',
      persona: 'completed',
      'kingdom-hearts': 'beaten',
      nier: 'completed',
      'metal-gear': 'beaten',
      'death-stranding': 'beaten',
      'disco-elysium': 'completed',
      'outer-wilds': 'completed',
    });
    expect(hardcore.insufferability.score).toBeGreaterThanOrEqual(65);
    expect(formatLaudoAsText(hardcore)).toContain('Índice de Insuportabilidade:');

    const allCompleted: Record<string, GameState> = {};
    for (const g of GAMES) {
      allCompleted[g.id] = 'completed';
    }
    const maxOut = evaluateLaudo(allCompleted, 'Fórum Admin');
    expect(maxOut.insufferability.score).toBe(100);
    expect(maxOut.insufferability.classification).toBe('Administrador de fórum');
  });

  it('desbloqueia todas as comorbidades por contradição e comprometimento extremo', () => {
    const comboProfile = evaluateLaudo(
      {
        // Hipócrita gourmet (2+ indies 100% + fifa & cod)
        'hollow-knight': 'completed',
        celeste: 'completed',
        fifa: 'played',
        'call-of-duty': 'played',
        // Sofrimento em horário comercial + Funcionário FromSoftware
        'dark-souls': 'completed',
        'elden-ring': 'completed',
        bloodborne: 'completed',
        sekiro: 'completed',
        'demons-souls': 'completed',
        'euro-truck-simulator': 'played',
        'farming-simulator': 'played',
        // Síndrome de Estocolmo corporativa
        'assassins-creed': 'beaten',
        'far-cry': 'beaten',
        'splinter-cell': 'beaten',
        // Poligamia emocional japonesa
        'final-fantasy': 'beaten',
        persona: 'beaten',
        'kingdom-hearts': 'beaten',
        nier: 'beaten',
        // Testemunha de Kojima
        'metal-gear': 'beaten',
        'death-stranding': 'beaten',
      },
      'Contraditório',
      {
        'fifa:ea-fc-24': 'played',
        'fifa:ea-fc-25': 'played',
        'fifa:ea-fc-26': 'played',
        'fifa:ea-fc-27': 'played',
        'fifa:fifa-23': 'played',
      },
    );
    const titles = new Set(comboProfile.unlockedCombos.map((c) => c.title));
    expect(titles.has('Hipócrita gourmet')).toBe(true);
    expect(titles.has('Sofrimento em horário comercial')).toBe(true);
    expect(titles.has('Síndrome de Estocolmo corporativa')).toBe(true);
    expect(titles.has('Poligamia emocional japonesa')).toBe(true);
    expect(titles.has('Funcionário não remunerado da FromSoftware')).toBe(true);
    expect(titles.has('Testemunha de Kojima')).toBe(true);
    expect(titles.has('Assinante vitalício da EA')).toBe(true);

    // Fiscal de diversão alheia: 4+ difíceis zerados e zero casuais
    const fiscal = evaluateLaudo({
      'dark-souls': 'beaten',
      sekiro: 'beaten',
      cuphead: 'beaten',
      celeste: 'beaten',
    });
    expect(fiscal.unlockedCombos.some((c) => c.title === 'Fiscal de diversão alheia')).toBe(true);

    // Desempregado honorário (50+ platinas) + Acumulador de cadáveres narrativos
    const fiftyPlatinums: Record<string, GameState> = {};
    GAMES.slice(0, 50).forEach((g) => {
      fiftyPlatinums[g.id] = 'completed';
    });
    expect(
      evaluateLaudo(fiftyPlatinums).unlockedCombos.some(
        (c) => c.title === 'Desempregado honorário',
      ),
    ).toBe(true);

    const corpseCollector: Record<string, GameState> = {};
    GAMES.slice(0, 22).forEach((g, idx) => {
      corpseCollector[g.id] = idx < 2 ? 'beaten' : 'played';
    });
    expect(
      evaluateLaudo(corpseCollector).unlockedCombos.some(
        (c) => c.title === 'Acumulador de cadáveres narrativos',
      ),
    ).toBe(true);
  });

  it('não empurra complecionistas não-punitivos para Masoquista Gourmet e exige comprometimento nas inconsistências', () => {
    const cozyAndJrpgCollector = evaluateLaudo({
      'final-fantasy': 'completed',
      persona: 'completed',
      'kingdom-hearts': 'completed',
      nier: 'completed',
      chrono: 'completed',
      'dragon-quest': 'completed',
      zelda: 'completed',
      'super-mario': 'completed',
      kirby: 'completed',
      'stardew-valley': 'completed',
    });
    expect(cozyAndJrpgCollector.primaryArchetype.id).not.toBe('masoquista-gourmet');

    // Apenas 'played' em Souls e cozy NÃO dispara Bipolaridade Lúdica
    const shallowHybrid = evaluateLaudo({
      'dark-souls': 'played',
      'stardew-valley': 'played',
    });
    expect(shallowHybrid.contradictions.some((c) => c.id === 'souls-cozy')).toBe(false);

    // 'beaten' em ambos dispara Bipolaridade Lúdica
    const committedHybrid = evaluateLaudo({
      'dark-souls': 'beaten',
      'stardew-valley': 'beaten',
    });
    expect(committedHybrid.contradictions.some((c) => c.id === 'souls-cozy')).toBe(true);

    // Transtorno de Planilha de Troféus considera platinas em sequências
    const subSpreadsheet = evaluateLaudo(
      {
        'dark-souls': 'completed',
        'resident-evil': 'completed',
        burnout: 'completed',
      },
      'Planilheiro',
      {
        'dark-souls:ds1': 'completed',
        'dark-souls:ds2': 'completed',
        'dark-souls:ds3': 'completed',
        'resident-evil:re1': 'completed',
        'resident-evil:re2': 'completed',
        'resident-evil:re4': 'completed',
        'burnout:b1': 'completed',
        'burnout:b2': 'completed',
        'burnout:b3': 'completed',
      },
    );
    expect(subSpreadsheet.contradictions.some((c) => c.id === 'trophy-spreadsheet')).toBe(true);
  });

  it('calcula e classifica corretamente o Ano Mental Gamer usando subtítulos marcados', () => {
    expect(classifyMentalYear(1988).eraLabel).toBe('Era Fliperama & Cartucho Soprado');
    expect(classifyMentalYear(1994).eraLabel).toBe('Era Locadora 16-bit');
    expect(classifyMentalYear(1999).eraLabel).toBe('Era PS1 / N64');
    expect(classifyMentalYear(2005).eraLabel).toBe('Era PS2 / Lan House');
    expect(classifyMentalYear(2011).eraLabel).toBe('Era PS3 / Xbox 360');
    expect(classifyMentalYear(2017).eraLabel).toBe('Era Mundo Aberto & Backlog');
    expect(classifyMentalYear(2025).eraLabel).toBe('Era Pré-Venda & Patch Day-One');

    const modernInsideClassic = evaluateLaudo(
      {
        'final-fantasy': 'completed',
        'resident-evil': 'beaten',
      },
      'Hype Day One',
      {
        'final-fantasy:ff16': 'completed', // 2023
        'resident-evil:requiem': 'beaten', // 2026
      },
    );

    expect(modernInsideClassic.mentalYear.year).toBeGreaterThanOrEqual(2023);
    expect(modernInsideClassic.mentalYear.eraLabel).toBe('Era Pré-Venda & Patch Day-One');
    expect(formatLaudoAsText(modernInsideClassic)).toContain('Ano Mental Gamer:');
  });
});
