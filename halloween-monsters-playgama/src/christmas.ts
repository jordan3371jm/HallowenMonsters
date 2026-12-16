// Evento stagionale "Natale Stregato": dal 1° dicembre al 10 gennaio (Befana il 6).
// Il mondo di Halloween Monsters si copre di neve: la Befana, strega buona,
// porta dolcetti (o carbone), Krampus ruba ai viandanti e i mostri selvatici
// compaiono addobbati con palline e ghirlande.
//
// Cosa cambia durante l'evento:
// - Meteo "Notte Gelida" (mosse Ghiaccio +20%) più frequente.
// - Mostri addobbati: più dolcetti e monete se sconfitti, segno 🎄 se catturati.
// - Più mostri di tipo Ghiaccio tra i selvatici.
// - Eventi della mappa natalizi (calza della Befana, albero stregato, Krampus...).
// - Calendario dell'Avvento Maledetto: un regalo di Monete Maledette al giorno,
//   più ricco la Vigilia, a Natale, a Capodanno e all'Epifania.
//
// Per provarlo fuori stagione: ?natale=1 nell'indirizzo (?natale=0 lo spegne).

/** Chiave di un giorno (data locale), es. "2026-12-24". */
export function dayKey(d: Date = new Date()): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

function urlOverride(): boolean | null {
  try {
    const forced = (globalThis as any).__HM_XMAS;
    if (typeof forced === 'boolean') return forced;
    const q = new URLSearchParams(globalThis.location?.search || '').get('natale');
    if (q === '1' || q === 'true') return true;
    if (q === '0' || q === 'false') return false;
  } catch {
    /* fuori dal browser (simulatore) */
  }
  return null;
}

/** Ultimo giorno dell'evento a gennaio (compreso). */
export const XMAS_LAST_JAN_DAY = 10;

/** L'evento è attivo dal 1° dicembre al 10 gennaio compreso. */
export function isChristmasSeason(d: Date = new Date()): boolean {
  const m = d.getMonth();
  const day = d.getDate();
  return m === 11 || (m === 0 && day <= XMAS_LAST_JAN_DAY);
}

export function isChristmasActive(d: Date = new Date()): boolean {
  const o = urlOverride();
  return o ?? isChristmasSeason(d);
}

/** Anno dell'edizione dell'evento (quella del 2026 va fino al 10 gennaio 2027). */
export function christmasEdition(d: Date = new Date()): number {
  return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear();
}

// ------------------------------------------------------------
// Calendario dell'Avvento Maledetto
// ------------------------------------------------------------
export type GiftDay = 'normal' | 'eve' | 'christmas' | 'new_year' | 'befana';

export function giftDayOf(d: Date = new Date()): GiftDay {
  const m = d.getMonth();
  const day = d.getDate();
  if (m === 11 && day === 24) return 'eve';
  if (m === 11 && day === 25) return 'christmas';
  if ((m === 11 && day === 31) || (m === 0 && day === 1)) return 'new_year';
  if (m === 0 && day === 6) return 'befana';
  return 'normal';
}

/**
 * Monete del regalo di oggi. I giorni normali crescono con i regali già aperti
 * in questa edizione (premia chi torna ogni giorno), i giorni di festa valgono di più.
 */
export function giftReward(d: Date, openedThisEdition: number): number {
  switch (giftDayOf(d)) {
    case 'eve': return 200;
    case 'christmas': return 300;
    case 'new_year': return 150;
    case 'befana': return 250;
    default: return 40 + Math.min(10, openedThisEdition) * 5;
  }
}

/** Regali già aperti nell'edizione in corso (le chiavi sono date "AAAA-MM-GG"). */
export function giftsOpenedThisEdition(opened: string[], d: Date = new Date()): number {
  const ed = christmasEdition(d);
  return opened.filter(k => {
    const [y, mo] = k.split('-').map(Number);
    return (mo === 12 && y === ed) || (mo === 1 && y === ed + 1);
  }).length;
}

export function canOpenGiftToday(opened: string[] | undefined, d: Date = new Date()): boolean {
  return isChristmasActive(d) && !(opened || []).includes(dayKey(d));
}

/** Giorni che mancano a Natale (0 il giorno di Natale, negativo dopo). */
export function daysToChristmas(d: Date = new Date()): number {
  const ed = christmasEdition(d);
  const xmas = new Date(ed, 11, 25);
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((xmas.getTime() - today.getTime()) / 86400000);
}

// ------------------------------------------------------------
// Battaglie
// ------------------------------------------------------------
/** Probabilità che un nemico non boss compaia addobbato. */
export const FESTIVE_CHANCE = 0.22;
/** Probabilità che un selvatico venga dal gruppo dei mostri di tipo Ghiaccio. */
export const ICE_WILD_CHANCE = 0.25;
/** Premi in più per una lotta con almeno un mostro addobbato. */
export const FESTIVE_CANDY_MULT = 1.5;
export const FESTIVE_COIN_BONUS = 20;

/** Meteo durante l'evento: la Notte Gelida prende il posto di parte delle notti normali. */
export const FROZEN_NIGHT_CHANCE = 0.25;
