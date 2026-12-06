import type { SubEntry, SubEntryKind } from '../types/laudo';
import { SUBENTRIES_PART1 } from './subentries/part1';
import { SUBENTRIES_PART2 } from './subentries/part2';
import { SUBENTRIES_PART3 } from './subentries/part3';

export const SUB_ENTRY_KIND_LABELS: Record<SubEntryKind, string> = {
  original: 'Original',
  sequel: 'Sequência',
  prequel: 'Prequel',
  spinoff: 'Spin-off',
  remake: 'Remake',
};

export const SUB_ENTRIES_BY_GAME: Partial<Record<string, SubEntry[]>> = {
  ...SUBENTRIES_PART1,
  ...SUBENTRIES_PART2,
  ...SUBENTRIES_PART3,
};

export const ALL_SUB_ENTRIES: Array<{ gameId: string; entry: SubEntry }> = [];
export const SUB_ENTRY_MAP = new Map<string, { gameId: string; entry: SubEntry }>();

for (const [gameId, entries] of Object.entries(SUB_ENTRIES_BY_GAME)) {
  if (!entries) continue;
  for (const entry of entries) {
    ALL_SUB_ENTRIES.push({ gameId, entry });
    SUB_ENTRY_MAP.set(entry.id, { gameId, entry });
  }
}
