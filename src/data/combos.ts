import { ALL_SUB_ENTRIES, SUB_ENTRIES_BY_GAME } from './subentries';
import type { ComboRule, GameEntry, GameState } from '../types/laudo';

function collectEffectiveCompletedIds(
  sel: Record<string, GameState>,
  allGames: GameEntry[],
  subSel: Record<string, GameState> = {},
  allowedIds?: Set<string>,
): string[] {
  const completedIds: string[] = [];
  for (const game of allGames) {
    if (allowedIds && !allowedIds.has(game.id)) continue;
    const subs = SUB_ENTRIES_BY_GAME[game.id];
    if (subs && subs.length > 0) {
      const completedSubs = subs
        .filter((sub) => subSel[sub.id] === 'completed')
        .map((sub) => sub.id);
      if (completedSubs.length > 0) {
        completedIds.push(...completedSubs);
        continue;
      }
    }
    if (sel[game.id] === 'completed') {
      completedIds.push(game.id);
    }
  }
  return completedIds;
}

function isPlayed(state: GameState | undefined): boolean {
  return state !== undefined && state !== 'unplayed';
}

function isBeatenOrMore(state: GameState | undefined): boolean {
  return state === 'beaten' || state === 'completed';
}

function hasAll(
  selections: Record<string, GameState>,
  ids: string[],
  minState: 'played' | 'beaten' | 'completed' = 'played',
): string[] | null {
  const check =
    minState === 'completed'
      ? (s: GameState | undefined) => s === 'completed'
      : minState === 'beaten'
        ? isBeatenOrMore
        : isPlayed;
  return ids.every((id) => check(selections[id])) ? ids : null;
}

export const COMBOS: ComboRule[] = [
  {
    id: 'npc-de-fabrica',
    title: 'NPC de fábrica',
    description:
      'FIFA + Fortnite + Call of Duty. Seu gosto gamer foi montado automaticamente pelo algoritmo da vitrine do shopping.',
    severity: 'critico',
    referencedGameIds: ['fifa', 'fortnite', 'call-of-duty'],
    match: (sel) => hasAll(sel, ['fifa', 'fortnite', 'call-of-duty']),
  },
  {
    id: 'inimigo-propria-felicidade',
    title: 'Inimigo da própria felicidade',
    description:
      'Dark Souls + Sekiro + Bloodborne. Você olha para uma barra de vida vazia e chama isso de domingo relaxante.',
    severity: 'critico',
    referencedGameIds: ['dark-souls', 'sekiro', 'bloodborne'],
    match: (sel) => hasAll(sel, ['dark-souls', 'sekiro', 'bloodborne']),
  },
  {
    id: 'reu-primario',
    title: 'Réu primário por enquanto',
    description:
      'FIFA + League of Legends. A combinação exata de quem já quebrou pelo menos um objeto doméstico por culpa da conexão.',
    severity: 'critico',
    referencedGameIds: ['fifa', 'league-of-legends'],
    match: (sel) => hasAll(sel, ['fifa', 'league-of-legends']),
  },
  {
    id: 'carencia-orcamento-cinema',
    title: 'Carência com orçamento cinematográfico',
    description:
      'Final Fantasy + Kingdom Hearts + NieR. Nenhuma terapia convencional dá conta da quantidade de trilha triste no seu histórico.',
    severity: 'grave',
    referencedGameIds: ['final-fantasy', 'kingdom-hearts', 'nier'],
    match: (sel) => hasAll(sel, ['final-fantasy', 'kingdom-hearts', 'nier']),
  },
  {
    id: 'alergia-campanha-principal',
    title: 'Alergia à campanha principal',
    description:
      'GTA + Red Dead Redemption + The Elder Scrolls. Centenas de horas acumuladas sem a menor pressa de resolver a história.',
    severity: 'grave',
    referencedGameIds: ['gta', 'red-dead', 'elder-scrolls'],
    match: (sel) => hasAll(sel, ['gta', 'red-dead', 'elder-scrolls']),
  },
  {
    id: 'adulto-supervisionado',
    title: 'Adulto supervisionado',
    description:
      'Pokémon + Digimon + Yu-Gi-Oh!. Você ainda sabe fraquezas elementais de cor, mas esquece de pagar o boleto da água.',
    severity: 'leve',
    referencedGameIds: ['pokemon', 'digimon', 'yu-gi-oh'],
    match: (sel) => hasAll(sel, ['pokemon', 'digimon', 'yu-gi-oh']),
  },
  {
    id: 'ditador-de-apartamento-combo',
    title: 'Ditador de apartamento',
    description:
      'Civilization + Stellaris + Crusader Kings. Já planejou golpes de estado e casamentos políticos antes do café da manhã.',
    severity: 'grave',
    referencedGameIds: ['civilization', 'stellaris', 'crusader-kings'],
    match: (sel) => hasAll(sel, ['civilization', 'stellaris', 'crusader-kings']),
  },
  {
    id: 'clt-ate-na-fantasia',
    title: 'CLT até na fantasia',
    description:
      'The Sims + Animal Crossing + Stardew Valley. O capitalismo venceu no instante em que você paga hipoteca para relaxar.',
    severity: 'grave',
    referencedGameIds: ['the-sims', 'animal-crossing', 'stardew-valley'],
    match: (sel) => hasAll(sel, ['the-sims', 'animal-crossing', 'stardew-valley']),
  },
  {
    id: 'agiota-personagem-ficticia',
    title: 'Agiota de personagem fictícia',
    description:
      'Genshin Impact + Honkai: Star Rail + NIKKE. Seu cartão de crédito chora em código binário toda vez que sai banner novo.',
    severity: 'critico',
    referencedGameIds: ['genshin-impact', 'honkai-star-rail', 'nikke'],
    match: (sel) => hasAll(sel, ['genshin-impact', 'honkai-star-rail', 'nikke']),
  },
  {
    id: 'pedreiro-nao-remunerado',
    title: 'Pedreiro não remunerado',
    description:
      'Minecraft + Terraria + Factorio. Você constrói megaprojetos com logística impecável e zero alvará da prefeitura.',
    severity: 'leve',
    referencedGameIds: ['minecraft', 'terraria', 'factorio'],
    match: (sel) => hasAll(sel, ['minecraft', 'terraria', 'factorio']),
  },
  {
    id: 'ansiedade-recreativa-combo',
    title: 'Ansiedade recreativa',
    description:
      'Resident Evil + Silent Hill + Dead Space. Três franquias inteiras dedicadas a transformar falta de munição em estilo de vida.',
    severity: 'grave',
    referencedGameIds: ['resident-evil', 'silent-hill', 'dead-space'],
    match: (sel) => hasAll(sel, ['resident-evil', 'silent-hill', 'dead-space']),
  },
  {
    id: 'sedex-crise-existencial',
    title: 'Sedex com crise existencial',
    description:
      'Death Stranding zerado ou platinado. Só você acha poético atravessar um continente inteiro equilibrando caixas na chuva.',
    severity: 'grave',
    referencedGameIds: ['death-stranding'],
    match: (sel) => hasAll(sel, ['death-stranding'], 'beaten'),
  },
  {
    id: 'dependente-quimico-nostalgia',
    title: 'Dependente químico de nostalgia',
    description:
      'Final Fantasy + Chrono + Dragon Quest + Mega Man. Seu cérebro recusa qualquer lançamento que não lembre locadora de 1996.',
    severity: 'grave',
    referencedGameIds: ['final-fantasy', 'chrono', 'dragon-quest', 'mega-man'],
    match: (sel) => hasAll(sel, ['final-fantasy', 'chrono', 'dragon-quest', 'mega-man']),
  },
  {
    id: 'dono-de-lan-house',
    title: 'Dono honorário de lan house',
    description:
      'Counter-Strike + Age of Empires + Warcraft. Dá para sentir o cheiro de salgadinho de queijo e monitor de tubo no seu prontuário.',
    severity: 'leve',
    referencedGameIds: ['counter-strike', 'age-of-empires', 'warcraft'],
    match: (sel) => hasAll(sel, ['counter-strike', 'age-of-empires', 'warcraft']),
  },
  {
    id: 'palestrante-de-pixel-art',
    title: 'Palestrante de pixel art',
    description:
      'Hollow Knight + Celeste + Undertale. Já tentou convencer pelo menos três amigos de que sofrer num indie é "catártico".',
    severity: 'grave',
    referencedGameIds: ['hollow-knight', 'celeste', 'undertale'],
    match: (sel) => hasAll(sel, ['hollow-knight', 'celeste', 'undertale']),
  },
  {
    id: 'tendinite-de-fliperama',
    title: 'Tendinite de fliperama',
    description:
      'Street Fighter + The King of Fighters + Mortal Kombat. Cresceu gastando dinheiro do pão na máquina da esquina.',
    severity: 'leve',
    referencedGameIds: ['street-fighter', 'king-of-fighters', 'mortal-kombat'],
    match: (sel) => hasAll(sel, ['street-fighter', 'king-of-fighters', 'mortal-kombat']),
  },
  {
    id: 'escravo-de-trofeu',
    title: 'Escravo de troféu digital',
    description:
      'Platinou/completou 100% em 10 ou mais jogos/franquias. Você não larga um jogo nem quando ele claramente já acabou.',
    severity: 'critico',
    referencedGameIds: [],
    match: (sel, allGames, subSel = {}) => {
      const completedIds = collectEffectiveCompletedIds(sel, allGames, subSel);
      return completedIds.length >= 10 ? completedIds.slice(0, 5) : null;
    },
  },
  {
    id: 'acumulador-de-backlog',
    title: 'Acumulador de cadáveres narrativos',
    description:
      'Começou 20+ jogos e terminou menos de 20% deles. Você coleciona telas iniciais igual a gente compra livro sem ler.',
    severity: 'grave',
    referencedGameIds: [],
    match: (sel) => {
      const entries = Object.entries(sel).filter(([, s]) => s !== 'unplayed');
      if (entries.length < 20) return null;
      const beaten = entries.filter(([, s]) => s === 'beaten' || s === 'completed').length;
      if (beaten / entries.length < 0.2) {
        return entries
          .filter(([, s]) => s === 'played')
          .slice(0, 4)
          .map(([id]) => id);
      }
      return null;
    },
  },
  {
    id: 'moba-suicidio-social',
    title: 'Alergia severa a toque na grama',
    description:
      'League of Legends + Dota + Valorant. Seu nível de paciência social é negativo e sua cadeira precisa de perícia técnica.',
    severity: 'critico',
    referencedGameIds: ['league-of-legends', 'dota', 'valorant'],
    match: (sel) => hasAll(sel, ['league-of-legends', 'dota', 'valorant']),
  },
  {
    id: 'trauma-em-terceira-pessoa',
    title: 'Doutorado em paternidade traumática',
    description:
      'God of War + The Last of Us + The Walking Dead. Você só consegue chorar se tiver um protagonista barbudo protegendo criança no apocalipse.',
    severity: 'leve',
    referencedGameIds: ['god-of-war', 'the-last-of-us', 'the-walking-dead'],
    match: (sel) => hasAll(sel, ['god-of-war', 'the-last-of-us', 'the-walking-dead']),
  },
  {
    id: 'roqueiro-de-plastico',
    title: 'Roqueiro de plástico de sala',
    description:
      'Guitar Hero + Rock Band + Tony Hawk’s Pro Skater. Sua personalidade parou em 2007 com trilha sonora de pop-punk no talo.',
    severity: 'leve',
    referencedGameIds: ['guitar-hero', 'rock-band', 'tony-hawk'],
    match: (sel) => hasAll(sel, ['guitar-hero', 'rock-band', 'tony-hawk']),
  },
  {
    id: 'kojima-dependente',
    title: 'Testemunha de Kojima',
    description:
      'Metal Gear + Death Stranding zerados. Você assiste a uma cutscene de 45 minutos sobre nanomáquinas e ainda chama de conciso.',
    severity: 'grave',
    referencedGameIds: ['metal-gear', 'death-stranding'],
    match: (sel) => hasAll(sel, ['metal-gear', 'death-stranding'], 'beaten'),
  },
  {
    id: 'arqueologo-do-atari',
    title: 'Arqueólogo de museu vivo',
    description:
      'Jogou 8 ou mais clássicos pioneiros. Sua referência de gráfico bom ainda envolve quadrados brancos batendo numa bolinha.',
    severity: 'leve',
    referencedGameIds: [],
    match: (sel, allGames) => {
      const classics = allGames
        .filter((g) => g.category === 'classicos' && isPlayed(sel[g.id]))
        .map((g) => g.id);
      return classics.length >= 8 ? classics.slice(0, 4) : null;
    },
  },
  {
    id: 'enciclopedia-ambulante',
    title: 'Enciclopédia humana sem vida social',
    description:
      'Passou de 100 franquias marcadas no catálogo. Você não tem um hobby: você administra o acervo histórico da humanidade sozinho.',
    severity: 'critico',
    referencedGameIds: [],
    match: (sel) => {
      const touched = Object.entries(sel)
        .filter(([, s]) => s !== 'unplayed')
        .map(([id]) => id);
      return touched.length >= 100 ? touched.slice(0, 5) : null;
    },
  },
  // =========================================================================
  // Ofensas específicas de sequências, prequels e capítulos
  // =========================================================================
  {
    id: 'sobreviveu-ds2',
    title: 'Sobreviveu a Dark Souls II',
    description:
      'Zerou Dark Souls II sem pedir anistia. Você tem resistência clínica a hitboxes duvidosas e elevadores impossíveis.',
    severity: 'grave',
    referencedGameIds: ['dark-souls'],
    referencedSubIds: ['dark-souls:ds2'],
    match: (_sel, _allGames, subSel = {}) =>
      isBeatenOrMore(subSel['dark-souls:ds2']) ? ['dark-souls:ds2'] : null,
  },
  {
    id: 'trilogia-da-dor',
    title: 'Trilogia da Dor Completa',
    description:
      'Zerou Dark Souls I, II e III. O departamento de ortopedia agradece pelos seus ombros travados em posição de esquiva.',
    severity: 'critico',
    referencedGameIds: ['dark-souls'],
    referencedSubIds: ['dark-souls:ds1', 'dark-souls:ds2', 'dark-souls:ds3'],
    match: (_sel, _allGames, subSel = {}) =>
      hasAll(subSel, ['dark-souls:ds1', 'dark-souls:ds2', 'dark-souls:ds3'], 'beaten'),
  },
  {
    id: 'so-jogou-skyrim',
    title: 'Só jogou Skyrim',
    description:
      'Conhece The Elder Scrolls apenas por Skyrim e ignora Morrowind e Oblivion. Chama fus-ro-dah de "clássico antigo".',
    severity: 'leve',
    referencedGameIds: ['elder-scrolls'],
    referencedSubIds: ['elder-scrolls:skyrim', 'elder-scrolls:morrowind', 'elder-scrolls:oblivion'],
    match: (_sel, _allGames, subSel = {}) =>
      isPlayed(subSel['elder-scrolls:skyrim']) &&
      !isPlayed(subSel['elder-scrolls:morrowind']) &&
      !isPlayed(subSel['elder-scrolls:oblivion'])
        ? ['elder-scrolls:skyrim']
        : null,
  },
  {
    id: 'turista-de-novigrad',
    title: 'Turista de Novigrad',
    description:
      'Começou The Witcher direto no 3. Faz cara de entendido sobre a saga do Geralt sem nunca ter encostado no 1 ou no 2.',
    severity: 'leve',
    referencedGameIds: ['the-witcher'],
    referencedSubIds: ['the-witcher:tw3', 'the-witcher:tw1', 'the-witcher:tw2'],
    match: (_sel, _allGames, subSel = {}) =>
      isPlayed(subSel['the-witcher:tw3']) &&
      !isPlayed(subSel['the-witcher:tw1']) &&
      !isPlayed(subSel['the-witcher:tw2'])
        ? ['the-witcher:tw3']
        : null,
  },
  {
    id: 'persona-comecou-no-5',
    title: 'Fã de Persona que começou no 5',
    description:
      'Marcou Persona 5 e ignorou Persona 3 e 4. Acha que jazz estiloso e menu vermelho resumem toda a série.',
    severity: 'leve',
    referencedGameIds: ['persona'],
    referencedSubIds: ['persona:p5', 'persona:p3', 'persona:p4'],
    match: (_sel, _allGames, subSel = {}) =>
      isPlayed(subSel['persona:p5']) && !isPlayed(subSel['persona:p3']) && !isPlayed(subSel['persona:p4'])
        ? ['persona:p5']
        : null,
  },
  {
    id: 'ordem-cronologica-compulsiva',
    title: 'Ordem Cronológica Compulsiva',
    description:
      'Marcou 4 ou mais prequels específicas. Você provavelmente pesquisa "ordem certa para jogar" antes mesmo de baixar o jogo.',
    severity: 'grave',
    referencedGameIds: [],
    match: (_sel, _allGames, subSel = {}) => {
      const prequels = ALL_SUB_ENTRIES.filter(
        ({ entry }) => entry.kind === 'prequel' && isPlayed(subSel[entry.id]),
      ).map(({ entry }) => entry.id);
      return prequels.length >= 4 ? prequels.slice(0, 5) : null;
    },
  },
  {
    id: 'sedex-em-dobro',
    title: 'Sedex em Dobro',
    description:
      'Marcou Death Stranding 1 e 2. Já tem cadastro no sindicato intercontinental de entregas em terreno acidentado.',
    severity: 'grave',
    referencedGameIds: ['death-stranding'],
    referencedSubIds: ['death-stranding:ds1', 'death-stranding:ds2'],
    match: (_sel, _allGames, subSel = {}) =>
      hasAll(subSel, ['death-stranding:ds1', 'death-stranding:ds2']),
  },
  {
    id: 'maratonista-final-fantasy',
    title: 'Maratonista de Final Fantasy',
    description:
      'Marcou 4 ou mais capítulos distintos de Final Fantasy. Sua noção de "jogo curto" começa em 65 horas.',
    severity: 'grave',
    referencedGameIds: ['final-fantasy'],
    match: (_sel, _allGames, subSel = {}) => {
      const ffEntries = (SUB_ENTRIES_BY_GAME['final-fantasy'] ?? [])
        .filter((e) => isPlayed(subSel[e.id]))
        .map((e) => e.id);
      return ffEntries.length >= 4 ? ffEntries.slice(0, 5) : null;
    },
  },
  {
    id: 'nostalgia-lan-house-gta',
    title: 'Nostalgia de Lan House (GTA)',
    description:
      'GTA: Vice City + San Andreas. Sabe o código do jetpack e das armas de memória, mas esquece a senha do banco.',
    severity: 'leve',
    referencedGameIds: ['gta'],
    referencedSubIds: ['gta:vice-city', 'gta:san-andreas'],
    match: (_sel, _allGames, subSel = {}) =>
      hasAll(subSel, ['gta:vice-city', 'gta:san-andreas']),
  },
  {
    id: 'espera-eterna-silksong',
    title: 'Vítima da Espera por Silksong',
    description:
      'Marcou Hollow Knight: Silksong no prontuário. Já vestiu nariz de palhaço em pelo menos cinco apresentações ao vivo.',
    severity: 'leve',
    referencedGameIds: ['hollow-knight'],
    referencedSubIds: ['hollow-knight:silksong'],
    match: (_sel, _allGames, subSel = {}) =>
      isPlayed(subSel['hollow-knight:silksong']) ? ['hollow-knight:silksong'] : null,
  },
  {
    id: 'comprador-de-pre-venda',
    title: 'Comprador de Pré-Venda',
    description:
      'Marcou 3 ou mais lançamentos de 2025–2026. Paga preço cheio no dia do lançamento sem esperar review e ainda reclama que a fatura veio alta.',
    severity: 'leve',
    referencedGameIds: [],
    match: (_sel, _allGames, subSel = {}) => {
      const recent = ALL_SUB_ENTRIES.filter(
        ({ entry }) => entry.year >= 2025 && isPlayed(subSel[entry.id]),
      ).map(({ entry }) => entry.id);
      return recent.length >= 3 ? recent.slice(0, 5) : null;
    },
  },
  // =========================================================================
  // Comorbidades por contradição e comprometimento extremo
  // =========================================================================
  {
    id: 'hipocrita-gourmet',
    title: 'Hipócrita gourmet',
    description:
      'Platina indies autorais para posar de refinado no Twitter, mas abre FIFA e Call of Duty escondido toda sexta-feira.',
    severity: 'grave',
    referencedGameIds: ['fifa', 'call-of-duty'],
    match: (sel) => {
      if (!isPlayed(sel['fifa']) || !isPlayed(sel['call-of-duty'])) return null;
      const indies = [
        'hollow-knight',
        'celeste',
        'undertale',
        'hades',
        'dead-cells',
        'cuphead',
        'balatro',
        'outer-wilds',
        'stardew-valley',
        'terraria',
        'disco-elysium',
      ].filter((id) => sel[id] === 'completed');
      return indies.length >= 2 ? [...indies.slice(0, 3), 'fifa', 'call-of-duty'] : null;
    },
  },
  {
    id: 'sofrimento-horario-comercial',
    title: 'Sofrimento em horário comercial',
    description:
      'Platina Soulslike de madrugada para relaxar e depois dirige caminhão ou administra fazenda em simulador de trabalho.',
    severity: 'grave',
    referencedGameIds: [],
    match: (sel) => {
      const soulsCompleted = [
        'dark-souls',
        'elden-ring',
        'bloodborne',
        'sekiro',
        'lies-of-p',
        'demons-souls',
        'nioh',
      ].filter((id) => sel[id] === 'completed');
      const workSims = [
        'stardew-valley',
        'farming-simulator',
        'euro-truck-simulator',
        'factorio',
        'cities-skylines',
        'the-sims',
        'animal-crossing',
        'rollercoaster-tycoon',
        'football-manager',
      ].filter((id) => isPlayed(sel[id]));
      if (soulsCompleted.length >= 2 && workSims.length >= 2) {
        return [...soulsCompleted.slice(0, 2), ...workSims.slice(0, 2)];
      }
      return null;
    },
  },
  {
    id: 'sindrome-estocolmo-corporativa',
    title: 'Síndrome de Estocolmo corporativa',
    description:
      'Zerou múltiplas franquias da Ubisoft mesmo reclamando de torre no mapa, ícone infinito e mapa genérico desde 2014.',
    severity: 'grave',
    referencedGameIds: ['assassins-creed', 'far-cry', 'splinter-cell'],
    match: (sel) => {
      const ubi = [
        'assassins-creed',
        'far-cry',
        'splinter-cell',
        'prince-of-persia',
        'rayman',
        'just-dance',
      ].filter((id) => isBeatenOrMore(sel[id]));
      return ubi.length >= 3 ? ubi.slice(0, 4) : null;
    },
  },
  {
    id: 'fiscal-diversao-alheia',
    title: 'Fiscal de diversão alheia',
    description:
      'Zerou 4+ pedreiras difíceis e passou longe de qualquer jogo casual. Acredita que videogame sem punição é "filminho".',
    severity: 'critico',
    referencedGameIds: [],
    match: (sel) => {
      const casualIds = [
        'the-sims',
        'animal-crossing',
        'stardew-valley',
        'wii-sports',
        'just-dance',
        'mario-kart',
        'minecraft',
        'roblox',
        'among-us',
        'kirby',
        'littlebigplanet',
        'it-takes-two',
      ];
      if (casualIds.some((id) => isPlayed(sel[id]))) return null;
      const hardBeaten = [
        'dark-souls',
        'elden-ring',
        'bloodborne',
        'sekiro',
        'lies-of-p',
        'demons-souls',
        'nioh',
        'celeste',
        'cuphead',
        'hollow-knight',
        'dead-cells',
        'battletoads',
        'ghosts-n-goblins',
        'contra',
      ].filter((id) => isBeatenOrMore(sel[id]));
      return hardBeaten.length >= 4 ? hardBeaten.slice(0, 5) : null;
    },
  },
  {
    id: 'poligamia-emocional-japonesa',
    title: 'Poligamia emocional japonesa',
    description:
      'Final Fantasy, Persona, Kingdom Hearts e NieR zerados. Seu coração pertence simultaneamente a 14 personagens de cabelo espetado.',
    severity: 'critico',
    referencedGameIds: ['final-fantasy', 'persona', 'kingdom-hearts', 'nier'],
    match: (sel) => hasAll(sel, ['final-fantasy', 'persona', 'kingdom-hearts', 'nier'], 'beaten'),
  },
  {
    id: 'desempregado-honorario',
    title: 'Desempregado honorário',
    description:
      'Platinou/completou 100% em 50 ou mais jogos. O INSS e a Receita Federal deveriam abrir sindicância sobre suas horas acordado.',
    severity: 'critico',
    referencedGameIds: [],
    match: (sel, allGames, subSel = {}) => {
      const completedIds = collectEffectiveCompletedIds(sel, allGames, subSel);
      return completedIds.length >= 50 ? completedIds.slice(0, 5) : null;
    },
  },
  {
    id: 'funcionario-fromsoftware',
    title: 'Funcionário não remunerado da FromSoftware',
    description:
      'Platinou 5 ou mais títulos da FromSoftware. Já decorou cada frame de rolamento e recusa férias remuneradas fora de pântano venenoso.',
    severity: 'critico',
    referencedGameIds: ['dark-souls', 'elden-ring', 'bloodborne', 'sekiro', 'demons-souls'],
    match: (sel, allGames, subSel = {}) => {
      const fromIds = new Set(['dark-souls', 'elden-ring', 'bloodborne', 'sekiro', 'demons-souls']);
      const completedIds = collectEffectiveCompletedIds(sel, allGames, subSel, fromIds);
      return completedIds.length >= 5 ? completedIds.slice(0, 5) : null;
    },
  },
  {
    id: 'assinante-vitalicio-ea',
    title: 'Assinante vitalício da EA',
    description:
      'Marcou 5 ou mais edições de FIFA / EA Sports FC. Paga o salário anual do elenco do jogo para começar o Ultimate Team do zero todo setembro.',
    severity: 'grave',
    referencedGameIds: ['fifa'],
    match: (_sel, _allGames, subSel = {}) => {
      const fifaPlayed = (SUB_ENTRIES_BY_GAME['fifa'] ?? [])
        .filter((e) => isPlayed(subSel[e.id]))
        .map((e) => e.id);
      return fifaPlayed.length >= 5 ? fifaPlayed.slice(0, 5) : null;
    },
  },
];
