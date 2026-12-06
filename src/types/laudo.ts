export type GameState = 'unplayed' | 'played' | 'beaten' | 'completed';

export type SubEntryKind = 'original' | 'sequel' | 'prequel' | 'spinoff' | 'remake';

export interface SubEntry {
  id: string;
  name: string;
  year: number;
  kind: SubEntryKind;
}

export type CategoryId =
  | 'classicos'
  | 'plataforma'
  | 'rpg'
  | 'acao'
  | 'terror'
  | 'fps'
  | 'luta'
  | 'estrategia'
  | 'corrida'
  | 'modernos';

export type AttributeKey =
  | 'masoquismo'
  | 'pretensao'
  | 'nostalgia'
  | 'socializacao'
  | 'emocional'
  | 'financeiro'
  | 'validacao'
  | 'protagonista';

export type ArchetypeId =
  | 'masoquista-gourmet'
  | 'depressivo-orquestrado'
  | 'insalubre-social'
  | 'assinante-de-boleto'
  | 'clt-voluntario'
  | 'procrastinador-medieval'
  | 'viuvo-da-industria'
  | 'sommelier-de-pixels'
  | 'ansioso-recreativo'
  | 'ditador-de-apartamento'
  | 'piloto-de-sofa'
  | 'turista-de-tutorial';

export interface GameEntry {
  id: string;
  name: string;
  year: number;
  category: CategoryId;
  archetypes: Partial<Record<ArchetypeId, number>>;
  attributes: Partial<Record<AttributeKey, number>>;
}

export interface CategoryMeta {
  id: CategoryId;
  code: string;
  name: string;
  shortName: string;
  subtitle: string;
}

export interface ArchetypeDefinition {
  id: ArchetypeId;
  name: string;
  cidCode: string;
  stamp: string;
  tagline: string;
  coreRoast: string;
  secondaryBridge: string;
  prescription: string;
}

export type ComboSeverity = 'leve' | 'grave' | 'critico';

export interface ComboRule {
  id: string;
  title: string;
  description: string;
  severity: ComboSeverity;
  referencedGameIds: string[];
  referencedSubIds?: string[];
  match: (
    selections: Record<string, GameState>,
    allGames: GameEntry[],
    subSelections?: Record<string, GameState>,
  ) => string[] | null;
}

export interface UnlockedCombo {
  id: string;
  title: string;
  description: string;
  severity: ComboSeverity;
  matchedGames: string[];
}

export interface ContradictionNote {
  id: string;
  title: string;
  detail: string;
}

export interface InsufferabilityResult {
  score: number;
  classification: string;
  summary: string;
}

export interface MentalYearResult {
  year: number;
  eraLabel: string;
  caption: string;
}

export interface AttributeMeta {
  key: AttributeKey;
  label: string;
  shortLabel: string;
  invertedGood?: boolean;
}

export interface AttributeScore {
  key: AttributeKey;
  label: string;
  shortLabel: string;
  score: number;
  severityTag: string;
}

export interface CategoryStat {
  id: CategoryId;
  code: string;
  name: string;
  shortName: string;
  total: number;
  touched: number;
  played: number;
  beaten: number;
  completed: number;
}

export interface LaudoResult {
  protocolId: string;
  issuedAt: string;
  patientName: string;
  totalGames: number;
  totalTouched: number;
  totalSubTouched: number;
  counts: {
    unplayed: number;
    played: number;
    beaten: number;
    completed: number;
  };
  primaryArchetype: ArchetypeDefinition;
  secondaryArchetype: ArchetypeDefinition | null;
  archetypeScores: Array<{ archetype: ArchetypeDefinition; score: number }>;
  attributes: AttributeScore[];
  unlockedCombos: UnlockedCombo[];
  contradictions: ContradictionNote[];
  insufferability: InsufferabilityResult;
  mentalYear: MentalYearResult;
  categoryStats: CategoryStat[];
  diagnosisParagraphs: string[];
  prescription: string;
  contraindication: string;
  clinicalStamp: string;
}

export type ExportFormat = 'story' | 'card';
