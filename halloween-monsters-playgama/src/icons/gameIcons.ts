// ============================================================
// Icone del gioco disegnate a mano in SVG (viewBox 32×32).
// Sostituiscono le emoji: stesso aspetto su ogni sistema operativo,
// contorno scuro e colori pieni nello stile delle altre icone (UIIcons).
// Le icone sono stringhe SVG per poterle usare sia in React sia nei
// messaggi creati senza React (toast).
// ============================================================

const O = '#1c0b26'; // contorno
const S = `stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"`;
const HL = 'fill="#ffffff" opacity=".55"';
/** Linea visibile anche su sfondo scuro: contorno scuro largo + colore sopra. */
const line = (d: string, color: string, w = 2) =>
  `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w + 2.2}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const potion = (liquid: string, dark: string) => `
  <path d="M12.5 4h7v3.2l-.6.8v3.4c4.4 1.6 7.1 5.1 7.1 9.1 0 5.3-4.5 8.5-10 8.5s-10-3.2-10-8.5c0-4 2.7-7.5 7.1-9.1V8l-.6-.8z" fill="#d9ecff" ${S}/>
  <path d="M7.3 19.5c2.6-1.3 5.6 1 8.7 0s5.9-1.4 8.7 0c.2 4.3-3.9 7.7-8.7 7.7s-8.9-3.4-8.7-7.7z" fill="${liquid}"/>
  <path d="M8.2 22.5c2.8 2.8 12.8 2.8 15.6 0" fill="none" stroke="${dark}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
  <rect x="11.6" y="2.4" width="8.8" height="3.6" rx="1.4" fill="#9a6b3f" ${S}/>
  <path d="M10.6 14.5c-1.6 1.1-2.4 2.4-2.6 3.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
  <circle cx="19" cy="22" r="1.1" fill="#fff" opacity=".6"/><circle cx="14" cy="24.5" r=".8" fill="#fff" opacity=".5"/>`;

const heart = (fill: string, dark: string) => `
  <path d="M16 28.5S3.5 20.8 3.5 11.8C3.5 7.6 6.6 4.5 10.3 4.5c2.5 0 4.6 1.4 5.7 3.5 1.1-2.1 3.2-3.5 5.7-3.5 3.7 0 6.8 3.1 6.8 7.3 0 9-12.5 16.7-12.5 16.7z" fill="${fill}" ${S}/>
  <path d="M16 26.5S5.6 19.7 5.6 12c0 0 3 9 10.4 14.5z" fill="${dark}" opacity=".35"/>
  <ellipse cx="9.6" cy="10.4" rx="2.4" ry="1.6" transform="rotate(-35 9.6 10.4)" ${HL}/>`;

export const ICONS = {
  pumpkin: `
    <path d="M16 8.5c-2-1.6-5.2-1.8-7.6-.6C4.6 9.8 3 14 3.3 18.3c.4 5.6 4.4 9.2 9 9.2 1.4 0 2.6-.4 3.7-1 1.1.6 2.3 1 3.7 1 4.6 0 8.6-3.6 9-9.2.3-4.3-1.3-8.5-5.1-10.4-2.4-1.2-5.6-1-7.6.6z" fill="#f28c1e" ${S}/>
    <path d="M16 9c-1.8 3.5-1.8 13.5 0 17M10.3 8.4c-2.6 3.8-2.8 13.8.6 18.6M21.7 8.4c2.6 3.8 2.8 13.8-.6 18.6" fill="none" stroke="#b5520c" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M16 8.6c0-2.6.6-4.6 2.6-5.8" fill="none" stroke="#3f7a1f" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M9.5 15.5l2.6-2.4 1.4 3zM22.5 15.5l-2.6-2.4-1.4 3zM10 20.5c2.2 2.2 9.8 2.2 12 0l-2 3-2-1.4-2 1.6-2-1.6-2 1.4z" fill="#3a1206"/>
    <ellipse cx="7.6" cy="13.2" rx="1.2" ry="2.4" transform="rotate(20 7.6 13.2)" fill="#ffd08a" opacity=".7"/>`,
  ghost: `
    <path d="M6 27.5V14C6 8.2 10.5 4 16 4s10 4.2 10 10v13.5l-3.3-2.4-3.4 2.6-3.3-2.6-3.3 2.6-3.4-2.6z" fill="#f4f1ff" ${S}/>
    <ellipse cx="12.5" cy="14.5" rx="1.9" ry="2.6" fill="${O}"/><ellipse cx="19.5" cy="14.5" rx="1.9" ry="2.6" fill="${O}"/>
    <ellipse cx="16" cy="20.5" rx="2" ry="1.6" fill="${O}"/>
    <path d="M9 10.5c.8-2 2.4-3.4 4.4-4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M8 25.5V17" stroke="#c9c1e8" stroke-width="2" stroke-linecap="round"/>`,
  bat: `
    <path d="M16 11.5c-1-1.6-2.5-1.8-2.5-1.8l.5 2.6c-2.6-.4-4.6-2.5-5.2-4.8C5.5 9 2.4 12 1.5 16.5c1.6-1.4 3.4-1.4 4.6-.2 1-1.6 3-2 4.3-.8.6-1.4 2.4-1.8 3.5-.8.3 2.5 1.2 4.4 2.1 4.4s1.8-1.9 2.1-4.4c1.1-1 2.9-.6 3.5.8 1.3-1.2 3.3-.8 4.3.8 1.2-1.2 3-1.2 4.6.2C29.6 12 26.5 9 23.2 7.5c-.6 2.3-2.6 4.4-5.2 4.8l.5-2.6S17 9.9 16 11.5z" fill="#7a4fb5" ${S}/>
    <circle cx="14.6" cy="14.2" r=".9" fill="#ffd34d"/><circle cx="17.4" cy="14.2" r=".9" fill="#ffd34d"/>`,
  spider: `
    <path d="M16 3v7" stroke="#bdb3d1" stroke-width="1.2"/>
    ${line('M13 16l-5-4-3 3M13 18l-6-1-3 4M13 20l-5 3-1 5M19 16l5-4 3 3M19 18l6-1 3 4M19 20l5 3 1 5', '#8a63bf', 1.6)}
    <ellipse cx="16" cy="20" rx="5" ry="6" fill="#5b3a86" ${S}/>
    <circle cx="16" cy="12.5" r="3.4" fill="#6d47a0" ${S}/>
    <circle cx="14.8" cy="12.2" r=".8" fill="#ff5a5a"/><circle cx="17.2" cy="12.2" r=".8" fill="#ff5a5a"/>
    <path d="M14.5 19l1.5 2 1.5-2-1.5 3.4z" fill="#ff5a5a"/>`,
  web: `
    <g fill="none" stroke="#d6d0e6" stroke-width="1.5" stroke-linecap="round">
      <path d="M16 3v26M3 16h26M6.8 6.8l18.4 18.4M25.2 6.8L6.8 25.2"/>
      <path d="M16 8.5l5.3 2.2 2.2 5.3-2.2 5.3-5.3 2.2-5.3-2.2-2.2-5.3 2.2-5.3z"/>
      <path d="M16 12.5l2.5 1 1 2.5-1 2.5-2.5 1-2.5-1-1-2.5 1-2.5zM16 4.5l8.1 3.4 3.4 8.1-3.4 8.1-8.1 3.4-8.1-3.4L4.5 16l3.4-8.1z"/>
    </g>`,
  skull: `
    <path d="M16 3.5C9.6 3.5 5 8 5 14c0 3.6 1.7 6.3 4.4 7.8V26c0 1.4 1.1 2.5 2.5 2.5h8.2c1.4 0 2.5-1.1 2.5-2.5v-4.2C25.3 20.3 27 17.6 27 14c0-6-4.6-10.5-11-10.5z" fill="#efe9dc" ${S}/>
    <path d="M8.4 13.6c0-2 1.7-3 3.5-3s3 1.4 2.8 3.3c-.2 1.8-1.6 3.1-3.4 3.1s-2.9-1.4-2.9-3.4zM23.6 13.6c0-2-1.7-3-3.5-3s-3 1.4-2.8 3.3c.2 1.8 1.6 3.1 3.4 3.1s2.9-1.4 2.9-3.4z" fill="${O}"/>
    <path d="M16 17.5l-1.6 3h3.2z" fill="${O}"/>
    <path d="M13 24v4M16 24v4.3M19 24v4" stroke="${O}" stroke-width="1.4"/>
    <path d="M9 9c1.2-2 3.2-3.2 5.4-3.5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
  coffin: `
    <path d="M11 2.8h10l4.6 7.4-3.4 19H9.8L6.4 10.2z" fill="#7a4524" ${S}/>
    <path d="M12.2 5h7.6l3.4 5.4-2.8 16.6h-8.8L8.8 10.4z" fill="#9a5a30" stroke="#5a2f14" stroke-width="1"/>
    <path d="M10 15.5h12" stroke="#5a2f14" stroke-width="1.2"/>
    <circle cx="16" cy="11" r="1.6" fill="#d9d2c4" ${S}/>
    <circle cx="16" cy="20.5" r="1.6" fill="#d9d2c4" ${S}/>
    <path d="M12.8 6.5l-2.2 3.6" stroke="#c9844f" stroke-width="1.4" stroke-linecap="round"/>`,
  candle: `
    <path d="M16 2.5c2.6 3 3.4 5.2 3.4 6.8a3.4 3.4 0 0 1-6.8 0c0-1.6.8-3.8 3.4-6.8z" fill="#ffb02e" ${S}/>
    <path d="M16 6.5c1.1 1.5 1.5 2.5 1.5 3.2a1.5 1.5 0 0 1-3 0c0-.7.4-1.7 1.5-3.2z" fill="#fff3b0"/>
    <path d="M16 12.6v1.6" stroke="${O}" stroke-width="1.4"/>
    <path d="M10.5 15.5c0-.8.6-1.4 1.4-1.4h8.2c.8 0 1.4.6 1.4 1.4V27H10.5z" fill="#efe6ff" ${S}/>
    <path d="M10.5 17.5c1.6 0 1.6 3.2 3 3.2s1.2-3.2 2.8-3.2" fill="none" stroke="#cfc1ec" stroke-width="1.4"/>
    <rect x="7" y="26.4" width="18" height="3.2" rx="1.4" fill="#9b6bd6" ${S}/>`,
  moon: `
    <path d="M20.5 3.8A12.5 12.5 0 1 0 28.2 20 10 10 0 0 1 20.5 3.8z" fill="#ffe27a" ${S}/>
    <circle cx="11" cy="20" r="1.6" fill="#e8b93b"/><circle cx="15.5" cy="24.5" r="1.1" fill="#e8b93b"/><circle cx="9" cy="13.5" r="1" fill="#e8b93b"/>
    <path d="M8.2 9.5c1-1.6 2.4-2.8 4-3.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`,
  fullmoon: `
    <circle cx="16" cy="16" r="12.5" fill="#ffe9a0" ${S}/>
    <circle cx="11.5" cy="12" r="2.6" fill="#ecc960"/><circle cx="19.5" cy="19.5" r="3.4" fill="#ecc960"/><circle cx="20" cy="10.5" r="1.4" fill="#ecc960"/><circle cx="11" cy="20.5" r="1.2" fill="#ecc960"/>
    <path d="M7.5 11c1-2.2 2.8-3.9 5-4.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
  sparkle: `
    <path d="M14 3l2.6 7.6L24 13.2l-7.4 2.6L14 23.4l-2.6-7.6L4 13.2l7.4-2.6z" fill="#ffd84d" ${S}/>
    <path d="M24 18.5l1.3 3.6 3.7 1.3-3.7 1.3-1.3 3.8-1.3-3.8-3.7-1.3 3.7-1.3z" fill="#fff0a8" ${S}/>
    <path d="M14 8.5l1 3.2" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`,
  star: `
    <path d="M16 3l3.7 8 8.6.9-6.4 5.9 1.8 8.6L16 22l-7.7 4.4 1.8-8.6-6.4-5.9 8.6-.9z" fill="#ffd23f" ${S}/>
    <path d="M16 8.5l2 4.4" stroke="#fff6c2" stroke-width="1.8" stroke-linecap="round"/>`,
  fire: `
    <path d="M16 29c-6 0-10-4-10-9.4 0-5.6 4.4-8.4 5.2-14.6 3.4 2 5 5 5 8 1-1.4 1.6-3.2 1.4-5.2C22.4 10.6 26 15 26 19.6 26 25 22 29 16 29z" fill="#ff6a1f" ${S}/>
    <path d="M16 28c-3.4 0-5.6-2.2-5.6-5.2 0-3.2 2.4-4.6 3-8 2 1.2 2.8 3 2.8 4.8.8-.8 1.2-1.8 1-3 2.4 1.6 4.4 4 4.4 6.4 0 3-2.2 5-5.6 5z" fill="#ffc23d"/>
    <path d="M16 27.5c-1.6 0-2.6-1-2.6-2.4 0-1.6 1.2-2.4 1.4-4 1.8 1 3.8 2.4 3.8 4 0 1.4-1 2.4-2.6 2.4z" fill="#fff3b0"/>`,
  bolt: `
    <path d="M18.5 2.5L6.5 18h8l-2.5 11.5L25.5 13h-8.2z" fill="#ffd23f" ${S}/>
    <path d="M16.5 6.5l-6 8" stroke="#fff6c2" stroke-width="1.6" stroke-linecap="round"/>`,
  snowflake: `
    <g stroke="${O}" stroke-width="4.4" stroke-linecap="round"><path d="M16 3v26M4.7 9.5l22.6 13M4.7 22.5l22.6-13"/></g>
    <g stroke="#bfe6ff" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M16 3v26M4.7 9.5l22.6 13M4.7 22.5l22.6-13M12.5 4.8L16 8l3.5-3.2M12.5 27.2L16 24l3.5 3.2M4.6 14.4l4.6-1.1-1.4-4.5M27.4 17.6l-4.6 1.1 1.4 4.5M7.8 23.2l1.4-4.5-4.6-1.1M24.2 8.8l-1.4 4.5 4.6 1.1"/></g>
    <circle cx="16" cy="16" r="2.4" fill="#fff" ${S}/>`,
  fog: `
    <g fill="none" stroke-linecap="round">
      <path d="M4 10c3-2.2 6-2.2 9 0s6 2.2 9 0 4-1.4 6-.6M4 16.5c3-2.2 6-2.2 9 0s6 2.2 9 0 4-1.4 6-.6M4 23c3-2.2 6-2.2 9 0s6 2.2 9 0 4-1.4 6-.6" stroke="${O}" stroke-width="4.6"/>
      <path d="M4 10c3-2.2 6-2.2 9 0s6 2.2 9 0 4-1.4 6-.6M4 16.5c3-2.2 6-2.2 9 0s6 2.2 9 0 4-1.4 6-.6M4 23c3-2.2 6-2.2 9 0s6 2.2 9 0 4-1.4 6-.6" stroke="#d6cfe8" stroke-width="2.6"/>
    </g>`,
  potion_red: potion('#e23a4f', '#8f1426'),
  potion_crimson: potion('#c21857', '#6d0a31'),
  potion_purple: potion('#9b4dff', '#4c1d95'),
  potion_green: potion('#3ecf6a', '#14692f'),
  potion_blue: potion('#3fa9ff', '#174e8f'),
  potion_black: potion('#4a3a5c', '#1c0b26'),
  heart: heart('#ef3b5a', '#7d0d22'),
  heart_green: heart('#36d26a', '#11632c'),
  heart_pink: heart('#ff6fb5', '#9c1d5e'),
  drop: `
    <path d="M16 3c4.6 6.4 9 11.6 9 16.4A9 9 0 0 1 7 19.4C7 14.6 11.4 9.4 16 3z" fill="#4fb4ff" ${S}/>
    <path d="M11.4 18.5c0 2.8 1.6 5 4 5.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/>`,
  honey: `
    <path d="M8.5 11.5h15l1.5 3v10.5c0 2-1.6 3.5-3.6 3.5H10.6C8.6 28.5 7 27 7 25V14.5z" fill="#ffb83d" ${S}/>
    <rect x="9" y="6.5" width="14" height="5" rx="1.6" fill="#b0713a" ${S}/>
    <path d="M7.6 16c2.4 0 2.4 3 4.8 3s2.4-3 4.8-3 2.4 3 4.8 3 2.4-3 3.4-3" fill="none" stroke="#c97a0e" stroke-width="1.6"/>
    <path d="M10.5 21v4" stroke="#fff1c4" stroke-width="1.8" stroke-linecap="round"/>`,
  candy: `
    <path d="M9.5 12.5L3 8.5l1.5 7.5L3 23.5l6.5-4zM22.5 12.5l6.5-4-1.5 7.5 1.5 7.5-6.5-4z" fill="#ff8bc7" ${S}/>
    <circle cx="16" cy="16" r="7.2" fill="#ff5fa2" ${S}/>
    <path d="M11 13c2.4 1.4 4.2 4 5 7.6M15 9.2c2.4 1.6 4.4 4.4 5.2 8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>`,
  lollipop: `
    <path d="M16 18.5V30" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M16 18.5V30" stroke="#f2ead8" stroke-width="2" stroke-linecap="round"/>
    <circle cx="16" cy="11" r="8.5" fill="#b86bff" ${S}/>
    <path d="M16 11.2c.9-.9 2.4-.2 2.1 1.1-.4 1.7-2.8 2-4 .9-1.6-1.4-1.1-4.2.9-5 2.6-1.1 5.5.8 5.6 3.6.1 3.3-3.1 5.4-6.1 4.6" fill="none" stroke="#ffe0f4" stroke-width="1.8" stroke-linecap="round"/>`,
  chocolate: `
    <rect x="6" y="5" width="20" height="23" rx="2" fill="#7b4320" ${S}/>
    <path d="M6 12.6h20M6 20.3h20M12.7 5v23M19.3 5v23" stroke="#4e2810" stroke-width="1.4"/>
    <path d="M6 17l20-6v17H8a2 2 0 0 1-2-2z" fill="#e0453b" ${S}/>
    <path d="M9 21h12" stroke="#ffd34d" stroke-width="1.8" stroke-linecap="round"/>`,
  orb: `
    <path d="M9 24.5h14l2 4H7z" fill="#7b4a2a" ${S}/>
    <circle cx="16" cy="14" r="10.5" fill="#8b4dff" ${S}/>
    <circle cx="16" cy="14" r="6" fill="#c9a2ff" opacity=".55"/>
    <path d="M10 9.5c1.4-2 3.4-3.2 5.6-3.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <circle cx="19" cy="16.5" r="1.2" fill="#fff" opacity=".8"/>`,
  gem: `
    <path d="M9 4.5h14l5.5 7L16 28.5 3.5 11.5z" fill="#3fd0ff" ${S}/>
    <path d="M3.5 11.5h25M9 4.5l3.2 7L16 28.5l3.8-17L23 4.5M12.2 11.5L16 4.5l3.8 7" fill="none" stroke="#1a7fae" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M7.4 10.2l2.4-3.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
  gem_big: `
    <path d="M16 2.5l13.5 13.5L16 29.5 2.5 16z" fill="#28d6b5" ${S}/>
    <path d="M16 7.5L24.5 16 16 24.5 7.5 16z" fill="#8ef5df" ${S}/>
    <path d="M16 2.5v5M29.5 16h-5M16 29.5v-5M2.5 16h5" stroke="${O}" stroke-width="1.4"/>
    <path d="M10.8 14l3-3" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`,
  crown: `
    <path d="M4 10.5l6 6 6-10 6 10 6-6-2.2 15H6.2z" fill="#ffc531" ${S}/>
    <rect x="6" y="24.5" width="20" height="4" rx="1.2" fill="#e09a12" ${S}/>
    <circle cx="16" cy="19" r="2.2" fill="#e23a4f" ${S}/>
    <circle cx="4" cy="10.5" r="1.8" fill="#ffc531" ${S}/><circle cx="16" cy="5.8" r="1.8" fill="#ffc531" ${S}/><circle cx="28" cy="10.5" r="1.8" fill="#ffc531" ${S}/>`,
  coin: `
    <circle cx="16" cy="16" r="12.5" fill="#f6c453" ${S}/>
    <circle cx="16" cy="16" r="9" fill="none" stroke="#b9791a" stroke-width="1.4"/>
    <path d="M16 10l4.2 3.3-1.6 5.7h-5.2l-1.6-5.7z" fill="#8b4dff" ${S}/>
    <path d="M9 11c.8-1.8 2.2-3 4-3.6" fill="none" stroke="#fff6c2" stroke-width="1.8" stroke-linecap="round"/>`,
  coinbag: `
    <path d="M12 8.5l-2.5-4.5h13L20 8.5c5.2 2.4 8 7.6 8 12.4 0 5-3.6 7.6-12 7.6S4 25.9 4 20.9c0-4.8 2.8-10 8-12.4z" fill="#b98049" ${S}/>
    <path d="M11.5 9h9" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="16" cy="19.5" r="5" fill="#f6c453" ${S}/>
    <path d="M16 16.8l1.9 1.6-.7 2.6h-2.4l-.7-2.6z" fill="#8b4dff"/>
    <path d="M8 16c.8-1.6 2-2.8 3.4-3.6" fill="none" stroke="#e7c296" stroke-width="1.8" stroke-linecap="round"/>`,
  gift: `
    <rect x="4.5" y="13" width="23" height="15.5" rx="1.6" fill="#e2384d" ${S}/>
    <rect x="3" y="9" width="26" height="5.5" rx="1.4" fill="#ff5468" ${S}/>
    <path d="M14 9h4v19.5h-4z" fill="#ffd23f" ${S}/>
    <path d="M16 9c-1.6-4.4-7.4-6.2-7.6-2.8C8.2 8.6 12 9 16 9zM16 9c1.6-4.4 7.4-6.2 7.6-2.8.2 2.4-3.6 2.8-7.6 2.8z" fill="#ffd23f" ${S}/>
    <path d="M7 17v7" stroke="#ff9aa6" stroke-width="1.8" stroke-linecap="round"/>`,
  ribbon: `
    <path d="M16 15c-3-4.4-9.5-7.4-11.5-5.4S5 18 9.5 19.4c2.6.8 4.8-1.6 6.5-4.4zM16 15c3-4.4 9.5-7.4 11.5-5.4S27 18 22.5 19.4c-2.6.8-4.8-1.6-6.5-4.4z" fill="#ff4d6d" ${S}/>
    <path d="M14 17l-4 11 3.6-1.6L16 29M18 17l4 11-3.6-1.6L16 29" fill="#e0304f" ${S}/>
    <circle cx="16" cy="15.5" r="3" fill="#ff7a92" ${S}/>`,
  tree: `
    <path d="M16 3l6 7.5h-3l6.5 7.5h-3.2L28 26H4l5.7-8H6.5L13 10.5h-3z" fill="#2fa65a" ${S}/>
    <rect x="13.5" y="26" width="5" height="4" rx=".8" fill="#7a4524" ${S}/>
    <path d="M16 1.2l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#ffd23f" stroke="${O}" stroke-width="1"/>
    <circle cx="13" cy="15" r="1.3" fill="#ff4d6d"/><circle cx="19.5" cy="19" r="1.3" fill="#ffd23f"/><circle cx="11" cy="22.5" r="1.3" fill="#3fa9ff"/><circle cx="21.5" cy="23.5" r="1.3" fill="#ff4d6d"/><circle cx="17" cy="12" r="1.1" fill="#3fa9ff"/>`,
  snowman: `
    <circle cx="16" cy="21.5" r="7.5" fill="#f4f8ff" ${S}/>
    <circle cx="16" cy="10.5" r="5.2" fill="#f4f8ff" ${S}/>
    <path d="M10.5 4.6h11M12.6 4.8V1.6h6.8v3.2" fill="#2a1838" ${S}/>
    <circle cx="14.2" cy="9.8" r=".9" fill="${O}"/><circle cx="17.8" cy="9.8" r=".9" fill="${O}"/>
    <path d="M16 11.2l3.6 1.2-3.6.8z" fill="#ff8a1f"/>
    <path d="M11.4 15.2c3 1.4 6.2 1.4 9.2 0l.6 2c-3.4 1.4-7 1.4-10.4 0z" fill="#e2384d" ${S}/>
    <circle cx="16" cy="20" r=".9" fill="${O}"/><circle cx="16" cy="23.5" r=".9" fill="${O}"/>`,
  bell: `
    <path d="M16 4.5c-5 0-8.2 3.8-8.2 8.8 0 5-1.4 7.4-3.3 9.7h23c-1.9-2.3-3.3-4.7-3.3-9.7 0-5-3.2-8.8-8.2-8.8z" fill="#ffc531" ${S}/>
    <circle cx="16" cy="26.5" r="2.6" fill="#e09a12" ${S}/>
    <circle cx="16" cy="3.6" r="1.6" fill="#e09a12" ${S}/>
    <path d="M11 12c.2-2 1.4-3.6 3-4.2" fill="none" stroke="#fff6c2" stroke-width="1.8" stroke-linecap="round"/>`,
  sock: `
    <path d="M10 3.5h11v13.4l3.6 3.4c2.4 2.4 1.6 6.8-1.8 7.8-2 .6-3.8 0-5.2-1.4L10 20.4z" fill="#e2384d" ${S}/>
    <rect x="9" y="2.5" width="13" height="6" rx="1.6" fill="#f4f8ff" ${S}/>
    <path d="M12 13h7M12 17h7" stroke="#ffd23f" stroke-width="1.8" stroke-linecap="round"/>`,
  sleigh: `
    <path d="M7 9h4l2 9h12.5c1 0 1.6.8 1.4 1.8L26 23H9.5c-1.6 0-2.6-1.2-2.4-2.6z" fill="#c22f42" ${S}/>
    <path d="M3 26.5h22c2.2 0 3.6-1.4 4-3.5" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M3 26.5h22c2.2 0 3.6-1.4 4-3.5" fill="none" stroke="#ffc531" stroke-width="1.8" stroke-linecap="round"/>
    ${line('M11 23v3.4M21 23v3.4', '#ffc531', 1.4)}
    <rect x="14" y="10.5" width="8" height="7.5" rx="1" fill="#2fa65a" ${S}/>`,
  cup: `
    <path d="M6 12.5h16v9c0 3.6-2.8 6.5-6.4 6.5H12.4C8.8 28 6 25.1 6 21.5z" fill="#f4f8ff" ${S}/>
    ${line('M22 15h2c2 0 3.4 1.4 3.4 3.2s-1.4 3.3-3.4 3.3h-2.2', '#f4f8ff', 1.8)}
    <path d="M7.6 14.5h12.8" stroke="#6b3a1e" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M11 9.5c-1.4-1.6 1.4-2.6 0-4.6M15.5 9.5c-1.4-1.6 1.4-2.6 0-4.6" fill="none" stroke="#d6cfe8" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M10 18v5" stroke="#e23a4f" stroke-width="1.8" stroke-linecap="round"/>`,
  coal: `
    <path d="M5 21.5l3-9 7.5-4 8.5 2.5 3.5 8-3 7.5-9.5 1.5z" fill="#575068" ${S}/>
    <path d="M8 12.5l6 4.5 9.5-6.5M14 17l1 11" fill="none" stroke="#211b2b" stroke-width="1.4"/>
    <path d="M10 15l2.6 2" stroke="#8a7fa0" stroke-width="1.6" stroke-linecap="round"/>`,
  devil: `
    <path d="M7.5 11.5L4 3l7.4 5M24.5 11.5L28 3l-7.4 5" fill="#c22f42" ${S}/>
    <circle cx="16" cy="17.5" r="11" fill="#9b2cd6" ${S}/>
    <path d="M9.5 14l4.6 2.2M22.5 14l-4.6 2.2" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
    <circle cx="12.6" cy="17.4" r="1.3" fill="#ffd23f"/><circle cx="19.4" cy="17.4" r="1.3" fill="#ffd23f"/>
    <path d="M10.5 21.5c3.2 3.4 7.8 3.4 11 0" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/>
    <path d="M12.6 22.8l.8 1.8.9-1.4M19.4 22.8l-.8 1.8-.9-1.4" fill="#fff"/>`,
  witch: `
    <path d="M2.5 23.5c4-2.2 23-2.2 27 0-2 2.2-25 2.2-27 0z" fill="#5d3290" ${S}/>
    <path d="M9 22.2L14 5.5c.4-1.4 2-2.2 3.4-1.6l5.6 2.4-3.6.6L23 22.2c-4.8.8-9.2.8-14 0z" fill="#8045c4" ${S}/>
    <path d="M9.8 19.3c4 .8 8.4.8 12.4 0l.5 2.5c-4.4.8-9 .8-13.4 0z" fill="#ffb02e" ${S}/>
    <rect x="14.2" y="19.4" width="3.6" height="3" rx=".5" fill="#ffe27a" stroke="${O}" stroke-width="1"/>
    <path d="M14.6 9.5l-1.4 5" stroke="#8b5ad1" stroke-width="1.6" stroke-linecap="round"/>`,
  zombie: `
    <path d="M7 14c0-6 4-10 9-10s9 4 9 10v5.5c0 4.6-4 8.5-9 8.5s-9-3.9-9-8.5z" fill="#7fc66a" ${S}/>
    <path d="M7.5 10.5c2-3.4 5-4.4 8.5-4.4s6.4 1 8.5 4.4c-2.6-.6-4-2-4.4-2.8-1.4 1.6-3.6 2.2-6.4 1.6-.6.4-3 1.4-6.2 1.2z" fill="#3d6b2c" ${S}/>
    <circle cx="12" cy="16" r="2.4" fill="#fff" ${S}/><circle cx="20" cy="16.5" r="1.8" fill="#fff" ${S}/>
    <circle cx="12.4" cy="16.2" r=".9" fill="${O}"/><circle cx="20" cy="16.6" r=".8" fill="${O}"/>
    <path d="M11 23c2.6-1 7.4-1 10 .4" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M13.5 22.2v1.8M16.5 22v1.8M19.2 22.4v1.6" stroke="${O}" stroke-width="1.2"/>
    <path d="M22 19.5l2-1.6" stroke="#b5463b" stroke-width="1.6" stroke-linecap="round"/>`,
  swords: `
    <path d="M5 4l13.4 13.4-1.9 1.9L3.1 5.9 3 4z" fill="#d9e1ee" ${S}/>
    <path d="M27 4L13.6 17.4l1.9 1.9L28.9 5.9 29 4z" fill="#d9e1ee" ${S}/>
    <path d="M10.4 18.6l3 3M21.6 18.6l-3 3" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M10.4 18.6l3 3M21.6 18.6l-3 3" stroke="#ffc531" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M12 20l-6 6M20 20l6 6" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
    <path d="M12 20l-6 6M20 20l6 6" stroke="#8a4b26" stroke-width="2" stroke-linecap="round"/>
    <circle cx="5.4" cy="26.6" r="1.9" fill="#ffc531" ${S}/><circle cx="26.6" cy="26.6" r="1.9" fill="#ffc531" ${S}/>`,
  run: `
    <path d="M10.5 9h12.5l-1 4.5H26c2 0 3.4 1.6 3 3.6l-1 5.4c-.3 1.4-1.6 2.5-3 2.5H9c-1.6 0-2.8-1.4-2.6-3l1-6.4c.3-1.6 1.6-2.6 3.1-2.6z" fill="#e2384d" ${S}/>
    <path d="M7 21.5h21.4" stroke="${O}" stroke-width="1.8"/>
    <path d="M7.4 22l-.6 3.6h21.6l.6-3.6" fill="#f4f8ff" ${S}/>
    <path d="M13 13.5h4.5M12.5 16.5h5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M1.5 12h4M.5 16.5h4.4M2 21h3" stroke="#d6cfe8" stroke-width="1.8" stroke-linecap="round"/>`,
  bag: `
    ${line('M11 9V7.5C11 5 13.2 3 16 3s5 2 5 4.5V9', '#8a4b26', 2)}
    <path d="M7.5 10.5c0-1.4 1.1-2.5 2.5-2.5h12c1.4 0 2.5 1.1 2.5 2.5v15.5c0 1.6-1.4 3-3 3H10.5c-1.6 0-3-1.4-3-3z" fill="#c4772e" ${S}/>
    <path d="M10.5 18.5h11v7.5c0 .8-.6 1.4-1.4 1.4h-8.2c-.8 0-1.4-.6-1.4-1.4z" fill="#a45f20" ${S}/>
    <path d="M7.5 14c3 1.2 14 1.2 17 0" fill="none" stroke="${O}" stroke-width="1.6"/>
    <rect x="14.5" y="17" width="3" height="3.2" rx=".6" fill="#ffc531" stroke="${O}" stroke-width="1.2"/>`,
  trophy: `
    <path d="M9 4.5h14v7c0 4-3 7.5-7 7.5s-7-3.5-7-7.5z" fill="#ffc531" ${S}/>
    ${line('M9 7H5.5c0 4 1.4 6.4 4.4 7M23 7h3.5c0 4-1.4 6.4-4.4 7', '#ffc531', 1.8)}
    <path d="M14 19h4v4.5h-4z" fill="#e09a12" ${S}/>
    <rect x="9" y="23.5" width="14" height="4.5" rx="1.2" fill="#7a4524" ${S}/>
    <path d="M12.5 7.5v4.4" stroke="#fff6c2" stroke-width="1.8" stroke-linecap="round"/>`,
  medal: `
    <path d="M9 2.5h5l3 9h-5zM23 2.5h-5l-3 9h5z" fill="#3f7fe0" ${S}/>
    <path d="M14 2.5h4l-2 6z" fill="#e2384d"/>
    <circle cx="16" cy="20" r="8.5" fill="#ffc531" ${S}/>
    <path d="M16 15l1.6 3.3 3.6.4-2.7 2.4.8 3.5L16 22.8l-3.3 1.8.8-3.5-2.7-2.4 3.6-.4z" fill="#fff0a8" stroke="#b9791a" stroke-width="1"/>`,
  medal_gold: `<circle cx="16" cy="17" r="11" fill="#ffc531" ${S}/><circle cx="16" cy="17" r="7.6" fill="none" stroke="#b9791a" stroke-width="1.4"/><path d="M14.4 13.4l3-1.8v10.8" fill="none" stroke="#7a4b0c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  medal_silver: `<circle cx="16" cy="17" r="11" fill="#d4dbe6" ${S}/><circle cx="16" cy="17" r="7.6" fill="none" stroke="#7d8798" stroke-width="1.4"/><path d="M13 14c.6-2.6 6-2.6 6 .6 0 2.6-6 4.4-6 8h6.4" fill="none" stroke="#4a5262" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  medal_bronze: `<circle cx="16" cy="17" r="11" fill="#d98b4a" ${S}/><circle cx="16" cy="17" r="7.6" fill="none" stroke="#8c4f1d" stroke-width="1.4"/><path d="M13 13.2h6l-3.4 3.8c3.4-.4 4.6 1.4 4 3.4-.8 2.6-5 2.6-6.6.6" fill="none" stroke="#5c3010" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  lock: `
    <path d="M10.5 14v-3.5C10.5 7.2 13 5 16 5s5.5 2.2 5.5 5.5V14" fill="none" stroke="${O}" stroke-width="4.4"/>
    <path d="M10.5 14v-3.5C10.5 7.2 13 5 16 5s5.5 2.2 5.5 5.5V14" fill="none" stroke="#b8c0cf" stroke-width="2.2"/>
    <rect x="6.5" y="13.5" width="19" height="14.5" rx="2.4" fill="#ffc531" ${S}/>
    <path d="M16 18.5v4" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/><circle cx="16" cy="18.5" r="2" fill="${O}"/>`,
  check: `
    <circle cx="16" cy="16" r="12.5" fill="#22c55e" ${S}/>
    <path d="M10 16.5l4 4 8-9" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  close: `
    <path d="M8 8l16 16M24 8L8 24" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
    <path d="M8 8l16 16M24 8L8 24" stroke="#ff5a6a" stroke-width="3" stroke-linecap="round"/>`,
  question: `
    <circle cx="16" cy="16" r="12.5" fill="#c04ddb" ${S}/>
    <path d="M12 12.5c0-2.6 1.8-4.2 4.2-4.2 2.4 0 4 1.6 4 3.6 0 3.2-4.2 3.4-4.2 6.6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <circle cx="16" cy="23" r="1.9" fill="#fff"/>`,
  warning: `
    <path d="M16 3.5l13 23H3z" fill="#ffc531" ${S}/>
    <path d="M16 11.5v7.5" stroke="${O}" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="22.6" r="1.8" fill="${O}"/>`,
  hourglass: `
    <rect x="6" y="3" width="20" height="3.6" rx="1.2" fill="#8a4b26" ${S}/>
    <rect x="6" y="25.4" width="20" height="3.6" rx="1.2" fill="#8a4b26" ${S}/>
    <path d="M9 6.6h14c0 5-4.4 6.6-4.4 9.4s4.4 4.4 4.4 9.4H9c0-5 4.4-6.6 4.4-9.4S9 11.6 9 6.6z" fill="#e8f4ff" ${S}/>
    <path d="M11.5 10h9c-1 2-3.4 3.4-4.5 4.6-1.1-1.2-3.5-2.6-4.5-4.6zM10.6 24.4c.6-2.6 3.6-3.8 5.4-5.6 1.8 1.8 4.8 3 5.4 5.6z" fill="#ffb02e"/>`,
  tv: `
    <rect x="3" y="7" width="26" height="18" rx="3" fill="#6d47a0" ${S}/>
    <rect x="6" y="10" width="20" height="12" rx="1.6" fill="#6fd3ff"/>
    <path d="M14 12.8v6.4l5.4-3.2z" fill="#fff" ${S}/>
    ${line('M11 28.5h10M12 3.5l4 3.5 4-3.5', '#b8c0cf', 1.6)}`,
  play: `<circle cx="16" cy="16" r="12.5" fill="#22c55e" ${S}/><path d="M13 10.5v11l9-5.5z" fill="#fff" ${S}/>`,
  arrow: `<path d="M4 16h20M17 8.5l7.5 7.5-7.5 7.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  swap: `
    <path d="M6 13a10 10 0 0 1 17.6-5.4M26 19a10 10 0 0 1-17.6 5.4" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
    <path d="M6 13a10 10 0 0 1 17.6-5.4M26 19a10 10 0 0 1-17.6 5.4" fill="none" stroke="#3fd07a" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M25.5 3.5l-.6 6.8-6.6-1.6zM6.5 28.5l.6-6.8 6.6 1.6z" fill="#3fd07a" ${S}/>`,
  up: `
    <path d="M16 3.5L27 15h-6.5v13.5h-9V15H5z" fill="#3fd07a" ${S}/>
    <path d="M14 17v8" stroke="#bff5d3" stroke-width="1.8" stroke-linecap="round"/>`,
  chart: `
    ${line('M4 28.5h24.5', '#d6cfe8', 1.6)}
    <rect x="5.5" y="17" width="5" height="10" rx="1" fill="#3fa9ff" ${S}/>
    <rect x="13.5" y="11" width="5" height="16" rx="1" fill="#b86bff" ${S}/>
    <rect x="21.5" y="5" width="5" height="22" rx="1" fill="#3fd07a" ${S}/>`,
  target: `
    <circle cx="16" cy="16" r="12.5" fill="#fff" ${S}/><circle cx="16" cy="16" r="9" fill="#e2384d"/><circle cx="16" cy="16" r="5.6" fill="#fff"/><circle cx="16" cy="16" r="2.4" fill="#e2384d"/>
    ${line('M16 16L27 5M24 3.5l1 3.5 3.5 1', '#ffc531', 1.6)}`,
  dice: `
    <rect x="4.5" y="4.5" width="23" height="23" rx="5" fill="#f4f1ff" ${S}/>
    <circle cx="10.5" cy="10.5" r="2" fill="#e2384d"/><circle cx="16" cy="16" r="2" fill="#e2384d"/><circle cx="21.5" cy="21.5" r="2" fill="#e2384d"/><circle cx="21.5" cy="10.5" r="2" fill="#e2384d"/><circle cx="10.5" cy="21.5" r="2" fill="#e2384d"/>`,
  mask: `
    <path d="M4 6c8-2.4 16-2.4 24 0v8.5C28 22 22.6 28 16 28S4 22 4 14.5z" fill="#f4f1ff" ${S}/>
    <path d="M8.5 12.5c1.4-1.6 3.8-1.6 5.2 0M18.3 12.5c1.4-1.6 3.8-1.6 5.2 0" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M10 19c3.4 4 8.6 4 12 0" fill="#b86bff" ${S}/>
    <path d="M7 8.5c1.6-.6 3.2-1 4.8-1.2" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,
  infinity: `
    <path d="M16 16c-3-4-5-5.6-7.6-5.6a5.6 5.6 0 0 0 0 11.2C11 21.6 13 20 16 16s5-5.6 7.6-5.6a5.6 5.6 0 0 1 0 11.2C21 21.6 19 20 16 16z" fill="none" stroke="${O}" stroke-width="5.2"/>
    <path d="M16 16c-3-4-5-5.6-7.6-5.6a5.6 5.6 0 0 0 0 11.2C11 21.6 13 20 16 16s5-5.6 7.6-5.6a5.6 5.6 0 0 1 0 11.2C21 21.6 19 20 16 16z" fill="none" stroke="#b86bff" stroke-width="2.6"/>`,
  party: `
    <path d="M4 28l5.2-15.6L19.6 22.8z" fill="#ffc531" ${S}/>
    <path d="M6.4 21.4l4.2 4.2M7.8 17l7.2 7.2" stroke="#e2384d" stroke-width="2"/>
    <path d="M17 6c1.6 2.2.4 4.4 2.4 5.4M24 12.2c-2.2-1-3.6.6-5.4-.4M26 5.5l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z" fill="none" stroke="#b86bff" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="13" cy="5" r="1.4" fill="#3fa9ff"/><circle cx="27" cy="17" r="1.4" fill="#3fd07a"/><circle cx="21" cy="3" r="1.1" fill="#ff5fa2"/>`,
  broom: `
    <path d="M25 3L14.5 17" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M25 3L14.5 17" stroke="#9a5a30" stroke-width="2" stroke-linecap="round"/>
    <path d="M13 14.5l5 4-2 2.8c-1.6 3.4-6.4 6.8-12 7.2 1-4.6 3.6-9.8 7.2-11.6z" fill="#e8b45c" ${S}/>
    <path d="M10.5 20l-3.4 6M13.5 21.5l-3.4 5" stroke="#b5803a" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M12.4 15.2l5.6 4.4" stroke="#c22f42" stroke-width="2.4"/>`,
  map: `
    <path d="M3.5 7.5l7.5-3 10 3 7.5-3v20l-7.5 3-10-3-7.5 3z" fill="#f2deb0" ${S}/>
    <path d="M11 4.5v20M21 7.5v20" stroke="#b9925a" stroke-width="1.4"/>
    <path d="M7 19c3-1 4-4.4 7.4-4.6 3.2-.2 3.6 3.6 7.6 1.6" fill="none" stroke="#e2384d" stroke-width="1.8" stroke-dasharray="2 2" stroke-linecap="round"/>
    <path d="M22.5 9.5l3 3M25.5 9.5l-3 3" stroke="#e2384d" stroke-width="1.8" stroke-linecap="round"/>`,
  pin: `<path d="M16 29.5s-9-9.2-9-16a9 9 0 0 1 18 0c0 6.8-9 16-9 16z" fill="#ff8a1f" ${S}/><circle cx="16" cy="13.2" r="3.6" fill="#fff" ${S}/>`,
  stop: `<rect x="6" y="6" width="20" height="20" rx="3.4" fill="#fff" ${S}/>`,
  eye: `
    <path d="M2.5 16C6 9.5 10.6 6.5 16 6.5s10 3 13.5 9.5C26 22.5 21.4 25.5 16 25.5S6 22.5 2.5 16z" fill="#f4f1ff" ${S}/>
    <circle cx="16" cy="16" r="6.4" fill="#9b4dff" ${S}/><circle cx="16" cy="16" r="3" fill="${O}"/><circle cx="17.8" cy="13.8" r="1.4" fill="#fff"/>`,
  speaker: `
    <path d="M4 12h5.5L17 5.5v21L9.5 20H4z" fill="#d6cfe8" ${S}/>
    ${line('M21 11.5c1.4 1.2 2.2 2.8 2.2 4.5s-.8 3.3-2.2 4.5M24.5 8c2.4 2.2 3.8 5 3.8 8s-1.4 5.8-3.8 8', '#d6cfe8', 2)}`,
  music: `
    ${line('M12 23.5V6.5l15-3.5v17M12 10.5l15-3.5', '#d6cfe8', 2)}
    <ellipse cx="8.5" cy="24" rx="4.2" ry="3.4" fill="#b86bff" ${S}/><ellipse cx="23.5" cy="20.5" rx="4.2" ry="3.4" fill="#b86bff" ${S}/>`,
  vibrate: `
    <rect x="10" y="4" width="12" height="24" rx="2.6" fill="#6d47a0" ${S}/><rect x="12" y="7" width="8" height="15" rx="1" fill="#6fd3ff"/>
    ${line('M6 10.5l-2 2.2 2 2.2-2 2.2 2 2.2M26 10.5l2 2.2-2 2.2 2 2.2-2 2.2', '#ffc531', 1.6)}`,
  film: `
    <rect x="4" y="5" width="24" height="22" rx="2" fill="#6d47a0" ${S}/>
    <rect x="9" y="9" width="14" height="14" rx="1" fill="#ffb02e"/>
    <path d="M6.2 8.5h1M6.2 13h1M6.2 17.5h1M6.2 22h1M24.8 8.5h1M24.8 13h1M24.8 17.5h1M24.8 22h1" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  fast: `<path d="M3.5 7v18L15 16zM16 7v18l11.5-9z" fill="#ffc531" ${S}/>`,
  cart: `
    <path d="M8.6 10.6h18.6l-2.6 8.2H10.4z" fill="#3fd07a"/>
    ${line('M2.5 5h4l3.4 15h15.2L28.5 9.5H8', '#d9e1ee', 2)}
    <circle cx="12" cy="25.5" r="2.4" fill="#f4f1ff" ${S}/><circle cx="23" cy="25.5" r="2.4" fill="#f4f1ff" ${S}/>`,
  scroll: `
    <path d="M8 5.5h17.5v19c0 1.6-1.2 3-2.8 3H6.5c1.6 0 2.8-1.4 2.8-3V8.5c0-1.6-.6-3-1.3-3z" fill="#f2deb0" ${S}/>
    <path d="M4 8.5c0-1.6 1.4-3 3-3s2.6 1.4 2.6 3H4z" fill="#d9bd85" ${S}/>
    <path d="M12.5 11.5h9M12.5 15.5h9M12.5 19.5h6" stroke="#9a7a45" stroke-width="1.6" stroke-linecap="round"/>`,
  book: `
    <path d="M7 5c0-1.1.9-2 2-2h17v21.5H9c-1.1 0-2 .9-2 2z" fill="#7b3fd0" ${S}/>
    <path d="M7 26.5c0-1.1.9-2 2-2h17v4.5H9c-1.1 0-2-.9-2-2z" fill="#f2deb0" ${S}/>
    <path d="M11 3.4v20.6" stroke="#4b1f8a" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M22.5 3.2v5.6l-1.6-1.2-1.6 1.2V3.2" fill="#ff8a1f" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M13.2 14c1.6-3 3.6-4.4 5.4-4.4s3.8 1.4 5.4 4.4c-1.6 3-3.6 4.4-5.4 4.4s-3.8-1.4-5.4-4.4z" fill="#ffd54a" ${S}/>
    <circle cx="18.6" cy="14" r="2.1" fill="${O}"/><circle cx="19.3" cy="13.3" r=".7" fill="#fff"/>
    <path d="M13.6 21h8.4" stroke="#c7a0ff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>
    <path d="M13.4 6.4c.5-.9 1.2-1.5 2.1-1.8" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>`,
  globe: `
    <circle cx="16" cy="16" r="12.5" fill="#3fa9ff" ${S}/>
    <path d="M9 8.5c2 .6 2.6 2.6 1.6 4.4-1 1.6.4 3.4 2.4 3.4 2.4 0 2.8 2.8 1.4 4.6-1 1.4-.2 3.6.6 4.6M19.5 4.5c-.6 2 .6 3.6 2.4 4 2 .4 2.4 2.6 1 3.8-1.2 1.2-.4 3.2 1.4 3.4l3 .4" fill="#3fd07a" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M8.5 9.5c1-1.4 2.4-2.6 4-3.2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>`,
  palette: `
    <path d="M16 3.5C8.8 3.5 3.5 8.6 3.5 15.4c0 6.6 5.2 12.1 11.8 12.1 2 0 2.8-1.2 2.4-2.8-.6-2.4.8-4 3-4h2.6c3.4 0 5.2-2.2 5.2-5.4 0-6.6-5.6-11.8-12.5-11.8z" fill="#f2deb0" ${S}/>
    <circle cx="10" cy="13" r="2.2" fill="#e2384d"/><circle cx="15" cy="8.6" r="2.2" fill="#ffc531"/><circle cx="21.4" cy="10" r="2.2" fill="#3fa9ff"/><circle cx="9.4" cy="19.6" r="2.2" fill="#3fd07a"/>`,
  gear: `
    <path d="M14 3h4l.7 3.4 2.6 1.1 2.9-2 2.8 2.8-2 2.9 1.1 2.6L29 14v4l-3.4.7-1.1 2.6 2 2.9-2.8 2.8-2.9-2-2.6 1.1L18 29h-4l-.7-3.4-2.6-1.1-2.9 2-2.8-2.8 2-2.9-1.1-2.6L3 18v-4l3.4-.7 1.1-2.6-2-2.9 2.8-2.8 2.9 2 2.6-1.1z" fill="#b8c0cf" ${S}/>
    <circle cx="16" cy="16" r="4.4" fill="#3b2350" ${S}/>`,
  robot: `
    ${line('M16 4v4', '#8a93a5', 1.6)}<circle cx="16" cy="3.4" r="1.8" fill="#ff5a6a" ${S}/>
    <rect x="5.5" y="8" width="21" height="16.5" rx="4" fill="#b8c0cf" ${S}/>
    <rect x="9" y="11.5" width="14" height="7.5" rx="2.4" fill="#2a1838"/>
    <circle cx="12.6" cy="15.2" r="1.7" fill="#3fd07a"/><circle cx="19.4" cy="15.2" r="1.7" fill="#3fd07a"/>
    ${line('M3 14v6M29 14v6', '#8a93a5', 2)}
    <path d="M11 24.5v3.5h10v-3.5" fill="#8a93a5" ${S}/>`,
  feather: `
    <path d="M26.5 4C17 4.6 9 11 7.6 22.6l1.8 1.8C21 23 27.4 15 28 5.5z" fill="#7fd6ff" ${S}/>
    ${line('M4 28L22 10', '#e8f4ff', 1.6)}
    <path d="M12.5 19.5l7 .4M15.6 15.4l7.4-.6M19 11.6l6.4-1.4" stroke="#3a8fc4" stroke-width="1.4" stroke-linecap="round"/>`,
  magnet: `
    <path d="M6 6v9a10 10 0 0 0 20 0V6h-6.5v9a3.5 3.5 0 0 1-7 0V6z" fill="#e2384d" ${S}/>
    <path d="M6 6h6.5v4.5H6zM19.5 6H26v4.5h-6.5z" fill="#d9e1ee" ${S}/>
    <path d="M9 17.5c.6 2.6 2.4 4.4 4.8 5" fill="none" stroke="#ff9aa6" stroke-width="1.8" stroke-linecap="round"/>`,
  fang: `
    <path d="M6 5h20c0 2-1 3.4-2.6 4-1.2 7.6-3.8 15.2-5.6 18.6-.8 1.4-2.8 1.4-3.6 0-1.8-3.4-4.4-11-5.6-18.6C7 8.4 6 7 6 5z" fill="#f4f1ff" ${S}/>
    <path d="M12.2 10.5c.6 4.6 1.8 9 3 12" fill="none" stroke="#cfc6e4" stroke-width="1.8" stroke-linecap="round"/>`,
  bone: `
    <path d="M9.8 22.2l12.4-12.4a3.4 3.4 0 1 1 3.2-5.2 3.4 3.4 0 1 1-1.6 6.6L11.4 23.6a3.4 3.4 0 1 1-5.2 3.2 3.4 3.4 0 1 1 3.6-4.6z" fill="#efe9dc" ${S}/>
    <path d="M11 20.5l9.4-9.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`,
  dumbbell: `
    <rect x="3" y="10" width="5" height="12" rx="1.6" fill="#5a4a6e" ${S}/><rect x="24" y="10" width="5" height="12" rx="1.6" fill="#5a4a6e" ${S}/>
    <rect x="7.5" y="12.5" width="3.5" height="7" rx="1" fill="#8a7fa0" ${S}/><rect x="21" y="12.5" width="3.5" height="7" rx="1" fill="#8a7fa0" ${S}/>
    <path d="M11 16h10" stroke="${O}" stroke-width="4"/><path d="M11 16h10" stroke="#d9e1ee" stroke-width="2"/>`,
  team: `
    <circle cx="11" cy="13" r="6" fill="#7fc66a" ${S}/><circle cx="21" cy="13" r="6" fill="#b86bff" ${S}/>
    <path d="M3 28c0-5.4 3.6-8.4 8-8.4s8 3 8 8.4z" fill="#3d6b2c" ${S}/><path d="M13 28c0-5.4 3.6-8.4 8-8.4s8 3 8 8.4z" fill="#6d28d9" ${S}/>
    <circle cx="9.4" cy="12.6" r="1" fill="${O}"/><circle cx="12.6" cy="12.6" r="1" fill="${O}"/><circle cx="19.4" cy="12.6" r="1" fill="#ffd23f"/><circle cx="22.6" cy="12.6" r="1" fill="#ffd23f"/>`,
  sort: `
    <path d="M10 27V5M4.5 10.5L10 5l5.5 5.5M22 5v22M16.5 21.5L22 27l5.5-5.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
};

export type IconName = keyof typeof ICONS;

/** Emoji (senza selettore di variante) → icona disegnata. */
const EMOJI_MAP: Record<string, IconName> = {
  '🎃': 'pumpkin', '👻': 'ghost', '🦇': 'bat', '🕷': 'spider', '🕸': 'web', '💀': 'skull', '☠': 'skull',
  '⚰': 'coffin', '🪦': 'coffin', '🕯': 'candle', '🏮': 'candle',
  '🌙': 'moon', '🌒': 'moon', '🌘': 'moon', '🌑': 'moon', '🌕': 'fullmoon',
  '✨': 'sparkle', '💫': 'sparkle', '🎇': 'sparkle', '✦': 'sparkle', '🌟': 'star', '⭐': 'star',
  '🔥': 'fire', '🌋': 'fire', '⚡': 'bolt', '🌩': 'bolt', '❄': 'snowflake', '❅': 'snowflake', '🧊': 'snowflake', '🌫': 'fog',
  '🧪': 'potion_red', '⚗': 'potion_purple', '💧': 'drop', '🌊': 'drop', '🍯': 'honey',
  '❤': 'heart', '🩸': 'heart', '💚': 'heart_green', '💖': 'heart_pink',
  '🍬': 'candy', '🍭': 'lollipop', '🍫': 'chocolate', '🔮': 'orb', '💎': 'gem', '💠': 'gem_big',
  '👑': 'crown', '🪙': 'coin', '💰': 'coinbag', '🎁': 'gift', '🎀': 'ribbon',
  '🎄': 'tree', '🌳': 'tree', '🌲': 'tree', '⛄': 'snowman', '☃': 'snowman', '🔔': 'bell', '🧦': 'sock', '🛷': 'sleigh', '🦌': 'sleigh',
  '☕': 'cup', '🪨': 'coal', '😈': 'devil', '👹': 'devil', '👺': 'devil', '🧙': 'witch', '🧛': 'witch', '🧟': 'zombie',
  '⚔': 'swords', '🏃': 'run', '🎒': 'bag', '🛍': 'bag', '🛒': 'cart',
  '🏆': 'trophy', '🏅': 'medal', '🥇': 'medal_gold', '🥈': 'medal_silver', '🥉': 'medal_bronze',
  '🔒': 'lock', '✅': 'check', '✔': 'check', '❌': 'close', '✖': 'close', '❓': 'question', '❔': 'question', '⚠': 'warning',
  '⏳': 'hourglass', '⌛': 'hourglass', '📺': 'tv', '🎞': 'film', '▶': 'play', '➜': 'arrow', '➡': 'arrow', '⏩': 'fast',
  '🔄': 'swap', '🔁': 'swap', '📈': 'up', '⬆': 'up', '📊': 'chart', '🎯': 'target', '🎲': 'dice', '🎭': 'mask',
  '♾': 'infinity', '🎆': 'party', '🎉': 'party', '🧹': 'broom', '🗺': 'map', '📍': 'pin', '⏹': 'stop',
  '👁': 'eye', '🔊': 'speaker', '🎵': 'music', '📳': 'vibrate', '📜': 'scroll', '🌍': 'globe', '🎨': 'palette',
  '⚙': 'gear', '🤖': 'robot', '🪶': 'feather', '🧲': 'magnet', '🦷': 'fang', '🦴': 'bone', '💪': 'dumbbell', '↕': 'sort',
};

/** Icona per gli oggetti (le pozioni hanno colori diversi anche se l'emoji era la stessa). */
export const ITEM_ICONS: Record<string, IconName> = {
  pozione_sangue: 'potion_red', super_pozione: 'potion_crimson', iper_pozione: 'potion_purple',
  pozione_totale: 'heart_pink', elisir_spettrale: 'potion_green', candela_protettiva: 'candle',
  lacrime_banshee: 'drop', frammento_luna: 'moon', nettare_zucca: 'honey', caramella_rara: 'lollipop',
  pozione_non_morte: 'potion_black', caramella_stregata: 'candy', zucca_vuota: 'pumpkin', bara_antica: 'coffin',
  amuleto_maledetto: 'orb', rete_becchino: 'web', sfera_re_zucche: 'crown', cristallo_pp: 'gem', cristallo_pp_totale: 'gem_big',
};

/** Emoji, sequenze ZWJ e bandiere. */
export const EMOJI_RE = /(?:\p{Extended_Pictographic}|[\u2745\u2746\u2726\u2194-\u2199\u2B06\u2B07\u27A1\u279C])(?:\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?)*|[\u{1F1E6}-\u{1F1FF}]{2}/gu;

export function iconForEmoji(e: string): IconName | null {
  const key = e.replace(/\uFE0F/g, '');
  return EMOJI_MAP[key] ?? EMOJI_MAP[[...key][0]] ?? null;
}

const cache = new Map<string, string>();
/** Codice SVG completo di un'icona (per React e per il DOM). */
export function iconSvg(name: IconName): string {
  let s = cache.get(name);
  if (!s) {
    s = `<svg viewBox="0 0 32 32" width="100%" height="100%" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
    cache.set(name, s);
  }
  return s;
}

/** Toglie le emoji da un testo (e gli spazi che restano doppi). */
export function stripEmoji(text: string): string {
  if (!text) return text;
  const out = text.replace(EMOJI_RE, '');
  return out === text ? text : out.replace(/ {2,}/g, ' ').replace(/^[\s·:]+/, '').replace(/\s+([!.,?:])/g, '$1').trim();
}

/** Divide un testo in pezzi di testo e icone (le emoji senza icona vengono tolte). */
export function splitIcons(text: string): (string | { icon: IconName })[] {
  const parts: (string | { icon: IconName })[] = [];
  let last = 0;
  for (const m of text.matchAll(EMOJI_RE)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(text.slice(last, i));
    const icon = iconForEmoji(m[0]);
    if (icon) parts.push({ icon });
    last = i + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}
