import { createPortal } from 'react-dom';
import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { GameState, Monster, ItemType, MapNode, MapNodeType, StatusEffect, PersistentData, MetaUpgrade } from './types';
import { starters, typeColors } from './data/monsters';
import { Language, t, tMonster, tItem, tItemDesc, tMove, tType } from './i18n';
import { tAbilityName, tAbilityDesc } from './abilities';
import { defaultUpgrades, calculateCursedCoinsReward, canPurchaseUpgrade, getUpgradeCost } from './metaShop';

import {
  advanceObjectives, generateDailyObjectives, generateMonthlyObjectives, generateWeeklyObjectives,
  getDailyPeriodKey, getLoginReward, getMonthlyPeriodKey, getWeeklyPeriodKey, initializeAchievements,
  checkAchievements, migrateObjectives,
} from './rewards';
import { dailyObjectiveTranslations, achievementTranslations } from './rewardTranslations';
import MonsterIcon from './components/MonsterIcons';
import { CoinIcon, ShopIcon, TargetIcon, TrophyIcon, ChartIcon, GearIcon, PlayIcon, FilmIcon } from './components/UIIcons';
import { getMonsterIconPath } from './data/monsterPNGIcons';
import { defaultItems, shopPrices } from './data/items';

import { showToast } from './toast';
import {
  getRandomWeather, weatherInfo, deepClone, getUpgradeLevel, hasUpgrade, applyMetaBonusesToMonster, applyUpgradesToItems, getItemStackCapacity, getDefaultPersistentData, migratePersistentData, AD_COINS_REWARD, FINAL_REWARD, STORE_PRODUCTS, AD_COINS_DAILY_LIMIT, getAdCoinsLeft, savePersistentData, type Weather,
} from './progress';


import { ScreenTransition } from './components/BattleAnimations';
import BattleScreen, { type BattleFinish, type BattleRewards } from './battle/BattleScreen';
import { createBattleState, cleanupAfterBattle, expForLevel, raiseToLevel, type BattleConfig, type BattleState, type Outcome, type TurnStats } from './battle/engine';
import { buildEncounter, FINAL_WAVE, XMAS_EFFECTS_FROM_WAVE, type EncounterKind } from './battle/encounters';
import { generateMap, MAP_STEPS, stepOf, stepsCompleted } from './map';
import { GameSettings, defaultSettings, normalizeSettings } from './settings';
import { playSfx, setMusic, setAudioSettings, setPlatformAudio, setPlatformPaused, unlockAudio } from './audio';
import { TypeBadge } from './components/TypeIcons';
import { setPerfActive } from './perf';
import { bestiaryCounts, withDex } from './bestiary';
import { GIcon, Emo, ItemIcon, IconText } from './components/GameIcon';
import type { IconName } from './icons/gameIcons';
import {
  isChristmasActive, canOpenGiftToday, giftReward, giftDayOf, giftsOpenedThisEdition, daysToChristmas, dayKey,
  FESTIVE_CANDY_MULT, FESTIVE_COIN_BONUS,
} from './christmas';
import { apText, applyAutoUpgrades, chooseLeadIndex, chooseNode, chooseStarter, planShop } from './autopilot';
import {
  initializePlaygama,
  getPlatformLanguage,
  getIsPaused,
  getIsAudioEnabled,
  onPauseChanged,
  onAudioChanged,
  loadAll,
  saveAll,
  saveData,
  queueSave,
  dropQueuedSave,
  sendGameReady,
  sendPlatformMessage,
  trackEvent,
  setLeaderboardScore,
  showInterstitialAd,
  showRewardedAd,
  cancelRewardedAd,
  setGameBanner,
  isPaymentsSupported,
  getPaymentsCatalog,
  getActivePurchases,
  purchaseProduct,
  consumeProduct,
  isLeaderboardAvailable,
  getLeaderboardEntries,
  type CatalogItem,
  type LeaderboardEntry,
  isRewardedAvailable,
  type RewardedAdResult,
} from './playgama';

type ChallengePeriod = 'daily' | 'weekly' | 'monthly';

// Schermate secondarie caricate solo quando servono (avvio più leggero)
const MetaShop = lazy(() => import('./MetaShop'));
const Statistics = lazy(() => import('./components/Statistics'));
const Settings = lazy(() => import('./components/Settings'));
const Bestiary = lazy(() => import('./components/Bestiary'));

/** Partita in corso salvata nello Storage (senza i dati permanenti, salvati a parte). */
interface SavedRun {
  v: 1;
  savedAt: number;
  state: Omit<GameState, 'persistentData'>;
  amuletReviveUsed: boolean;
  runCatches: number;
  /** Lotta in corso: si riprende da qui, con lo stesso incontro e i PS del turno salvato. */
  battle?: SavedBattle;
}

interface SavedBattle {
  nodeId: number; // nodo della mappa della lotta
  state: BattleState;
  encounter: EncounterKind;
  nodeType: MapNodeType;
  rewards: BattleRewards;
  /** Lotta già conclusa (vittoria, sconfitta o fuga) prima del riavvio della pagina. */
  outcome?: 'victory' | 'defeat' | 'escaped';
}

const RUN_KEY = 'halloween_monsters_run';
// Fasi in cui la partita si può riprendere (in battaglia si salva lo stato della mappa)
const RESUMABLE_PHASES = ['map', 'shop', 'event'];

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [persistentData, setPersistentData] = useState<PersistentData>(getDefaultPersistentData());
  // Bug fix: la ricompensa di login e gli obiettivi giornalieri partono solo
  // DOPO il caricamento asincrono dal Playgama storage, altrimenti il dato
  // cloud (con lastLoginDate di ieri) sovrascriveva quello appena aggiornato
  // e la ricompensa veniva accreditata due volte
  const [dataLoaded, setDataLoaded] = useState(false);
  
  const [gameState, setGameState] = useState<GameState>({
    phase: 'title',
    team: [],
    items: deepClone(defaultItems),
    candies: 50,
    cursedCoins: 0,
    medals: [],
    currentWave: 1,
    map: [],
    currentNode: -1,
    battleEnemies: [],
    activeEnemyIndex: 0,
    battleCatchable: false,
    battleLog: [],
    selectedMonsterIndex: 0,
    isPlayerTurn: true,
    battleOver: false,
    battleWon: false,
    healsUsed: 0,
    showAdModal: false,
    adType: null,
    adsToWatch: 0,
    adsWatched: 0,
    persistentData: getDefaultPersistentData(),
  });

  // Salvataggio con debounce: raggruppa piu' modifiche ravvicinate in una sola
  // scrittura (meno lavoro su localStorage e sullo storage di Playgama).
  const pendingSaveRef = useRef<PersistentData | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushSave = () => {
    if (saveTimerRef.current) { clearTimeout(saveTimerRef.current); saveTimerRef.current = null; }
    if (pendingSaveRef.current) {
      savePersistentData(pendingSaveRef.current);
      pendingSaveRef.current = null;
    }
  };
  useEffect(() => {
    if (dataLoaded) {
      pendingSaveRef.current = persistentData;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(flushSave, 800);
    }
    setGameState(prev => ({ ...prev, persistentData }));
  }, [persistentData, dataLoaded]);
  // Salva subito quando la scheda viene nascosta/chiusa (nessuna perdita di progressi)
  useEffect(() => {
    const onHide = () => { if (document.hidden) flushSave(); };
    const onUnload = () => flushSave();
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onUnload);
    window.addEventListener('beforeunload', onUnload);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onUnload);
      window.removeEventListener('beforeunload', onUnload);
      flushSave();
    };
  }, []);

  // Ref sempre aggiornato allo stato: evita letture stale nelle callback
  // schedulate con setTimeout (es. executePlayerAttack dopo il turno nemico)
  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  // Frequenza interstitial: istante dell'ultima pubblicità mostrata e avvio gioco
  const lastInterstitialRef = useRef(0);
  // Avvio: Bridge, caricamento di tutti i dati in un'unica chiamata Storage,
  // lingua (salvata o della piattaforma), audio/pausa, poi game_ready.
  useEffect(() => {
    const initGame = async () => {
      await initializePlaygama();

      const saved = await loadAll<Record<string, any>>({
        halloween_monsters_persistent: null,
        halloween_monsters_lang: null,
        halloween_monsters_settings: null,
        halloween_monsters_run: null,
        // chiavi delle versioni precedenti (impostazioni separate)
        battleEffects: null,
        screenShake: null,
        animations: null,
      });

      const supported: Language[] = ['en', 'it', 'fr', 'es', 'tr'];
      const savedLang = saved.halloween_monsters_lang as Language | null;
      setLang(savedLang && supported.includes(savedLang) ? savedLang : getPlatformLanguage());

      const loadedSettings = normalizeSettings(saved.halloween_monsters_settings, {
        battleEffects: saved.battleEffects, screenShake: saved.screenShake, animations: saved.animations,
      });
      setSettings(loadedSettings);
      setAudioSettings({ sfx: loadedSettings.sfx, music: loadedSettings.music });

      // Anche un salvataggio senza run completate può contenere monete,
      // potenziamenti o sfide: non scartarlo in base a totalRuns.
      setPersistentData(migratePersistentData(saved.halloween_monsters_persistent || getDefaultPersistentData()));
      const run = saved.halloween_monsters_run;
      if (run && run.v === 1 && run.state && Array.isArray(run.state.team) && run.state.team.length) setSavedRun(run);
      setDataLoaded(true);

      // Audio e pausa della piattaforma (pubblicità, cambio scheda)
      setPlatformAudio(getIsAudioEnabled());
      setPlatformPaused(getIsPaused());
      onAudioChanged(enabled => setPlatformAudio(enabled));
      onPauseChanged(paused => setPlatformPaused(paused));

      // Rimuove la schermata di caricamento e segnala che il gioco è pronto
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      document.getElementById('boot')?.remove();
      sendGameReady();
    };

    initGame().catch(() => {
      setDataLoaded(true);
      document.getElementById('boot')?.remove();
    });
  }, []);

  // Salva le impostazioni e le applica all'audio
  const updateSettings = (next: GameSettings) => {
    if (next.autopilot !== settings.autopilot) {
      // Nuova sessione dell'autopilota: conta partite e monete guadagnate da qui
      autoSessionRef.current = { runs: 0, startCoins: persistentData.cursedCoins, spent: 0 };
      autoCooldownRef.current = 0;
      autoStartAtRef.current = 0;
      autoTitleStageRef.current = 0;
      setAutoCountdown(null);
      trackEvent('autopilot', { on: next.autopilot });
      if (!next.autopilot) showToast(`🤖 ${apText('stopped', lang)}`);
    }
    setSettings(next);
    setAudioSettings({ sfx: next.sfx, music: next.music });
    saveData('halloween_monsters_settings', next);
    trackEvent('settings_changed', { music: next.music, sfx: next.sfx, effects: next.effects, fast: next.fastBattle });
  };

  const changeLanguage = (next: Language) => {
    setLang(next);
    saveData('halloween_monsters_lang', next);
  };

  // Musica: battaglia durante le lotte, tema notturno altrove
  useEffect(() => {
    if (!dataLoaded) return;
    setMusic(gameState.phase === 'battle' ? 'battle' : 'menu');
    setPerfActive(gameState.phase === 'battle');
    // Banner in basso in ogni schermata, battaglia compresa (spazio riservato)
    setGameBanner(true);
  }, [gameState.phase, dataLoaded]);

  // Login giornaliero e inizializzazione obiettivi
  useEffect(() => {
    if (!dataLoaded) return;
    const today = getDailyPeriodKey();
    const thisWeek = getWeeklyPeriodKey();
    const thisMonth = getMonthlyPeriodKey();
    
    // Inizializza achievements se vuoti
    if (persistentData.achievements.length === 0) {
      setPersistentData(prev => ({
        ...prev,
        achievements: initializeAchievements(),
      }));
    }
    
    // Inizializza o rinnova le tre serie di sfide nel rispettivo periodo.
    setPersistentData(prev => ({
      ...prev,
      ...(prev.dailyObjectivesDate !== today
        ? { dailyObjectives: generateDailyObjectives(), dailyObjectivesDate: today }
        : {}),
      ...(prev.weeklyObjectivesWeek !== thisWeek
        ? { weeklyObjectives: generateWeeklyObjectives(), weeklyObjectivesWeek: thisWeek }
        : {}),
      ...(prev.monthlyObjectivesMonth !== thisMonth
        ? { monthlyObjectives: generateMonthlyObjectives(), monthlyObjectivesMonth: thisMonth }
        : {}),
    }));
    
    // Controlla login giornaliero
    if (persistentData.lastLoginDate !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const isConsecutive = persistentData.lastLoginDate === yesterday.toDateString();
      
      const newStreak = isConsecutive ? persistentData.loginStreak + 1 : 1;
      const loginReward = getLoginReward(newStreak);
      
      setPersistentData(prev => ({
        ...prev,
        lastLoginDate: today,
        loginStreak: newStreak,
        cursedCoins: prev.cursedCoins + loginReward,
      }));
      
      // Mostra notifica ricompensa login
      setTimeout(() => {
        showToast(t('alert.login_daily', lang).replace('{streak}', String(newStreak)).replace('{reward}', String(loginReward)));
      }, 500);
    }
  }, [dataLoaded]);

  // Rinnova le sfide se il gioco resta aperto oltre il cambio di giorno,
  // settimana o mese, e quando il giocatore torna alla scheda.
  useEffect(() => {
    if (!dataLoaded) return;
    const refreshPeriods = () => {
      const today = getDailyPeriodKey();
      const thisWeek = getWeeklyPeriodKey();
      const thisMonth = getMonthlyPeriodKey();
      setPersistentData(prev => {
        if (
          prev.dailyObjectivesDate === today &&
          prev.weeklyObjectivesWeek === thisWeek &&
          prev.monthlyObjectivesMonth === thisMonth
        ) return prev;
        return {
          ...prev,
          ...(prev.dailyObjectivesDate !== today
            ? { dailyObjectives: generateDailyObjectives(), dailyObjectivesDate: today }
            : {}),
          ...(prev.weeklyObjectivesWeek !== thisWeek
            ? { weeklyObjectives: generateWeeklyObjectives(), weeklyObjectivesWeek: thisWeek }
            : {}),
          ...(prev.monthlyObjectivesMonth !== thisMonth
            ? { monthlyObjectives: generateMonthlyObjectives(), monthlyObjectivesMonth: thisMonth }
            : {}),
        };
      });
    };
    const onFocus = () => refreshPeriods();
    const timer = setInterval(refreshPeriods, 60_000);
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [dataLoaded]);

  // Tracking tempo di gioco
  useEffect(() => {
    // Prima ogni secondo: ogni tick ridisegnava tutta l'app e riscriveva il
    // salvataggio (localStorage + Playgama). Ora accumula a blocchi di 10s e
    // solo mentre la pagina e' visibile.
    const TICK_S = 10;
    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setPersistentData(prev => ({
        ...prev,
        totalPlayTime: prev.totalPlayTime + TICK_S,
      }));
    }, TICK_S * 1000);
    return () => clearInterval(interval);
  }, []);

  const purchaseUpgrade = (upgradeId: string) => {
    const target = persistentData.upgrades.find(u => u.id === upgradeId);
    if (target && canPurchaseUpgrade(target, persistentData.upgrades, persistentData.cursedCoins)) {
      playSfx('coin');
      trackEvent('upgrade_purchased', { upgrade_id: upgradeId, level: (target.currentLevel || 0) + 1, price: getUpgradeCost(target) });
    } else {
      playSfx('ui_error');
    }
    // Controlla costo, requisiti e livello sullo stato più recente: evita
    // acquisti doppi e saldo negativo se il giocatore clicca rapidamente.
    setPersistentData(prev => {
      const upgrade = prev.upgrades.find(u => u.id === upgradeId);
      if (!upgrade || !canPurchaseUpgrade(upgrade, prev.upgrades, prev.cursedCoins)) return prev;
      const cost = getUpgradeCost(upgrade);
      return {
        ...prev,
        cursedCoins: prev.cursedCoins - cost,
        upgrades: prev.upgrades.map(u => u.id === upgradeId
          ? { ...u, currentLevel: u.maxLevel ? (u.currentLevel || 0) + 1 : u.currentLevel, purchased: true }
          : u),
      };
    });
  };

  const addCursedCoins = (amount: number) => {
    setPersistentData(prev => ({
      ...prev,
      cursedCoins: prev.cursedCoins + amount,
    }));
  };

  const updateChallengeProgress = (trackId: string, amount = 1, mode: 'add' | 'max' = 'add') => {
    const today = getDailyPeriodKey();
    const thisWeek = getWeeklyPeriodKey();
    const thisMonth = getMonthlyPeriodKey();
    setPersistentData(prev => {
      const daily = prev.dailyObjectivesDate === today
        ? prev.dailyObjectives
        : generateDailyObjectives();
      const weekly = prev.weeklyObjectivesWeek === thisWeek
        ? prev.weeklyObjectives
        : generateWeeklyObjectives();
      const monthly = prev.monthlyObjectivesMonth === thisMonth
        ? prev.monthlyObjectives
        : generateMonthlyObjectives();
      return {
        ...prev,
        dailyObjectives: advanceObjectives(daily, trackId, amount, mode),
        dailyObjectivesDate: today,
        weeklyObjectives: advanceObjectives(weekly, trackId, amount, mode),
        weeklyObjectivesWeek: thisWeek,
        monthlyObjectives: advanceObjectives(monthly, trackId, amount, mode),
        monthlyObjectivesMonth: thisMonth,
      };
    });
  };

  // Gli obiettivi di ondata misurano il record raggiunto, non sommano il
  // numero dell'ondata a ogni passaggio.
  const objectiveTrackIds: Record<string, string> = {
    defeat_5_monsters: 'defeat_monster',
    catch_2_monsters: 'catch_monster',
    win_3_battles: 'win_battle',
    use_10_moves: 'use_move',
    reach_wave_5: 'reach_wave',
  };

  const updateDailyObjective = (objectiveId: string, increment = 1) => {
    updateChallengeProgress(
      objectiveTrackIds[objectiveId] || objectiveId,
      increment,
      objectiveId === 'reach_wave_5' ? 'max' : 'add',
    );
  };

  const claimChallengeReward = (period: ChallengePeriod, objectiveId: string) => {
    const periodKey = period === 'daily'
      ? getDailyPeriodKey()
      : period === 'weekly'
        ? getWeeklyPeriodKey()
        : getMonthlyPeriodKey();
    setPersistentData(prev => {
      const objectives = period === 'daily'
        ? prev.dailyObjectives
        : period === 'weekly'
          ? prev.weeklyObjectives
          : prev.monthlyObjectives;
      const savedPeriodKey = period === 'daily'
        ? prev.dailyObjectivesDate
        : period === 'weekly'
          ? prev.weeklyObjectivesWeek
          : prev.monthlyObjectivesMonth;
      const objective = objectives.find(item => item.id === objectiveId);
      if (savedPeriodKey !== periodKey || !objective?.completed || objective.claimed) return prev;
      const updated = objectives.map(item => item.id === objectiveId ? { ...item, claimed: true } : item);
      return {
        ...prev,
        ...(period === 'daily'
          ? { dailyObjectives: updated }
          : period === 'weekly'
            ? { weeklyObjectives: updated }
            : { monthlyObjectives: updated }),
        cursedCoins: prev.cursedCoins + objective.reward,
      };
    });
  };

  const claimDailyObjectiveReward = (objectiveId: string) => {
    claimChallengeReward('daily', objectiveId);
  };

  // Controlla e sblocca achievement
  const checkAndUnlockAchievements = () => {
    setPersistentData(prev => {
      const stats = {
        totalRuns: prev.totalRuns,
        totalWins: prev.totalWins,
        bestWave: prev.bestWave,
        totalMonstersDefeated: prev.totalMonstersDefeated,
        totalMonstersCaught: prev.totalMonstersCaught,
        totalGymLeadersDefeated: prev.totalGymLeadersDefeated,
        longestWinStreak: prev.longestWinStreak,
      };
      
      const { newAchievements, updatedAchievements } = checkAchievements(prev.achievements, stats);
      
      if (newAchievements.length > 0) {
        const names = newAchievements.map(id => achievementTranslations[lang]?.[id]?.name || id).join(', ');
        const reward = updatedAchievements.filter(a => newAchievements.includes(a.id)).reduce((sum, a) => sum + a.reward, 0);
        setTimeout(() => {
          showToast(t('alert.achievement_unlocked', lang).replace('{names}', names).replace('{reward}', String(reward)));
          playSfx('levelup');
          sendPlatformMessage('player_got_achievement');
          trackEvent('achievement_unlocked', { count: newAchievements.length });
        }, 0);
        // Segna come non riscossi
        const achievementsWithClaimed = updatedAchievements.map(ach => {
          if (newAchievements.includes(ach.id)) {
            return { ...ach, claimed: false };
          }
          return ach;
        });
        
        return {
          ...prev,
          achievements: achievementsWithClaimed,
        };
      }
      
      return {
        ...prev,
        achievements: updatedAchievements,
      };
    });
  };

  // Riscuoti ricompensa achievement
  const claimAchievementReward = (achievementId: string) => {
    setPersistentData(prev => {
      const achievement = prev.achievements.find(a => a.id === achievementId);
      if (!achievement?.unlocked || achievement.claimed) return prev;
      return {
        ...prev,
        achievements: prev.achievements.map(ach => ach.id === achievementId ? { ...ach, claimed: true } : ach),
        cursedCoins: prev.cursedCoins + achievement.reward,
      };
    });
  };

  const [challengeTab, setChallengeTab] = useState<ChallengePeriod>('daily');
  // Pozione della Non-Morte e altri effetti di lotta sono gestiti dal motore
  const [amuletReviveUsed, setAmuletReviveUsed] = useState(false);
  const [selectedStarters, setSelectedStarters] = useState<Monster[]>([]);
  const [showTeamOrder, setShowTeamOrder] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Impostazioni (audio, effetti, velocità) salvate su Playgama Storage
  const [settings, setSettings] = useState<GameSettings>(defaultSettings);

  // Autopilota: stato della sessione (vedi autopilotStep più sotto)
  const autoSessionRef = useRef({ runs: 0, startCoins: 0, spent: 0 });
  const autoCooldownRef = useRef(0);
  const autoStartAtRef = useRef(0);
  const autoTitleStageRef = useRef(0);
  const autoShopKeyRef = useRef('');
  const [autoCountdown, setAutoCountdown] = useState<number | null>(null);

  // Lotta in corso e pubblicità
  interface ActiveBattle { key: number; nodeId: number; state: BattleState; cfg: BattleConfig; encounter: EncounterKind; nodeType: MapNodeType; rewards: BattleRewards }
  const [activeBattle, setActiveBattle] = useState<ActiveBattle | null>(null);
  const activeBattleRef = useRef<ActiveBattle | null>(null);
  activeBattleRef.current = activeBattle;
  const battleKeyRef = useRef(0);
  const runCatchesRef = useRef(0);
  const [adOffer, setAdOffer] = useState<'heal' | 'revive' | 'coins' | null>(null);
  const [adLoading, setAdLoading] = useState(false);
  const [finalVictory, setFinalVictory] = useState(false);
  // Partita in corso salvata: se la pagina si chiude senza aver perso, si riprende da qui
  const [savedRun, setSavedRun] = useState<SavedRun | null>(null);
  const [storeOpen, setStoreOpen] = useState(false);
  const [storeCatalog, setStoreCatalog] = useState<CatalogItem[]>([]);
  const [storeBusy, setStoreBusy] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);
  const [boardEntries, setBoardEntries] = useState<LeaderboardEntry[] | null>(null);
  const [doubleAdWave, setDoubleAdWave] = useState(0);
  // Evento stagionale Natale Stregato (1 dicembre - 10 gennaio): deciso all'avvio
  const [christmas] = useState(() => isChristmasActive());
  const [eventIcon, setEventIcon] = useState('🔮');

  // Salvataggio automatico della partita in corso (solo fuori dalle lotte: una
  // lotta interrotta si ripete dalla mappa). Si cancella a fine partita.
  const runSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!dataLoaded || !RESUMABLE_PHASES.includes(gameState.phase) || !gameState.team.length) return;
    if (runSaveTimerRef.current) clearTimeout(runSaveTimerRef.current);
    runSaveTimerRef.current = setTimeout(() => {
      const { persistentData: _omit, ...state } = gameStateRef.current;
      const run: SavedRun = { v: 1, savedAt: Date.now(), state: { ...state, phase: 'map' }, amuletReviveUsed, runCatches: runCatchesRef.current };
      dropQueuedSave(RUN_KEY); // un'istantanea di lotta ancora in attesa è più vecchia di questa
      saveData(RUN_KEY, run);
    }, 1200);
  }, [gameState, dataLoaded]);

  const clearSavedRun = () => {
    if (runSaveTimerRef.current) clearTimeout(runSaveTimerRef.current);
    dropQueuedSave(RUN_KEY);
    setSavedRun(null);
    saveData(RUN_KEY, null);
  };

  // Salvataggio a ogni turno di lotta: ricaricare la pagina non permette di
  // ripetere una lotta persa né di cambiare l'incontro.
  const saveBattleCheckpoint = (battleState: BattleState, outcome: Outcome, meta?: ActiveBattle) => {
    const battle = meta || activeBattleRef.current;
    if (!battle || !dataLoaded) return;
    if (runSaveTimerRef.current) { clearTimeout(runSaveTimerRef.current); runSaveTimerRef.current = null; }
    const { persistentData: _omit, ...state } = gameStateRef.current;
    const run: SavedRun = {
      v: 1, savedAt: Date.now(), state: { ...state, phase: 'map', currentNode: battle.nodeId }, amuletReviveUsed, runCatches: runCatchesRef.current,
      battle: {
        nodeId: battle.nodeId, state: battleState, encounter: battle.encounter, nodeType: battle.nodeType, rewards: battle.rewards,
        outcome: outcome === 'continue' || outcome === 'need_switch' ? undefined : outcome,
      },
    };
    // Scrittura raggruppata: più turni ravvicinati diventano un solo salvataggio
    queueSave(RUN_KEY, run);
  };

  const resumeRun = () => {
    if (!savedRun) return;
    const st = deepClone(savedRun.state);
    // Oggetti aggiunti nelle versioni successive: presenti con quantità 0
    defaultItems.forEach(def => { if (!st.items.some(i => i.id === def.id)) st.items.push({ ...deepClone(def), quantity: 0 }); });
    setAmuletReviveUsed(Boolean(savedRun.amuletReviveUsed));
    runCatchesRef.current = savedRun.runCatches || 0;
    const saved = savedRun.battle ? deepClone(savedRun.battle) : null;
    if (saved && typeof saved.nodeId === 'number') st.currentNode = saved.nodeId;
    setSavedRun(null);
    trackEvent('run_resumed', { wave: st.currentWave, inBattle: Boolean(saved) });
    const finished = saved && (saved.outcome === 'victory' || saved.outcome === 'escaped' || (saved.outcome !== 'defeat' && saved.state.enemies.every(e => e.stats.hp <= 0)));
    if (saved && finished) {
      // La lotta era già vinta (o il giocatore era fuggito): si assegna il risultato e si torna alla mappa
      battleKeyRef.current++;
      const battle: ActiveBattle = {
        key: battleKeyRef.current, nodeId: saved.nodeId, state: saved.state, cfg: buildBattleConfig(gameStateRef.current.persistentData.upgrades),
        encounter: saved.encounter, nodeType: saved.nodeType, rewards: saved.rewards,
      };
      const base: GameState = { ...gameStateRef.current, ...st, persistentData: gameStateRef.current.persistentData };
      onBattleFinish({ outcome: saved.outcome === 'escaped' ? 'escaped' : 'victory', state: saved.state, doubled: false }, { battle, base });
      return;
    }
    if (saved && (saved.outcome === 'defeat' || saved.state.team.every(m => m.stats.hp <= 0))) {
      // La lotta era già persa: niente seconda possibilità ricaricando
      setGameState(prev => ({ ...prev, ...st, team: saved.state.team.map(cleanupAfterBattle), items: saved.state.items, phase: 'game_over', persistentData: prev.persistentData }));
      return;
    }
    if (saved && saved.state.enemies.some(e => e.stats.hp > 0)) {
      const bs = saved.state;
      if (!bs.team[bs.active] || bs.team[bs.active].stats.hp <= 0) bs.active = Math.max(0, bs.team.findIndex(m => m.stats.hp > 0));
      if (!bs.enemies[bs.enemyActive] || bs.enemies[bs.enemyActive].stats.hp <= 0) bs.enemyActive = Math.max(0, bs.enemies.findIndex(m => m.stats.hp > 0));
      if (!bs.participants.includes(bs.active)) bs.participants.push(bs.active);
      battleKeyRef.current++;
      setActiveBattle({
        key: battleKeyRef.current, nodeId: saved.nodeId, state: bs, cfg: buildBattleConfig(gameStateRef.current.persistentData.upgrades),
        encounter: saved.encounter, nodeType: saved.nodeType, rewards: saved.rewards,
      });
      setGameState(prev => ({ ...prev, ...st, phase: 'battle', battleLog: [], persistentData: prev.persistentData }));
      return;
    }
    setGameState(prev => ({ ...prev, ...st, phase: 'map', persistentData: prev.persistentData }));
  };

  // Bug fix: genera le posizioni delle particelle una volta sola per evitare sfarfallio
  const [particles] = useState(() => 
    Array.from({ length: 20 }, () => ({
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 5 + Math.random() * 10,
    }))
  );


  // Natale Stregato: fiocchi di neve (posizioni fisse per evitare sfarfallio)
  const [snowflakes] = useState(() =>
    Array.from({ length: 18 }, (_, i) => ({
      left: (i * 5.6 + Math.random() * 4) % 100,
      delay: -Math.random() * 14,
      duration: 9 + Math.random() * 9,
      size: 10 + Math.random() * 12,
    }))
  );
  const renderSnow = () => (christmas && settings.animations ? (
    <div className="xmas-snow" aria-hidden="true">
      {snowflakes.map((f, i) => (
        <span key={i} className="xmas-flake" style={{ left: `${f.left}%`, fontSize: f.size, animationDelay: `${f.delay}s`, animationDuration: `${f.duration}s` }}><GIcon name="snowflake" size="1em" /></span>
      ))}
    </div>
  ) : null);

  /** Calendario dell'Avvento Maledetto: un regalo di monete al giorno durante l'evento. */
  const openChristmasGift = () => {
    const now = new Date();
    const opened = persistentData.xmasGifts || [];
    if (!canOpenGiftToday(opened, now)) return;
    const reward = giftReward(now, giftsOpenedThisEdition(opened, now));
    const day = giftDayOf(now);
    setPersistentData(prev => ({
      ...prev,
      cursedCoins: prev.cursedCoins + reward,
      xmasGifts: [...(prev.xmasGifts || []), dayKey(now)].slice(-60),
    }));
    playSfx('coin');
    import('canvas-confetti').then(({ default: confetti }) => {
      confetti({ particleCount: 90, spread: 80, origin: { y: 0.45 }, colors: ['#dc2626', '#16a34a', '#facc15', '#e0f2fe', '#f97316'] });
    }).catch(() => {});
    showToast(t(day === 'normal' ? 'xmas.gift_received' : `xmas.gift_${day}`, lang).replace('{reward}', String(reward)));
    trackEvent('xmas_gift', { day, reward });
  };

  const startNewGame = () => {
    clearSavedRun();
    // Seleziona 3 starter casuali dal pool
    const shuffled = [...starters].sort(() => Math.random() - 0.5);
    const randomStarters = shuffled.slice(0, 3);
    setSelectedStarters(randomStarters);
    setGameState(prev => ({ ...prev, phase: 'starter_select' }));
  };

  const selectStarter = (index: number) => {
    if (!selectedStarters[index]) return;
    setAmuletReviveUsed(false);
    const upgrades = persistentData.upgrades;
    const starter = applyMetaBonusesToMonster(deepClone(selectedStarters[index]), upgrades);
    const bonusLevels = getUpgradeLevel(upgrades, 'candy_level_up');
    raiseToLevel(starter, starter.level + bonusLevels);
    runCatchesRef.current = 0;
    setDoubleAdWave(0);
    const map = generateMap(1);
    // Traccia l'uso del mostro
    setPersistentData(prev => {
      const newMonsterUsage = { ...prev.monsterUsage };
      newMonsterUsage[starter.id] = (newMonsterUsage[starter.id] || 0) + 1;
      const favoriteMonster = Object.entries(newMonsterUsage)
        .sort(([,a]: [string, number], [,b]: [string, number]) => b - a)[0]?.[0] || '';
      // Bestiario: lo starter scelto è catturato, gli altri due sono stati visti
      return withDex({
        ...prev,
        mostCatchesInRun: 0, // Reset per la nuova run
        monsterUsage: newMonsterUsage,
        favoriteMonster,
      }, { caught: [starter.id], seen: selectedStarters.map(m => m.id) });
    });
    setGameState(prev => ({
      ...prev,
      phase: 'map',
      team: [starter],
      map,
      currentNode: -1,
      currentWave: 1,
      items: applyUpgradesToItems(prev.persistentData.upgrades),
      candies: 50,
      cursedCoins: 0,
      medals: [],
      healsUsed: 0,
      persistentData: prev.persistentData,
    }));
  };

  const startBattle = (nodeType: MapNodeType, nodeId: number) => {
    const current = gameStateRef.current;
    const wave = current.currentWave;
    const node = current.map[nodeId];
    const enc = buildEncounter(nodeType, wave, node ? stepOf(node) : nodeId, { christmas });
    const newWeather = getRandomWeather(christmas && wave >= XMAS_EFFECTS_FROM_WAVE);
    const active = Math.max(0, current.team.findIndex(m => m.stats.hp > 0));
    const state = createBattleState({
      team: current.team, enemies: enc.enemies, active, weather: newWeather,
      catchable: enc.catchable, kind: enc.kind, items: current.items,
    });
    const isGym = nodeType === 'gym_leader';
    const coinType = enc.encounter === 'rare' ? 'rare_wild' : enc.encounter === 'double' ? 'double_wild' : nodeType;
    let coins = calculateCursedCoinsReward(coinType, wave, false, false, isGym && current.medals.length === 0);
    if (enc.enemies.some(e => e.shiny)) coins += 25;
    if (enc.encounter === 'legendary' || enc.encounter === 'mythical') coins += 60;
    let candies = isGym ? 100 + wave * 6 : (nodeType === 'trainer' ? 30 : 20) + wave * 3;
    const ups = current.persistentData.upgrades;
    coins = Math.round(coins * (1 + 0.10 * getUpgradeLevel(ups, 'coin_magnet')) * ((current.persistentData.ownedProducts || []).includes('double_coins') ? 2 : 1));
    candies = Math.round(candies * (1 + 0.15 * getUpgradeLevel(ups, 'sweet_tooth')));
    // Natale Stregato: i mostri addobbati portano più dolcetti e qualche moneta in più
    if (enc.enemies.some(e => e.festive)) {
      candies = Math.round(candies * FESTIVE_CANDY_MULT);
      coins += FESTIVE_COIN_BONUS;
    }
    battleKeyRef.current++;
    const battle: ActiveBattle = {
      key: battleKeyRef.current, nodeId, state, cfg: buildBattleConfig(current.persistentData.upgrades),
      encounter: enc.encounter, nodeType, rewards: { candies, coins },
    };
    setActiveBattle(battle);
    // Bestiario: i mostri che entrano subito in campo sono visti
    setPersistentData(prev => withDex(prev, { seen: enc.enemies.slice(0, enc.encounter === 'double' ? 2 : 1).map(m => m.id) }));
    saveBattleCheckpoint(state, 'continue', battle);
    sendPlatformMessage('level_started', wave);
    setGameState(prev => ({ ...prev, phase: 'battle', battleLog: [] }));
  };

  const handleNodeClick = (nodeId: number) => {
    const current = gameStateRef.current;
    const node = current.map[nodeId];
    if (!node || node.completed) return;
    // Il nodo corrente non completato si può ritentare (es. dopo una resurrezione)
    const retry = nodeId === current.currentNode;
    if (!retry && current.currentNode >= 0 && !current.map[current.currentNode].connections.includes(nodeId)) return;
    if (current.currentNode < 0 && nodeId !== 0) return;
    if (current.team.every(m => m.stats.hp <= 0)) return;
    playSfx('ui_open');

    // Negozi, eventi e falò si completano entrando (non si possono ripetere)
    const instant = node.type === 'shop' || node.type === 'event' || node.type === 'rest';
    setGameState(prev => ({
      ...prev,
      currentNode: nodeId,
      map: instant ? prev.map.map(n => (n.id === nodeId ? { ...n, completed: true } : n)) : prev.map,
    }));

    if (node.type === 'shop') {
      setGameState(prev => ({ ...prev, phase: 'shop' }));
    } else if (node.type === 'event') {
      handleRandomEvent();
    } else if (node.type === 'rest') {
      setGameState(prev => ({
        ...prev,
        phase: 'event',
        battleLog: [`🔥 ${t('rest.title', lang)}`, t('rest.desc', lang)],
        team: prev.team.map(m => {
          const mon = deepClone(m);
          if (mon.stats.hp <= 0) mon.stats.hp = Math.max(1, Math.floor(mon.stats.maxHp * 0.25));
          else mon.stats.hp = Math.min(mon.stats.maxHp, mon.stats.hp + Math.ceil(mon.stats.maxHp * 0.5));
          mon.status = [];
          mon.statusTurns = {};
          mon.moves = mon.moves.map(mv => ({ ...mv, pp: Math.min(mv.maxPp, mv.pp + 5) }));
          return mon;
        }),
      }));
      playSfx('heal');
    } else {
      startBattle(node.type, nodeId);
    }
  };

  /** Eventi della mappa durante il Natale Stregato. */
  const christmasEvents = (): { icon: string; weight: number; run: () => string }[] => {
    const addItem = (id: string, qty: number) => setGameState(prev => {
      const items = deepClone(prev.items);
      const item = items.find(i => i.id === id);
      if (item) item.quantity += qty;
      return { ...prev, items };
    });
    const healTeam = (amount: (m: Monster) => number, cure: boolean) => setGameState(prev => ({
      ...prev,
      team: prev.team.map(m => (m.stats.hp <= 0 ? m : {
        ...m,
        stats: { ...m.stats, hp: Math.min(m.stats.maxHp, m.stats.hp + amount(m)) },
        ...(cure ? { status: [], statusTurns: {}, sleepTurns: undefined } : {}),
      })),
    }));
    return [
      { icon: '🧦', weight: 4, run: () => {
        if (Math.random() < 0.75) {
          setGameState(prev => ({ ...prev, candies: prev.candies + 40 }));
          addItem('caramella_stregata', 2);
          return `🧦 ${t('xmas.stocking_sweets', lang)}`;
        }
        setGameState(prev => ({ ...prev, candies: prev.candies + 10 }));
        return `🪨 ${t('xmas.stocking_coal', lang)}`;
      } },
      { icon: '🎄', weight: 3, run: () => {
        healTeam(m => Math.ceil(m.stats.maxHp * 0.5), true);
        return `🎄 ${t('xmas.haunted_tree', lang)}`;
      } },
      { icon: '🎁', weight: 3, run: () => {
        const gifts = ['super_pozione', 'bara_antica', 'cristallo_pp_totale', 'frammento_luna', 'lacrime_banshee', 'amuleto_maledetto'];
        const id = gifts[Math.floor(Math.random() * gifts.length)];
        addItem(id, 1);
        return `🎁 ${t('xmas.gift_under_tree', lang).replace('{item}', tItem(id, lang))}`;
      } },
      { icon: '🔔', weight: 2, run: () => {
        setGameState(prev => ({
          ...prev,
          candies: prev.candies + 20,
          team: prev.team.map(m => ({ ...m, moves: m.moves.map(mv => ({ ...mv, pp: Math.min(mv.maxPp, mv.pp + 5) })) })),
        }));
        return `🔔 ${t('xmas.midnight_bells', lang)}`;
      } },
      { icon: '🦌', weight: 2, run: () => {
        setGameState(prev => ({ ...prev, candies: prev.candies + 60 }));
        return `🛷 ${t('xmas.ghost_sleigh', lang)}`;
      } },
      { icon: '☕', weight: 2, run: () => {
        healTeam(() => 40, false);
        return `☕ ${t('xmas.hot_chocolate', lang)}`;
      } },
      { icon: '👻', weight: 1, run: () => {
        addItem('caramella_rara', 1);
        return `👻 ${t('xmas.ghost_past', lang)}`;
      } },
      { icon: '⛄', weight: 2, run: () => {
        setGameState(prev => ({
          ...prev,
          team: prev.team.map(m => (m.stats.hp <= 0 ? m : { ...m, stats: { ...m.stats, hp: Math.max(1, m.stats.hp - 12) } })),
        }));
        return `⛄ ${t('xmas.snowman', lang)}`;
      } },
      { icon: '😈', weight: 2, run: () => {
        if (gameStateRef.current.candies >= 25) {
          setGameState(prev => ({ ...prev, candies: Math.max(0, prev.candies - 25) }));
          return `😈 ${t('xmas.krampus', lang)}`;
        }
        setGameState(prev => ({
          ...prev,
          team: prev.team.map(m => ({
            ...m,
            status: m.status.includes('maledetto') ? m.status : [...m.status, 'maledetto'] as StatusEffect[],
          })),
        }));
        return `😈 ${t('xmas.krampus_curse', lang)}`;
      } },
    ];
  };

  const handleRandomEvent = () => {
    // Natale Stregato: due eventi su tre sono di festa
    if (christmas && Math.random() < 0.66) {
      const pool = christmasEvents();
      let roll = Math.random() * pool.reduce((sum, e) => sum + e.weight, 0);
      const ev = pool.find(e => (roll -= e.weight) < 0) ?? pool[0];
      const msg = ev.run();
      setEventIcon(ev.icon);
      setGameState(prev => ({ ...prev, phase: 'event', battleLog: [msg] }));
      return;
    }
    setEventIcon('🔮');
    const events = [
      // Eventi positivi - Ricompense
      { msg: `🎃 ${t('event.found_pumpkin', lang)}`, action: () => setGameState(prev => ({ ...prev, candies: prev.candies + 20 })) },
      { msg: `🧪 ${t('event.found_potion', lang)}`, action: () => setGameState(prev => {
        const items = deepClone(prev.items);
        const pot = items.find(i => i.id === 'pozione_sangue');
        if (pot) pot.quantity += 2;
        return { ...prev, items };
      })},
      { msg: `🍬 ${t('event.found_candies', lang)}`, action: () => setGameState(prev => {
        const items = deepClone(prev.items);
        const candy = items.find(i => i.id === 'caramella_stregata');
        if (candy) candy.quantity += 3;
        return { ...prev, items };
      })},
      { msg: `✨ ${t('event.ghost_heal', lang)}`, action: () => setGameState(prev => ({
        ...prev,
        team: prev.team.map(m => ({ ...m, stats: { ...m.stats, hp: m.stats.maxHp }, status: [], sleepTurns: undefined }))
      }))},
      { msg: `💎 ${t('event.found_crystal', lang)}`, action: () => setGameState(prev => {
        const items = deepClone(prev.items);
        const crystal = items.find(i => i.id === 'cristallo_pp');
        if (crystal) crystal.quantity += 1;
        return { ...prev, items };
      })},
      { msg: `💰 ${t('event.found_coins', lang)}`, action: () => setGameState(prev => ({ ...prev, candies: prev.candies + 35 })) },
      { msg: `⚰️ ${t('event.found_coffin', lang)}`, action: () => setGameState(prev => {
        const items = deepClone(prev.items);
        const coffin = items.find(i => i.id === 'bara_antica');
        if (coffin) coffin.quantity += 1;
        return { ...prev, items };
      })},
      { msg: `🕯️ ${t('event.found_candle', lang)}`, action: () => setGameState(prev => {
        const items = deepClone(prev.items);
        const candle = items.find(i => i.id === 'candela_protettiva');
        if (candle) candle.quantity += 2;
        return { ...prev, items };
      })},
      { msg: `🌙 ${t('event.moon_blessing', lang)}`, action: () => setGameState(prev => ({
        ...prev,
        team: prev.team.map(m => ({ ...m, stats: { ...m.stats, hp: Math.min(m.stats.maxHp, m.stats.hp + 30) } }))
      }))},
      { msg: `🎁 ${t('event.mystery_gift', lang)}`, action: () => setGameState(prev => ({ ...prev, candies: prev.candies + 50 })) },
      // Eventi negativi - Penalità
      { msg: `💀 ${t('event.shadow_attack', lang)}`, action: () => setGameState(prev => ({ ...prev, candies: Math.max(0, prev.candies - 10) })) },
      { msg: `🌑 ${t('event.dark_curse', lang)}`, action: () => setGameState(prev => ({
        ...prev,
        team: prev.team.map(m => ({ 
          ...m, 
          status: m.status.includes('maledetto') ? m.status : [...m.status, 'maledetto'] as StatusEffect[] 
        }))
      }))},
      { msg: `☠️ ${t('event.poison_trap', lang)}`, action: () => setGameState(prev => ({
        ...prev,
        team: prev.team.map(m => ({ ...m, stats: { ...m.stats, hp: Math.max(1, m.stats.hp - 15) } }))
      }))},
      { msg: `👻 ${t('event.ghost_robber', lang)}`, action: () => setGameState(prev => ({ ...prev, candies: Math.max(0, prev.candies - 20) })) },
      { msg: `🕸️ ${t('event.spider_web', lang)}`, action: () => setGameState(prev => ({
        ...prev,
        team: prev.team.map(m => ({ 
          ...m, 
          status: m.status.includes('paralizzato') ? m.status : [...m.status, 'paralizzato'] as StatusEffect[] 
        }))
      }))},
      // Eventi misti - Effetti vari
      { msg: `🔮 ${t('event.mysterious_orb', lang)}`, action: () => setGameState(prev => {
        const items = deepClone(prev.items);
        const elixir = items.find(i => i.id === 'elisir_spettrale');
        if (elixir) elixir.quantity += 1;
        return { ...prev, items, candies: Math.max(0, prev.candies - 10) };
      })},
      { msg: `⚡ ${t('event.energy_surge', lang)}`, action: () => setGameState(prev => ({
        ...prev,
        team: prev.team.map(m => ({ ...m, moves: m.moves.map(mv => ({ ...mv, pp: Math.min(mv.maxPp, mv.pp + 5) })) }))
      }))},
      { msg: `🌟 ${t('event.lucky_star', lang)}`, action: () => setGameState(prev => ({
        ...prev,
        candies: prev.candies + 25,
        team: prev.team.map(m => ({ ...m, stats: { ...m.stats, hp: Math.min(m.stats.maxHp, m.stats.hp + 20) } }))
      }))},
      { msg: `🎭 ${t('event.trick_treat', lang)}`, action: () => setGameState(prev => {
        if (Math.random() > 0.5) {
          return { ...prev, candies: prev.candies + 30 };
        } else {
          return { ...prev, candies: Math.max(0, prev.candies - 15) };
        }
      })},
      { msg: `🦇 ${t('event.bat_swarm', lang)}`, action: () => setGameState(prev => ({
        ...prev,
        team: prev.team.map(m => ({ ...m, stats: { ...m.stats, hp: Math.max(1, m.stats.hp - 10) } }))
      }))},
      { msg: `🕷️ ${t('event.spider_nest', lang)}`, action: () => setGameState(prev => {
        const items = deepClone(prev.items);
        const web = items.find(i => i.id === 'rete_becchino');
        if (web) web.quantity += 1;
        return { ...prev, items };
      })},
      { msg: `💀 ${t('event.ancient_tomb', lang)}`, action: () => setGameState(prev => ({ ...prev, candies: prev.candies + 40 })) },
    ];
    const event = events[Math.floor(Math.random() * events.length)];
    event.action();
    setGameState(prev => ({ ...prev, phase: 'event', battleLog: [event.msg] }));
  };

  // ============================================================
  // BATTAGLIA: collegamento tra il motore (src/battle) e lo stato della run
  // ============================================================
  const buildBattleConfig = (upgrades: MetaUpgrade[]): BattleConfig => {
    const shareRate = hasUpgrade(upgrades, 'exp_share_perfect')
      ? 1
      : hasUpgrade(upgrades, 'exp_share_total')
        ? 0.75
        : hasUpgrade(upgrades, 'exp_share_base')
          ? 0.5
          : 0.35; // Tutti ricevono EXP anche in panchina: la squadra cresce insieme
    return {
      lang,
      lifestealBonus: hasUpgrade(upgrades, 'held_item_fang') ? 0.1 : 0,
      captureBonus: getUpgradeLevel(upgrades, 'monster_charmer'),
      expMult: 1 + getUpgradeLevel(upgrades, 'fast_growth') * 0.01,
      benchShare: Math.min(1, shareRate + getUpgradeLevel(upgrades, 'bench_training') * 0.02),
      autoNet: hasUpgrade(upgrades, 'gravedigger_net'),
    };
  };

  // Statistiche e sfide aggiornate a ogni turno
  const onBattleTurn = (stats: TurnStats) => {
    if (stats.movesUsed) updateChallengeProgress('use_move', stats.movesUsed);
    if (stats.defeated) updateChallengeProgress('defeat_monster', stats.defeated);
    if (stats.caught.length) updateChallengeProgress('catch_monster', stats.caught.length);
    if (stats.crits) updateChallengeProgress('land_crit', stats.crits);
    if (stats.superEffective) updateChallengeProgress('super_effective', stats.superEffective);
    if (stats.statusInflicted) updateChallengeProgress('inflict_status', stats.statusInflicted);
    if (stats.itemsUsed) updateChallengeProgress('use_item', stats.itemsUsed);
    if (stats.evolutions) updateChallengeProgress('evolve', stats.evolutions);
    runCatchesRef.current += stats.caught.length;
    const caughtIds = stats.caught;
    setPersistentData(prev => {
      const monsterUsage = { ...prev.monsterUsage };
      caughtIds.forEach(id => { monsterUsage[id] = (monsterUsage[id] || 0) + 1; });
      const favoriteMonster = caughtIds.length
        ? Object.entries(monsterUsage).sort(([, a], [, b]) => b - a)[0]?.[0] || prev.favoriteMonster
        : prev.favoriteMonster;
      return withDex({
        ...prev,
        totalMonstersDefeated: prev.totalMonstersDefeated + stats.defeated,
        totalMonstersCaught: prev.totalMonstersCaught + caughtIds.length,
        mostCatchesInRun: Math.max(prev.mostCatchesInRun || 0, runCatchesRef.current),
        totalDamageDealt: prev.totalDamageDealt + stats.damageDealt,
        totalDamageTaken: prev.totalDamageTaken + stats.damageTaken,
        totalHealing: prev.totalHealing + stats.healing,
        monsterUsage,
        favoriteMonster,
      }, { caught: caughtIds });
    });
    if (stats.caught.length || stats.defeated) setTimeout(() => checkAndUnlockAchievements(), 300);
  };

  // `resumed`: lotta già finita prima di un riavvio della pagina (vittoria o fuga salvate)
  const onBattleFinish = (result: BattleFinish, resumed?: { battle: ActiveBattle; base: GameState }) => {
    const battle = resumed?.battle || activeBattle;
    if (!battle) return;
    const current = resumed?.base || gameStateRef.current;
    const wave = current.currentWave;
    // I mostri catturati ricevono subito i bonus degli strumenti del Meta Negozio
    const upgrades = current.persistentData.upgrades;
    const team = result.state.team.map(m => cleanupAfterBattle(applyMetaBonusesToMonster(m, upgrades)));
    const items = result.state.items;
    setActiveBattle(null);
    // Bestiario: evoluzioni della squadra catturate, nemici scesi in campo visti
    setPersistentData(prev => withDex(prev, {
      caught: team.map(m => m.id),
      seen: result.state.enemies.filter((e, i) => i <= result.state.enemyActive || e.stats.hp <= 0).map(e => e.id),
    }));

    if (result.outcome === 'victory') {
      const isGym = battle.nodeType === 'gym_leader';
      const flawless = team.every(m => m.stats.hp > 0);
      // Pausa dopo la vittoria: +10% PS ai mostri in piedi
      team.forEach(m => {
        if (m.stats.hp > 0) m.stats.hp = Math.min(m.stats.maxHp, m.stats.hp + Math.ceil(m.stats.maxHp * 0.1));
      });
      const candies = battle.rewards.candies * (result.doubled ? 2 : 1);
      const coins = battle.rewards.coins + (flawless && battle.nodeType === 'trainer' ? 5 : 0);
      if (coins > 0) addCursedCoins(coins);
      const map = deepClone(current.map);
      if (map[battle.nodeId]) map[battle.nodeId].completed = true;
      const medals = isGym ? [...current.medals, `medal_${current.medals.length + 1}`] : current.medals;
      updateChallengeProgress('win_battle');
      if (isGym) updateChallengeProgress('defeat_gym');
      if (battle.nodeType === 'trainer') updateChallengeProgress('defeat_trainer');
      if (flawless) updateChallengeProgress('flawless_win');
      setPersistentData(prev => {
        const streak = (prev.currentWinStreak || 0) + 1;
        return {
          ...prev,
          bestWave: Math.max(prev.bestWave, wave),
          bestRunWave: Math.max(prev.bestRunWave || 0, wave),
          totalWins: prev.totalWins + 1,
          totalBattles: prev.totalBattles + 1,
          currentWinStreak: streak,
          longestWinStreak: Math.max(prev.longestWinStreak || 0, streak),
          totalGymLeadersDefeated: prev.totalGymLeadersDefeated + (isGym ? 1 : 0),
        };
      });
      setTimeout(() => checkAndUnlockAchievements(), 400);
      trackEvent('battle_won', { wave, node: battle.nodeType, encounter: battle.encounter, doubled: result.doubled });
      if (isGym) sendPlatformMessage('level_completed', wave);
      returnToMap({ ...current, team, items, map, medals, candies: current.candies + candies, battleWon: true });
      return;
    }

    if (result.outcome === 'escaped') {
      const map = deepClone(current.map);
      if (map[battle.nodeId]) map[battle.nodeId].completed = true;
      trackEvent('battle_escaped', { wave });
      returnToMap({ ...current, team, items, map, battleWon: false });
      return;
    }

    // Sconfitta
    setPersistentData(prev => ({
      ...prev,
      totalLosses: prev.totalLosses + 1,
      totalBattles: prev.totalBattles + 1,
      currentWinStreak: 0,
      bestWave: Math.max(prev.bestWave, wave),
      bestRunWave: Math.max(prev.bestRunWave || 0, wave),
    }));
    trackEvent('battle_lost', { wave, node: battle.nodeType });
    // Sconfitta: la partita salvata non deve permettere di ripetere la lotta persa
    clearSavedRun();
    setGameState(prev => ({ ...prev, team, items, battleWon: false, phase: 'game_over' }));
  };

  // Fine definitiva della run (quando il giocatore lascia la schermata di game over)
  const endRun = () => {
    clearSavedRun();
    const current = gameStateRef.current;
    const wave = current.currentWave;
    setPersistentData(prev => ({
      ...prev,
      totalRuns: prev.totalRuns + 1,
      bestWave: Math.max(prev.bestWave, wave),
      bestRunWave: Math.max(prev.bestRunWave || 0, wave),
      mostCatchesInRun: Math.max(prev.mostCatchesInRun || 0, runCatchesRef.current),
    }));
    setTimeout(() => checkAndUnlockAchievements(), 300);
    setLeaderboardScore('best_wave', Math.max(wave, persistentData.bestWave));
    sendPlatformMessage('level_failed', wave);
    trackEvent('run_ended', { wave, medals: current.medals.length, team: current.team.length });
    runCatchesRef.current = 0;
  };

  const moveMonsterUp = (idx: number) => {
    if (idx === 0) return;
    setGameState(prev => {
      const newTeam = [...prev.team];
      const temp = newTeam[idx];
      newTeam[idx] = newTeam[idx - 1];
      newTeam[idx - 1] = temp;
      // Update selectedMonsterIndex if needed
      let newIndex = prev.selectedMonsterIndex;
      if (prev.selectedMonsterIndex === idx) newIndex = idx - 1;
      else if (prev.selectedMonsterIndex === idx - 1) newIndex = idx;
      return { ...prev, team: newTeam, selectedMonsterIndex: newIndex };
    });
  };

  const moveMonsterDown = (idx: number) => {
    if (idx === gameState.team.length - 1) return;
    setGameState(prev => {
      const newTeam = [...prev.team];
      const temp = newTeam[idx];
      newTeam[idx] = newTeam[idx + 1];
      newTeam[idx + 1] = temp;
      // Update selectedMonsterIndex if needed
      let newIndex = prev.selectedMonsterIndex;
      if (prev.selectedMonsterIndex === idx) newIndex = idx + 1;
      else if (prev.selectedMonsterIndex === idx + 1) newIndex = idx;
      return { ...prev, team: newTeam, selectedMonsterIndex: newIndex };
    });
  };

  const returnToMap = (base?: GameState) => {
    const current = base || gameStateRef.current;
    const upgrades = current.persistentData.upgrades;
    const needNewMap = !current.map || current.map.length === 0 || current.currentNode >= current.map.length - 1;
    const nextWave = needNewMap ? current.currentWave + 1 : current.currentWave;
    const completedGym = needNewMap && current.battleWon && current.map[current.currentNode]?.type === 'gym_leader';
    const gymHealUnlocked = hasUpgrade(upgrades, 'checkpoint_heal');
    const waveRegenLevel = getUpgradeLevel(upgrades, 'night_regen');
    const infiniteElixirReady = hasUpgrade(upgrades, 'infinite_elixir') && needNewMap && current.currentWave % 5 === 0;

    if (completedGym && current.currentWave === FINAL_WAVE) {
      // Fine del gioco: il giocatore sceglie se continuare in modalità infinita
      setFinalVictory(true);
      setPersistentData(prev => ({
        ...prev,
        cursedCoins: prev.cursedCoins + FINAL_REWARD,
        gamesCompleted: (prev.gamesCompleted || 0) + 1,
      }));
      sendPlatformMessage('player_got_achievement');
      trackEvent('game_completed', { wave: FINAL_WAVE, team: current.team.length });
      playSfx('levelup');
    }

    if (needNewMap) {
      updateChallengeProgress('reach_wave', nextWave, 'max');
      trackEvent('wave_completed', { wave: current.currentWave });
      // Interstitial a una pausa naturale: fine dell'ondata (cambio mappa)
      const now = Date.now();
      if (now - lastInterstitialRef.current >= 60000) {
        lastInterstitialRef.current = now;
        showInterstitialAd('level_completed');
      }
    }

    const team = current.team.map(monster => {
      const updated = deepClone(monster);
      if (completedGym && gymHealUnlocked) {
        updated.stats.hp = updated.stats.maxHp;
        updated.status = [];
        updated.statusTurns = {};
        updated.moves = updated.moves.map(move => ({ ...move, pp: move.maxPp }));
      } else if (needNewMap && waveRegenLevel > 0 && updated.stats.hp > 0) {
        const regen = Math.max(1, Math.floor(updated.stats.maxHp * waveRegenLevel * 0.01));
        updated.stats.hp = Math.min(updated.stats.maxHp, updated.stats.hp + regen);
      }
      return updated;
    });
    const items = deepClone(current.items);
    if (infiniteElixirReady) {
      // Elisir Infinito: ogni 5 ondate una Iper Pozione gratuita
      const iper = items.find(i => i.id === 'iper_pozione');
      if (iper) iper.quantity += 1;
      showToast(`♾️ ${tItem('iper_pozione', lang)} +1`);
    }

    setGameState({
      ...current,
      team,
      items,
      phase: 'map',
      currentWave: nextWave,
      map: needNewMap ? generateMap(nextWave) : current.map,
      currentNode: needNewMap ? -1 : current.currentNode,
      battleWon: false,
    });
  };

  const buyItem = (itemId: string, cost: number) => {
    setGameState(prev => {
      if (prev.candies < cost) return prev;
      const items = deepClone(prev.items);
      let item = items.find(i => i.id === itemId);
      if (!item) {
        // Oggetto aggiunto dopo l'inizio della run (es. partita ripresa): lo crea dal default
        const def = defaultItems.find(i => i.id === itemId);
        if (!def) return prev;
        item = { ...deepClone(def), quantity: 0 };
        items.push(item);
      }
      if (item.category === 'potion' && item.quantity >= getItemStackCapacity(itemId, persistentData.upgrades)) return prev;
      item.quantity++;
      return { ...prev, items, candies: prev.candies - cost };
    });
  };

  const healTeam = () => {
    if (gameStateRef.current.healsUsed >= 2) {
      showToast(t('map.no_more_heals', lang));
      return;
    }
    // Dove la piattaforma non supporta le pubblicità premiate la cura resta
    // disponibile (sempre 2 per ondata) ma senza annuncio.
    if (!isRewardedAvailable()) { grantAdReward('heal'); return; }
    setAdOffer('heal');
  };

  // Placement Playgama per tipo di ricompensa (vedi playgama-bridge-config.json)
  const AD_PLACEMENTS: Record<string, string> = {
    heal: 'heal_team',
    revive: 'revive_monster',
    coins: 'cursed_coins',
    double: 'double_reward',
  };

  /**
   * Una sola pubblicità premiata per ricompensa. La ricompensa viene data
   * SOLO se Playgama conferma lo stato `rewarded`; se l'annuncio non parte o
   * viene chiuso, il gioco resta giocabile e non si regala nulla.
   */
  const runRewardedAd = async (kind: keyof typeof AD_PLACEMENTS): Promise<boolean> => {
    if (adLoading) return false;
    setAdLoading(true);
    setPlatformPaused(true);
    let result: RewardedAdResult = 'failed';
    try {
      result = await showRewardedAd(AD_PLACEMENTS[kind]);
    } finally {
      setPlatformPaused(getIsPaused());
      setAdLoading(false);
    }
    trackEvent('rewarded_ad', { placement: AD_PLACEMENTS[kind], result });
    if (result === 'rewarded') return true;
    if (result === 'closed') showToast(t('ad.closed_early', lang));
    else showToast(t('ad.not_available', lang));
    return false;
  };

  const watchAdForCoins = () => {
    if (getAdCoinsLeft(persistentData) <= 0 || !isRewardedAvailable()) return;
    setAdOffer('coins');
  };

  const acceptAdOffer = async () => {
    const offer = adOffer;
    if (!offer) return;
    const ok = await runRewardedAd(offer);
    if (!ok) return;
    setAdOffer(null);
    grantAdReward(offer);
  };

  function grantAdReward(offer: keyof typeof AD_PLACEMENTS) {
    playSfx('coin');
    if (offer === 'coins') {
      const today = new Date().toDateString();
      setPersistentData(prev => ({
        ...prev,
        cursedCoins: prev.cursedCoins + AD_COINS_REWARD,
        adCoinsDate: today,
        adCoinsWatched: (prev.adCoinsDate === today ? prev.adCoinsWatched : 0) + 1,
      }));
      showToast(`🪙 +${AD_COINS_REWARD} ${t('title.cursed_coins', lang)}`);
    } else if (offer === 'heal') {
      setGameState(prev => ({
        ...prev,
        healsUsed: prev.healsUsed + 1,
        team: prev.team.map(m => ({
          ...m,
          stats: { ...m.stats, hp: m.stats.hp > 0 ? m.stats.maxHp : m.stats.hp },
          status: [],
          statusTurns: {},
          sleepTurns: undefined,
          moves: m.moves.map(mv => ({ ...mv, pp: mv.maxPp })),
        })),
      }));
      playSfx('heal');
    } else if (offer === 'revive') {
      reviveStrongest('ad');
    }
  }

  // Resuscita il mostro esausto di livello più alto e torna alla mappa
  const reviveStrongest = (source: 'ad' | 'amulet') => {
    setGameState(prev => {
      const team = deepClone(prev.team);
      const idx = team
        .map((m, i) => ({ m, i }))
        .filter(x => x.m.stats.hp <= 0)
        .sort((a, b) => b.m.level - a.m.level)[0]?.i;
      if (idx === undefined) return prev;
      team[idx].stats.hp = Math.max(1, Math.floor(team[idx].stats.maxHp * 0.5));
      team[idx].status = [];
      team[idx].statusTurns = {};
      showToast(`✨ ${tMonster(team[idx].id, lang)} ${t('battle.revived', lang)} ${team[idx].stats.hp} ${t('battle.hp', lang)}`);
      return {
        ...prev,
        team,
        phase: 'map',
        revivesUsed: source === 'ad' ? (prev.revivesUsed || 0) + 1 : prev.revivesUsed || 0,
      };
    });
    if (source === 'amulet') setAmuletReviveUsed(true);
    playSfx('heal');
  };

  // Consegna un prodotto acquistato (una sola volta per i permanenti)
  const grantProduct = (id: string) => {
    const product = STORE_PRODUCTS.find(p => p.id === id);
    if (!product) return;
    setPersistentData(prev => {
      const owned = prev.ownedProducts || [];
      if (product.permanent && owned.includes(id)) return prev;
      let upgrades = prev.upgrades;
      if (id === 'starter_pack') {
        upgrades = upgrades.map(u => u.id === 'gravedigger_amulet' ? { ...u, purchased: true } : u);
      }
      return {
        ...prev,
        upgrades,
        cursedCoins: prev.cursedCoins + product.coins,
        ownedProducts: product.permanent ? [...owned, id] : owned,
      };
    });
  };

  // All'avvio: consegna gli acquisti rimasti in sospeso (es. connessione persa)
  useEffect(() => {
    if (!dataLoaded || !isPaymentsSupported()) return;
    getPaymentsCatalog().then(setStoreCatalog);
    getActivePurchases().then(ids => {
      ids.forEach(id => {
        const product = STORE_PRODUCTS.find(p => p.id === id);
        if (!product) return;
        grantProduct(id);
        if (!product.permanent) consumeProduct(id);
      });
    });
  }, [dataLoaded]);

  const openStore = () => {
    setStoreOpen(true);
    getPaymentsCatalog().then(setStoreCatalog);
  };

  const buyProduct = async (id: string) => {
    if (storeBusy) return;
    setStoreBusy(true);
    const ok = await purchaseProduct(id);
    setStoreBusy(false);
    trackEvent('purchase', { product: id, ok });
    if (!ok) { showToast(t('store.failed', lang)); return; }
    grantProduct(id);
    if (!STORE_PRODUCTS.find(p => p.id === id)?.permanent) consumeProduct(id);
    playSfx('coin');
    showToast(`✨ ${t('store.thanks', lang)}`);
  };

  const openBoard = () => {
    setBoardOpen(true);
    setBoardEntries(null);
    getLeaderboardEntries('best_wave').then(setBoardEntries);
  };

  const renderStore = () => {
    if (!storeOpen) return null;
    const owned = persistentData.ownedProducts || [];
    return (
      <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4" style={{ paddingTop: 'max(1rem, var(--safe-t))', paddingBottom: 'max(1rem, var(--safe-b))' }} role="dialog" aria-modal="true">
        <div className="relative bg-gradient-to-b from-purple-900 to-[#12061f] rounded-2xl p-5 max-w-md w-full max-h-full overflow-y-auto border-2 border-yellow-400/70 text-center">
          <button onClick={() => setStoreOpen(false)} aria-label="✕" className="absolute top-2 right-2 w-10 h-10 rounded-full bg-black/40 text-white text-lg">✕</button>
          <h3 className="text-2xl font-black text-yellow-300 mb-4"><GIcon name="cart" /> {t('store.title', lang)}</h3>
          <div className="flex flex-col gap-2">
            {STORE_PRODUCTS.map(p => {
              const price = storeCatalog.find(c => c.id === p.id)?.price;
              const isOwned = p.permanent && owned.includes(p.id);
              const desc = p.id === 'starter_pack' ? t('store.starter_pack_desc', lang) : p.id === 'double_coins' ? t('store.double_coins_desc', lang) : <><GIcon name="coin" /> +{p.coins}</>;
              return (
                <div key={p.id} className="flex items-center gap-3 bg-black/30 rounded-xl p-3 border border-purple-500/40 text-left">
                  <Emo e={p.emoji} size={34} />
                  <div className="flex-1 min-w-0">
                    <div className="font-black text-white">{t(`store.${p.id}`, lang)}</div>
                    <div className="text-xs text-purple-200">{desc}</div>
                  </div>
                  <button
                    onClick={() => buyProduct(p.id)}
                    disabled={isOwned || storeBusy || !price}
                    className="px-3 py-2 min-w-[84px] rounded-lg bg-gradient-to-b from-green-500 to-green-700 text-white font-black text-sm disabled:opacity-50"
                  >{isOwned ? t('store.owned', lang) : price || '…'}</button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderBoard = () => {
    if (!boardOpen) return null;
    return (
      <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4" style={{ paddingTop: 'max(1rem, var(--safe-t))', paddingBottom: 'max(1rem, var(--safe-b))' }} role="dialog" aria-modal="true">
        <div className="relative bg-gradient-to-b from-purple-900 to-[#12061f] rounded-2xl p-5 max-w-md w-full max-h-full overflow-y-auto border-2 border-orange-400/70 text-center">
          <button onClick={() => setBoardOpen(false)} aria-label="✕" className="absolute top-2 right-2 w-10 h-10 rounded-full bg-black/40 text-white text-lg">✕</button>
          <h3 className="text-2xl font-black text-orange-300 mb-3"><GIcon name="medal" /> {t('leaderboard.title', lang)}</h3>
          <p className="text-purple-200 font-bold mb-3">{t('leaderboard.best_wave', lang)}</p>
          {boardEntries === null ? <p className="text-purple-200"><GIcon name="hourglass" size={28} /></p> : boardEntries.length === 0 ? <p className="text-purple-200">{t('leaderboard.empty', lang)}</p> : (
            <ol className="flex flex-col gap-1 text-left">
              {boardEntries.slice(0, 20).map(e => (
                <li key={e.id + e.rank} className="flex items-center gap-2 bg-black/30 rounded-lg px-3 py-2">
                  <span className="w-8 font-black text-yellow-300">{e.rank <= 3 ? <GIcon name={(['medal_gold', 'medal_silver', 'medal_bronze'] as const)[e.rank - 1]} size={24} /> : `#${e.rank}`}</span>
                  <span className="flex-1 truncate text-white">{e.name}</span>
                  <span className="font-black text-orange-300">{e.score}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    );
  };

  const renderFinalVictory = () => {
    if (!finalVictory) return null;
    return (
      <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4" style={{ paddingTop: 'max(1rem, var(--safe-t))', paddingBottom: 'max(1rem, var(--safe-b))' }} role="dialog" aria-modal="true">
        <div className="relative bg-gradient-to-b from-orange-700 to-[#12061f] rounded-2xl p-6 max-w-md w-full border-2 border-yellow-300 shadow-2xl shadow-orange-500/40 text-center">
          <button onClick={() => setFinalVictory(false)} aria-label={t('final.endless', lang)} className="absolute top-2 right-2 w-10 h-10 rounded-full bg-black/40 text-white text-lg">✕</button>
          <div className="flex justify-center gap-1 mb-2"><GIcon name="crown" size={56} /><GIcon name="pumpkin" size={56} /></div>
          <h3 className="text-3xl font-black text-yellow-300 mb-2">{t('final.title', lang)}</h3>
          <p className="text-orange-100 mb-3">{t('final.text', lang)}</p>
          <p className="text-yellow-300 text-2xl font-black mb-5">{t('final.reward', lang)}: <GIcon name="coin" /> +{FINAL_REWARD}</p>
          <button onClick={() => setFinalVictory(false)} className="w-full px-6 py-4 bg-gradient-to-b from-green-500 to-green-700 text-white text-xl font-black rounded-xl border-2 border-green-300"><GIcon name="infinity" /> {t('final.endless', lang)}</button>
          <button onClick={() => { setFinalVictory(false); endRun(); setGameState(prev => ({ ...prev, phase: 'title' })); }} className="w-full mt-3 px-6 py-3 bg-gray-700 text-white rounded-xl">{t('final.end', lang)}</button>
        </div>
      </div>
    );
  };

  const renderAdModal = () => {
    if (!adOffer) return null;
    const title = <><GIcon name={adOffer === 'heal' ? 'heart_green' : adOffer === 'coins' ? 'coin' : 'sparkle'} /> {adOffer === 'heal' ? t('ad.heal_team', lang) : adOffer === 'coins' ? t('ad.earn_coins', lang) : t('ad.revive_monster', lang)}</>;
    const text = adOffer === 'heal' ? t('ad.offer_heal', lang) : adOffer === 'coins' ? t('ad.to_coins', lang) : t('ad.offer_revive', lang);
    return (
      <div className="fixed inset-0 bg-black/85 flex items-center justify-center z-50 p-4" style={{ paddingTop: "max(1rem, var(--safe-t))", paddingBottom: "max(1rem, var(--safe-b))" }} role="dialog" aria-modal="true">
        <div className="relative bg-gradient-to-b from-purple-900 to-[#12061f] rounded-2xl p-6 max-w-md w-full border-2 border-orange-400/70 shadow-2xl shadow-orange-500/30 text-center">
          <button
            onClick={() => { if (adLoading) cancelRewardedAd(); setAdOffer(null); }}
            aria-label={t('ad.cancel', lang)}
            className="absolute top-2 right-2 w-10 h-10 rounded-full bg-black/40 text-white text-lg hover:bg-black/60"
          >✕</button>
          <h3 className="text-2xl font-black text-orange-300 mb-3">{title}</h3>
          <p className="text-purple-100 mb-2">{text}</p>
          {adOffer === 'coins' && <p className="text-yellow-300 text-3xl font-black mb-2"><GIcon name="coin" /> +{AD_COINS_REWARD}</p>}
          <p className="text-xs text-purple-300/80 mb-5"><GIcon name="tv" /> {t('ad.one_ad', lang)}</p>
          <button
            onClick={acceptAdOffer}
            disabled={adLoading}
            className="w-full px-6 py-4 bg-gradient-to-b from-green-500 to-green-700 text-white text-xl font-black rounded-xl border-2 border-green-300 shadow-lg shadow-green-500/30 active:translate-y-0.5 disabled:opacity-60"
          >
            {adLoading ? <><GIcon name="hourglass" /> {t('ad.loading', lang)}</> : <><GIcon name="play" /> {t('ad.watch', lang)}</>}
          </button>
          <button
            onClick={() => { if (adLoading) cancelRewardedAd(); setAdOffer(null); }}
            className="w-full mt-3 px-6 py-2 bg-gray-700 text-white rounded-xl hover:bg-gray-600 disabled:opacity-50"
          >
            {t('ad.cancel', lang)}
          </button>
        </div>
      </div>
    );
  };

  const renderChristmasBanner = () => {
    const now = new Date();
    const opened = persistentData.xmasGifts || [];
    const canOpen = canOpenGiftToday(opened, now);
    const days = daysToChristmas(now);
    const countdown = giftDayOf(now) === 'befana' ? t('xmas.befana_today', lang)
      : days > 1 ? t('xmas.days_left', lang).replace('{n}', String(days))
      : days === 1 ? t('xmas.one_day_left', lang)
      : days === 0 ? t('xmas.today', lang)
      // Dopo la Befana (7-10 gennaio) la neve resta fino alla fine dell'evento
      : now.getMonth() === 0 && now.getDate() > 6 ? t('xmas.until', lang)
      : t('xmas.befana_soon', lang);
    return (
      <div className="mx-auto -mt-1 md:mt-0 mb-2 md:mb-5 [@media(max-height:760px)]:md:mb-3 w-72 md:w-96 flex items-center gap-2 rounded-2xl border-2 border-red-400/70 bg-gradient-to-r from-red-950/85 via-emerald-950/85 to-red-950/85 pl-3 pr-1 py-0.5 md:py-2 shadow-lg shadow-red-900/40 animate-fade-in" style={{ animationDelay: '1s' }}>
        <div className="flex-1 min-w-0 text-left">
          <p className="text-sm md:text-lg font-black text-red-200 leading-tight truncate" title={countdown}><GIcon name="tree" /> {t('xmas.title', lang)}</p>
          <p className="hidden md:block text-xs text-emerald-200/90 leading-tight truncate">{countdown}</p>
          <p className="hidden md:block [@media(max-height:760px)]:md:hidden text-[11px] text-sky-200/80 leading-tight mt-0.5">{t('xmas.perks', lang)}</p>
          <p className="hidden md:block [@media(max-height:760px)]:md:hidden text-[10px] text-red-200/70 leading-tight">{t('xmas.gift_count', lang).replace('{n}', String(giftsOpenedThisEdition(opened, now)))}</p>
        </div>
        <button
          onClick={openChristmasGift}
          disabled={!canOpen}
          title={canOpen ? t('xmas.gift_open', lang) : t('xmas.gift_done', lang)}
          className={`relative shrink-0 rounded-xl px-2.5 py-0.5 md:py-1.5 text-xs md:text-sm font-black border-2 leading-tight transition-all ${canOpen
            ? 'bg-gradient-to-r from-red-600 to-red-700 border-yellow-300 text-white hover:scale-105 animate-node-pulse'
            : 'bg-gray-800/70 border-gray-600 text-gray-400 cursor-default'}`}
        >
          {canOpen ? <><GIcon name="gift" /> {t('xmas.gift_short', lang)}</> : <><GIcon name="check" /> {t('xmas.gift_tomorrow', lang)}</>}
        </button>
      </div>
    );
  };

  const renderTitle = () => {
    const tiles = [
      {
        key: 'meta_shop',
        gradient: 'from-purple-600 to-purple-900 group-hover:from-purple-500 group-hover:to-purple-800',
        border: 'border-purple-400 group-hover:border-purple-300',
        glow: 'rgba(147, 112, 219, 0.5)',
        icon: <ShopIcon size={30} />,
        label: t('title.meta_shop', lang),
        badge: 0,
        onClick: () => setGameState(prev => ({ ...prev, phase: 'meta_shop' })),
      },
      {
        key: 'bestiary',
        gradient: 'from-fuchsia-700 to-violet-950 group-hover:from-fuchsia-600 group-hover:to-violet-900',
        border: 'border-fuchsia-400 group-hover:border-fuchsia-300',
        glow: 'rgba(217, 70, 239, 0.45)',
        icon: <GIcon name="book" size={30} />,
        label: t('title.bestiary', lang),
        badge: 0,
        onClick: () => setGameState(prev => ({ ...prev, phase: 'bestiary' })),
      },
      {
        key: 'daily_objectives',
        gradient: 'from-blue-600 to-blue-900 group-hover:from-blue-500 group-hover:to-blue-800',
        border: 'border-blue-400 group-hover:border-blue-300',
        glow: 'rgba(59, 130, 246, 0.5)',
        icon: <TargetIcon size={30} />,
        label: t('title.daily_objectives', lang),
        badge: [
          ...persistentData.dailyObjectives,
          ...persistentData.weeklyObjectives,
          ...persistentData.monthlyObjectives,
        ].filter(obj => obj.completed && !obj.claimed).length,
        onClick: () => {
          setChallengeTab('daily');
          setGameState(prev => ({ ...prev, phase: 'daily_objectives' }));
        },
      },
      {
        key: 'achievements',
        gradient: 'from-yellow-600 to-yellow-900 group-hover:from-yellow-500 group-hover:to-yellow-800',
        border: 'border-yellow-400 group-hover:border-yellow-300',
        glow: 'rgba(234, 179, 8, 0.5)',
        icon: <TrophyIcon size={30} />,
        label: t('title.achievements', lang),
        badge: persistentData.achievements.filter(ach => ach.unlocked && !ach.claimed).length,
        onClick: () => setGameState(prev => ({ ...prev, phase: 'achievements' })),
      },
      ...(isLeaderboardAvailable() ? [{
        key: 'leaderboard',
        gradient: 'from-orange-600 to-orange-900 group-hover:from-orange-500 group-hover:to-orange-800',
        border: 'border-orange-400 group-hover:border-orange-300',
        glow: 'rgba(249, 115, 22, 0.5)',
        icon: <GIcon name="medal" size={30} />,
        label: t('leaderboard.title', lang),
        badge: 0,
        onClick: openBoard,
      }] : []),
      // Il negozio compare solo quando Playgama ha prodotti con prezzo
      ...(isPaymentsSupported() && storeCatalog.some(c => c.price) ? [{
        key: 'store',
        gradient: 'from-green-600 to-green-900 group-hover:from-green-500 group-hover:to-green-800',
        border: 'border-green-400 group-hover:border-green-300',
        glow: 'rgba(34, 197, 94, 0.5)',
        icon: <GIcon name="cart" size={30} />,
        label: t('store.title', lang),
        badge: 0,
        onClick: openStore,
      }] : []),
      {
        key: 'statistics',
        gradient: 'from-cyan-600 to-cyan-900 group-hover:from-cyan-500 group-hover:to-cyan-800',
        border: 'border-cyan-400 group-hover:border-cyan-300',
        glow: 'rgba(6, 182, 212, 0.5)',
        icon: <ChartIcon size={30} />,
        label: t('title.statistics', lang),
        badge: 0,
        onClick: () => setGameState(prev => ({ ...prev, phase: 'statistics' })),
      },
      {
        key: 'settings',
        gradient: 'from-gray-600 to-gray-900 group-hover:from-gray-500 group-hover:to-gray-800',
        border: 'border-gray-400 group-hover:border-gray-300',
        glow: 'rgba(156, 163, 175, 0.5)',
        icon: <GearIcon size={30} />,
        label: t('title.settings', lang),
        badge: 0,
        onClick: () => setGameState(prev => ({ ...prev, phase: 'settings' })),
      },
    ];
    // Colonne della griglia: righe piene e centrate con qualunque numero di pulsanti
    const n = tiles.length;
    const cols = n <= 6 ? 3 : 4;
    const colsWide = n <= 6 ? n : Math.ceil(n / 2);
    const dex = bestiaryCounts(persistentData);
    return (
    <div className="title-screen relative flex flex-col items-center justify-center min-h-screen overflow-hidden p-4">
      {/* Sfondo: notte con luna, colline, lucine e bagliori */}
      <div className="absolute inset-0 bg-gradient-to-b from-purple-950 via-black to-orange-950" aria-hidden="true">
        <div className="title-moon" />
        <svg className="title-hills" viewBox="0 0 1200 220" preserveAspectRatio="none">
          <path className="far" d="M0 220V120c60-18 120-30 190-16 40-34 70-52 96-40l14-46 12 44c40-10 80 6 120 22 50-40 110-58 170-34 30-30 60-42 86-26l10-30 10 30c60-8 120 14 180 34 60-24 120-30 180-14 60-12 100-6 132 6v170z" />
          <path className="near" d="M0 220V170c80-24 170-22 250 0 70-26 150-34 230-8 40-30 90-36 130-14l8-40 8 40c50-14 110-10 160 10 80-30 170-30 250-4 70-14 110-10 164 4v62z" />
        </svg>
        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden">
          {particles.map((particle, i) => (
            <div
              key={i}
              className="absolute animate-float-particle"
              style={{
                left: `${particle.left}%`,
                top: `${particle.top}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${particle.duration}s`,
              }}
            >
              <div className="w-1 h-1 bg-orange-400/30 rounded-full" />
            </div>
          ))}
        </div>

        {/* Glowing orbs */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-purple-600/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-orange-600/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
        {renderSnow()}
      </div>

      {/* In verticale una colonna; su schermi orizzontali logo a sinistra e menu a destra */}
      <div className="title-layout relative z-10 flex flex-col items-center w-full max-w-4xl">
        <div className="title-hero text-center mb-3 [@media(max-height:620px)]:mb-1.5 md:mb-6 animate-fade-in-down">
          {/* Floating Halloween Icons */}
          <div className="title-art relative mb-2 [@media(max-height:620px)]:mb-1 md:mb-4">
            <div className="absolute -top-2 md:-top-8 -left-2 md:-left-12 text-3xl md:text-4xl animate-float-slow"><GIcon name="ghost" size="1em" /></div>
            <div className="absolute -top-1 md:-top-6 -right-2 md:-right-12 text-3xl md:text-4xl animate-float-slow" style={{ animationDelay: '1s' }}><GIcon name="bat" size="1.2em" /></div>
            <div className="absolute -bottom-4 -left-8 text-3xl animate-float-slow" style={{ animationDelay: '2s' }}><GIcon name={christmas ? 'snowman' : 'spider'} size="1em" /></div>
            <div className="absolute -bottom-6 -right-8 text-3xl animate-float-slow" style={{ animationDelay: '3s' }}><GIcon name={christmas ? 'tree' : 'skull'} size="1em" /></div>

            {/* Hero: artwork originali dei mostri */}
            <div className="flex items-end justify-center gap-1 md:gap-4">
              <img
                src={getMonsterIconPath('gattojella') || ''}
                alt=""
                draggable={false}
                className="title-mon-side w-12 h-12 [@media(max-height:620px)]:w-8 [@media(max-height:620px)]:h-8 md:w-24 md:h-24 [@media(max-height:760px)]:md:w-16 [@media(max-height:760px)]:md:h-16 object-contain animate-float-slow drop-shadow-[0_0_20px_rgba(147,112,219,0.6)]"
                style={{ animationDelay: '1s' }}
              />
              <img
                src={getMonsterIconPath('sovranozucca') || ''}
                alt=""
                draggable={false}
                className="title-mon-main w-24 h-24 [@media(max-height:620px)]:w-14 [@media(max-height:620px)]:h-14 md:w-52 md:h-52 [@media(max-height:760px)]:md:w-32 [@media(max-height:760px)]:md:h-32 object-contain animate-bounce-slow drop-shadow-[0_0_45px_rgba(255,140,0,0.65)]"
              />
              <img
                src={getMonsterIconPath('criofante') || ''}
                alt=""
                draggable={false}
                className="title-mon-side w-12 h-12 [@media(max-height:620px)]:w-8 [@media(max-height:620px)]:h-8 md:w-24 md:h-24 [@media(max-height:760px)]:md:w-16 [@media(max-height:760px)]:md:h-16 object-contain animate-float-slow drop-shadow-[0_0_20px_rgba(135,206,235,0.6)]"
                style={{ animationDelay: '2s' }}
              />
            </div>
          </div>

          {/* Logo: lettere colanti con contorno scuro e bagliore (contorno e ombra statici, anima solo la scala) */}
          <h1 className="title-logo font-spooky text-5xl [@media(max-height:620px)]:text-4xl md:text-8xl [@media(max-height:760px)]:md:text-7xl leading-none mb-0 md:mb-1 animate-title-glow" data-text={t('title.halloween', lang)}>
            {t('title.halloween', lang)}
          </h1>
          <h2 className="title-sub text-2xl [@media(max-height:620px)]:text-xl md:text-5xl [@media(max-height:760px)]:md:text-4xl leading-none mb-2 md:mb-4 tracking-[0.25em] uppercase">
            {t('title.monsters', lang)}
          </h2>
          {christmas ? renderChristmasBanner() : (
            <p className="title-tagline text-green-400 text-sm md:text-xl mb-3 md:mb-6 [@media(max-height:760px)]:md:mb-3 italic animate-fade-in" style={{ animationDelay: '1s' }}>
              {t('title.subtitle', lang)}
            </p>
          )}
        </div>

        <div className="title-menu flex flex-col items-center w-full">
        {savedRun && (
          <button
            onClick={resumeRun}
            className="title-continue relative w-72 max-w-full md:w-80 px-6 py-3 mb-3 text-lg md:text-2xl font-black text-white rounded-2xl shadow-2xl bg-gradient-to-r from-green-600 to-emerald-700 border-4 border-green-300 animate-fade-in-up"
          >
            <GIcon name="play" /> {t('title.continue_run', lang)} · {t('map.wave', lang)} {savedRun.state.currentWave}
          </button>
        )}

        {/* Start Button - Enhanced */}
        <button
          onClick={startNewGame}
          className="title-start group relative w-72 max-w-full md:w-80 px-8 py-4 [@media(max-height:620px)]:py-2 [@media(max-height:620px)]:mb-2 md:py-5 [@media(max-height:760px)]:md:py-3 mb-3 text-2xl md:text-3xl font-black text-white rounded-2xl shadow-2xl transition-all duration-300 hover:scale-110 animate-fade-in-up overflow-hidden"
          style={{ animationDelay: '1.2s' }}
        >
          {/* Button background with gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-orange-600 via-red-600 to-orange-700 group-hover:from-orange-500 group-hover:via-red-500 group-hover:to-orange-600 transition-all duration-300" />

          {/* Animated border glow */}
          <div className="absolute inset-0 rounded-2xl border-4 border-orange-400 group-hover:border-orange-300 transition-all duration-300" style={{ boxShadow: '0 0 30px rgba(255, 140, 0, 0.6), inset 0 0 20px rgba(255, 140, 0, 0.3)' }} />

          {/* Shine effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />

          <span className="relative z-10 flex items-center justify-center gap-3">
            <PlayIcon size={34} />
            <span>{t('title.start', lang)}</span>
          </span>
        </button>

        {/* Pulsante Monete Gratis (pubblicita' premiata) */}
        {isRewardedAvailable() && (() => {
          const adCoinsLeft = getAdCoinsLeft(persistentData);
          return (
            <button
              onClick={watchAdForCoins}
              disabled={adCoinsLeft <= 0}
              className="title-free group relative w-72 max-w-full md:w-80 mb-4 [@media(max-height:620px)]:mb-2 px-4 py-2.5 [@media(max-height:620px)]:py-1.5 rounded-2xl font-black text-white shadow-2xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 overflow-hidden animate-fade-in-up"
              style={{ animationDelay: '1.3s' }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-600 via-amber-500 to-yellow-600 group-hover:from-yellow-500 group-hover:via-amber-400 group-hover:to-yellow-500 transition-all duration-300" />
              <div className="absolute inset-0 rounded-2xl border-2 border-yellow-300 group-hover:border-yellow-200 transition-all" style={{ boxShadow: '0 0 25px rgba(234, 179, 8, 0.5)' }} />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              <span className="relative z-10 flex items-center justify-center gap-3">
                <FilmIcon size={26} />
                <span className="flex flex-col items-start leading-tight">
                  <span className="text-base md:text-lg flex items-center gap-1.5">{t('title.free_coins', lang)} · <CoinIcon size={20} /> +{AD_COINS_REWARD}</span>
                  <span className="title-free-sub text-xs font-bold text-yellow-100/90">
                    {adCoinsLeft > 0 ? `${adCoinsLeft}/${AD_COINS_DAILY_LIMIT} ${t('ad.coins_left', lang)}` : t('ad.coins_limit', lang)}
                  </span>
                </span>
              </span>
            </button>
          );
        })()}

        {/* Menu Buttons Grid */}
        <div
          className="title-tiles flex flex-wrap justify-center gap-2 md:gap-3 w-full max-w-4xl mb-4 animate-fade-in-up"
          style={{ animationDelay: '1.4s', ['--cols' as any]: cols, ['--cols-wide' as any]: colsWide }}
        >
          {tiles.map((btn) => (
            <button
              key={btn.key}
              onClick={btn.onClick}
              className="title-tile group relative grow-0 shrink-0 px-1.5 py-2 [@media(max-height:620px)]:py-1 md:px-3 md:py-3 min-h-[64px] [@media(max-height:620px)]:min-h-[50px] text-base md:text-lg font-bold text-white rounded-xl shadow-lg transition-all duration-300 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 overflow-hidden touch-manipulation"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${btn.gradient} transition-all`} />
              <div className={`absolute inset-0 rounded-xl border-2 ${btn.border} transition-all`} style={{ boxShadow: `0 0 20px ${btn.glow}` }} />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <span className="relative z-10 flex flex-col items-center justify-center gap-1.5">
                <span className="title-tile-icon flex items-center justify-center w-9 h-9 [@media(max-height:620px)]:w-7 [@media(max-height:620px)]:h-7 md:w-11 md:h-11 rounded-full bg-black/30 border border-white/20 shadow-inner">
                  {btn.icon}
                </span>
                <span className="text-[11px] md:text-sm leading-tight">{btn.label}</span>
              </span>
              {btn.key === 'bestiary' && dex.caught > 0 && (
                <span className="absolute top-1 right-1.5 z-20 text-[10px] font-body font-extrabold text-fuchsia-100/90">{dex.caught}/{dex.total}</span>
              )}
              {btn.badge > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[22px] h-[22px] px-1 flex items-center justify-center animate-pulse border-2 border-red-300 z-20">
                  {btn.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Monete e record in una riga */}
        <div className="title-stats animate-fade-in-up" style={{ animationDelay: '1.6s' }}>
          <div className="title-stat title-stat-coins" title={t('title.cursed_coins', lang)}>
            <CoinIcon size={26} />
            <b>{persistentData.cursedCoins}</b>
          </div>
          <div className="title-stat"><b>{persistentData.totalRuns}</b><small>{t('title.total_runs', lang)}</small></div>
          <div className="title-stat"><b>{persistentData.bestWave}</b><small>{t('title.best_wave', lang)}</small></div>
          {persistentData.loginStreak > 0 && (
            <div className="title-stat" title={t('title.login_streak', lang)}><b className="text-orange-300"><GIcon name="fire" /> {persistentData.loginStreak}</b><small>{t('title.streak_short', lang)}</small></div>
          )}
        </div>
        </div>
      </div>

      {/* Description and Warning */}
      <div className="title-foot relative z-10 flex flex-col items-center">
        <div className="text-center max-w-lg mt-5 mb-5 animate-fade-in" style={{ animationDelay: '1.8s' }}>
          <p className="text-purple-300 text-sm md:text-base mb-2">{t('title.description', lang)}</p>
          <p className="text-red-400 text-xs md:text-sm italic">{t('title.warning', lang)}</p>
        </div>

        {/* Halloween Icons Row */}
        <div className="flex gap-4 md:gap-6 text-3xl md:text-4xl animate-fade-in" style={{ animationDelay: '2s' }}>
          <span className="animate-float-slow"><GIcon name="skull" size="1em" /></span>
          <span className="animate-float-slow" style={{ animationDelay: '0.5s' }}><GIcon name="witch" size="1em" /></span>
          <span className="animate-float-slow" style={{ animationDelay: '1s' }}><GIcon name="ghost" size="1em" /></span>
          <span className="animate-float-slow" style={{ animationDelay: '1.5s' }}><GIcon name="spider" size="1em" /></span>
          <span className="animate-float-slow" style={{ animationDelay: '2s' }}><GIcon name="bat" size="1em" /></span>
          <span className="animate-float-slow" style={{ animationDelay: '2.5s' }}><GIcon name="coffin" size="1em" /></span>
        </div>
      </div>
    </div>
    );
  };

  const renderStarterSelect = () => {
    // Barre statistiche normalizzate rispetto al migliore dei 3 starter mostrati
    const maxStat = {
      hp: Math.max(...selectedStarters.map(m => m.stats.maxHp), 1),
      atk: Math.max(...selectedStarters.map(m => m.stats.attack), 1),
      def: Math.max(...selectedStarters.map(m => m.stats.defense), 1),
      spd: Math.max(...selectedStarters.map(m => m.stats.speed), 1),
    };
    const statBars = (m: Monster) => ([
      { label: t('starter.hp', lang), value: m.stats.maxHp, max: maxStat.hp, color: '#4ade80' },
      { label: t('starter.atk', lang), value: m.stats.attack, max: maxStat.atk, color: '#f87171' },
      { label: t('starter.def', lang), value: m.stats.defense, max: maxStat.def, color: '#60a5fa' },
      { label: t('starter.spd', lang), value: m.stats.speed, max: maxStat.spd, color: '#facc15' },
    ]);
    // Bonus run attivi dai potenziamenti del Meta Negozio
    const activeBonuses = persistentData.upgrades.filter(u => u.purchased || (u.currentLevel || 0) > 0);

    return (
      <div className={`relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-gradient-to-b from-purple-950 via-gray-900 to-black p-4 ${settings.autopilot ? 'pt-16' : ''}`}>
        {/* Particelle fluttuanti */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((particle, i) => (
            <div
              key={i}
              className="absolute animate-float-particle"
              style={{ left: `${particle.left}%`, top: `${particle.top}%`, animationDelay: `${particle.delay}s`, animationDuration: `${particle.duration}s` }}
            >
              <div className="w-1 h-1 bg-purple-400/30 rounded-full" />
            </div>
          ))}
        </div>
        <div className="absolute top-10 left-10 w-32 h-32 bg-purple-600/15 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-orange-600/15 rounded-full blur-3xl animate-pulse-slow pointer-events-none" style={{ animationDelay: '2s' }} />

        <div className="relative z-10 flex flex-col items-center w-full max-w-5xl">
          <h2 className="text-2xl md:text-4xl font-black text-orange-400 mb-2 text-center px-4 animate-fade-in-down" style={{ textShadow: '0 0 20px rgba(255,140,0,0.5)' }}>
            {t('starter.title', lang)}
          </h2>
          <p className="text-purple-300 mb-4 md:mb-6 text-center px-4 text-sm md:text-base animate-fade-in" style={{ animationDelay: '0.2s' }}>
            {t('starter.description', lang)}
          </p>

          {activeBonuses.length > 0 && (
            <div className="mb-4 md:mb-6 px-4 py-2 bg-purple-900/40 border border-purple-600/60 rounded-full text-xs md:text-sm text-purple-200 animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <GIcon name="sparkle" /> {activeBonuses.length} {t('starter.run_bonuses', lang)}: {activeBonuses.map(u => <Emo key={u.id} e={u.emoji} className="mx-0.5" />)}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 w-full px-2">
            {selectedStarters.map((monster, idx) => (
              <button
                key={monster.id}
                onClick={() => selectStarter(idx)}
                className="p-4 md:p-6 rounded-2xl border-2 transition-all duration-300 hover:scale-105 group animate-fade-in-up"
                style={{
                  borderColor: typeColors[monster.type],
                  background: `linear-gradient(160deg, ${typeColors[monster.type]}33, #1a0a2e 70%)`,
                  boxShadow: `0 0 25px ${typeColors[monster.type]}55`,
                  animationDelay: `${0.35 + idx * 0.15}s`,
                }}
              >
                <div className="mb-2 flex justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-1">
                  <MonsterIcon monsterId={monster.id} emoji={monster.emoji} size="xl" />
                </div>
                <h3 className="text-lg md:text-xl font-black text-white mb-2">{tMonster(monster.id, lang)}</h3>
                <div className="mb-3 flex justify-center"><TypeBadge type={monster.type} label={tType(monster.type, lang)} /></div>
                <div className="space-y-1.5 mt-2">
                  {statBars(monster).map(s => (
                    <div key={s.label} className="flex items-center gap-2 text-xs">
                      <span className="w-8 text-left font-bold" style={{ color: s.color }}>{s.label}</span>
                      <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.max(12, (s.value / s.max) * 100)}%`, background: s.color }} />
                      </div>
                      <span className="w-7 text-right text-gray-300 font-bold">{s.value}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 text-xs text-yellow-300 bg-yellow-900/20 rounded-lg p-2 border border-yellow-700/40">
                  <p className="font-bold"><GIcon name="sparkle" /> {tAbilityName(monster.ability, lang)}</p>
                  <p className="text-gray-400">{tAbilityDesc(monster.ability, lang)}</p>
                </div>
                <div className="mt-2 text-xs text-purple-300">
                  {monster.moves?.map(m => (
                    <p key={m.id} className="flex items-center justify-between gap-2 py-0.5">
                      <span>• {tMove(m.id, lang)}</span>
                      <TypeBadge type={m.type} label={tType(m.type, lang)} small />
                    </p>
                  )) || []}
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={startNewGame}
            className="mt-5 md:mt-7 px-6 py-3 bg-purple-800/70 hover:bg-purple-700 text-purple-100 font-bold rounded-xl border-2 border-purple-500 transition-all hover:scale-105 animate-fade-in-up"
            style={{ animationDelay: '0.8s' }}
          >
            {t('starter.reroll', lang)}
          </button>
        </div>
      </div>
    );
  };

  const renderMap = () => {
    const completedCount = stepsCompleted(gameState.map);
    const totalNodes = MAP_STEPS;

    // Stile dei tipi di nodo: colore, gradiente e icona
    const nodeStyle: Record<MapNodeType, { icon: IconName; ring: string; bg: string; text: string; glow: string }> = {
      wild:       { icon: 'ghost', ring: 'border-violet-400',  bg: 'from-violet-600 to-purple-900',  text: 'text-violet-300', glow: 'rgba(167,139,250,0.55)' },
      trainer:    { icon: 'witch', ring: 'border-sky-400',     bg: 'from-sky-600 to-blue-900',       text: 'text-sky-300',    glow: 'rgba(56,189,248,0.55)' },
      shop:       { icon: 'potion_purple', ring: 'border-emerald-400', bg: 'from-emerald-600 to-green-900',  text: 'text-emerald-300',glow: 'rgba(52,211,153,0.55)' },
      event:      { icon: 'question', ring: 'border-fuchsia-400', bg: 'from-fuchsia-600 to-purple-900', text: 'text-fuchsia-300',glow: 'rgba(232,121,249,0.55)' },
      gym_leader: { icon: 'swords', ring: 'border-amber-400',   bg: 'from-orange-600 to-red-900',     text: 'text-amber-300',  glow: 'rgba(251,146,60,0.7)' },
      rest:       { icon: 'fire', ring: 'border-rose-400',    bg: 'from-rose-600 to-orange-900',    text: 'text-rose-300',   glow: 'rgba(251,113,133,0.6)' },
    };
    // Natale Stregato: gli eventi diventano pacchi regalo, il negozio ha un alberello
    if (christmas) {
      nodeStyle.event = { ...nodeStyle.event, icon: 'gift', ring: 'border-red-400', bg: 'from-red-600 to-emerald-900', glow: 'rgba(248,113,113,0.6)' };
      nodeStyle.shop = { ...nodeStyle.shop, icon: 'tree' };
    }

    const hpColor = (hp: number, maxHp: number) => {
      const r = maxHp > 0 ? hp / maxHp : 0;
      return r > 0.5 ? '#22c55e' : r > 0.2 ? '#eab308' : '#ef4444';
    };

    const renderNode = (node: MapNode, rowIdx: number) => {
      const idx = gameState.map.indexOf(node);
      const st = nodeStyle[node.type];
      const canAccess = gameState.currentNode < 0 ? idx === 0 : ((idx === gameState.currentNode && !node.completed) || gameState.map[gameState.currentNode]?.connections?.includes(idx) || false);
      const isAccessible = canAccess && !node.completed;
      const isCurrent = idx === gameState.currentNode;
      const isGym = node.type === 'gym_leader';

      return (
        <button
          key={node.id}
          onClick={() => isAccessible && handleNodeClick(idx)}
          disabled={!isAccessible}
          className={`relative flex flex-col items-center gap-1 group ${isAccessible ? 'cursor-pointer' : 'cursor-default'}`}
          style={{ animationDelay: `${0.05 * idx + 0.15 * rowIdx}s` }}
        >
          {/* Medaglione del nodo */}
          <span
            className={`relative flex items-center justify-center rounded-full border-2 transition-all duration-300 ${
              isGym ? 'w-12 h-12 min-[340px]:w-14 min-[340px]:h-14 md:w-[72px] md:h-[72px] text-xl min-[340px]:text-2xl md:text-3xl' : 'w-10 h-10 min-[340px]:w-12 min-[340px]:h-12 md:w-16 md:h-16 text-lg min-[340px]:text-xl md:text-2xl'
            } ${
              node.completed
                ? 'border-green-500/60 bg-gradient-to-b from-gray-700 to-gray-900 opacity-70'
                : isAccessible
                ? `${st.ring} bg-gradient-to-b ${st.bg} animate-node-pulse group-hover:scale-110 group-active:scale-95`
                : `${st.ring} bg-gradient-to-b ${st.bg} opacity-45 saturate-[.35]`
            }`}
            style={!node.completed && isAccessible ? { boxShadow: `0 0 18px ${st.glow}` } : undefined}
          >
            <GIcon name={st.icon} size="1.1em" />
            {node.completed && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-green-500 border-2 border-green-200 text-white text-[10px] font-black flex items-center justify-center shadow">✓</span>
            )}
            {isCurrent && (
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-orange-400 text-xs animate-bounce" aria-hidden="true"><GIcon name="pin" size={16} /></span>
            )}
          </span>
          <span className={`text-[9px] min-[340px]:text-[10px] md:text-xs font-bold leading-none ${node.completed ? 'text-green-400/80' : isAccessible ? st.text : 'text-gray-400/70'}`}>
            {t(`map.${node.type}`, lang)}
          </span>
        </button>
      );
    };

    // Tappe a serpentina: riga alta 0-4 (sx->dx), riga bassa 9-5 (dx->sx).
    // Ogni tappa ha uno o due nodi (due strade tra cui scegliere).
    const columns: MapNode[][] = Array.from({ length: MAP_STEPS }, () => []);
    gameState.map.forEach(n => { const st = stepOf(n); if (columns[st]) columns[st].push(n); });
    columns.forEach(col => col.sort((x, y) => (x.lane ?? 0) - (y.lane ?? 0)));
    const stepDone = (st: number) => (columns[st] || []).some(n => n.completed);
    const bands = [[0, 1, 2, 3, 4], [9, 8, 7, 6, 5]];

    return (
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-[#1a0b2e] via-[#0d0618] to-black">
        {/* Sfondo animato: luna, pipistrelli, particelle, orbe */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="battle-moon" />
          <span className="battle-bat" style={{ top: '12%', left: '8%', animationDelay: '0s' }}><GIcon name="bat" size="1em" /></span>
          <span className="battle-bat battle-bat-sm" style={{ top: '22%', right: '30%', animationDelay: '2s' }}><GIcon name="bat" size="1em" /></span>
          {particles.map((particle, i) => (
            <div
              key={i}
              className="absolute animate-float-particle"
              style={{ left: `${particle.left}%`, top: `${particle.top}%`, animationDelay: `${particle.delay}s`, animationDuration: `${particle.duration}s` }}
            >
              <div className="w-1 h-1 bg-purple-400/30 rounded-full" />
            </div>
          ))}
          <div className="absolute top-1/3 -left-10 w-40 h-40 bg-purple-600/15 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-10 -right-10 w-48 h-48 bg-orange-600/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
          {renderSnow()}
        </div>

        {/* Con l'autopilota attivo lascia posto al suo riquadro in alto */}
        <div className={`relative z-10 max-w-4xl lg:max-w-6xl mx-auto p-3 md:p-6 lg:pt-4 ${settings.autopilot ? 'pt-20 md:pt-20 lg:pt-20' : ''}`}>
          {/* Header ondata */}
          <div className="text-center mb-4 md:mb-6 lg:mb-3 animate-fade-in-down">
            <h2
              className="text-4xl md:text-6xl lg:text-5xl font-black tracking-wide"
              style={{
                background: 'linear-gradient(135deg, #fb923c, #f97316, #c026d3)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 0 18px rgba(249,115,22,0.45))',
              }}
            >
              {t('map.wave', lang)} {gameState.currentWave}{gameState.currentWave <= FINAL_WAVE ? ` / ${FINAL_WAVE}` : ''}
            </h2>
            {gameState.currentWave === FINAL_WAVE && <p className="text-yellow-300 font-black text-sm"><GIcon name="crown" /> {t('map.final_boss', lang)}</p>}
            {christmas && <p className="text-red-300 font-black text-xs md:text-sm"><GIcon name="tree" /> {t('xmas.title', lang)} · <GIcon name="snowflake" /> {t('weather.notte_gelida', lang)}</p>}
            {gameState.currentWave > FINAL_WAVE && <p className="text-purple-300 font-black text-sm"><GIcon name="infinity" /> {t('map.endless', lang)}</p>}
            {/* Progresso nodi della wave */}
            <div className="max-w-md mx-auto mt-2 md:mt-3">
              <div className="h-2.5 md:h-3 bg-gray-900/80 rounded-full overflow-hidden border border-purple-700/50 shadow-inner">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-purple-500 transition-all duration-700"
                  style={{ width: `${totalNodes > 0 ? (completedCount / totalNodes) * 100 : 0}%` }}
                />
              </div>
              <p className="text-purple-300/80 text-[11px] md:text-xs mt-1 font-bold">
                {completedCount}/{totalNodes} · {t('map.nodes_completed', lang)}
              </p>
            </div>
          </div>

          {/* Risorse: dolcetti e medaglie */}
          <div className="flex justify-center gap-2 md:gap-3 mb-4 md:mb-5 lg:mb-4 animate-fade-in">
            <span className="inline-flex items-center gap-1.5 px-3 md:px-4 py-1.5 rounded-full bg-amber-950/70 border border-amber-500/50 text-amber-300 font-bold text-sm md:text-base shadow-lg shadow-amber-900/40">
              <GIcon name="candy" /> {gameState.candies} <span className="hidden md:inline font-normal text-amber-200/80 text-xs">{t('map.candies', lang)}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 md:px-4 py-1.5 rounded-full bg-indigo-950/70 border border-indigo-500/50 text-indigo-300 font-bold text-sm md:text-base shadow-lg shadow-indigo-900/40">
              <GIcon name="medal" /> {gameState.medals.length} <span className="hidden md:inline font-normal text-indigo-200/80 text-xs">{t('map.medals', lang)}</span>
            </span>
          </div>

          {/* Su schermi larghi: percorso a sinistra, squadra e borsa a destra (tutto visibile senza scorrere) */}
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-5 lg:items-start">
          {/* Squadra */}
          <div className="bg-black/65 rounded-2xl p-3 md:p-4 mb-4 md:mb-5 lg:mb-0 lg:col-start-2 lg:row-start-1 border border-purple-700/50 shadow-xl shadow-purple-950/40 animate-fade-in-up">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs md:text-sm text-purple-300 font-black tracking-widest uppercase"><GIcon name="team" /> {t('map.team', lang)}</span>
              <button
                onClick={() => setShowTeamOrder(!showTeamOrder)}
                className="text-xs px-3 py-1.5 min-h-[36px] bg-purple-700/80 text-white rounded-lg hover:bg-purple-600 active:scale-95 transition-all border border-purple-500/50 font-bold touch-manipulation"
              >
                {showTeamOrder ? `✓ ${t('map.done', lang)}` : <><GIcon name="sort" size="1em" /> {t('map.order', lang)}</>}
              </button>
            </div>

            {showTeamOrder ? (
              <div className="space-y-2">
                {gameState.team.map((m, i) => (
                  <div key={i} className="flex items-center gap-2 bg-purple-900/40 rounded-xl px-3 py-2 border border-purple-700/40">
                    <span className="text-orange-400 font-black text-sm w-5">{i + 1}.</span>
                    <MonsterIcon monsterId={m.id} emoji={m.emoji} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-white font-bold truncate">{tMonster(m.id, lang)} Lv.{m.level}</div>
                      <div className="w-24 h-2 bg-gray-800 rounded-full overflow-hidden mt-0.5 border border-gray-700">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${m.stats.maxHp > 0 ? (m.stats.hp / m.stats.maxHp) * 100 : 0}%`, background: hpColor(m.stats.hp, m.stats.maxHp) }} />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => moveMonsterUp(i)}
                        disabled={i === 0}
                        className="text-xs px-2 py-1 min-w-[36px] min-h-[32px] bg-blue-700 text-white rounded-lg hover:bg-blue-600 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed touch-manipulation"
                      >
                        ▲
                      </button>
                      <button
                        onClick={() => moveMonsterDown(i)}
                        disabled={i === gameState.team.length - 1}
                        className="text-xs px-2 py-1 min-w-[36px] min-h-[32px] bg-blue-700 text-white rounded-lg hover:bg-blue-600 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed touch-manipulation"
                      >
                        ▼
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex gap-2 flex-wrap">
                {gameState.team.map((m, i) => (
                  <div key={i} className={`flex items-center gap-1.5 rounded-xl pl-1.5 pr-2.5 py-1.5 border transition-all ${m.stats.hp <= 0 ? 'bg-gray-900/60 border-gray-700 opacity-50' : 'bg-purple-900/40 border-purple-700/50 hover:border-purple-500'}`}>
                    <MonsterIcon monsterId={m.id} emoji={m.emoji} size="sm" />
                    <div className="min-w-0">
                      <div className="text-[11px] md:text-xs text-white font-bold leading-tight truncate max-w-[90px] md:max-w-none">{tMonster(m.id, lang)} <span className="text-purple-300/80 font-normal">Lv.{m.level}</span></div>
                      <div className="w-16 md:w-20 h-1.5 bg-gray-800 rounded-full overflow-hidden border border-gray-700/60">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${m.stats.maxHp > 0 ? (m.stats.hp / m.stats.maxHp) * 100 : 0}%`, background: hpColor(m.stats.hp, m.stats.maxHp) }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Percorso della wave */}
          <div className="map-board rounded-2xl p-2 min-[340px]:p-4 md:p-6 lg:col-start-1 lg:row-start-1 lg:row-span-3 border border-purple-600/50 shadow-xl shadow-purple-950/40 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <h3 className="text-base md:text-xl font-black text-center mb-4 md:mb-6 tracking-wide">
              <span
                style={{
                  background: 'linear-gradient(90deg, #c084fc, #fb923c)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                <GIcon name="map" /> {t('map.title', lang)}
              </span>
            </h3>

            <div className="relative">
              {bands.map((steps, band) => (
                <div key={band}>
                  {band === 1 && (
                    // Connettore verticale a destra tra le due righe
                    <div className="flex justify-end pr-6 md:pr-8">
                      <div className={`w-0.5 md:w-1 h-4 md:h-6 rounded-full ${stepDone(4) ? 'bg-green-500/60' : 'bg-purple-500/35'}`} />
                    </div>
                  )}
                  <div className="flex items-center">
                    {steps.map((st, i) => (
                      <div key={st} className="contents">
                        <div className="flex flex-col items-center justify-center gap-2 md:gap-3 min-h-[132px] md:min-h-[176px]">
                          {columns[st].map(node => renderNode(node, band))}
                        </div>
                        {i < steps.length - 1 && (
                          <div className={`flex-1 h-0.5 md:h-1 mx-0.5 rounded-full ${stepDone(st) && stepDone(steps[i + 1]) ? 'bg-green-500/60' : stepDone(band === 0 ? st : steps[i + 1]) ? 'bg-gradient-to-r from-green-500/50 to-purple-500/35' : 'bg-purple-500/35'}`} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-center text-[11px] md:text-xs text-purple-300/70 mt-2">{t('map.choose_hint', lang)}</p>
            </div>
          </div>

          {/* Inventario */}
          {gameState.items.some(i => i.quantity > 0) && (
            <div className="bg-black/65 rounded-2xl p-3 md:p-4 mt-4 md:mt-5 lg:mt-0 lg:col-start-2 border border-purple-700/50 shadow-xl shadow-purple-950/40 animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
              <h4 className="text-xs md:text-sm font-black text-purple-300 mb-2 tracking-widest uppercase"><GIcon name="bag" /> {t('map.inventory', lang)}</h4>
              <div className="flex flex-wrap gap-1.5 md:gap-2">
                {gameState.items.filter(i => i.quantity > 0).map(item => (
                  <span key={item.id} className="bg-purple-900/50 border border-purple-700/40 rounded-full px-2.5 py-1 text-[11px] md:text-xs text-gray-200 inline-flex items-center gap-1">
                    <ItemIcon id={item.id} /> {tItem(item.id, lang)} <span className="text-yellow-400 font-bold">×{item.quantity}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Cura squadra */}
          <div className="mt-4 md:mt-6 lg:mt-0 lg:col-start-2 text-center animate-fade-in-up" style={{ animationDelay: '0.35s' }}>
            <button
              onClick={healTeam}
              disabled={gameState.healsUsed >= 2}
              className="group relative px-6 md:px-8 py-3 min-h-[48px] bg-gradient-to-b from-green-600 to-emerald-800 text-white rounded-2xl font-black text-sm md:text-base border-2 border-green-400/70 shadow-lg shadow-green-900/50 hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 overflow-hidden touch-manipulation"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <span className="relative"><GIcon name="heart_green" /> {t('map.heal', lang)} <span className="text-green-200/80">({gameState.healsUsed}/2)</span></span>
            </button>
          </div>
          </div>
        </div>
      </div>
    );
  };

  const renderBattle = () => {
    if (!activeBattle) {
      return (
        <div className="min-h-screen bg-gradient-to-b from-indigo-950 via-purple-950 to-black p-4 flex items-center justify-center">
          <button onClick={() => returnToMap()} className="px-6 py-3 bg-orange-700 text-white rounded-lg hover:bg-orange-600 font-bold">
            {t('battle.return_map', lang)}
          </button>
        </div>
      );
    }
    return (
      <BattleScreen
        key={activeBattle.key}
        lang={lang}
        initial={activeBattle.state}
        cfg={activeBattle.cfg}
        encounter={activeBattle.encounter}
        wave={gameState.currentWave}
        rewards={activeBattle.rewards}
        settings={settings}
        canDoubleAd={!settings.autopilot && isRewardedAvailable() && doubleAdWave !== gameState.currentWave}
        autopilot={settings.autopilot}
        autopilotLabel={apText('stop', lang)}
        onStopAutopilot={() => { playSfx('ui_back'); updateSettings({ ...settings, autopilot: false }); }}
        onWatchDoubleAd={async () => {
          const ok = await runRewardedAd('double');
          if (ok) setDoubleAdWave(gameState.currentWave);
          return ok;
        }}
        caughtIds={persistentData.dexCaught ?? []}
        onTurn={onBattleTurn}
        onCheckpoint={saveBattleCheckpoint}
        onFinish={onBattleFinish}
      />
    );
  };

  const renderShop = () => {
    // Negozio della strega: strumenti divisi per categoria, icona grande e prezzo ben visibile
    const groups: { cat: ItemType['category']; key: string; accent: string }[] = [
      { cat: 'potion', key: 'shop.cat_potion', accent: 'text-rose-300' },
      { cat: 'capture', key: 'shop.cat_capture', accent: 'text-amber-300' },
      { cat: 'tool', key: 'shop.cat_tool', accent: 'text-sky-300' },
    ];
    const catOf = (id: string) => defaultItems.find(i => i.id === id)?.category ?? 'tool';
    return (
      <div className={`min-h-screen relative overflow-hidden bg-gradient-to-b from-[#1d0b2e] via-[#0f0618] to-black p-3 md:p-5 ${settings.autopilot ? 'pt-16 md:pt-16' : ''}`}>
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-[520px] h-[260px] bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 -left-20 w-72 h-72 bg-orange-600/10 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-3xl mx-auto">
          {/* Intestazione fissa: titolo, dolcetti, ritorno alla mappa */}
          <div className={`sticky ${settings.autopilot ? 'top-14' : 'top-0'} z-20 -mx-3 md:mx-0 px-3 md:px-4 py-2.5 mb-3 md:mb-4 md:rounded-2xl bg-[#140821]/95 border-b md:border border-emerald-500/40 shadow-lg shadow-black/40 flex items-center gap-3`}>
            <h2 className="flex-1 text-xl md:text-3xl text-emerald-300 leading-tight" style={{ textShadow: '0 2px 0 #052e1c, 0 0 14px rgba(52,211,153,.45)' }}><GIcon name="potion_purple" size="1.1em" className="mr-1.5" />{t('shop.title', lang)}</h2>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-950/80 border border-amber-400/60 text-amber-200 font-black text-sm md:text-base"><GIcon name="candy" /> {gameState.candies}</span>
            <button onClick={() => { playSfx('ui_back'); returnToMap(); }} className="px-3 md:px-4 py-2 min-h-[40px] rounded-xl bg-gradient-to-b from-orange-500 to-orange-700 border-2 border-orange-300 text-white text-sm md:text-base shadow-md">
              <GIcon name="map" /> <span className="hidden sm:inline">{t('battle.return_map', lang)}</span>
            </button>
          </div>

          {groups.map(group => {
            const list = shopPrices.filter(p => catOf(p.id) === group.cat);
            if (!list.length) return null;
            return (
              <section key={group.cat} className="mb-4 md:mb-5">
                <h3 className={`text-sm md:text-base tracking-widest uppercase mb-2 px-1 ${group.accent}`}>{t(group.key, lang)}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-3">
                  {list.map(item => {
                    const inventoryItem = gameState.items.find(entry => entry.id === item.id);
                    const base = defaultItems.find(entry => entry.id === item.id);
                    const owned = inventoryItem?.quantity || 0;
                    const potionItem = inventoryItem?.category === 'potion';
                    const capacity = potionItem ? getItemStackCapacity(item.id, persistentData.upgrades) : Infinity;
                    const full = potionItem && owned >= capacity;
                    const affordable = gameState.candies >= item.cost;
                    return (
                      <button
                        key={item.id}
                        onClick={() => buyItem(item.id, item.cost)}
                        disabled={!affordable || full}
                        className="group flex items-center gap-3 p-2.5 md:p-3 rounded-2xl text-left border-2 transition-all bg-gradient-to-br from-purple-900/60 to-[#140a22] border-purple-600/50 hover:border-emerald-400/80 hover:-translate-y-0.5 active:translate-y-0 disabled:hover:translate-y-0 disabled:opacity-50 disabled:hover:border-purple-600/50 shadow-md shadow-black/30"
                      >
                        <span className="shrink-0 w-12 h-12 md:w-14 md:h-14 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center text-2xl md:text-3xl group-hover:scale-110 transition-transform">
                          <ItemIcon id={item.id} size="1.3em" />
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="block font-display text-white text-sm md:text-base leading-tight">{tItem(item.id, lang)}</span>
                          <span className="block font-body text-[11px] md:text-xs text-purple-200/75 leading-snug">{tItemDesc(item.id, lang)}</span>
                          <span className="block font-body text-[11px] text-gray-400 mt-0.5">
                            {t('shop.owned', lang)}: <b className="text-gray-200">{owned}</b>{potionItem ? ` / ${capacity}` : ''}
                          </span>
                        </span>
                        <span className={`shrink-0 self-center px-2.5 py-1 rounded-full font-black text-xs md:text-sm border ${full ? 'bg-gray-800 border-gray-600 text-gray-400' : affordable ? 'bg-amber-500/20 border-amber-400/70 text-amber-200' : 'bg-red-950/60 border-red-700/60 text-red-300'}`}>
                          {full ? 'MAX' : <><GIcon name="candy" /> {item.cost}</>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  };

  const renderEvent = () => {
    const isRest = gameState.map[gameState.currentNode]?.type === 'rest';
    const raw = gameState.battleLog?.length ? gameState.battleLog : [''];
    // L'emoji iniziale del messaggio va nel medaglione (non ripetuta nel testo)
    const lead = raw[0].match(/^(\p{Extended_Pictographic}\uFE0F?)\s*/u);
    const icon = lead ? lead[1] : isRest ? '🔥' : eventIcon;
    const lines = lead ? [raw[0].slice(lead[0].length), ...raw.slice(1)] : raw;
    return (
      <div className={`event-scene ${isRest ? 'event-rest' : 'event-mystic'} min-h-screen relative overflow-hidden p-3 md:p-4 ${settings.autopilot ? 'pt-16 md:pt-16' : ''} flex items-center justify-center`}>
        {renderSnow()}
        <div className="event-card relative max-w-md w-full text-center rounded-3xl px-5 pt-14 pb-6 md:px-8 md:pb-8 animate-fade-in-up">
          {/* Medaglione con l'icona dell'evento, a cavallo del bordo */}
          <div className="event-medal absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 md:w-28 md:h-28 rounded-full flex items-center justify-center text-5xl md:text-6xl">
            <span className="animate-bounce-slow inline-flex"><Emo e={icon} size="1.1em" fallback="question" /></span>
          </div>
          {lines.map((line, i) => (
            <p key={i} className={`${i === 0 ? (line.length <= 60 ? 'font-display text-xl md:text-2xl' : 'font-extrabold text-lg md:text-xl') + ' text-white leading-snug' : 'text-sm md:text-base text-purple-100/85'} mb-3 px-1`}><IconText text={line} /></p>
          ))}
          {isRest && (
            <div className="flex flex-wrap justify-center gap-2 my-4">
              {gameState.team.map((m, i) => (
                <div key={i} className="flex flex-col items-center bg-black/35 rounded-xl px-2 py-1 border border-orange-400/30">
                  <MonsterIcon monsterId={m.id} emoji={m.emoji} size="sm" />
                  <span className="text-[11px] text-green-300 font-bold">{m.stats.hp}/{m.stats.maxHp}</span>
                </div>
              ))}
            </div>
          )}
          <button onClick={() => { playSfx('ui_click'); returnToMap(); }} className="mt-2 px-8 py-3 min-h-[48px] bg-gradient-to-b from-orange-500 to-orange-700 text-white rounded-2xl text-lg border-2 border-orange-300 shadow-lg shadow-orange-900/50 hover:scale-105 active:scale-95 transition-transform">
            {t('event.continue', lang)} <GIcon name="arrow" size="0.9em" />
          </button>
        </div>
      </div>
    );
  };

  const leaveGameOver = () => {
    endRun();
    const now = Date.now();
    if (now - lastInterstitialRef.current >= 60000) {
      lastInterstitialRef.current = now;
      showInterstitialAd('game_over');
    }
    setActiveBattle(null);
    setGameState(prev => ({
      ...prev,
      phase: 'title',
      team: [],
      items: deepClone(defaultItems),
      candies: 50,
      cursedCoins: 0,
      medals: [],
      currentWave: 1,
      map: [],
      currentNode: -1,
      battleEnemies: [],
      activeEnemyIndex: 0,
      battleCatchable: false,
      battleLog: [],
      selectedMonsterIndex: 0,
      isPlayerTurn: true,
      battleOver: false,
      battleWon: false,
      healsUsed: 0,
      revivesUsed: 0,
    }));
  };

  // ============================================================
  // AUTOPILOTA: gioca al posto del giocatore premendo gli stessi pulsanti.
  // Le lotte le gestisce BattleScreen; qui menu, mappa, negozi e game over.
  // Mai pubblicità, mai acquisti con soldi veri.
  // ============================================================
  const autopilotStep = () => {
    if (!settings.autopilot || !dataLoaded) return;
    // Aspetta pubblicità della piattaforma, finestre aperte e transizioni
    if (getIsPaused() || adOffer || adLoading || storeOpen || boardOpen || isTransitioning) return;
    const now = Date.now();
    if (now < autoCooldownRef.current) return;
    const wait = (ms: number) => { autoCooldownRef.current = now + ms; };
    const gs = gameStateRef.current;

    if (finalVictory) { setFinalVictory(false); wait(800); return; } // continua in modalità infinita
    if (gs.phase !== 'title' && (autoStartAtRef.current || autoCountdown !== null)) {
      autoStartAtRef.current = 0;
      autoTitleStageRef.current = 0;
      setAutoCountdown(null);
    }

    switch (gs.phase) {
      case 'title': {
        if (!autoStartAtRef.current) autoStartAtRef.current = now + 3000;
        const left = Math.ceil((autoStartAtRef.current - now) / 1000);
        if (left > 0) { if (left !== autoCountdown) setAutoCountdown(left); return; }
        if (autoTitleStageRef.current === 0) {
          // 1) Riscuote sfide e trofei completati
          (['daily', 'weekly', 'monthly'] as ChallengePeriod[]).forEach(period => {
            const list = period === 'daily' ? persistentData.dailyObjectives : period === 'weekly' ? persistentData.weeklyObjectives : persistentData.monthlyObjectives;
            list.filter(o => o.completed && !o.claimed).forEach(o => claimChallengeReward(period, o.id));
          });
          persistentData.achievements.filter(a => a.unlocked && !a.claimed).forEach(a => claimAchievementReward(a.id));
          autoTitleStageRef.current = 1;
          wait(600);
          return;
        }
        if (autoTitleStageRef.current === 1) {
          // 2) Spende le monete nel Meta Negozio
          if (settings.autoUpgrade) {
            const res = applyAutoUpgrades(persistentData);
            if (res.bought.length) {
              autoSessionRef.current.spent += res.spent;
              setPersistentData(res.data);
              res.bought.forEach(id => trackEvent('upgrade_purchased', { upgrade_id: id, auto: true }));
              playSfx('coin');
              showToast(`🤖 ${apText('upgrades', lang, { n: res.bought.length })}`);
            }
          }
          autoTitleStageRef.current = 2;
          wait(600);
          return;
        }
        // 3) Riprende la partita salvata o ne inizia una nuova
        autoTitleStageRef.current = 0;
        autoStartAtRef.current = 0;
        setAutoCountdown(null);
        if (savedRun) resumeRun(); else startNewGame();
        wait(1200);
        return;
      }
      case 'starter_select':
        if (selectedStarters.length) selectStarter(chooseStarter(selectedStarters));
        wait(900);
        return;
      case 'map': {
        // Il mostro più in forma va in testa (è lui a scendere in campo per primo)
        const lead = chooseLeadIndex(gs.team);
        if (lead > 0) {
          setGameState(prev => {
            const team = [...prev.team];
            const [m] = team.splice(lead, 1);
            team.unshift(m);
            return { ...prev, team, selectedMonsterIndex: 0 };
          });
          wait(400);
          return;
        }
        const node = chooseNode(gs.map, gs.currentNode, gs.team, gs.candies);
        if (node >= 0) handleNodeClick(node);
        else returnToMap();
        wait(1000);
        return;
      }
      case 'shop': {
        const key = `${gs.currentWave}-${gs.currentNode}`;
        if (autoShopKeyRef.current !== key) {
          autoShopKeyRef.current = key;
          const plan = planShop(gs.items, gs.candies, gs.currentWave, gs.team.length, id => getItemStackCapacity(id, persistentData.upgrades));
          plan.forEach(id => buyItem(id, shopPrices.find(p => p.id === id)?.cost ?? Infinity));
          if (plan.length) playSfx('coin');
          wait(1100);
          return;
        }
        returnToMap();
        wait(800);
        return;
      }
      case 'event':
        returnToMap();
        wait(900);
        return;
      case 'battle':
        if (!activeBattle) returnToMap();
        return;
      case 'game_over': {
        const hasFainted = gs.team.some(m => m.stats.hp <= 0);
        if (hasUpgrade(persistentData.upgrades, 'gravedigger_amulet') && !amuletReviveUsed && hasFainted) {
          reviveStrongest('amulet'); // gratis: nessuna pubblicità
          wait(1000);
          return;
        }
        autoSessionRef.current.runs++;
        trackEvent('autopilot_run', { wave: gs.currentWave });
        leaveGameOver();
        if (!settings.autoRestart) updateSettings({ ...settings, autopilot: false });
        wait(1500);
        return;
      }
      default:
        return; // altri menu (impostazioni, negozio, statistiche): il giocatore sta guardando
    }
  };
  const autopilotStepRef = useRef(autopilotStep);
  autopilotStepRef.current = autopilotStep;
  useEffect(() => {
    if (!settings.autopilot) return;
    const id = setInterval(() => autopilotStepRef.current(), 250);
    return () => clearInterval(id);
  }, [settings.autopilot]);

  const renderAutopilotBadge = () => {
    if (!settings.autopilot) return null;
    const s = autoSessionRef.current;
    const earned = Math.max(0, persistentData.cursedCoins - s.startCoins + s.spent);
    // Negli altri menu (impostazioni, negozio, trofei…) l'autopilota è in pausa
    // e il riquadro non deve coprire il pulsante "Indietro" in alto a destra
    // In battaglia il pulsante "Ferma" sta nell'etichetta della lotta (BattleScreen)
    const active = ['title', 'starter_select', 'map', 'shop', 'event', 'game_over'].includes(gameState.phase);
    if (!active) return null;
    const status = gameState.phase === 'title' && autoCountdown
      ? apText('starting', lang, { n: autoCountdown })
      : apText('playing', lang);
    return (
      <div
        className="fixed z-[60] flex items-center gap-2 rounded-full bg-black/80 border-2 border-green-400/80 shadow-lg shadow-green-500/30 pl-3 pr-1 py-1 text-white backdrop-blur-sm"
        style={{ top: 'max(8px, var(--safe-t))', right: '8px', maxWidth: 'calc(100vw - 16px)' }}
        role="status"
      >
        <span className="text-lg leading-none animate-pulse" title={apText('name', lang)} aria-label={apText('name', lang)}><GIcon name="robot" size={22} /></span>
        <span className="flex flex-col leading-tight min-w-0">
          <span className="text-xs font-black text-green-300">{status}</span>
          <span className="text-[11px] text-purple-200 truncate">{apText('runs', lang)}: {s.runs} · <GIcon name="coin" /> +{earned}</span>
        </span>
        <button
          onClick={() => { playSfx('ui_back'); updateSettings({ ...settings, autopilot: false }); }}
          className="shrink-0 px-3 py-2 min-h-[36px] rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-black border border-red-300"
        >
          <GIcon name="stop" size="0.9em" /> {apText('stop', lang)}
        </button>
      </div>
    );
  };

  const renderGameOver = () => {
    const hasFainted = gameState.team.some(m => m.stats.hp <= 0);
    const amuletReady = hasUpgrade(persistentData.upgrades, 'gravedigger_amulet') && !amuletReviveUsed && hasFainted;
    const adReviveReady = hasFainted && (gameState.revivesUsed || 0) < 1 && isRewardedAvailable();
    return (
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_50%_35%,#4a0a14_0%,#14040a_55%,#000_100%)] p-3 md:p-4 flex items-center justify-center">
        <div className="text-center px-4 max-w-md w-full animate-fade-in-up">
          <div className="text-7xl md:text-8xl mb-2 animate-float-slow drop-shadow-[0_0_25px_rgba(239,68,68,0.6)] flex justify-center"><GIcon name="skull" size="1em" /></div>
          <h2 className="font-spooky text-5xl md:text-7xl text-red-500 mb-4 leading-none" style={{ textShadow: '0 4px 0 #3b0707, 0 0 24px rgba(239,68,68,.6)' }}>
            {t('gameover.title', lang)}
          </h2>
          {/* La squadra caduta */}
          <div className="flex justify-center gap-1.5 mb-4 flex-wrap">
            {gameState.team.map((m, i) => (
              <div key={i} className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-black/40 border border-red-900/60 flex items-center justify-center grayscale opacity-70">
                <MonsterIcon monsterId={m.id} emoji={m.emoji} size="sm" />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 mb-6">
            <div className="rounded-2xl bg-black/50 border border-red-800/60 py-2.5 px-1">
              <p className="font-display text-2xl md:text-3xl text-white leading-none">{gameState.currentWave}</p>
              <p className="text-[10px] md:text-xs text-gray-400 uppercase tracking-wider mt-1">{t('map.wave', lang)}</p>
            </div>
            <div className="rounded-2xl bg-black/50 border border-indigo-700/60 py-2.5 px-1">
              <p className="font-display text-2xl md:text-3xl text-indigo-200 leading-none"><GIcon name="medal" /> {gameState.medals.length}</p>
              <p className="text-[10px] md:text-xs text-gray-400 uppercase tracking-wider mt-1">{t('map.medals', lang)}</p>
            </div>
            <div className="rounded-2xl bg-black/50 border border-amber-700/60 py-2.5 px-1">
              <p className="font-display text-2xl md:text-3xl text-amber-200 leading-none"><GIcon name="candy" /> {gameState.candies}</p>
              <p className="text-[10px] md:text-xs text-gray-400 uppercase tracking-wider mt-1">{t('map.candies', lang)}</p>
            </div>
          </div>
          <div className="flex flex-col gap-3 items-stretch">
            {amuletReady && (
              <button onClick={() => reviveStrongest('amulet')} className="px-6 py-3 min-h-[52px] bg-gradient-to-r from-indigo-600 to-purple-700 text-white text-lg font-black rounded-xl shadow-lg border-2 border-indigo-300">
                <GIcon name="orb" /> {t('gameover.amulet_revive', lang)}
              </button>
            )}
            {adReviveReady && (
              <button onClick={() => setAdOffer('revive')} className="px-6 py-3 min-h-[52px] bg-gradient-to-r from-purple-600 to-purple-800 text-white text-lg font-black rounded-xl shadow-lg border-2 border-purple-300">
                <GIcon name="tv" /> {t('gameover.revive_ad', lang)}
              </button>
            )}
            <button onClick={() => { playSfx('ui_click'); leaveGameOver(); }} className="px-6 py-3 min-h-[52px] bg-gradient-to-r from-orange-600 to-red-700 text-white text-lg font-black rounded-xl shadow-lg border-2 border-orange-300">
              {t('gameover.new_run', lang)}
            </button>
          </div>
          <div className="mt-6 text-gray-500 text-xs md:text-sm italic px-2">{t('gameover.quote', lang)}</div>
        </div>
      </div>
    );
  };

  const renderDailyObjectives = () => {
    const objectives = challengeTab === 'daily'
      ? persistentData.dailyObjectives
      : challengeTab === 'weekly'
        ? persistentData.weeklyObjectives
        : persistentData.monthlyObjectives;
    const titleKey = challengeTab === 'daily'
      ? 'title.daily_objectives'
      : challengeTab === 'weekly'
        ? 'title.weekly_challenges'
        : 'title.monthly_challenges';
    const resetKey = challengeTab === 'daily'
      ? 'objectives.reset_daily'
      : challengeTab === 'weekly'
        ? 'objectives.reset_weekly'
        : 'objectives.reset_monthly';

    return (
      <div className="min-h-screen bg-gradient-to-b from-purple-950 via-gray-900 to-black p-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-black/60 rounded-xl p-6 border-2 border-blue-600">
            <div className="flex justify-between items-center mb-6 gap-3">
              <h2 className="text-2xl md:text-3xl font-bold text-blue-400"><GIcon name="target" /> {t(titleKey, lang)}</h2>
              <button
                onClick={() => setGameState(prev => ({ ...prev, phase: 'title' }))}
                className="px-4 py-2 min-h-[44px] bg-gray-700 text-white rounded-lg hover:bg-gray-600"
              >
                ← {t('metashop.back', lang)}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 mb-5" role="tablist">
              {(['daily', 'weekly', 'monthly'] as ChallengePeriod[]).map(period => (
                <button
                  key={period}
                  role="tab"
                  aria-selected={challengeTab === period}
                  onClick={() => setChallengeTab(period)}
                  className={`relative min-w-0 px-1 sm:px-2 py-3 min-h-[44px] rounded-lg border font-bold text-xs min-[360px]:text-sm md:text-base leading-tight [overflow-wrap:anywhere] transition-colors ${
                    challengeTab === period
                      ? 'bg-blue-700 border-blue-400 text-white'
                      : 'bg-gray-900 border-gray-700 text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  {t(`objectives.tab_${period}`, lang)}
                  {(() => {
                    // Pallino rosso con le ricompense da riscuotere (solo se ce ne sono)
                    const ready = (period === 'daily'
                      ? persistentData.dailyObjectives
                      : period === 'weekly'
                        ? persistentData.weeklyObjectives
                        : persistentData.monthlyObjectives
                    ).filter(objective => objective.completed && !objective.claimed).length;
                    return ready > 0 ? (
                      <span className="absolute -top-2 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-red-600 border-2 border-red-200 text-white text-[11px] leading-4 shadow">{ready}</span>
                    ) : null;
                  })()}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {objectives.map(objective => (
                <div
                  key={objective.id}
                  className={`p-4 rounded-lg border-2 ${
                    objective.completed
                      ? 'bg-green-900/30 border-green-600'
                      : 'bg-purple-900/30 border-purple-600'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2 gap-3">
                    <h3 className="text-white font-bold text-base md:text-lg">
                      {dailyObjectiveTranslations[lang]?.[objective.description]
                        || dailyObjectiveTranslations.en[objective.description]
                        || objective.description.replace(/_/g, ' ')}
                    </h3>
                    <span className="text-yellow-400 font-bold inline-flex items-center gap-1 whitespace-nowrap">
                      <CoinIcon size={18} /> {objective.reward}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-gray-800 rounded-full h-4 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
                        style={{ width: `${Math.min(100, objective.target > 0 ? (objective.current / objective.target) * 100 : 0)}%` }}
                      />
                    </div>
                    <span className="text-white font-bold text-sm">{objective.current}/{objective.target}</span>
                  </div>
                  {objective.completed && !objective.claimed && (
                    <div className="mt-3 flex items-center justify-between">
                      <p className="text-green-400 text-sm font-bold">✓ {t('ui.completed', lang)}</p>
                      <button
                        onClick={() => claimChallengeReward(challengeTab, objective.id)}
                        className="px-4 py-2 min-h-[44px] bg-gradient-to-r from-green-600 to-green-700 text-white font-bold rounded-lg hover:scale-105 active:scale-95 transition-all border-2 border-green-400 shadow-lg shadow-green-500/30 inline-flex items-center gap-1.5 touch-manipulation"
                      >
                        <CoinIcon size={18} /> {t('ui.claim', lang)}
                      </button>
                    </div>
                  )}
                  {objective.completed && objective.claimed && (
                    <p className="text-gray-400 text-sm mt-2 font-bold">✓ {t('ui.claimed', lang)}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-blue-900/30 rounded-lg border border-blue-600">
              <p className="text-blue-300 text-sm text-center">{t(resetKey, lang)}</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAchievements = () => (
    <div className="min-h-screen bg-gradient-to-b from-purple-950 via-gray-900 to-black p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-black/60 rounded-xl p-6 border-2 border-yellow-600">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-yellow-400"><GIcon name="trophy" /> {t('title.achievements', lang)}</h2>
            <button
              onClick={() => setGameState(prev => ({ ...prev, phase: 'title' }))}
              className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
            >
              ← {t('metashop.back', lang)}
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {persistentData.achievements.map((achievement, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-lg border-2 ${
                  achievement.unlocked
                    ? 'bg-yellow-900/30 border-yellow-600'
                    : 'bg-gray-900/30 border-gray-600 opacity-60'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-white font-bold text-lg">
                    <GIcon name={achievement.unlocked ? 'trophy' : 'lock'} /> {achievementTranslations[lang]?.[achievement.id]?.name || achievement.name.replace(/_/g, ' ')}
                  </h3>
                  <span className="text-yellow-400 font-bold inline-flex items-center gap-1"><CoinIcon size={18} /> {achievement.reward}</span>
                </div>
                
                <p className="text-gray-300 text-sm">{achievementTranslations[lang]?.[achievement.id]?.description || achievement.description.replace(/_/g, ' ')}</p>
                
                {achievement.unlocked && !achievement.claimed && (
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-yellow-400 text-sm font-bold">✓ {t('ui.unlocked', lang)}</p>
                    <button
                      onClick={() => claimAchievementReward(achievement.id)}
                      className="px-4 py-2 min-h-[44px] bg-gradient-to-r from-green-600 to-green-700 text-white font-bold rounded-lg hover:scale-105 active:scale-95 transition-all border-2 border-green-400 shadow-lg shadow-green-500/30 inline-flex items-center gap-1.5 touch-manipulation"
                    >
                      <CoinIcon size={18} /> {t('ui.claim', lang)}
                    </button>
                  </div>
                )}
                {achievement.unlocked && achievement.claimed && (
                  <p className="text-gray-400 text-sm mt-2 font-bold">✓ {t('ui.claimed', lang)}</p>
                )}
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-4 bg-yellow-900/30 rounded-lg border border-yellow-600">
            <p className="text-yellow-300 text-sm text-center">
              {t('achievements.info', lang)}
            </p>
            <p className="text-yellow-400 text-center mt-2 font-bold">
              {persistentData.achievements.filter(a => a.unlocked).length}/{persistentData.achievements.length} {t('achievements.unlocked_count', lang)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <ScreenTransition isTransitioning={isTransitioning}>
      <Suspense fallback={<div className="min-h-screen bg-black" />}>
      {(() => {
        switch (gameState.phase) {
          case 'title': return renderTitle();
          case 'starter_select': return renderStarterSelect();
          case 'map': return renderMap();
          case 'battle': return renderBattle();
          case 'shop': return renderShop();
          case 'event': return renderEvent();
          case 'game_over': return renderGameOver();
          case 'meta_shop': return (
            <MetaShop
              persistentData={persistentData}
              lang={lang}
              onPurchase={purchaseUpgrade}
              onWatchAdForCoins={isRewardedAvailable() ? watchAdForCoins : undefined}
              adCoinsLeft={getAdCoinsLeft(persistentData)}
              adCoinsReward={AD_COINS_REWARD}
              onBack={() => {
                setIsTransitioning(true);
                setTimeout(() => {
                  setGameState(prev => ({ ...prev, phase: 'title' }));
                  setIsTransitioning(false);
                }, 300);
              }}
            />
          );
          case 'daily_objectives': return renderDailyObjectives();
          case 'achievements': return renderAchievements();
          case 'statistics': return (
            <Statistics
              persistentData={persistentData}
              lang={lang}
              onBack={() => {
                setIsTransitioning(true);
                setTimeout(() => {
                  setGameState(prev => ({ ...prev, phase: 'title' }));
                  setIsTransitioning(false);
                }, 300);
              }}
            />
          );
          case 'bestiary': return (
            <Bestiary
              persistentData={persistentData}
              lang={lang}
              onBack={() => {
                setIsTransitioning(true);
                setTimeout(() => {
                  setGameState(prev => ({ ...prev, phase: 'title' }));
                  setIsTransitioning(false);
                }, 300);
              }}
            />
          );
          case 'settings': return (
            <Settings
              lang={lang}
              settings={settings}
              onChange={updateSettings}
              onLangChange={changeLanguage}
              onBack={() => {
                setIsTransitioning(true);
                setTimeout(() => {
                  setGameState(prev => ({ ...prev, phase: 'title' }));
                  setIsTransitioning(false);
                }, 300);
              }}
            />
          );
          default: return renderTitle();
        }
      })()}
      </Suspense>
      {/* Modali globali fuori dal contenitore animato (il suo transform spostava
          le finestre "fixed" fuori dallo schermo): sempre centrate nella finestra */}
      {createPortal(<>{renderAdModal()}{renderFinalVictory()}{renderStore()}{renderBoard()}{renderAutopilotBadge()}</>, document.body)}
    </ScreenTransition>
  );
}
