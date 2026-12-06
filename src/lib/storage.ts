import type { GameState } from '../types/laudo';

const STORAGE_KEY = 'laudo-gamer:v1';

export interface StoredSession {
  patientName: string;
  selections: Record<string, GameState>;
  subSelections: Record<string, GameState>;
}

const VALID_STATES = new Set<GameState>(['unplayed', 'played', 'beaten', 'completed']);

function sanitizeRecord(input: unknown): Record<string, GameState> {
  const clean: Record<string, GameState> = {};
  if (input && typeof input === 'object') {
    for (const [id, state] of Object.entries(input as Record<string, unknown>)) {
      if (typeof state === 'string' && VALID_STATES.has(state as GameState) && state !== 'unplayed') {
        clean[id] = state as GameState;
      }
    }
  }
  return clean;
}

export function loadSession(): StoredSession {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { patientName: '', selections: {}, subSelections: {} };
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    return {
      patientName: typeof parsed.patientName === 'string' ? parsed.patientName : '',
      selections: sanitizeRecord(parsed.selections),
      subSelections: sanitizeRecord(parsed.subSelections),
    };
  } catch {
    return { patientName: '', selections: {}, subSelections: {} };
  }
}

export function saveSession(session: StoredSession): void {
  try {
    const compact: Record<string, GameState> = {};
    for (const [id, state] of Object.entries(session.selections)) {
      if (state !== 'unplayed') {
        compact[id] = state;
      }
    }
    const compactSubs: Record<string, GameState> = {};
    for (const [id, state] of Object.entries(session.subSelections)) {
      if (state !== 'unplayed') {
        compactSubs[id] = state;
      }
    }
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        patientName: session.patientName,
        selections: compact,
        subSelections: compactSubs,
      }),
    );
  } catch {
    // Ignore quota/storage errors in private mode
  }
}
