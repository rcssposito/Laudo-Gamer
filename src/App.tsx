import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { ClinicalHeader } from './components/ClinicalHeader';
import { ExportModal } from './components/ExportModal';
import { LaudoReportView } from './components/LaudoReportView';
import { Toast, type ToastMessage } from './components/Toast';
import { TriageView } from './components/TriageView';
import { GAMES } from './data/games';
import { SUB_ENTRIES_BY_GAME, SUB_ENTRY_MAP } from './data/subentries';
import { evaluateLaudo, formatLaudoAsText } from './engine/diagnosisEngine';
import { loadSession, saveSession } from './lib/storage';
import type { GameState } from './types/laudo';

const CYCLE_ORDER: GameState[] = ['unplayed', 'played', 'beaten', 'completed'];

const STATE_RANK: Record<GameState, number> = {
  unplayed: 0,
  played: 1,
  beaten: 2,
  completed: 3,
};

function maxGameState(a: GameState, b: GameState): GameState {
  return STATE_RANK[a] >= STATE_RANK[b] ? a : b;
}

export function App() {
  const initial = useMemo(() => loadSession(), []);
  const [patientName, setPatientName] = useState<string>(initial.patientName);
  const [selections, setSelections] = useState<Record<string, GameState>>(initial.selections);
  const [subSelections, setSubSelections] = useState<Record<string, GameState>>(
    initial.subSelections,
  );
  const [viewMode, setViewMode] = useState<'triage' | 'report'>('triage');
  const [analyzing, setAnalyzing] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const analyzeTimerRef = useRef<number | null>(null);

  const notify = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => {
    saveSession({ patientName, selections, subSelections });
  }, [patientName, selections, subSelections]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (analyzeTimerRef.current) window.clearTimeout(analyzeTimerRef.current);
    };
  }, []);

  const counts = useMemo(() => {
    let unplayed = 0;
    let played = 0;
    let beaten = 0;
    let completed = 0;
    for (const game of GAMES) {
      const s = selections[game.id] ?? 'unplayed';
      if (s === 'played') played += 1;
      else if (s === 'beaten') beaten += 1;
      else if (s === 'completed') completed += 1;
      else unplayed += 1;
    }
    return { unplayed, played, beaten, completed };
  }, [selections]);

  const totalTouched = counts.played + counts.beaten + counts.completed;

  const totalSubTouched = useMemo(() => {
    let count = 0;
    for (const [subId, state] of Object.entries(subSelections)) {
      if (state !== 'unplayed' && SUB_ENTRY_MAP.has(subId)) {
        count += 1;
      }
    }
    return count;
  }, [subSelections]);

  const laudoResult = useMemo(
    () => evaluateLaudo(selections, patientName, subSelections),
    [selections, patientName, subSelections],
  );

  const clearSubsForGame = useCallback((gameId: string) => {
    const subs = SUB_ENTRIES_BY_GAME[gameId];
    if (!subs || subs.length === 0) return;
    setSubSelections((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const sub of subs) {
        if (sub.id in next) {
          delete next[sub.id];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  const handleSetState = useCallback(
    (gameId: string, state: GameState) => {
      setSelections((prev) => {
        if (state === 'unplayed') {
          if (!(gameId in prev)) return prev;
          const next = { ...prev };
          delete next[gameId];
          return next;
        }
        return { ...prev, [gameId]: state };
      });
      if (state === 'unplayed') {
        clearSubsForGame(gameId);
      }
    },
    [clearSubsForGame],
  );

  const handleCycleState = useCallback(
    (gameId: string) => {
      let becameUnplayed = false;
      setSelections((prev) => {
        const current = prev[gameId] ?? 'unplayed';
        const idx = CYCLE_ORDER.indexOf(current);
        const nextState = CYCLE_ORDER[(idx + 1) % CYCLE_ORDER.length];
        if (nextState === 'unplayed') {
          becameUnplayed = true;
          const next = { ...prev };
          delete next[gameId];
          return next;
        }
        return { ...prev, [gameId]: nextState };
      });
      if (becameUnplayed) {
        clearSubsForGame(gameId);
      }
    },
    [clearSubsForGame],
  );

  const syncParentFromSub = useCallback(
    (
      gameId: string,
      prevSubState: GameState,
      newSubState: GameState,
      nextSubs: Record<string, GameState>,
    ) => {
      setSelections((prevSel) => {
        const currentParent = prevSel[gameId] ?? 'unplayed';
        if (STATE_RANK[newSubState] >= STATE_RANK[prevSubState]) {
          const elevated = maxGameState(currentParent, newSubState);
          if (elevated === currentParent) return prevSel;
          return { ...prevSel, [gameId]: elevated };
        }

        // Sub-entry downgraded or cleared to 'unplayed'
        if (STATE_RANK[currentParent] > STATE_RANK[prevSubState]) {
          return prevSel;
        }

        const gameSubs = SUB_ENTRIES_BY_GAME[gameId] ?? [];
        let maxRemaining: GameState = 'unplayed';
        for (const sub of gameSubs) {
          const s = nextSubs[sub.id] ?? 'unplayed';
          maxRemaining = maxGameState(maxRemaining, s);
        }

        if (maxRemaining === 'unplayed') {
          if (!(gameId in prevSel)) return prevSel;
          const nextSel = { ...prevSel };
          delete nextSel[gameId];
          return nextSel;
        }
        return { ...prevSel, [gameId]: maxRemaining };
      });
    },
    [],
  );

  const handleSetSubState = useCallback(
    (gameId: string, subId: string, state: GameState) => {
      const prevSubState = subSelections[subId] ?? 'unplayed';
      const nextSubs = { ...subSelections };
      if (state === 'unplayed') {
        delete nextSubs[subId];
      } else {
        nextSubs[subId] = state;
      }
      setSubSelections(nextSubs);
      syncParentFromSub(gameId, prevSubState, state, nextSubs);
    },
    [subSelections, syncParentFromSub],
  );

  const handleCycleSubState = useCallback(
    (gameId: string, subId: string) => {
      const prevSubState = subSelections[subId] ?? 'unplayed';
      const idx = CYCLE_ORDER.indexOf(prevSubState);
      const nextState = CYCLE_ORDER[(idx + 1) % CYCLE_ORDER.length];
      handleSetSubState(gameId, subId, nextState);
    },
    [subSelections, handleSetSubState],
  );

  const handleEmitLaudo = useCallback(() => {
    if (totalTouched === 0) {
      notify('Marque pelo menos 1 franquia antes de emitir o laudo.', 'error');
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setViewMode('report');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    setAnalyzing(true);
    if (analyzeTimerRef.current) window.clearTimeout(analyzeTimerRef.current);
    analyzeTimerRef.current = window.setTimeout(() => {
      setAnalyzing(false);
      setViewMode('report');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 480);
  }, [totalTouched, notify]);

  const handleResetAll = useCallback(() => {
    setSelections({});
    setSubSelections({});
    setViewMode('triage');
    notify('Ficha limpa. Prontuário zerado.');
  }, [notify]);

  const handleCopyText = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(formatLaudoAsText(laudoResult));
      notify('Laudo copiado em texto para WhatsApp / Discord!');
    } catch {
      notify('Não foi possível copiar o texto automaticamente.', 'error');
    }
  }, [laudoResult, notify]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <Toast toast={toast} />

      {analyzing && (
        <div
          className="fixed inset-0 z-50 bg-[#1E1B18]/65 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="status"
          aria-live="assertive"
        >
          <div className="paper-dossier rounded-sm px-6 py-5 max-w-sm w-full text-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#A81C1C] mx-auto" />
            <p className="mt-3 font-mono text-xs font-bold uppercase tracking-widest text-[#1E1B18]">
              Cruzando sintomas e carimbando laudo...
            </p>
            <p className="mt-1 text-xs text-[#5C544B]">
              Calculando comorbidades e nível de irresponsabilidade lúdica.
            </p>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-4 sm:pt-7">
        <ClinicalHeader
          patientName={patientName}
          onPatientNameChange={setPatientName}
          totalTouched={totalTouched}
          totalGames={GAMES.length}
          viewMode={viewMode}
          onSwitchView={(mode) => {
            if (mode === 'report') {
              handleEmitLaudo();
            } else {
              setViewMode('triage');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          onResetAll={handleResetAll}
        />

        {viewMode === 'triage' ? (
          <TriageView
            selections={selections}
            subSelections={subSelections}
            counts={counts}
            totalTouched={totalTouched}
            totalSubTouched={totalSubTouched}
            onCycleState={handleCycleState}
            onSetState={handleSetState}
            onCycleSubState={handleCycleSubState}
            onSetSubState={handleSetSubState}
            onEmitLaudo={handleEmitLaudo}
          />
        ) : (
          <LaudoReportView
            result={laudoResult}
            onBackToTriage={() => {
              setViewMode('triage');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenExportModal={() => setExportOpen(true)}
            onCopyText={handleCopyText}
          />
        )}
      </main>

      <ExportModal
        open={exportOpen}
        result={laudoResult}
        onClose={() => setExportOpen(false)}
        onNotify={notify}
      />
    </div>
  );
}

export default App;
