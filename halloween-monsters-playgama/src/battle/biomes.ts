// Regioni del viaggio: ogni ondata si svolge in un luogo diverso (come i
// percorsi dei giochi di mostri), con il suo fondale di battaglia.
// Capipalestra e mostri leggendari hanno arene proprie, la Notte Gelida la neve.
import type { Weather } from '../progress';
import type { EncounterKind } from './encounters';

export type Region = 'cimitero' | 'bosco' | 'zucche' | 'palude' | 'cripta' | 'castello';
export type Biome = Region | 'ghiacci' | 'arena' | 'altare';

export const REGIONS: Region[] = ['cimitero', 'bosco', 'zucche', 'palude', 'cripta', 'castello'];

/** Regione di un'ondata: si gira in ordine e poi si ricomincia. */
export function regionForWave(wave: number): Region {
  return REGIONS[(Math.max(1, Math.floor(wave)) - 1) % REGIONS.length];
}

/** Fondale di una lotta. */
export function battleBiome(encounter: EncounterKind, wave: number, weather: Weather): Biome {
  if (encounter === 'gym_leader') return 'arena';
  if (encounter === 'legendary' || encounter === 'mythical') return 'altare';
  if (weather === 'notte_gelida') return 'ghiacci';
  return regionForWave(wave);
}
