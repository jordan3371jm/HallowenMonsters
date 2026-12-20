// Bestiario: tutti i mostri del gioco. Quelli mai incontrati sono sagome scure,
// quelli visti mostrano tipo e habitat, quelli catturati anche statistiche,
// abilità e linea evolutiva.
import { useMemo, useState } from 'react';
import type { Language } from '../i18n';
import { t, tMonster, tType } from '../i18n';
import { tAbilityName, tAbilityDesc } from '../abilities';
import type { MonsterType, PersistentData } from '../types';
import { typeColors } from '../data/monsters';
import { getMonsterIconPath } from '../data/monsterPNGIcons';
import { DEX, DEX_TOTAL, evolutionLine, dexMonster, type DexEntry } from '../bestiary';
import { scaleToLevel } from '../battle/encounters';
import { TypeBadge, TypeIcon } from './TypeIcons';
import { GIcon, ItemIcon } from './GameIcon';
import './bestiary.css';

interface Props {
  persistentData: PersistentData;
  lang: Language;
  onBack: () => void;
}

type Filter = 'all' | 'caught' | 'missing';
const TYPES: MonsterType[] = ['fuoco', 'acqua', 'erba', 'buio', 'spettro', 'tuono', 'ghiaccio', 'veleno', 'osso', 'ragno', 'zucca'];
/** Le statistiche si confrontano tutte allo stesso livello, come le statistiche base. */
const STAT_LEVEL = 50;

const num = (n: number) => `#${String(n).padStart(3, '0')}`;

export default function Bestiary({ persistentData, lang, onBack }: Props) {
  const caught = useMemo(() => new Set(persistentData.dexCaught ?? []), [persistentData.dexCaught]);
  const seen = useMemo(() => new Set([...(persistentData.dexSeen ?? []), ...caught]), [persistentData.dexSeen, caught]);
  const [filter, setFilter] = useState<Filter>('all');
  const [type, setType] = useState<MonsterType | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const caughtCount = DEX.filter(e => caught.has(e.m.id)).length;
  const seenCount = DEX.filter(e => seen.has(e.m.id)).length;

  const list = DEX.filter(e => {
    if (filter === 'caught' && !caught.has(e.m.id)) return false;
    if (filter === 'missing' && caught.has(e.m.id)) return false;
    // Il filtro per tipo non deve svelare i mostri mai visti
    if (type && (e.m.type !== type || !seen.has(e.m.id))) return false;
    return true;
  });

  // Statistiche al livello 50 e massimi per le barre (calcolati una volta)
  const statInfo = useMemo(() => {
    const scaled = new Map<string, { maxHp: number; attack: number; defense: number; speed: number }>();
    const max = { maxHp: 1, attack: 1, defense: 1, speed: 1 };
    for (const e of DEX) {
      const s = scaleToLevel(e.m, STAT_LEVEL).stats;
      scaled.set(e.m.id, s);
      max.maxHp = Math.max(max.maxHp, s.maxHp);
      max.attack = Math.max(max.attack, s.attack);
      max.defense = Math.max(max.defense, s.defense);
      max.speed = Math.max(max.speed, s.speed);
    }
    return { scaled, max };
  }, []);

  const entry = selected ? DEX.find(e => e.m.id === selected) : undefined;
  const state = (id: string) => (caught.has(id) ? 'caught' : seen.has(id) ? 'seen' : 'unseen');

  const renderDetail = (e: DexEntry) => {
    const st = state(e.m.id);
    const color = typeColors[e.m.type];
    const s = statInfo.scaled.get(e.m.id);
    const line = evolutionLine(e.m.id);
    const bars: [string, number, number, string][] = s ? [
      [t('starter.hp', lang), s.maxHp, statInfo.max.maxHp, '#4ade80'],
      [t('starter.atk', lang), s.attack, statInfo.max.attack, '#f87171'],
      [t('starter.def', lang), s.defense, statInfo.max.defense, '#60a5fa'],
      [t('starter.spd', lang), s.speed, statInfo.max.speed, '#facc15'],
    ] : [];
    return (
      <div className="dex-detail" style={{ ['--tc' as any]: st === 'unseen' ? '#4c3a66' : color }}>
        <div className="dex-detail-art">
          <div className="dex-detail-glow" />
          <div className="dex-detail-pad" />
          <img
            src={getMonsterIconPath(e.m.id) || ''}
            alt=""
            draggable={false}
            className={st === 'unseen' ? 'dex-silhouette' : ''}
          />
          {st === 'caught' && <span className="dex-detail-caught" title={t('dex.caught', lang)}><ItemIcon id="zucca_vuota" size={26} /></span>}
        </div>
        <div className="dex-detail-head">
          <span className="dex-num">{num(e.num)}</span>
          <h2 className="dex-detail-name">{st === 'unseen' ? '???' : tMonster(e.m.id, lang)}</h2>
        </div>
        {st !== 'unseen' && (
          <div className="dex-detail-tags">
            <TypeBadge type={e.m.type} label={tType(e.m.type, lang)} small />
            <span className={`dex-habitat dex-habitat-${e.habitat}`}>{t(`dex.habitat.${e.habitat}`, lang)}</span>
          </div>
        )}
        {st === 'unseen' && <p className="dex-hint"><GIcon name="question" /> {t('dex.unseen_hint', lang)}</p>}
        {st === 'seen' && <p className="dex-hint"><ItemIcon id="zucca_vuota" /> {t('dex.catch_hint', lang)}</p>}
        {st === 'caught' && (
          <>
            <div className="dex-block">
              <h3>{t('dex.base_stats', lang)} <small>Lv.{STAT_LEVEL}</small></h3>
              {bars.map(([label, v, max, c]) => (
                <div key={label} className="dex-stat">
                  <span className="dex-stat-label">{label}</span>
                  <span className="dex-stat-track"><span style={{ width: `${Math.max(6, (v / max) * 100)}%`, background: c }} /></span>
                  <span className="dex-stat-val">{v}</span>
                </div>
              ))}
            </div>
            <div className="dex-block">
              <h3>{t('dex.ability', lang)}</h3>
              <p className="dex-ability"><b>{tAbilityName(e.m.ability, lang)}</b> <span>{tAbilityDesc(e.m.ability, lang)}</span></p>
            </div>
          </>
        )}
        {st !== 'unseen' && (
          <div className="dex-block">
            <h3>{t('dex.evolution', lang)}</h3>
            {line.length < 2 ? <p className="dex-muted">{t('dex.no_evolution', lang)}</p> : (
              <div className="dex-evo">
                {line.map((step, i) => {
                  const known = seen.has(step.id);
                  const m = dexMonster(step.id);
                  return (
                    <div key={step.id} className="dex-evo-step">
                      {i > 0 && <span className="dex-evo-arrow"><GIcon name="arrow" size="0.9em" /><small>Lv.{step.level}</small></span>}
                      <button
                        className={`dex-evo-mon ${step.id === e.m.id ? 'on' : ''}`}
                        onClick={() => setSelected(step.id)}
                        title={known && m ? tMonster(m.id, lang) : '???'}
                      >
                        <img src={getMonsterIconPath(step.id) || ''} alt="" draggable={false} className={known ? '' : 'dex-silhouette'} loading="lazy" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="dex-screen min-h-screen">
      <div className="dex-wrap">
        <header className="dex-header">
          <h1 className="dex-title"><GIcon name="book" size="1.1em" /> {t('title.bestiary', lang)}</h1>
          <button onClick={onBack} className="dex-back">← {t('metashop.back', lang)}</button>
        </header>

        <div className="dex-progress">
          <div className="dex-counts">
            <span><GIcon name="eye" /> {t('dex.seen', lang)} <b>{seenCount}</b></span>
            <span><ItemIcon id="zucca_vuota" /> {t('dex.caught', lang)} <b>{caughtCount}</b>/{DEX_TOTAL}</span>
          </div>
          <div className="dex-bar"><span style={{ width: `${(caughtCount / DEX_TOTAL) * 100}%` }} /><span className="seen" style={{ width: `${(seenCount / DEX_TOTAL) * 100}%` }} /></div>
          {caughtCount >= DEX_TOTAL && <p className="dex-complete"><GIcon name="crown" /> {t('dex.complete', lang)}</p>}
        </div>

        <div className="dex-filters">
          <div className="dex-tabs" role="tablist">
            {(['all', 'caught', 'missing'] as Filter[]).map(f => (
              <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
                {f === 'all' ? t('dex.filter_all', lang) : f === 'caught' ? t('dex.caught', lang) : t('dex.filter_missing', lang)}
              </button>
            ))}
          </div>
          <div className="dex-types">
            {TYPES.map(ty => (
              <button
                key={ty}
                className={`dex-type ${type === ty ? 'on' : ''}`}
                onClick={() => setType(type === ty ? null : ty)}
                title={tType(ty, lang)}
                aria-pressed={type === ty}
              >
                <TypeIcon type={ty} size={22} />
              </button>
            ))}
          </div>
        </div>

        <div className="dex-body">
          <div className="dex-grid">
            {list.map(e => {
              const st = state(e.m.id);
              return (
                <button
                  key={e.m.id}
                  className={`dex-card dex-${st} ${selected === e.m.id ? 'on' : ''}`}
                  style={{ ['--tc' as any]: st === 'unseen' ? '#3b2a55' : typeColors[e.m.type] }}
                  onClick={() => setSelected(e.m.id)}
                >
                  <span className="dex-card-num">{num(e.num)}</span>
                  {st === 'caught' && <span className="dex-card-caught"><ItemIcon id="zucca_vuota" size={16} /></span>}
                  <img src={getMonsterIconPath(e.m.id) || ''} alt="" draggable={false} loading="lazy" className={st === 'unseen' ? 'dex-silhouette' : ''} />
                  <span className="dex-card-name">{st === 'unseen' ? '???' : tMonster(e.m.id, lang)}</span>
                </button>
              );
            })}
          </div>
          {/* Su schermi larghi la scheda resta a fianco; su telefono si apre sopra la griglia */}
          {entry && (
            <div className="dex-side" onClick={ev => { if (ev.target === ev.currentTarget) setSelected(null); }}>
              <div className="dex-side-card">
                <button className="dex-close" onClick={() => setSelected(null)} aria-label="Close"><GIcon name="close" /></button>
                {renderDetail(entry)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
