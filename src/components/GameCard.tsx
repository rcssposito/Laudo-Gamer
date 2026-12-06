import { memo, useEffect, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { SUB_ENTRY_KIND_LABELS } from '../data/subentries';
import { matchesNormalizedQuery, normalizeSearchText } from '../lib/searchNormalize';
import type { GameEntry, GameState, SubEntry, SubEntryKind } from '../types/laudo';

interface GameCardProps {
  game: GameEntry;
  state: GameState;
  subEntries?: SubEntry[];
  subSelections?: Record<string, GameState>;
  forceExpanded?: boolean;
  expandAll?: boolean;
  searchQuery?: string;
  onCycleState: (gameId: string) => void;
  onSetState: (gameId: string, state: GameState) => void;
  onCycleSubState?: (gameId: string, subId: string) => void;
  onSetSubState?: (gameId: string, subId: string, state: GameState) => void;
}

const STATE_STYLES: Record<
  GameState,
  {
    card: string;
    strip: string;
    badge: string;
    label: string;
    shortBadge: string;
  }
> = {
  unplayed: {
    card: 'bg-[#FAF6EE] border-[#D3C7B2] hover:border-[#9E8F77]',
    strip: 'bg-[#D3C7B2]',
    badge: 'bg-[#EFE8D8] text-[#5C544B] border-[#D3C7B2]',
    label: 'Nunca joguei',
    shortBadge: '⬜',
  },
  played: {
    card: 'bg-[#FEF9E7] border-[#D97706] shadow-xs',
    strip: 'bg-[#D97706]',
    badge: 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]',
    label: 'Joguei',
    shortBadge: '🟨 Joguei',
  },
  beaten: {
    card: 'bg-[#F0FDF4] border-[#16A34A] shadow-xs',
    strip: 'bg-[#16A34A]',
    badge: 'bg-[#DCFCE7] text-[#166534] border-[#22C55E]',
    label: 'Zerei',
    shortBadge: '🟩 Zerei',
  },
  completed: {
    card: 'bg-[#FAF5FF] border-[#9333EA] shadow-xs',
    strip: 'bg-[#9333EA]',
    badge: 'bg-[#F3E8FF] text-[#6B21A8] border-[#A855F7]',
    label: '100%',
    shortBadge: '🟪 100%',
  },
};

const SUB_STATE_BG: Record<GameState, string> = {
  unplayed: 'bg-[#FAF6EE]/80 border-[#E0D6C3]',
  played: 'bg-[#FEF3C7]/75 border-[#F59E0B]',
  beaten: 'bg-[#DCFCE7]/80 border-[#22C55E]',
  completed: 'bg-[#F3E8FF]/80 border-[#A855F7]',
};

const KIND_BADGE_STYLES: Record<SubEntryKind, string> = {
  original: 'bg-[#EFE8D8] text-[#5C544B] border-[#D3C7B2]',
  sequel: 'bg-[#E8EEF5] text-[#1E3A5F] border-[#B8C7DB]',
  prequel: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
  spinoff: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
  remake: 'bg-[#EDE9FE] text-[#5B21B6] border-[#C4B5FD]',
};

const QUICK_BUTTONS: Array<{
  target: Exclude<GameState, 'unplayed'>;
  short: string;
  title: string;
  activeClass: string;
}> = [
  {
    target: 'played',
    short: 'J',
    title: 'Marcar como Joguei',
    activeClass: 'bg-[#D97706] text-white border-[#B45309]',
  },
  {
    target: 'beaten',
    short: 'Z',
    title: 'Marcar como Zerei',
    activeClass: 'bg-[#16A34A] text-white border-[#15803D]',
  },
  {
    target: 'completed',
    short: '100%',
    title: 'Marcar como Platinei / 100%',
    activeClass: 'bg-[#9333EA] text-white border-[#7E22CE]',
  },
];

export const GameCard = memo(function GameCard({
  game,
  state,
  subEntries,
  subSelections,
  forceExpanded = false,
  expandAll = false,
  searchQuery = '',
  onCycleState,
  onSetState,
  onCycleSubState,
  onSetSubState,
}: GameCardProps) {
  const [localExpanded, setLocalExpanded] = useState<boolean | null>(null);
  const style = STATE_STYLES[state];

  useEffect(() => {
    setLocalExpanded(null);
  }, [expandAll]);

  const hasSubs = Boolean(subEntries && subEntries.length > 0);
  const isExpanded = hasSubs && (forceExpanded || (localExpanded ?? expandAll));

  const totalSubs = subEntries?.length ?? 0;
  let playedSubCount = 0;
  let beatenSubCount = 0;
  let completedSubCount = 0;
  if (subEntries && subSelections) {
    for (const sub of subEntries) {
      const s = subSelections[sub.id];
      if (s === 'played') playedSubCount += 1;
      else if (s === 'beaten') beatenSubCount += 1;
      else if (s === 'completed') completedSubCount += 1;
    }
  }
  const markedSubCount = playedSubCount + beatenSubCount + completedSubCount;
  const finishedSubCount = beatenSubCount + completedSubCount;
  const finishedPct = totalSubs > 0 ? Math.round((finishedSubCount / totalSubs) * 100) : 0;
  const completedPct = totalSubs > 0 ? (completedSubCount / totalSubs) * 100 : 0;
  const beatenPct = totalSubs > 0 ? (beatenSubCount / totalSubs) * 100 : 0;
  const playedPct = totalSubs > 0 ? (playedSubCount / totalSubs) * 100 : 0;

  const normalizedQuery = normalizeSearchText(searchQuery);

  const handleMainCycle = () => {
    onCycleState(game.id);
    if (hasSubs) {
      setLocalExpanded(state !== 'completed');
    }
  };

  return (
    <div
      className={`group relative rounded-sm border transition-all duration-150 overflow-hidden flex flex-col justify-between ${style.card}`}
    >
      {/* Left status strip */}
      <div className={`absolute inset-y-0 left-0 w-1 ${style.strip}`} aria-hidden="true" />

      {/* Main clickable area to cycle state */}
      <button
        type="button"
        onClick={handleMainCycle}
        aria-label={`${game.name} (${game.year}) — Estado atual: ${style.label}. Clique para alternar.`}
        className="w-full text-left pl-3.5 pr-3 pt-2.5 pb-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A81C1C]"
      >
        <div className="flex items-start justify-between gap-2">
          <span className="font-semibold text-sm text-[#1E1B18] leading-snug">
            {game.name}
          </span>
          <span className="font-mono text-[11px] text-[#5C544B] shrink-0 pt-0.5">
            {game.year}
          </span>
        </div>
      </button>

      {/* Bottom status + 1-click direct selector */}
      <div className="pl-3.5 pr-2.5 pb-2.5 pt-1 flex items-center justify-between gap-1.5 border-t border-black/5">
        <span
          className={`inline-flex items-center px-1.5 py-0.5 rounded-sm border font-mono text-[10px] font-semibold ${style.badge}`}
        >
          {style.shortBadge}
        </span>

        <div className="flex items-center gap-1" role="group" aria-label={`Definir estado de ${game.name}`}>
          {QUICK_BUTTONS.map((btn) => {
            const isActive = state === btn.target;
            return (
              <button
                key={btn.target}
                type="button"
                title={isActive ? 'Clique para desmarcar' : btn.title}
                aria-pressed={isActive}
                onClick={(e) => {
                  e.stopPropagation();
                  onSetState(game.id, isActive ? 'unplayed' : btn.target);
                  if (hasSubs) {
                    setLocalExpanded(!isActive);
                  }
                }}
                className={`min-h-[36px] min-w-[36px] sm:min-h-[30px] sm:min-w-[30px] px-1.5 rounded-sm border font-mono text-[10px] font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A81C1C] ${
                  isActive
                    ? btn.activeClass
                    : 'bg-white/75 text-[#5C544B] border-[#D3C7B2] hover:bg-white hover:text-[#1E1B18]'
                }`}
              >
                {btn.short}
              </button>
            );
          })}
        </div>
      </div>

      {/* Expandable Sequels / Prequels Strip */}
      {hasSubs && subEntries && (
        <>
          <div className="pl-1 border-t border-[#E0D6C3]">
            <div
              role="progressbar"
              aria-valuenow={finishedPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progresso de conclusão em ${game.name}: ${finishedSubCount} de ${totalSubs} zerados (${finishedPct}%)`}
              title={`${finishedSubCount}/${totalSubs} zerados (${completedSubCount} em 100%, ${beatenSubCount} zerados, ${playedSubCount} só jogados)`}
              className="h-1 w-full bg-[#E5DCCB]/80 flex overflow-hidden"
            >
              <div
                className="h-full bg-[#9333EA] transition-[width] duration-200"
                style={{ width: `${completedPct}%` }}
              />
              <div
                className="h-full bg-[#16A34A] transition-[width] duration-200"
                style={{ width: `${beatenPct}%` }}
              />
              <div
                className="h-full bg-[#D97706]/65 transition-[width] duration-200"
                style={{ width: `${playedPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLocalExpanded((prev) => !(prev ?? expandAll))}
            aria-expanded={isExpanded}
            className="w-full pl-3.5 pr-2.5 py-1.5 border-t border-black/5 bg-[#F3EBD9]/65 hover:bg-[#EDE3D0] flex items-center justify-between gap-2 font-mono text-[10px] font-semibold text-[#5C544B] hover:text-[#1E1B18] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A81C1C]"
          >
            <span className="inline-flex items-center gap-1">
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#A81C1C]" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#A81C1C]" aria-hidden="true" />
              )}
              <span>
                {isExpanded
                  ? `Ocultar títulos (${markedSubCount}/${totalSubs})`
                  : markedSubCount > 0
                    ? `${markedSubCount}/${totalSubs} títulos`
                    : `+${totalSubs} títulos da saga`}
              </span>
            </span>

            {markedSubCount > 0 && (
              <span
                className={`shrink-0 ${
                  completedSubCount === totalSubs
                    ? 'text-[#6B21A8] font-bold'
                    : finishedSubCount > 0
                      ? 'text-[#166534] font-bold'
                      : 'text-[#92400E]'
                }`}
              >
                {completedSubCount === totalSubs ? '100% platinado' : `${finishedPct}% zerado`}
              </span>
            )}
          </button>

          {isExpanded && (
            <div className="pl-3 pr-2 py-2 bg-[#F6EFE2] border-t border-[#D3C7B2] space-y-1.5 max-h-72 overflow-y-auto">
              {subEntries.map((sub) => {
                const subState = subSelections?.[sub.id] ?? 'unplayed';
                const kindLabel = SUB_ENTRY_KIND_LABELS[sub.kind];
                const matchesSearch =
                  normalizedQuery.length > 0 &&
                  matchesNormalizedQuery(
                    `${game.name} ${sub.name} ${sub.year} ${kindLabel}`,
                    normalizedQuery,
                  );

                return (
                  <div
                    key={sub.id}
                    className={`rounded-sm border px-2 py-1.5 transition-colors ${
                      SUB_STATE_BG[subState]
                    } ${matchesSearch ? 'ring-1 ring-[#A81C1C]' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => onCycleSubState?.(game.id, sub.id)}
                        className="text-left flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#A81C1C]"
                      >
                        <div className="text-xs font-semibold text-[#1E1B18] leading-snug">
                          {sub.name}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-[#5C544B]">
                          <span>{sub.year}</span>
                          <span
                            className={`px-1 py-0 rounded-sm border text-[9px] font-bold uppercase ${
                              KIND_BADGE_STYLES[sub.kind]
                            }`}
                          >
                            {kindLabel}
                          </span>
                        </div>
                      </button>

                      <div
                        className="flex items-center gap-1 shrink-0 pt-0.5"
                        role="group"
                        aria-label={`Estado de ${sub.name}`}
                      >
                        {QUICK_BUTTONS.map((btn) => {
                          const isActive = subState === btn.target;
                          return (
                            <button
                              key={btn.target}
                              type="button"
                              title={isActive ? 'Desmarcar' : btn.title}
                              aria-pressed={isActive}
                              onClick={() =>
                                onSetSubState?.(
                                  game.id,
                                  sub.id,
                                  isActive ? 'unplayed' : btn.target,
                                )
                              }
                              className={`min-h-[32px] min-w-[32px] sm:min-h-[26px] sm:min-w-[26px] px-1 rounded-sm border font-mono text-[9px] font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#A81C1C] ${
                                isActive
                                  ? btn.activeClass
                                  : 'bg-white/85 text-[#5C544B] border-[#D3C7B2] hover:bg-white hover:text-[#1E1B18]'
                              }`}
                            >
                              {btn.short}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
});
