// Bestiario: tutti i mostri del gioco in un ordine fisso (prima le linee
// evolutive degli starter, poi i selvatici, i rari e i boss), con quelli
// visti e catturati salvati nei progressi permanenti.
import type { Monster, PersistentData } from './types';
import {
  starters, wildMonsters, rareMonsters, gymLeaderMonsters, legendaryMonsters, mythicalMonsters,
} from './data/monsters';

/** Dove si incontra il mostro. */
export type DexHabitat = 'starter' | 'wild' | 'rare' | 'gym' | 'legendary' | 'mythical';

export interface DexEntry {
  num: number;
  m: Monster;
  habitat: DexHabitat;
  /** Forma precedente e livello a cui si evolve in questo mostro. */
  from?: { id: string; level: number };
}

const byId = new Map<string, Monster>();
for (const m of [...starters, ...wildMonsters, ...rareMonsters, ...gymLeaderMonsters, ...legendaryMonsters, ...mythicalMonsters]) {
  if (!byId.has(m.id)) byId.set(m.id, m);
}

const evolvesFrom = new Map<string, { id: string; level: number }>();
for (const m of byId.values()) {
  for (const e of m.evolutions ?? []) if (!evolvesFrom.has(e.id)) evolvesFrom.set(e.id, { id: m.id, level: e.level });
}

export const DEX: DexEntry[] = (() => {
  const list: DexEntry[] = [];
  const added = new Set<string>();
  const add = (m: Monster | undefined, habitat: DexHabitat) => {
    if (!m || added.has(m.id)) return;
    added.add(m.id);
    list.push({ num: list.length + 1, m, habitat, from: evolvesFrom.get(m.id) });
  };
  // Linea evolutiva completa: forma base e poi le sue evoluzioni
  const addLine = (m: Monster, habitat: DexHabitat) => {
    let cur: Monster | undefined = m;
    let h = habitat;
    while (cur && !added.has(cur.id)) {
      add(cur, h);
      h = 'wild';
      const next: string | undefined = cur.evolutions?.[0]?.id;
      cur = next ? byId.get(next) : undefined;
    }
  };
  starters.forEach(m => addLine(m, 'starter'));
  wildMonsters.forEach(m => addLine(m, 'wild'));
  rareMonsters.forEach(m => add(m, 'rare'));
  gymLeaderMonsters.forEach(m => add(m, 'gym'));
  legendaryMonsters.forEach(m => add(m, 'legendary'));
  mythicalMonsters.forEach(m => add(m, 'mythical'));
  return list;
})();

export const DEX_TOTAL = DEX.length;
const DEX_IDS = new Set(DEX.map(e => e.m.id));

export function dexMonster(id: string): Monster | undefined {
  return byId.get(id);
}

/** Linea evolutiva del mostro (dalla forma base all'ultima). */
export function evolutionLine(id: string): { id: string; level?: number }[] {
  let base = id;
  const guard = new Set<string>();
  while (evolvesFrom.has(base) && !guard.has(base)) { guard.add(base); base = evolvesFrom.get(base)!.id; }
  const line: { id: string; level?: number }[] = [{ id: base }];
  let cur = byId.get(base);
  while (cur?.evolutions?.[0] && line.length < 5) {
    const e = cur.evolutions[0];
    line.push({ id: e.id, level: e.level });
    cur = byId.get(e.id);
  }
  return line;
}

export function bestiaryCounts(pd: PersistentData): { seen: number; caught: number; total: number } {
  const caught = new Set(pd.dexCaught ?? []);
  const seen = new Set([...(pd.dexSeen ?? []), ...caught]);
  return {
    seen: [...seen].filter(id => DEX_IDS.has(id)).length,
    caught: [...caught].filter(id => DEX_IDS.has(id)).length,
    total: DEX_TOTAL,
  };
}

/**
 * Aggiunge mostri visti o catturati. Restituisce lo stesso oggetto se non cambia
 * nulla (così React non ridisegna e non si salva per niente).
 */
export function withDex(pd: PersistentData, add: { seen?: string[]; caught?: string[] }): PersistentData {
  const seen = new Set(pd.dexSeen ?? []);
  const caught = new Set(pd.dexCaught ?? []);
  let changed = false;
  for (const id of add.caught ?? []) {
    if (!DEX_IDS.has(id)) continue;
    if (!caught.has(id)) { caught.add(id); changed = true; }
    if (!seen.has(id)) { seen.add(id); changed = true; }
  }
  for (const id of add.seen ?? []) {
    if (DEX_IDS.has(id) && !seen.has(id)) { seen.add(id); changed = true; }
  }
  if (!changed) return pd;
  return { ...pd, dexSeen: [...seen], dexCaught: [...caught] };
}

/** Bestiario dei salvataggi creati prima della 2.10: i mostri usati o catturati contano come catturati. */
export function migrateDex(data: any): { dexSeen: string[]; dexCaught: string[] } {
  const okList = (v: any): string[] => (Array.isArray(v) ? v.filter((x: any) => typeof x === 'string' && DEX_IDS.has(x)) : []);
  let caught = okList(data?.dexCaught);
  let seen = okList(data?.dexSeen);
  if (!Array.isArray(data?.dexCaught)) {
    const used = Object.keys(data?.monsterUsage || {}).filter(id => DEX_IDS.has(id));
    if (typeof data?.favoriteMonster === 'string' && DEX_IDS.has(data.favoriteMonster)) used.push(data.favoriteMonster);
    caught = [...new Set(used)];
  }
  seen = [...new Set([...seen, ...caught])];
  return { dexSeen: seen, dexCaught: caught };
}
