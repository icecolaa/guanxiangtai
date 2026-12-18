import { HexagramCore, HexagramDecision, TermCard } from '../types/iching';

// Use eager glob so the workspace compiles seamlessly both during parallel authoring and after all shards land.
const modules = import.meta.glob('./*.json', { eager: true }) as Record<
  string,
  { default?: unknown }
>;

function collectHexagrams(): HexagramCore[] {
  const map = new Map<number, HexagramCore>();
  for (const [path, mod] of Object.entries(modules)) {
    if (!path.includes('hexagrams_')) continue;
    const arr = Array.isArray(mod.default) ? (mod.default as HexagramCore[]) : [];
    for (const item of arr) {
      if (item && typeof item.id === 'number') {
        map.set(item.id, item);
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => a.id - b.id);
}

function collectDecisions(): Record<number, HexagramDecision> {
  const out: Record<number, HexagramDecision> = {};
  for (const [path, mod] of Object.entries(modules)) {
    if (!path.includes('decisions_')) continue;
    const arr = Array.isArray(mod.default) ? (mod.default as HexagramDecision[]) : [];
    for (const item of arr) {
      if (item && typeof item.id === 'number') {
        out[item.id] = item;
      }
    }
  }
  return out;
}

function collectTerms(): TermCard[] {
  for (const [path, mod] of Object.entries(modules)) {
    if (path.endsWith('terms.json') && Array.isArray(mod.default)) {
      return mod.default as TermCard[];
    }
  }
  return [];
}

export const ALL_HEXAGRAMS: HexagramCore[] = collectHexagrams();
export const DECISIONS_MAP: Record<number, HexagramDecision> = collectDecisions();
export const ALL_TERMS: TermCard[] = collectTerms();
