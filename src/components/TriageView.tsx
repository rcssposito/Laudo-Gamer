import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronsDownUp,
  ChevronsUpDown,
  ClipboardCheck,
  List,
  Search,
  X,
  Zap,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { GAMES } from '../data/games';
import { SUB_ENTRIES_BY_GAME, SUB_ENTRY_KIND_LABELS } from '../data/subentries';
import { matchesNormalizedQuery, normalizeSearchText } from '../lib/searchNormalize';
import type { CategoryId, GameState } from '../types/laudo';
import { GameCard } from './GameCard';
import { QuickTriageDeck } from './QuickTriageDeck';

type StateFilter = 'all' | 'touched' | 'with-subs' | GameState;

interface TriageViewProps {
  selections: Record<string, GameState>;
  subSelections: Record<string, GameState>;
  counts: {
    unplayed: number;
    played: number;
    beaten: number;
    completed: number;
  };
  totalTouched: number;
  totalSubTouched: number;
  onCycleState: (gameId: string) => void;
  onSetState: (gameId: string, state: GameState) => void;
  onCycleSubState: (gameId: string, subId: string) => void;
  onSetSubState: (gameId: string, subId: string, state: GameState) => void;
  onEmitLaudo: () => void;
}

const STATE_FILTER_OPTIONS: Array<{ id: StateFilter; label: string }> = [
  { id: 'all', label: 'Todos (200)' },
  { id: 'with-subs', label: 'Com sequências' },
  { id: 'touched', label: 'Marcados' },
  { id: 'unplayed', label: 'Nunca joguei' },
  { id: 'played', label: 'Joguei' },
  { id: 'beaten', label: 'Zerei' },
  { id: 'completed', label: '100%' },
];

export function TriageView({
  selections,
  subSelections,
  counts,
  totalTouched,
  totalSubTouched,
  onCycleState,
  onSetState,
  onCycleSubState,
  onSetSubState,
  onEmitLaudo,
}: TriageViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<StateFilter>('all');
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');
  const [expandAllSubs, setExpandAllSubs] = useState(false);
  const [triageMode, setTriageMode] = useState<'list' | 'quick'>('list');

  const normalizedQuery = normalizeSearchText(searchQuery);

  const categoryCounts = useMemo(() => {
    const map: Record<CategoryId, number> = {
      classicos: 0,
      plataforma: 0,
      rpg: 0,
      acao: 0,
      terror: 0,
      fps: 0,
      luta: 0,
      estrategia: 0,
      corrida: 0,
      modernos: 0,
    };
    for (const game of GAMES) {
      const s = selections[game.id] ?? 'unplayed';
      if (s !== 'unplayed') {
        map[game.category] += 1;
      }
    }
    return map;
  }, [selections]);

  const filteredByCategory = useMemo(() => {
    return CATEGORIES.filter((cat) => activeCategory === 'all' || activeCategory === cat.id)
      .map((cat) => {
        const matchedItems = GAMES.filter((game) => {
          if (game.category !== cat.id) return false;
          const state = selections[game.id] ?? 'unplayed';
          const subs = SUB_ENTRIES_BY_GAME[game.id];

          if (stateFilter === 'with-subs' && (!subs || subs.length === 0)) return false;
          if (stateFilter === 'touched' && state === 'unplayed') return false;
          if (
            stateFilter !== 'all' &&
            stateFilter !== 'touched' &&
            stateFilter !== 'with-subs' &&
            state !== stateFilter
          ) {
            return false;
          }

          if (normalizedQuery) {
            const matchesParent = matchesNormalizedQuery(
              `${game.name} ${game.year}`,
              normalizedQuery,
            );
            const matchesSub = Boolean(
              subs?.some((sub) =>
                matchesNormalizedQuery(
                  `${game.name} ${sub.name} ${sub.year} ${SUB_ENTRY_KIND_LABELS[sub.kind]}`,
                  normalizedQuery,
                ),
              ),
            );
            if (!matchesParent && !matchesSub) return false;
          }

          return true;
        }).map((game) => {
          const subs = SUB_ENTRIES_BY_GAME[game.id];
          const hasSubMatch = Boolean(
            normalizedQuery &&
              subs?.some((sub) =>
                matchesNormalizedQuery(
                  `${game.name} ${sub.name} ${sub.year} ${SUB_ENTRY_KIND_LABELS[sub.kind]}`,
                  normalizedQuery,
                ),
              ),
          );
          return { game, subs, hasSubMatch };
        });

        return { category: cat, items: matchedItems };
      })
      .filter((group) => group.items.length > 0);
  }, [activeCategory, normalizedQuery, selections, stateFilter]);

  const totalVisible = filteredByCategory.reduce((acc, g) => acc + g.items.length, 0);

  const flatQuickItems = useMemo(
    () =>
      filteredByCategory.flatMap((group) =>
        group.items.map(({ game, subs }) => ({ game, subs })),
      ),
    [filteredByCategory],
  );

  const activeCategoryIndex =
    activeCategory === 'all' ? -1 : CATEGORIES.findIndex((c) => c.id === activeCategory);
  const nextCategory =
    activeCategoryIndex >= 0 && activeCategoryIndex < CATEGORIES.length - 1
      ? CATEGORIES[activeCategoryIndex + 1]
      : null;
  const activeCategoryLabel =
    activeCategory === 'all'
      ? 'Todas as categorias'
      : CATEGORIES.find((c) => c.id === activeCategory)?.shortName ?? 'Categoria';

  const handleGoToNextCategory = () => {
    if (!nextCategory) return;
    setActiveCategory(nextCategory.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pb-28">
      {/* Clinical Instructions + Legend */}
      <section className="paper-dossier rounded-sm p-4 sm:p-5 mb-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xs font-mono font-bold uppercase tracking-[0.12em] text-[#A81C1C]">
              Protocolo de Anamnese — Passo 1
            </h2>
          </div>

          <div className="flex flex-col gap-2 md:items-end text-xs font-mono">
            <div
              className="inline-flex self-start md:self-end rounded-sm border border-[#B8AA92] bg-[#F6EFE2] p-0.5"
              role="group"
              aria-label="Modo de preenchimento"
            >
              <button
                type="button"
                onClick={() => setTriageMode('list')}
                aria-pressed={triageMode === 'list'}
                className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm font-mono text-xs font-semibold cursor-pointer transition-colors ${
                  triageMode === 'list'
                    ? 'bg-[#1E1B18] text-[#FAF6EE]'
                    : 'text-[#5C544B] hover:text-[#1E1B18]'
                }`}
              >
                <List className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Lista</span>
              </button>
              <button
                type="button"
                onClick={() => setTriageMode('quick')}
                aria-pressed={triageMode === 'quick'}
                className={`min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm font-mono text-xs font-semibold cursor-pointer transition-colors ${
                  triageMode === 'quick'
                    ? 'bg-[#A81C1C] text-[#FAF6EE]'
                    : 'text-[#A81C1C] hover:bg-[#A81C1C]/10'
                }`}
              >
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Triagem Rápida</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-[#EFE8D8] border border-[#D3C7B2] text-[#5C544B]">
                ⬜ Nunca joguei
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-[#FEF3C7] border border-[#F59E0B] text-[#92400E]">
                🟨 Joguei
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-[#DCFCE7] border border-[#22C55E] text-[#166534]">
                🟩 Zerei
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-sm bg-[#F3E8FF] border border-[#A855F7] text-[#6B21A8]">
                🟪 100%
              </span>
            </div>
          </div>
        </div>

        {/* Search & State Filters */}
        <div className="mt-4 pt-4 border-t border-dashed border-[#D3C7B2] flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              className="w-4 h-4 text-[#5C544B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              role="searchbox"
              autoComplete="off"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar franquia, sequência, prequel ou ano (ex.: Skyrim, RDR 2)..."
              aria-label="Buscar franquia, sequência, prequel ou ano"
              className="w-full min-h-[44px] pl-9 pr-9 py-2 bg-[#FFFDF8] border border-[#B8AA92] rounded-sm font-sans text-sm text-[#1E1B18] placeholder:text-[#9A8F82] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#5C544B] hover:text-[#1E1B18] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por estado">
            {STATE_FILTER_OPTIONS.map((opt) => {
              const active = stateFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStateFilter(opt.id)}
                  className={`min-h-[38px] px-2.5 py-1.5 rounded-sm font-mono text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C] ${
                    active
                      ? 'bg-[#1E1B18] text-[#FAF6EE] border-[#1E1B18]'
                      : 'bg-[#F6EFE2] text-[#5C544B] border-[#D3C7B2] hover:text-[#1E1B18] hover:border-[#B8AA92]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}

            {triageMode === 'list' && (
              <button
                type="button"
                onClick={() => setExpandAllSubs((prev) => !prev)}
                aria-pressed={expandAllSubs}
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm font-mono text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C] ${
                  expandAllSubs
                    ? 'bg-[#A81C1C] text-[#FAF6EE] border-[#A81C1C]'
                    : 'bg-[#FAF6EE] text-[#A81C1C] border-[#A81C1C]/60 hover:bg-[#A81C1C]/10'
                }`}
              >
                {expandAllSubs ? (
                  <ChevronsDownUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronsUpDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{expandAllSubs ? 'Recolher listas' : 'Expandir listas'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-3 pt-3 border-t border-dashed border-[#D3C7B2] flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
          role="tablist"
          aria-label="Categorias de jogos"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={`shrink-0 min-h-[38px] px-3 py-1.5 rounded-sm font-mono text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C] ${
              activeCategory === 'all'
                ? 'bg-[#A81C1C] text-[#FAF6EE] border-[#A81C1C]'
                : 'bg-[#FAF6EE] text-[#1E1B18] border-[#D3C7B2] hover:bg-[#F3EBD9]'
            }`}
          >
            Todas ({totalTouched}/200)
          </button>

          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            const catTouched = categoryCounts[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 min-h-[38px] px-3 py-1.5 rounded-sm font-mono text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C] ${
                  active
                    ? 'bg-[#A81C1C] text-[#FAF6EE] border-[#A81C1C]'
                    : 'bg-[#FAF6EE] text-[#1E1B18] border-[#D3C7B2] hover:bg-[#F3EBD9]'
                }`}
              >
                {cat.shortName} ({catTouched}/20)
              </button>
            );
          })}
        </div>
      </section>

      {/* Catalog Sections OR Quick Triage Deck */}
      {triageMode === 'quick' ? (
        <QuickTriageDeck
          items={flatQuickItems}
          selections={selections}
          subSelections={subSelections}
          activeCategoryLabel={activeCategoryLabel}
          onSetState={onSetState}
          onSetSubState={onSetSubState}
          onCycleSubState={onCycleSubState}
          onEmitLaudo={onEmitLaudo}
          onExitQuickMode={() => setTriageMode('list')}
          onNextCategory={nextCategory ? handleGoToNextCategory : undefined}
          nextCategoryLabel={nextCategory?.shortName}
        />
      ) : totalVisible === 0 ? (
        <div className="paper-dossier rounded-sm p-8 text-center">
          <p className="font-mono text-sm font-bold text-[#1E1B18]">
            Nenhum sintoma encontrado com esses filtros.
          </p>
          <p className="text-sm text-[#5C544B] mt-1">
            Tente limpar a busca ou voltar para todas as categorias.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setStateFilter('all');
              setActiveCategory('all');
            }}
            className="mt-4 min-h-[44px] px-4 py-2 bg-[#1E1B18] text-[#FAF6EE] font-mono text-xs font-semibold uppercase tracking-wider rounded-sm cursor-pointer hover:brightness-110"
          >
            Resetar filtros
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredByCategory.map(({ category, items }) => (
            <section
              key={category.id}
              aria-labelledby={`cat-heading-${category.id}`}
              className="paper-dossier rounded-sm p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-3.5 border-b border-dashed border-[#B8AA92]">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-[#1E1B18] text-[#FAF6EE] rounded-sm">
                      {category.code}
                    </span>
                    <h3
                      id={`cat-heading-${category.id}`}
                      className="text-lg sm:text-xl font-bold text-[#1E1B18]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {category.name}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5C544B] mt-1">{category.subtitle}</p>
                </div>

                <span className="font-mono text-xs font-bold text-[#5C544B]">
                  {categoryCounts[category.id]}/20 marcados
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 items-start">
                {items.map(({ game, subs, hasSubMatch }) => (
                  <GameCard
                    key={game.id}
                    game={game}
                    state={selections[game.id] ?? 'unplayed'}
                    subEntries={subs}
                    subSelections={subs ? subSelections : undefined}
                    forceExpanded={hasSubMatch}
                    expandAll={subs ? expandAllSubs : false}
                    searchQuery={hasSubMatch ? searchQuery : ''}
                    onCycleState={onCycleState}
                    onSetState={onSetState}
                    onCycleSubState={onCycleSubState}
                    onSetSubState={onSetSubState}
                  />
                ))}
              </div>

              {activeCategory !== 'all' && nextCategory && (
                <div className="mt-4 pt-3 border-t border-dashed border-[#D3C7B2] flex justify-end">
                  <button
                    type="button"
                    onClick={handleGoToNextCategory}
                    className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 bg-[#1E1B18] hover:bg-[#332E29] text-[#FAF6EE] rounded-sm font-mono text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    <span>Próxima: {nextCategory.shortName}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {/* Sticky Bottom Triage Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t-2 border-[#B8AA92] bg-[#FAF6EE]/95 backdrop-blur-sm shadow-[0_-8px_24px_rgba(30,27,24,0.12)]">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-mono min-w-0">
            <span className="font-bold text-[#1E1B18] text-xs sm:text-sm truncate">
              {totalTouched}/200<span className="hidden sm:inline"> franquias</span>
              {totalSubTouched > 0 && (
                <span className="ml-1.5 text-[11px] sm:text-xs font-semibold text-[#A81C1C]">
                  • {totalSubTouched}{' '}
                  <span className="hidden sm:inline">
                    {totalSubTouched === 1 ? 'título específico' : 'títulos específicos'}
                  </span>
                </span>
              )}
            </span>
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-sm bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]">
              🟨 {counts.played}
            </span>
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-sm bg-[#DCFCE7] text-[#166534] border border-[#22C55E]">
              🟩 {counts.beaten}
            </span>
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-sm bg-[#F3E8FF] text-[#6B21A8] border border-[#A855F7]">
              🟪 {counts.completed}
            </span>
          </div>

          <button
            type="button"
            onClick={onEmitLaudo}
            disabled={totalTouched === 0}
            title={
              totalTouched === 0
                ? 'Marque pelo menos 1 franquia para abrir o prontuário'
                : 'Gerar Laudo Psiquiátrico Gamer'
            }
            className={`shrink-0 min-h-[44px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-2 rounded-sm font-mono text-xs sm:text-sm font-bold uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E1B18] ${
              totalTouched === 0
                ? 'bg-[#D3C7B2] text-[#5C544B] cursor-not-allowed'
                : 'bg-[#A81C1C] hover:bg-[#881414] active:scale-[0.99] text-[#FAF6EE] shadow-md cursor-pointer'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            <span>
              {totalTouched === 0 ? 'Marque 1+ jogo' : 'Emitir Laudo'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
