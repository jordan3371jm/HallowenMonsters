import React from 'react';
import { iconSvg, iconForEmoji, splitIcons, ITEM_ICONS, type IconName } from '../icons/gameIcons';

interface GIconProps {
  name: IconName;
  /** Lato in px, oppure una misura CSS (es. '1.2em'). */
  size?: number | string;
  className?: string;
  title?: string;
  style?: React.CSSProperties;
}

/** Icona disegnata del gioco. */
export function GIcon({ name, size = '1.15em', className = '', title, style }: GIconProps) {
  const s = typeof size === 'number' ? `${size}px` : size;
  return (
    <span
      className={`gicon ${className}`}
      style={{ width: s, height: s, ...style }}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: iconSvg(name) }}
    />
  );
}

/** Icona al posto di un'emoji salvata nei dati (oggetti, potenziamenti, meteo...). */
export function Emo({ e, size, className, fallback = 'sparkle' }: { e?: string | null; size?: number | string; className?: string; fallback?: IconName | null }) {
  const name = (e && iconForEmoji(e)) || fallback;
  return name ? <GIcon name={name} size={size} className={className} /> : null;
}

/** Icona di un oggetto (per id). */
export function ItemIcon({ id, size, className }: { id: string; size?: number | string; className?: string }) {
  return <GIcon name={ITEM_ICONS[id] ?? 'potion_red'} size={size} className={className} />;
}

/** Testo con le emoji sostituite dalle icone (quelle senza icona vengono tolte). */
export function IconText({ text, size }: { text: string; size?: number | string }) {
  const parts = splitIcons(text);
  return (
    <>
      {parts.map((p, i) => typeof p === 'string'
        ? <React.Fragment key={i}>{p}</React.Fragment>
        : <GIcon key={i} name={p.icon} size={size} />)}
    </>
  );
}
