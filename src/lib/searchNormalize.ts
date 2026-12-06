const ROMAN_MAP: Record<string, string> = {
  ii: '2',
  iii: '3',
  iv: '4',
  v: '5',
  vi: '6',
  vii: '7',
  viii: '8',
  ix: '9',
  x: '10',
  xi: '11',
  xii: '12',
  xiii: '13',
  xiv: '14',
  xv: '15',
  xvi: '16',
};

const ROMAN_REGEX = /\b(xvi|xv|xiv|xiii|xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii)\b/g;

export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\bgrand theft auto\b/g, 'grand theft auto gta')
    .replace(/\bea\s+sports\s+fc\b/g, 'ea sports fc eafc')
    .replace(ROMAN_REGEX, (match) => ROMAN_MAP[match] ?? match)
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesNormalizedQuery(text: string, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const target = normalizeSearchText(text);
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  return tokens.every((token) => target.includes(token));
}
