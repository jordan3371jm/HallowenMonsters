// Fondale della lotta: cielo, luna, piani lontani e vicini, pavimento in
// prospettiva, nebbia e particelle del bioma. Solo trasformazioni e opacità
// animate (calcolate dalla scheda grafica), niente sfocature.
import { memo } from 'react';
import type { Biome } from './biomes';
import type { Weather } from '../progress';
import { biomeArt, floorDeco, floorSvg } from './backdropArt';
import { GIcon } from '../components/GameIcon';
import './backdrop.css';

type Particle = 'wisp' | 'firefly' | 'leaf' | 'dust' | 'ember' | 'spark';
const PARTICLES: Record<Biome, { kind: Particle; n: number } | null> = {
  cimitero: { kind: 'wisp', n: 5 },
  bosco: { kind: 'firefly', n: 9 },
  zucche: { kind: 'leaf', n: 6 },
  palude: { kind: 'wisp', n: 6 },
  cripta: { kind: 'dust', n: 10 },
  castello: null,
  ghiacci: null,
  arena: { kind: 'spark', n: 6 },
  altare: { kind: 'ember', n: 10 },
};
const NIGHT_BATS: Biome[] = ['cimitero', 'bosco', 'zucche', 'castello', 'altare'];

/** Posizioni fisse (stesse a ogni lotta) ma sparse. */
function spots(n: number, seed: number) {
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, () => ({ x: 4 + r() * 92, y: r(), d: r() * 8, t: 5 + r() * 6 }));
}

function BackdropBase({ biome, weather, still }: { biome: Biome; weather: Weather; still?: boolean }) {
  const art = biomeArt(biome);
  const p = PARTICLES[biome];
  const deco = floorDeco(art.floor);
  return (
    <div className={`bk wx-${weather} ${still ? 'bk-still' : ''}`} aria-hidden="true">
      <div className="bk-sky" />
      <div className="bk-stars" />
      {biome === 'ghiacci' && <div className="bk-aurora"><i /><i /></div>}
      <div className="bk-moon"><i /></div>
      <div className="bk-clouds"><i /><i /><i /></div>
      {biome === 'castello' && <div className="bk-lightning" />}
      <div className="bk-ground">
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" dangerouslySetInnerHTML={{ __html: floorSvg(art.floor) }} />
        {deco && <svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" dangerouslySetInnerHTML={{ __html: deco }} />}
      </div>
      {biome === 'palude' && <div className="bk-reflect" />}
      <div className="bk-far" style={{ backgroundImage: art.far }} />
      {art.landmarks.map((l, i) => (
        <div
          key={i}
          className="bk-landmark"
          style={{ backgroundImage: l.src, left: `${l.x}%`, height: `${l.h}cqh`, aspectRatio: String(l.ratio), ['--dy' as any]: `${l.dy ?? 0}cqh` }}
        />
      ))}
      <div className="bk-haze" />
      {art.mid && <div className="bk-mid" style={{ backgroundImage: art.mid }} />}
      {biome === 'cripta' && <><div className="bk-torch" style={{ left: '12%' }}><i /></div><div className="bk-torch" style={{ left: '88%' }}><i /></div></>}
      {biome === 'arena' && <><div className="bk-spot" style={{ left: '28%' }} /><div className="bk-spot" style={{ left: '72%' }} /></>}
      {biome === 'altare' && <><div className="bk-rock" style={{ left: '14%', top: '12%' }} /><div className="bk-rock bk-rock-2" style={{ left: '78%', top: '6%' }} /><div className="bk-rock bk-rock-3" style={{ left: '60%', top: '20%' }} /></>}
      {art.detail && <><div className="bk-detail bk-detail-a" style={{ backgroundImage: art.detail }} /><div className="bk-detail bk-detail-b" style={{ backgroundImage: art.detail }} /></>}
      <div className="bk-fog bk-fog-a" /><div className="bk-fog bk-fog-b" />
      {p && (
        <div className={`bk-particles bk-p-${p.kind}`}>
          {spots(p.n, biome.length * 131 + p.n).map((s, i) => (
            <i key={i} style={{ left: `${s.x}%`, top: `${p.kind === 'ember' || p.kind === 'leaf' ? 0 : 30 + s.y * 60}%`, animationDelay: `${-s.d}s`, animationDuration: `${s.t}s` }} />
          ))}
        </div>
      )}
      {NIGHT_BATS.includes(biome) && (
        <>
          <span className="bk-bat" style={{ top: '10%', left: '10%' }}><GIcon name="bat" size="1em" /></span>
          <span className="bk-bat bk-bat-2" style={{ top: '5%', left: '62%' }}><GIcon name="bat" size="1em" /></span>
        </>
      )}
    </div>
  );
}

/** Primo piano (davanti alle piattaforme): erba o rocce agli angoli, pioggia, neve, vignettatura. */
function BackdropFrontBase({ biome, weather, still }: { biome: Biome; weather: Weather; still?: boolean }) {
  const art = biomeArt(biome);
  return (
    <div className={`bk-front ${still ? 'bk-still' : ''}`} aria-hidden="true">
      {(biome === 'castello') && <div className="bk-rain" />}
      {(biome === 'ghiacci' || weather === 'notte_gelida') && <div className="bs-snow" />}
      {art.fore && <><div className="bk-fore bk-fore-l" style={{ backgroundImage: art.fore }} /><div className="bk-fore bk-fore-r" style={{ backgroundImage: art.fore }} /></>}
      <div className="bk-vignette" />
    </div>
  );
}

export const Backdrop = memo(BackdropBase);
export const BackdropFront = memo(BackdropFrontBase);
