// Disegni dei fondali di battaglia, in SVG generato una volta per bioma.
// Ogni piano di profondità è una striscia che si ripete in orizzontale
// (si adatta a qualunque larghezza senza deformarsi); i punti di riferimento
// (chiesa, castello, mulino...) sono disegni singoli. I piani lontani hanno
// colori vicini al cielo (foschia), quelli vicini sono più scuri.
import type { Biome } from './biomes';

type Rand = () => number;
function rng(seed: number): Rand {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const f = (n: number) => Math.round(n * 10) / 10;

function doc(w: number, h: number, body: string, defs = ''): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
}
const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** Colline senza giunture: curva periodica che ricomincia uguale a ogni ripetizione. */
function hills(w: number, h: number, base: number, amp: number, n: number, r: Rand): string {
  const step = w / n;
  const ys = Array.from({ length: n }, () => base - amp * (0.2 + 0.8 * r()));
  const P = (i: number) => ({ x: i * step, y: ys[((i % n) + n) % n] });
  const mid = (i: number) => ({ x: (P(i).x + P(i + 1).x) / 2, y: (P(i).y + P(i + 1).y) / 2 });
  const s = mid(-1);
  let d = `M${f(s.x)} ${h}L${f(s.x)} ${f(s.y)}`;
  for (let i = 0; i <= n; i++) {
    const c = P(i);
    const e = mid(i);
    d += `Q${f(c.x)} ${f(c.y)} ${f(e.x)} ${f(e.y)}`;
  }
  d += `L${f(mid(n).x)} ${h}Z`;
  return d;
}

/** Montagne a punte (stessa idea, ma con segmenti dritti). */
function peaks(w: number, h: number, base: number, amp: number, n: number, r: Rand): string {
  const step = w / n;
  const ys = Array.from({ length: n }, (_, i) => base - amp * (i % 2 ? 0.25 + 0.3 * r() : 0.6 + 0.4 * r()));
  let d = `M0 ${h}L0 ${f(ys[0])}`;
  for (let i = 1; i < n; i++) d += `L${f(i * step + (r() - 0.5) * step * 0.3)} ${f(ys[i])}`;
  d += `L${w} ${f(ys[0])}L${w} ${h}Z`;
  return d;
}

function pine(x: number, base: number, h: number, w: number): string {
  const y = (k: number) => f(base - h * k);
  const X = (k: number) => f(x + w * k);
  return `M${X(0)} ${y(1)}L${X(0.2)} ${y(0.7)}L${X(0.1)} ${y(0.7)}L${X(0.34)} ${y(0.42)}L${X(0.18)} ${y(0.42)}L${X(0.48)} ${y(0.1)}L${X(0.07)} ${y(0.1)}L${X(0.07)} ${y(-0.05)}L${X(-0.07)} ${y(-0.05)}L${X(-0.07)} ${y(0.1)}L${X(-0.48)} ${y(0.1)}L${X(-0.18)} ${y(0.42)}L${X(-0.34)} ${y(0.42)}L${X(-0.1)} ${y(0.7)}L${X(-0.2)} ${y(0.7)}Z`;
}

/** Fila di abeti (con la neve: abete bianco sotto, scuro sopra spostato in basso). */
function pineRow(w: number, base: number, hMin: number, hMax: number, gap: number, r: Rand, color: string, snow?: string): string {
  let dark = '';
  let white = '';
  for (let x = gap * 0.5; x < w; x += gap * (0.7 + r() * 0.6)) {
    const h = hMin + (hMax - hMin) * r();
    const pw = h * (0.42 + r() * 0.12);
    // Alberi a cavallo del bordo: ripetuti dall'altra parte per non avere giunture
    for (const dx of [0, -w, w]) {
      if (x + dx + pw < 0 || x + dx - pw > w) continue;
      dark += pine(x + dx, base + (snow ? h * 0.05 : 0), h, pw);
      if (snow) white += pine(x + dx, base, h, pw);
    }
  }
  return (snow ? `<path d="${white}" fill="${snow}"/>` : '') + `<path d="${dark}" fill="${color}"/>`;
}

/** Albero spoglio: tronco affusolato e rami che si dividono. */
function deadTree(x: number, base: number, h: number, r: Rand, color: string, droop?: string): string {
  let s = '';
  const lean = (r() - 0.5) * h * 0.18;
  const tx = x + lean;
  const ty = base - h;
  s += `<path d="M${f(x - h * 0.07)} ${f(base)}Q${f(x + lean * 0.3)} ${f(base - h * 0.5)} ${f(tx - h * 0.012)} ${f(ty)}L${f(tx + h * 0.012)} ${f(ty)}Q${f(x + lean * 0.3 + h * 0.035)} ${f(base - h * 0.5)} ${f(x + h * 0.07)} ${f(base)}Z" fill="${color}"/>`;
  let strokes = '';
  let moss = '';
  const branch = (px: number, py: number, ang: number, len: number, wd: number, depth: number) => {
    const ex = px + Math.cos(ang) * len;
    const ey = py + Math.sin(ang) * len;
    const cx = (px + ex) / 2 + Math.cos(ang + 1.2) * len * 0.15;
    const cy = (py + ey) / 2 + Math.sin(ang + 1.2) * len * 0.15;
    strokes += `<path d="M${f(px)} ${f(py)}Q${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)}" stroke-width="${f(Math.max(0.8, wd))}"/>`;
    if (droop && depth <= 1 && r() < 0.7) moss += `M${f(ex)} ${f(ey)}q${f(-2 + r() * 4)} ${f(len * 0.4)} ${f(-1 + r() * 2)} ${f(len * (0.5 + r() * 0.5))}`;
    if (depth > 0) {
      branch(ex, ey, ang - 0.45 - r() * 0.35, len * 0.62, wd * 0.6, depth - 1);
      branch(ex, ey, ang + 0.35 + r() * 0.35, len * 0.55, wd * 0.6, depth - 1);
    }
  };
  for (let i = 0; i < 4; i++) {
    const t = 0.42 + i * 0.15;
    const side = i % 2 ? 1 : -1;
    branch(x + lean * t, base - h * t, -Math.PI / 2 + side * (0.55 + r() * 0.5), h * (0.3 - i * 0.045), h * 0.04, 2);
  }
  branch(tx, ty, -Math.PI / 2 + (r() - 0.5) * 0.6, h * 0.16, h * 0.025, 1);
  s += `<g stroke="${color}" fill="none" stroke-linecap="round">${strokes}</g>`;
  if (moss) s += `<path d="${moss}" stroke="${droop}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/>`;
  return s;
}

function tomb(x: number, base: number, w: number, h: number, kind: number, tilt: number): string {
  let d: string;
  if (kind === 0) d = `M${f(x - w / 2)} ${f(base)}V${f(base - h + w / 2)}A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w / 2)} ${f(base - h + w / 2)}V${f(base)}Z`;
  else if (kind === 1) {
    const t = w * 0.3;
    d = `M${f(x - t / 2)} ${f(base)}V${f(base - h * 0.68)}H${f(x - w / 2)}V${f(base - h * 0.68 - t)}H${f(x - t / 2)}V${f(base - h)}H${f(x + t / 2)}V${f(base - h * 0.68 - t)}H${f(x + w / 2)}V${f(base - h * 0.68)}H${f(x + t / 2)}V${f(base)}Z`;
  } else if (kind === 2) d = `M${f(x - w * 0.35)} ${f(base)}L${f(x - w * 0.24)} ${f(base - h * 0.86)}L${f(x)} ${f(base - h)}L${f(x + w * 0.24)} ${f(base - h * 0.86)}L${f(x + w * 0.35)} ${f(base)}Z`;
  else d = `M${f(x - w / 2)} ${f(base)}V${f(base - h * 0.9)}Q${f(x)} ${f(base - h * 1.12)} ${f(x + w / 2)} ${f(base - h * 0.9)}V${f(base)}Z`;
  return `<path d="${d}" transform="rotate(${f(tilt)} ${f(x)} ${f(base)})"/>`;
}

function fence(x0: number, x1: number, base: number, h: number): string {
  let d = '';
  for (let x = x0; x <= x1; x += h * 0.3) d += `M${f(x - 1)} ${f(base)}V${f(base - h)}l1 ${f(-h * 0.14)}l1 ${f(h * 0.14)}V${f(base)}Z`;
  d += `M${f(x0)} ${f(base - h * 0.78)}H${f(x1)}v2H${f(x0)}ZM${f(x0)} ${f(base - h * 0.3)}H${f(x1)}v2H${f(x0)}Z`;
  return `<path d="${d}"/>`;
}

/** Ciuffi d'erba, sassi, zucchette... sparsi su una striscia trasparente. */
function scatter(w: number, h: number, n: number, r: Rand, draw: (x: number, y: number, s: number, r: Rand) => string): string {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = (i + 0.15 + r() * 0.7) * (w / n);
    const y = h * (0.35 + r() * 0.6);
    s += draw(x, y, 0.75 + r() * 0.5, r);
  }
  return s;
}
// Ciuffo d'erba: fili pieni (dietro scuri, davanti chiari). Niente tratti sottili, che da lontano sembrano pioggia.
const tuft = (c: string, hi: string) => (x: number, y: number, s: number) => {
  const blade = (bx: number, h: number, lean: number, col: string) =>
    `<path d="M${f(x + (bx - 2.4) * s)} ${f(y)}Q${f(x + (bx + lean * 0.3) * s)} ${f(y - h * 0.55 * s)} ${f(x + (bx + lean) * s)} ${f(y - h * s)}Q${f(x + (bx + lean * 0.3 + 1.2) * s)} ${f(y - h * 0.45 * s)} ${f(x + (bx + 2.4) * s)} ${f(y)}Z" fill="${col}"/>`;
  return blade(-6, 11, -5, c) + blade(5, 12, 5, c) + blade(0, 17, 1, c) + blade(-2.5, 9, -3, hi) + blade(3, 10, 3, hi);
};
const pebble = (c: string, hi: string) => (x: number, y: number, s: number) =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(6 * s)}" ry="${f(3 * s)}" fill="${c}"/><ellipse cx="${f(x - 1.5 * s)}" cy="${f(y - 1 * s)}" rx="${f(3 * s)}" ry="${f(1.2 * s)}" fill="${hi}"/>`;

// ------------------------------------------------------------
// Punti di riferimento (disegni singoli, viewBox proprio)
// ------------------------------------------------------------
const LIT = '#ffd27a';
function church(c: string): string {
  return doc(140, 150, `<g fill="${c}">
    <path d="M10 150V84L46 58L82 84V150Z"/><path d="M52 150V58H88V150Z"/><path d="M50 60L70 6L90 60Z"/>
    <path d="M69 0h2v12h-2zM64.5 4h11v2h-11z"/><path d="M88 150V96L112 80L136 96V150Z"/>
  </g>
  <path d="M64 78a6 6 0 0 1 12 0v14H64z" fill="${LIT}" opacity=".9"/>
  <circle cx="46" cy="94" r="5" fill="${LIT}" opacity=".55"/>
  <path d="M106 106h8v12h-8z" fill="${LIT}" opacity=".7"/>`);
}
function castle(c: string): string {
  const tower = (x: number, w: number, top: number) =>
    `<path d="M${x} 170V${top}H${x + w}V170Z"/><path d="M${x - 4} ${top + 2}L${x + w / 2} ${top - w * 1.25}L${x + w + 4} ${top + 2}Z"/>`;
  const win = (x: number, y: number) => `<path d="M${x} ${y}a3 3 0 0 1 6 0v8h-6z"/>`;
  return doc(260, 170, `<g fill="${c}">
    <path d="M30 170V92h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v-8h8v8h10v78z"/>
    ${tower(20, 26, 70)}${tower(78, 32, 40)}${tower(150, 34, 28)}${tower(214, 24, 76)}
    <path d="M118 170V74h30v96z"/>
  </g>
  <g fill="${LIT}" opacity=".9">${win(89, 60)}${win(162, 46)}${win(172, 76)}${win(30, 92)}${win(124, 96)}${win(138, 96)}${win(222, 100)}</g>`);
}
function farm(c: string): string {
  return doc(240, 130, `<g fill="${c}">
    <path d="M14 130V76L30 54H70L86 76V130Z"/><path d="M80 130V96h40v34z"/>
    <path d="M166 130l8-74h10l8 74z"/><circle cx="179" cy="52" r="6"/>
    <g stroke="${c}" stroke-width="5" stroke-linecap="round"><path d="M179 52L150 26M179 52l29-26M179 52l29 26M179 52l-29 26"/></g>
    <g stroke="${c}" stroke-width="2"><path d="M150 26l-4 8 10 4M208 26l8 4-4 10M208 78l4-8-10-4M150 78l-8-4 4-10"/></g>
    <path d="M206 130v-40h4v12l10-4v4l-10 4v24z"/>
  </g>
  <path d="M42 92h16v14H42z" fill="${LIT}" opacity=".85"/><path d="M48 92v14M42 99h16" stroke="${c}" stroke-width="1.5"/>`);
}
function scarecrow(c: string): string {
  return doc(80, 120, `<g fill="${c}">
    <path d="M38 120V20h4v100z"/><path d="M6 44h68v5H6z"/>
    <path d="M26 46h28l4 34H22z"/><circle cx="40" cy="22" r="10"/>
    <path d="M22 16h36l-6-4h-6l-4-10h-4l-4 10h-6z"/>
    <path d="M6 44l-5 8 6-2-2 7 5-6 1 6 2-8zM74 44l5 8-6-2 2 7-5-6-1 6-2-8z"/>
  </g>
  <circle cx="36" cy="21" r="1.6" fill="#ff9a3c"/><circle cx="44" cy="21" r="1.6" fill="#ff9a3c"/>`);
}
function temple(c: string, glow: string): string {
  const col = (x: number, h: number, broken: boolean) =>
    `<path d="M${x} 150V${150 - h}${broken ? `l4 -6 3 5 4 -8 3 9` : 'h14'}V150Z"/><path d="M${x - 3} 150h20v-6h-20z"/>${broken ? '' : `<path d="M${x - 3} ${150 - h}h20v-6h-20z"/>`}`;
  return doc(260, 150, `<g fill="${c}">
    ${col(20, 96, false)}${col(54, 62, true)}${col(196, 104, false)}${col(228, 70, true)}
    <path d="M96 150v-22h68v22z"/><path d="M88 130h84v-8H88z"/>
    <path d="M14 44h196v-10L112 14 14 34z" transform="rotate(4 112 30)" opacity=".9"/>
  </g>
  <path d="M104 126h52" stroke="${glow}" stroke-width="2" opacity=".9"/>
  <circle cx="130" cy="112" r="9" fill="${glow}" opacity=".65"/>`);
}
function roseWindow(): string {
  let spokes = '';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    spokes += `M60 60L${f(60 + Math.cos(a) * 46)} ${f(60 + Math.sin(a) * 46)}`;
  }
  let petals = '';
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * Math.PI * 2;
    petals += `<circle cx="${f(60 + Math.cos(a) * 34)}" cy="${f(60 + Math.sin(a) * 34)}" r="7" fill="${i % 2 ? '#c084fc' : '#fb923c'}" opacity=".75"/>`;
  }
  return doc(120, 120, `<defs><radialGradient id="g"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f59e0b"/><stop offset="1" stop-color="#7c2d12"/></radialGradient></defs>
    <circle cx="60" cy="60" r="56" fill="#2a0e1e"/><circle cx="60" cy="60" r="48" fill="url(#g)" opacity=".9"/>${petals}
    <path d="${spokes}" stroke="#2a0e1e" stroke-width="3"/><circle cx="60" cy="60" r="48" fill="none" stroke="#2a0e1e" stroke-width="4"/>
    <circle cx="60" cy="60" r="13" fill="#2a0e1e"/><path d="M53 58l4-4 2 5zM67 58l-4-4-2 5zM53 64q7 5 14 0l-2 3-2-1-1 2-2-2-2 1z" fill="#ffb347"/>`);
}

// ------------------------------------------------------------
// Primo piano agli angoli (disegnato per l'angolo sinistro, a destra si specchia)
// ------------------------------------------------------------
function foreGrass(c: string, extra = ''): string {
  return doc(240, 140, `<g fill="${c}">
    <path d="M0 140V70q14 10 20 40q2-40 16-60q-4 30 4 64q6-34 22-46q-12 26-6 48q8-20 22-26q-10 18-8 38q10-14 24-16q-14 14-14 28h40q-4-10 2-24q8 12 10 24h60V140z"/>
  </g>${extra}`);
}
const FORE: Partial<Record<Biome, (c: string) => string>> = {
  cimitero: c => foreGrass(c, `<g fill="${c}"><path d="M86 140V96a18 18 0 0 1 36 0v44z" transform="rotate(-8 104 140)"/></g>`),
  bosco: c => foreGrass(c, `<path d="M140 140v-16q-2-10 10-12 14-2 18 8 2 6-6 8v12z" fill="${c}"/><ellipse cx="154" cy="112" rx="15" ry="7" fill="#5eead4" opacity=".55"/><circle cx="148" cy="110" r="2" fill="#ccfbf1"/><circle cx="159" cy="111" r="1.6" fill="#ccfbf1"/>`),
  zucche: c => doc(240, 140, `<g fill="${c}"><path d="M0 140V60l8 30 6-40 6 44 8-30 4 40 8-24 2 60z"/></g>
    <path d="M70 140q-36 0-36-26 0-24 30-26 4-8 12-10l2 6q-4 2-6 6 30 4 30 28 0 22-32 22z" fill="#c2410c"/>
    <path d="M70 140q-36 0-36-26 0-24 30-26" fill="none" stroke="#7c2d12" stroke-width="2"/>
    <path d="M52 108l7-6 3 8zM88 108l-7-6-3 8zM52 122q18 10 36 0l-4 7-5-3-4 5-5-5-4 4-4-4z" fill="#ffd166"/>`),
  palude: c => doc(240, 140, `<g fill="none" stroke="${c}" stroke-linecap="round"><path d="M20 140q4-60-6-110M36 140q-2-50 10-96M52 140q2-40-8-80M70 140q6-30 22-54" stroke-width="4"/></g>
    <g fill="${c}"><ellipse cx="14" cy="34" rx="4" ry="11"/><ellipse cx="46" cy="48" rx="4" ry="11"/><path d="M0 140v-14h120v14z"/></g>`),
  cripta: c => doc(240, 140, `<g fill="${c}"><path d="M0 140v-26l30-10 40 6 30-8 30 14 20 24z"/><path d="M40 108a14 12 0 1 1 28 0v6h-6v4h-16v-4h-6z"/></g>
    <circle cx="48" cy="104" r="3" fill="#1a1020"/><circle cx="60" cy="104" r="3" fill="#1a1020"/>
    <path d="M100 104v-20h6v20zM116 108v-14h5v14z" fill="#e9dcc4"/><path d="M103 84q-3-5 0-10 3 5 0 10zM118.5 94q-2.5-4 0-8 2.5 4 0 8z" fill="#ffb347"/>`),
  castello: c => doc(240, 140, `<g fill="${c}"><path d="M0 140V82l24-14 20 10 18-6 26 22 24 6 20 40z"/><path d="M118 140l6-16 14 2 8 14z"/></g>`),
  ghiacci: c => doc(240, 140, `<path d="M0 140V78q20-12 44 2 20-16 46 4 22-6 34 18 10 0 18 38z" fill="${c}"/><path d="M0 84q20-12 44 2 20-16 46 4 22-6 34 18" fill="none" stroke="#f0f9ff" stroke-width="5" stroke-linecap="round"/>`),
  arena: c => doc(240, 140, `<g fill="${c}"><path d="M40 140v-8h40v8zM56 132V70h8v62z"/><path d="M34 74h52v-6H34zM36 68V54h4v14zM58 68V48h4v20zM80 68V54h4v14z"/></g>
    <path d="M38 54q-3-6 0-11 3 5 0 11zM60 48q-3-6 0-11 3 5 0 11zM82 54q-3-6 0-11 3 5 0 11z" fill="#ffcf6b"/>`),
  altare: c => doc(240, 140, `<g fill="${c}"><path d="M0 140V90l30-6 26 18 30-8 30 46z"/></g><path d="M60 140l8-40 10 22 6-30 8 48z" fill="#ff3b3b" opacity=".75"/><path d="M60 140l8-40 10 22 6-30 8 48z" fill="none" stroke="#ffb4a8" stroke-width="1" opacity=".6"/>`),
};

// ------------------------------------------------------------
// Bioma completo
// ------------------------------------------------------------
export interface BiomeArt {
  far: string;
  mid?: string;
  detail?: string;
  fore?: string;
  /** Disegni singoli: x in % della larghezza, h in % dell'altezza dell'arena, dy sopra l'orizzonte. */
  landmarks: { src: string; x: number; h: number; ratio: number; dy?: number }[];
  floor: 'grass' | 'rows' | 'tiles' | 'water' | 'planks' | 'snow' | 'cracks';
}

const cache = new Map<Biome, BiomeArt>();

export function biomeArt(b: Biome): BiomeArt {
  const hit = cache.get(b);
  if (hit) return hit;
  const r = rng(b.length * 7919 + b.charCodeAt(0) * 31 + b.charCodeAt(1));
  let art: BiomeArt;
  switch (b) {
    case 'cimitero': {
      const tombs = scatter(500, 100, 14, r, (x, y, s, rr) => tomb(x, 70 + (y - 50) * 0.25, 9 * s, 18 * s, Math.floor(rr() * 4), (rr() - 0.5) * 14));
      art = {
        far: uri(doc(600, 150, `<path d="${hills(600, 150, 96, 46, 5, r)}" fill="#3b2459"/><path d="${hills(600, 150, 120, 30, 4, r)}" fill="#2e1a49"/>`)),
        mid: uri(doc(500, 100, `<g fill="#1a0d2b">${tombs}${fence(300, 420, 92, 26)}</g>${deadTree(140, 96, 80, r, '#1a0d2b')}<path d="M0 100V90q125-8 250 0t250 0v10z" fill="#1a0d2b"/>`)),
        detail: uri(doc(400, 60, scatter(400, 60, 7, r, tuft('#2a2040', '#4a3a66')))),
        fore: uri(FORE.cimitero!('#0c0714')),
        landmarks: [{ src: uri(church('#2a1745')), x: 40, h: 22, ratio: 140 / 150 }],
        floor: 'grass',
      };
      break;
    }
    case 'bosco':
      art = {
        far: uri(doc(600, 150, pineRow(600, 150, 60, 110, 34, r, '#24564f') + pineRow(600, 150, 40, 80, 26, r, '#1a443e'))),
        mid: uri(doc(500, 160, `${deadTree(90, 160, 150, r, '#0b2120')}${deadTree(330, 160, 130, r, '#0b2120')}<path d="M0 160v-14q40-16 80-4t90-2 100 0 120 2 110-2v20z" fill="#0b2120"/>
          <g fill="#5eead4" opacity=".7"><ellipse cx="60" cy="150" rx="5" ry="2.5"/><ellipse cx="250" cy="148" rx="4" ry="2"/><ellipse cx="420" cy="151" rx="5" ry="2.5"/></g>`)),
        detail: uri(doc(400, 60, scatter(400, 60, 6, r, tuft('#1f3d2b', '#3f6b4a')))),
        fore: uri(FORE.bosco!('#06130c')),
        landmarks: [],
        floor: 'grass',
      };
      break;
    case 'zucche': {
      let corn = '';
      for (let x = 6; x < 500; x += 11) {
        const h = 34 + r() * 22;
        corn += `M${f(x)} 100V${f(100 - h)}M${f(x)} ${f(100 - h * 0.55)}q6-4 10-2M${f(x)} ${f(100 - h * 0.75)}q-6-5-10-2`;
      }
      art = {
        far: uri(doc(600, 150, `<path d="${hills(600, 150, 100, 44, 4, r)}" fill="#6a2a4c"/><path d="${hills(600, 150, 124, 26, 5, r)}" fill="#4e1c3e"/>`)),
        mid: uri(doc(500, 100, `<path d="${corn}" stroke="#2c0d26" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#2c0d26">${fence(0, 500, 100, 20)}</g>`)),
        detail: uri(doc(400, 60, scatter(400, 60, 5, r, (x, y, s) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(8 * s)}" ry="${f(6 * s)}" fill="#c2410c"/><path d="M${f(x)} ${f(y - 6 * s)}v${f(-3 * s)}" stroke="#3f2a10" stroke-width="${f(1.6 * s)}"/><path d="M${f(x - 3 * s)} ${f(y - 1 * s)}h${f(2 * s)}M${f(x + 1 * s)} ${f(y - 1 * s)}h${f(2 * s)}M${f(x - 3 * s)} ${f(y + 2 * s)}q${f(3 * s)} ${f(2 * s)} ${f(6 * s)} 0" stroke="#ffd166" stroke-width="${f(1.2 * s)}" fill="none"/>`))),
        fore: uri(FORE.zucche!('#1c0814')),
        landmarks: [
          { src: uri(farm('#3c1434')), x: 34, h: 14, ratio: 240 / 130 },
          { src: uri(scarecrow('#2c0d26')), x: 58, h: 13, ratio: 80 / 120, dy: -4 },
        ],
        floor: 'rows',
      };
      break;
    }
    case 'palude': {
      let trees = '';
      for (const [x, h] of [[70, 110], [250, 90], [430, 120]] as const) trees += deadTree(x, 150, h, r, '#25402c', '#3d5c3a');
      let reeds = '';
      for (let x = 4; x < 500; x += 7 + r() * 8) {
        const h = 20 + r() * 40;
        reeds += `M${f(x)} 100q${f((r() - 0.5) * 8)} ${f(-h / 2)} ${f((r() - 0.5) * 10)} ${f(-h)}`;
      }
      art = {
        far: uri(doc(600, 150, `<path d="${hills(600, 150, 134, 18, 6, r)}" fill="#2c4a34"/>${trees}`)),
        mid: uri(doc(500, 100, `<path d="${reeds}" stroke="#0f2116" stroke-width="2.4" fill="none" stroke-linecap="round"/><g fill="#0f2116"><ellipse cx="60" cy="46" rx="3" ry="9"/><ellipse cx="210" cy="52" rx="3" ry="9"/><ellipse cx="380" cy="44" rx="3" ry="9"/><path d="M140 100v-18q12-6 22 0v18z"/></g>`)),
        detail: uri(doc(400, 60, scatter(400, 60, 5, r, (x, y, s) => `<path d="M${f(x)} ${f(y)}m${f(-9 * s)} 0a${f(9 * s)} ${f(3.4 * s)} 0 1 0 ${f(18 * s)} 0a${f(9 * s)} ${f(3.4 * s)} 0 1 0 ${f(-18 * s)} 0z" fill="#2f6b3a"/><path d="M${f(x)} ${f(y)}l${f(8 * s)} ${f(-1.6 * s)}" stroke="#163a20" stroke-width="${f(1.4 * s)}"/>`))),
        fore: uri(FORE.palude!('#06120b')),
        landmarks: [],
        floor: 'water',
      };
      break;
    }
    case 'cripta': {
      // Muro di pietra con archi e nicchie
      const blocks = Array.from({ length: 9 }, (_, i) => `M0 ${i * 24}H300M${(i % 2) * 30} ${i * 24}v24M${(i % 2) * 30 + 75} ${i * 24}v24M${(i % 2) * 30 + 150} ${i * 24}v24M${(i % 2) * 30 + 225} ${i * 24}v24`).join('');
      art = {
        far: uri(doc(300, 200, `<rect width="300" height="200" fill="#241c2e"/><path d="${blocks}" stroke="#191321" stroke-width="2"/>
          <path d="M40 200V96a60 60 0 0 1 120 0v104z" fill="#120d18"/><path d="M52 200V100a48 48 0 0 1 96 0v100z" fill="#0b0810"/>
          <path d="M200 140v-28a20 20 0 0 1 40 0v28z" fill="#0d0912"/><path d="M212 136h16v-6h-16z" fill="#e9dcc4" opacity=".55"/>
          <path d="M40 96a60 60 0 0 1 120 0" fill="none" stroke="#3a2f45" stroke-width="5"/>`)),
        detail: uri(doc(400, 60, scatter(400, 60, 6, r, pebble('#2a2333', '#3d3448')))),
        fore: uri(FORE.cripta!('#0a0710')),
        landmarks: [],
        floor: 'tiles',
      };
      break;
    }
    case 'castello':
      art = {
        far: uri(doc(600, 150, `<path d="${peaks(600, 150, 140, 90, 9, r)}" fill="#1d2741"/>`)),
        mid: uri(doc(500, 100, `<path d="${peaks(500, 100, 100, 34, 12, r)}" fill="#0d1220"/>`)),
        detail: uri(doc(400, 60, scatter(400, 60, 6, r, pebble('#262b3a', '#3a4156')))),
        fore: uri(FORE.castello!('#070a12')),
        landmarks: [{ src: uri(castle('#151c30')), x: 42, h: 26, ratio: 260 / 170 }],
        floor: 'tiles',
      };
      break;
    case 'ghiacci':
      art = {
        far: uri(doc(600, 150, `<path d="${hills(600, 150, 120, 30, 5, r)}" fill="#3a5f86"/>` + pineRow(600, 146, 40, 80, 30, r, '#2c4c72', '#d6ecff'))),
        mid: uri(doc(500, 160, pineRow(500, 160, 70, 140, 70, r, '#16304f', '#eef8ff') + `<path d="M0 160v-10q125-10 250 0t250 0v10z" fill="#cfe6fb"/>`)),
        detail: uri(doc(400, 60, scatter(400, 60, 6, r, (x, y, s) => `<path d="M${f(x - 10 * s)} ${f(y)}q${f(10 * s)} ${f(-9 * s)} ${f(20 * s)} 0z" fill="#e6f3ff"/><path d="M${f(x - 6 * s)} ${f(y - 2 * s)}q${f(5 * s)} ${f(-4 * s)} ${f(9 * s)} ${f(-2 * s)}" stroke="#fff" stroke-width="${f(1.4 * s)}" fill="none"/>`))),
        fore: uri(FORE.ghiacci!('#9cc0e2')),
        landmarks: [],
        floor: 'snow',
      };
      break;
    case 'arena': {
      // Sipario: pieghe verticali con mantovana dorata, colonne ai lati
      let folds = '';
      for (let x = 0; x < 300; x += 20) folds += `<path d="M${x} 30h20v170h-20z" fill="url(#cf)"/>`;
      art = {
        far: uri(doc(300, 200, `${folds}<path d="M0 0h300v38q-25 14-50 0t-50 0-50 0-50 0-50 0-50 0z" fill="#3b0d22"/><path d="M0 34q25 14 50 0t50 0 50 0 50 0 50 0 50 0" fill="none" stroke="#e0a83a" stroke-width="3"/>
          <path d="M0 0h18v200H0zM282 0h18v200h-18z" fill="#2a0a18"/><path d="M18 0v200M282 0v200" stroke="#e0a83a" stroke-width="1.5" opacity=".6"/>`,
          `<linearGradient id="cf" x1="0" x2="1"><stop offset="0" stop-color="#3d0f2a"/><stop offset=".5" stop-color="#7a1f4f"/><stop offset="1" stop-color="#3d0f2a"/></linearGradient>`)),
        fore: uri(FORE.arena!('#1a0710')),
        landmarks: [{ src: uri(roseWindow()), x: 46, h: 20, ratio: 1, dy: 9 }],
        floor: 'planks',
      };
      break;
    }
    case 'altare':
    default:
      art = {
        far: uri(doc(600, 150, `<path d="${peaks(600, 150, 140, 100, 8, r)}" fill="#3e0b16"/>`)),
        mid: uri(doc(500, 100, `<path d="${peaks(500, 100, 100, 30, 10, r)}" fill="#1c0509"/>`)),
        detail: uri(doc(400, 60, scatter(400, 60, 5, r, pebble('#2a0d12', '#4a1a20')))),
        fore: uri(FORE.altare!('#120307')),
        landmarks: [{ src: uri(temple('#240710', '#ff4a3a')), x: 42, h: 24, ratio: 260 / 150 }],
        floor: 'cracks',
      };
  }
  cache.set(b, art);
  return art;
}

/**
 * Pavimento in prospettiva: linee che convergono verso l'orizzonte e file
 * sempre più fitte in lontananza. SVG deformabile (spessore delle linee fisso).
 */
const floorCache = new Map<string, string>();
export function floorSvg(kind: BiomeArt['floor']): string {
  let s = floorCache.get(kind);
  if (!s) { s = buildFloor(kind); floorCache.set(kind, s); }
  return s;
}
/**
 * Dettagli del pavimento che non devono deformarsi (crepe, neve): viewBox 600x300 mostrato
 * con "slice", quindi tagliato ai lati sugli schermi stretti e in alto e in basso su quelli larghi.
 * Le forme stanno nella fascia centrale (y 75-225), visibile in tutti i formati.
 */
export function floorDeco(kind: BiomeArt['floor']): string | null {
  const key = `deco-${kind}`;
  let s = floorCache.get(key);
  if (s !== undefined) return s || null;
  s = '';
  if (kind === 'snow') {
    const rr = rng(91);
    for (let i = 0; i < 60; i++) {
      const y = 40 + rr() * 250;
      s += `<circle cx="${f(rr() * 600)}" cy="${f(y)}" r="${f(0.5 + (y / 300) * 2.2 * (0.6 + rr() * 0.6))}" fill="#fff" opacity="${f(0.45 + rr() * 0.5)}"/>`;
    }
  } else if (kind === 'cracks') {
    // Crepe di lava: piccoli zig-zag con rami, più piccole verso l'orizzonte
    const rr = rng(13);
    let d = '';
    for (let i = 0; i < 8; i++) {
      let x = 40 + ((i + rr() * 0.8) / 8) * 520;
      let y = 80 + rr() * 140;
      const k = 0.45 + (y / 300);
      d += `M${f(x)} ${f(y)}`;
      for (let n = 0; n < 4; n++) {
        x += (rr() - 0.5) * 26 * k;
        y += (3 + rr() * 7) * k;
        d += `L${f(x)} ${f(y)}`;
        if (n === 1) d += `M${f(x)} ${f(y)}l${f((rr() > 0.5 ? 1 : -1) * 10 * k)} ${f(4 * k)}M${f(x)} ${f(y)}`;
      }
    }
    s = `<path d="${d}" stroke="#ff3b2f" stroke-width="4" opacity=".28" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<path d="${d}" stroke="#ffb199" stroke-width="1.3" opacity=".75" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  floorCache.set(key, s);
  return s || null;
}

function buildFloor(kind: BiomeArt['floor']): string {
  const vpX = 500;
  const vpY = -55;
  const rays = (step: number) => {
    let d = '';
    for (let x = -2500; x <= 3500; x += step) d += `M${vpX} ${vpY}L${x} 100`;
    return d;
  };
  const rows = (n: number, pow: number) => {
    let d = '';
    for (let k = 1; k <= n; k++) {
      const y = 100 * Math.pow(k / n, pow);
      d += `M-100 ${f(y)}H1100`;
    }
    return d;
  };
  const line = (d: string, color: string, w: number, op: number) =>
    `<path d="${d}" stroke="${color}" stroke-width="${w}" opacity="${op}" fill="none" vector-effect="non-scaling-stroke"/>`;
  switch (kind) {
    case 'tiles':
      return line(rays(220), '#000', 1.5, 0.35) + line(rows(9, 1.7), '#000', 1.5, 0.3) + line(rays(220).replace(/L(-?\d+) 100/g, (_, x) => `L${Number(x) + 6} 100`), '#fff', 1, 0.05);
    case 'planks':
      return line(rays(120), '#000', 1.4, 0.3)
        + `<ellipse cx="500" cy="52" rx="420" ry="34" fill="none" stroke="#f5c451" stroke-width="2.5" opacity=".38" vector-effect="non-scaling-stroke"/>`
        + `<ellipse cx="500" cy="52" rx="120" ry="10" fill="none" stroke="#f5c451" stroke-width="2.5" opacity=".38" vector-effect="non-scaling-stroke"/>`
        + line('M500 18L500 86', '#f5c451', 2.5, 0.38);
    case 'rows': {
      // Solchi del campo: spicchi alternati chiari e scuri
      let d = '';
      let i = 0;
      for (let x = -2500; x <= 3500; x += 110, i++) {
        if (i % 2) d += `M${vpX} ${vpY}L${x} 100L${x + 110} 100Z`;
      }
      return `<path d="${d}" fill="#000" opacity=".22"/>` + line(rays(110), '#ffb27a', 1, 0.08);
    }
    case 'water': {
      let d = '';
      const rr = rng(77);
      for (let k = 1; k <= 16; k++) {
        const y = 100 * Math.pow(k / 16, 1.6);
        const n = 3 + Math.floor(rr() * 3);
        for (let j = 0; j < n; j++) {
          const x = rr() * 1000;
          d += `M${f(x)} ${f(y)}h${f(30 + rr() * 90 * (0.3 + y / 100))}`;
        }
      }
      return line(d, '#b8f5d0', 1.2, 0.16);
    }
    case 'snow':
      return line(rows(6, 1.8), '#7fa7cf', 1, 0.25);
    case 'cracks':
      return line(rays(200), '#000', 1.4, 0.3);
    case 'grass':
    default:
      return line(rows(7, 1.9), '#000', 1.2, 0.12);
  }
}
