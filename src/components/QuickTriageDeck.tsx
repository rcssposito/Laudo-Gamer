import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  List,
  RotateCcw,
  SkipForward,
  Zap,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { SUB_ENTRY_KIND_LABELS } from '../data/subentries';
import type { GameEntry, GameState, SubEntry } from '../types/laudo';

interface QuickTriageItem {
  game: GameEntry;
  subs?: SubEntry[];
}

interface QuickTriageDeckProps {
  items: QuickTriageItem[];
  selections: Record<string, GameState>;
  subSelections: Record<string, GameState>;
  activeCategoryLabel: string;
  onSetState: (gameId: string, state: GameState) => void;
  onSetSubState: (gameId: string, subId: string, state: GameState) => void;
  onCycleSubState: (gameId: string, subId: string) => void;
  onEmitLaudo: () => void;
  onExitQuickMode: () => void;
  onNextCategory?: () => void;
  nextCategoryLabel?: string;
}

const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));

const STATE_BADGE: Record<GameState, { label: string; cls: string }> = {
  unplayed: {
    label: '⬜ Nunca joguei',
    cls: 'bg-[#EFE8D8] text-[#5C544B] border-[#D3C7B2]',
  },
  played: {
    label: '🟨 Joguei',
    cls: 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]',
  },
  beaten: {
    label: '🟩 Zerei',
    cls: 'bg-[#DCFCE7] text-[#166534] border-[#22C55E]',
  },
  completed: {
    label: '🟪 100%',
    cls: 'bg-[#F3E8FF] text-[#6B21A8] border-[#A855F7]',
  },
};

const QUICK_SUB_BUTTONS: Array<{
  target: Exclude<GameState, 'unplayed'>;
  short: string;
  activeCls: string;
}> = [
  { target: 'played', short: 'J', activeCls: 'bg-[#D97706] text-white border-[#B45309]' },
  { target: 'beaten', short: 'Z', activeCls: 'bg-[#16A34A] text-white border-[#15803D]' },
  { target: 'completed', short: '100%', activeCls: 'bg-[#9333EA] text-white border-[#7E22CE]' },
];

export function QuickTriageDeck({
  items,
  selections,
  subSelections,
  activeCategoryLabel,
  onSetState,
  onSetSubState,
  onCycleSubState,
  onEmitLaudo,
  onExitQuickMode,
  onNextCategory,
  nextCategoryLabel,
}: QuickTriageDeckProps) {
  const [skipMarked, setSkipMarked] = useState(true);
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(() => new Set());
  const [history, setHistory] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showSubs, setShowSubs] = useState(false);

  const itemsSignature = useMemo(() => items.map((i) => i.game.id).join('|'), [items]);

  useEffect(() => {
    setReviewedIds(new Set());
    setHistory([]);
    setEditingId(null);
    setShowSubs(false);
  }, [itemsSignature]);

  const pendingItems = useMemo(() => {
    return items.filter((item) => {
      if (reviewedIds.has(item.game.id)) return false;
      if (skipMarked && (selections[item.game.id] ?? 'unplayed') !== 'unplayed') {
        return false;
      }
      return true;
    });
  }, [items, reviewedIds, skipMarked, selections]);

  const currentItem = useMemo(() => {
    if (editingId) {
      const found = items.find((it) => it.game.id === editingId);
      if (found) return found;
    }
    return pendingItems[0] ?? null;
  }, [editingId, items, pendingItems]);

  const totalQueueCount = useMemo(() => {
    if (!skipMarked) return items.length;
    return items.filter(
      (it) =>
        reviewedIds.has(it.game.id) || (selections[it.game.id] ?? 'unplayed') === 'unplayed',
    ).length;
  }, [items, skipMarked, reviewedIds, selections]);

  const doneCount = Math.max(0, totalQueueCount - pendingItems.length);
  const progressPct =
    totalQueueCount > 0 ? Math.min(100, Math.round((doneCount / totalQueueCount) * 100)) : 100;

  const advanceWith = useCallback(
    (newState: GameState | null) => {
      if (!currentItem) return;
      const id = currentItem.game.id;
      if (newState !== null) {
        onSetState(id, newState);
      }
      setReviewedIds((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
      setHistory((prev) => (prev[prev.length - 1] === id ? prev : [...prev, id]));
      setEditingId(null);
      setShowSubs(false);
    },
    [currentItem, onSetState],
  );

  const handlePrevious = useCallback(() => {
    if (history.length === 0) return;
    const prevId = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setReviewedIds((prev) => {
      const next = new Set(prev);
      next.delete(prevId);
      return next;
    });
    setEditingId(prevId);
    setShowSubs(false);
  }, [history]);

  const handleRestartQueue = useCallback(() => {
    setReviewedIds(new Set());
    setHistory([]);
    setEditingId(null);
    setShowSubs(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (!currentItem) return;
      if (e.key === '1') advanceWith('unplayed');
      else if (e.key === '2') advanceWith('played');
      else if (e.key === '3') advanceWith('beaten');
      else if (e.key === '4') advanceWith('completed');
      else if (e.key === 'ArrowRight') advanceWith(null);
      else if (e.key === 'ArrowLeft') handlePrevious();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentItem, advanceWith, handlePrevious]);

  const currentState = currentItem ? (selections[currentItem.game.id] ?? 'unplayed') : 'unplayed';
  const catMeta = currentItem ? CATEGORY_MAP.get(currentItem.game.category) : undefined;

  return (
    <div className="max-w-xl mx-auto">
      {/* Deck Header Controls */}
      <div className="paper-dossier rounded-sm p-3.5 sm:p-4 mb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#1E1B18]">
            <Zap className="w-4 h-4 text-[#A81C1C]" aria-hidden="true" />
            <span>Triagem Rápida • {activeCategoryLabel}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSkipMarked((prev) => !prev);
                handleRestartQueue();
              }}
              aria-pressed={skipMarked}
              className={`min-h-[34px] px-2.5 py-1 rounded-sm border font-mono text-[11px] font-semibold cursor-pointer transition-colors ${
                skipMarked
                  ? 'bg-[#1E1B18] text-[#FAF6EE] border-[#1E1B18]'
                  : 'bg-[#F6EFE2] text-[#5C544B] border-[#D3C7B2]'
              }`}
            >
              {skipMarked ? 'Só não marcados' : 'Incluindo marcados'}
            </button>
            <button
              type="button"
              onClick={onExitQuickMode}
              className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#B8AA92] bg-[#FAF6EE] hover:bg-[#F3EBD9] font-mono text-[11px] font-semibold text-[#1E1B18] cursor-pointer"
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lista</span>
            </button>
          </div>
        </div>

        {/* Hairline deck progress */}
        <div className="mt-3">
          <div className="flex items-center justify-between font-mono text-[11px] text-[#5C544B] mb-1">
            <span>
              {totalQueueCount === 0
                ? 'Nenhum jogo na fila'
                : currentItem
                  ? `Faltam ${pendingItems.length} nesta fila`
                  : 'Fila concluída'}
            </span>
            <span className="font-bold text-[#1E1B18]">{progressPct}%</span>
          </div>
          <div className="h-1.5 w-full bg-[#E5DCCB] rounded-sm overflow-hidden">
            <div
              className="h-full bg-[#A81C1C] transition-[width] duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Active Flashcard OR Completion Screen */}
      {currentItem ? (
        <div className="paper-dossier rounded-sm p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#5C544B]">
            <span className="px-1.5 py-0.5 bg-[#1E1B18] text-[#FAF6EE] rounded-sm font-bold">
              {catMeta?.code ?? 'CAT'} • {catMeta?.shortName ?? currentItem.game.category}
            </span>
            <span className="font-bold">{currentItem.game.year}</span>
          </div>

          <div className="mt-5 mb-4 text-center">
            <h3
              className="text-2xl sm:text-3xl font-extrabold text-[#1E1B18] leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {currentItem.game.name}
            </h3>
            <div className="mt-3 inline-flex">
              <span
                className={`px-2.5 py-1 rounded-sm border font-mono text-xs font-semibold ${
                  STATE_BADGE[currentState].cls
                }`}
              >
                Atual: {STATE_BADGE[currentState].label}
              </span>
            </div>
          </div>

          {/* Optional Sub-Entries Drill-Down */}
          {currentItem.subs && currentItem.subs.length > 0 && (
            <div className="mb-4">
              <button
                type="button"
                onClick={() => setShowSubs((prev) => !prev)}
                className="w-full min-h-[40px] px-3 py-2 rounded-sm border border-dashed border-[#B8AA92] bg-[#F6EFE2] hover:bg-[#EDE3D0] flex items-center justify-center gap-1.5 font-mono text-xs font-semibold text-[#5C544B] hover:text-[#1E1B18] cursor-pointer"
              >
                {showSubs ? (
                  <ChevronDown className="w-4 h-4 text-[#A81C1C]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#A81C1C]" />
                )}
                <span>
                  {showSubs
                    ? `Ocultar títulos da saga (${currentItem.subs.length})`
                    : `Especificar títulos da saga (+${currentItem.subs.length})`}
                </span>
              </button>

              {showSubs && (
                <div className="mt-2 p-2.5 bg-[#F6EFE2] border border-[#D3C7B2] rounded-sm space-y-1.5 max-h-60 overflow-y-auto">
                  {currentItem.subs.map((sub) => {
                    const subState = subSelections[sub.id] ?? 'unplayed';
                    return (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between gap-2 px-2 py-1.5 bg-[#FAF6EE] border border-[#E0D6C3] rounded-sm"
                      >
                        <button
                          type="button"
                          onClick={() => onCycleSubState(currentItem.game.id, sub.id)}
                          className="text-left flex-1 cursor-pointer"
                        >
                          <div className="text-xs font-semibold text-[#1E1B18] leading-snug">
                            {sub.name}
                          </div>
                          <div className="font-mono text-[10px] text-[#5C544B]">
                            {sub.year} · {SUB_ENTRY_KIND_LABELS[sub.kind]}
                          </div>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          {QUICK_SUB_BUTTONS.map((b) => {
                            const active = subState === b.target;
                            return (
                              <button
                                key={b.target}
                                type="button"
                                onClick={() =>
                                  onSetSubState(
                                    currentItem.game.id,
                                    sub.id,
                                    active ? 'unplayed' : b.target,
                                  )
                                }
                                className={`min-h-[32px] min-w-[32px] px-1.5 rounded-sm border font-mono text-[10px] font-bold cursor-pointer ${
                                  active
                                    ? b.activeCls
                                    : 'bg-white text-[#5C544B] border-[#D3C7B2]'
                                }`}
                              >
                                {b.short}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 2x2 Thumb-Zone Action Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => advanceWith('unplayed')}
              className="min-h-[56px] px-3 py-2.5 rounded-sm border border-[#D3C7B2] bg-[#EFE8D8] hover:bg-[#E5DCC8] active:scale-[0.98] font-mono text-xs sm:text-sm font-bold text-[#5C544B] transition-all cursor-pointer"
            >
              ⬜ Nunca joguei
            </button>
            <button
              type="button"
              onClick={() => advanceWith('played')}
              className="min-h-[56px] px-3 py-2.5 rounded-sm border border-[#F59E0B] bg-[#FEF3C7] hover:bg-[#FDE68A] active:scale-[0.98] font-mono text-xs sm:text-sm font-bold text-[#92400E] transition-all cursor-pointer"
            >
              🟨 Joguei
            </button>
            <button
              type="button"
              onClick={() => advanceWith('beaten')}
              className="min-h-[56px] px-3 py-2.5 rounded-sm border border-[#22C55E] bg-[#DCFCE7] hover:bg-[#BBF7D0] active:scale-[0.98] font-mono text-xs sm:text-sm font-bold text-[#166534] transition-all cursor-pointer"
            >
              🟩 Zerei
            </button>
            <button
              type="button"
              onClick={() => advanceWith('completed')}
              className="min-h-[56px] px-3 py-2.5 rounded-sm border border-[#A855F7] bg-[#F3E8FF] hover:bg-[#E9D5FF] active:scale-[0.98] font-mono text-xs sm:text-sm font-bold text-[#6B21A8] transition-all cursor-pointer"
            >
              🟪 100%
            </button>
          </div>

          {/* Back / Skip Row */}
          <div className="mt-3 pt-3 border-t border-dashed border-[#D3C7B2] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={history.length === 0}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#D3C7B2] bg-[#FAF6EE] hover:bg-[#F3EBD9] font-mono text-xs font-semibold text-[#1E1B18] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Anterior</span>
            </button>

            <span className="hidden sm:inline font-mono text-[10px] text-[#5C544B]">
              Atalhos: 1–4 · ← / →
            </span>

            <button
              type="button"
              onClick={() => advanceWith(null)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-[#D3C7B2] bg-[#FAF6EE] hover:bg-[#F3EBD9] font-mono text-xs font-semibold text-[#5C544B] hover:text-[#1E1B18] cursor-pointer"
            >
              <span>Pular</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <div className="paper-dossier rounded-sm p-6 text-center">
          <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" aria-hidden="true" />
          <h3
            className="mt-3 text-xl font-bold text-[#1E1B18]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Triagem desta fila concluída!
          </h3>
          <p className="mt-1.5 text-sm text-[#5C544B]">
            Todos os títulos de <strong className="text-[#1E1B18]">{activeCategoryLabel}</strong> já
            foram avaliados nesta passagem.
          </p>

          <div className="mt-5 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5">
            {onNextCategory && nextCategoryLabel && (
              <button
                type="button"
                onClick={onNextCategory}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#1E1B18] text-[#FAF6EE] rounded-sm font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                <span>Próxima: {nextCategoryLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onEmitLaudo}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#A81C1C] text-[#FAF6EE] rounded-sm font-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Emitir Laudo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSkipMarked(false);
                handleRestartQueue();
              }}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#FAF6EE] border border-[#B8AA92] text-[#1E1B18] rounded-sm font-mono text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Revisar fila</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
