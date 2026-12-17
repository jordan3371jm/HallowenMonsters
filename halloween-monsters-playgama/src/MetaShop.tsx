import { MetaUpgrade, PersistentData } from './types';
import { canPurchaseUpgrade, getUpgradeCost } from './metaShop';
import { Language, t } from './i18n';
import { upgradeTranslations } from './upgradeTranslations';
import { CoinIcon, TombstoneIcon, FilmIcon } from './components/UIIcons';
import { GIcon, Emo } from './components/GameIcon';
import type { IconName } from './icons/gameIcons';

interface MetaShopProps {
  persistentData: PersistentData;
  lang: Language;
  onPurchase: (upgradeId: string) => void;
  onBack: () => void;
  /** Assente dove le pubblicità premiate non sono supportate. */
  onWatchAdForCoins?: () => void;
  adCoinsLeft: number;
  adCoinsReward: number;
}

const categoryNames: Record<string, { nameKey: string; icon: IconName }> = {
  potion: { nameKey: 'metashop.category_potion', icon: 'potion_red' },
  capture: { nameKey: 'metashop.category_capture', icon: 'pumpkin' },
  exp: { nameKey: 'metashop.category_exp', icon: 'up' },
  item: { nameKey: 'metashop.category_item', icon: 'bag' },
  cosmetic: { nameKey: 'metashop.category_cosmetic', icon: 'palette' },
};

export default function MetaShop({ persistentData, lang, onPurchase, onBack, onWatchAdForCoins, adCoinsLeft, adCoinsReward }: MetaShopProps) {
  const categories = Object.keys(categoryNames);

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-950 via-gray-900 to-black p-3 md:p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-black/60 rounded-xl p-4 md:p-6 border-2 border-purple-600 mb-4">
          <div className="flex justify-between items-center mb-4 gap-2">
            <h1 className="text-2xl md:text-3xl font-bold text-purple-400 flex items-center gap-2">
              <TombstoneIcon size={30} /> {t('metashop.title', lang)}
            </h1>
            <button
              onClick={onBack}
              className="px-4 py-2 min-h-[44px] bg-gray-700 text-white rounded-lg hover:bg-gray-600 active:scale-95 transition-all text-sm md:text-base touch-manipulation"
            >
              ← {t('metashop.back', lang)}
            </button>
          </div>
          
          <div className="flex justify-between items-center bg-purple-900/50 rounded-lg p-3 gap-2 flex-wrap">
            <div className="text-yellow-400 font-bold text-lg md:text-xl flex items-center gap-2">
              <CoinIcon size={26} /> {persistentData.cursedCoins} {t('metashop.cursed_coins', lang)}
            </div>
            {onWatchAdForCoins && <button
              onClick={onWatchAdForCoins}
              disabled={adCoinsLeft <= 0}
              className="px-4 py-2 min-h-[44px] bg-gradient-to-r from-yellow-600 to-amber-600 text-white font-bold rounded-lg border-2 border-yellow-400 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-sm md:text-base inline-flex items-center gap-2 touch-manipulation"
              title={adCoinsLeft <= 0 ? t('ad.coins_limit', lang) : undefined}
            >
              <FilmIcon size={22} /> {t('title.free_coins', lang)} +{adCoinsReward} ({adCoinsLeft > 0 ? `${adCoinsLeft} ${t('ad.coins_left', lang)}` : t('ad.coins_limit', lang)})
            </button>}
          </div>
          <div className="text-gray-400 text-xs md:text-sm mt-2 text-right">
            {t('metashop.total_runs', lang)}: {persistentData.totalRuns} | {t('metashop.best_wave', lang)}: {persistentData.bestWave}
          </div>
        </div>

        {/* Categories */}
        <div className="space-y-6">
          {categories.map(category => {
            const upgrades = persistentData.upgrades.filter(u => u.category === category);
            if (upgrades.length === 0) return null;

            return (
              <div key={category} className="bg-black/60 rounded-xl p-4 border border-purple-800">
                <h2 className="text-xl font-bold text-orange-400 mb-4">
                  <GIcon name={categoryNames[category].icon} /> {t(categoryNames[category].nameKey, lang)}
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {upgrades.map(upgrade => {
                    const canBuy = canPurchaseUpgrade(upgrade, persistentData.upgrades, persistentData.cursedCoins);
                    const requiresMet = !upgrade.requires || persistentData.upgrades.find(u => u.id === upgrade.requires)?.purchased;
                    const currentCost = getUpgradeCost(upgrade);
                    const isMaxLevel = upgrade.maxLevel && upgrade.currentLevel && upgrade.currentLevel >= upgrade.maxLevel;
                    const isPurchased = !upgrade.maxLevel && upgrade.purchased;
                    
                    const done = Boolean(isMaxLevel || isPurchased);
                    const level = upgrade.currentLevel || 0;
                    const name = upgradeTranslations[lang]?.[upgrade.id]?.name || upgradeTranslations.en?.[upgrade.id]?.name || upgrade.id.replace(/_/g, ' ');
                    const desc = upgradeTranslations[lang]?.[upgrade.id]?.description || upgradeTranslations.en?.[upgrade.id]?.description || upgrade.id.replace(/_/g, ' ');
                    return (
                      <button
                        key={upgrade.id}
                        onClick={() => canBuy && onPurchase(upgrade.id)}
                        disabled={!canBuy}
                        className={`relative flex gap-3 p-3 rounded-2xl text-left transition-all border-2 shadow-md shadow-black/30 ${
                          done
                            ? 'bg-gradient-to-br from-emerald-900/50 to-[#0b1a12] border-emerald-500/70'
                            : canBuy
                            ? 'bg-gradient-to-br from-purple-800/60 to-[#160a26] border-amber-400/80 hover:-translate-y-0.5 hover:shadow-amber-500/20 hover:shadow-lg'
                            : !requiresMet
                            ? 'bg-[#110a1a] border-gray-700/70 opacity-60 cursor-not-allowed'
                            : 'bg-gradient-to-br from-purple-950/70 to-[#100818] border-purple-800/70 cursor-not-allowed'
                        }`}
                      >
                        <span className={`shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-2xl border ${done ? 'bg-emerald-950/60 border-emerald-500/40' : 'bg-black/40 border-white/10'}`}>
                          {!requiresMet ? <GIcon name="lock" /> : <Emo e={upgrade.emoji} />}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="flex items-start justify-between gap-2">
                            <span className="text-white text-sm md:text-base leading-tight">{name}</span>
                            {done ? (
                              <span className="shrink-0 text-emerald-300 text-xs">✓ {isMaxLevel ? t('ui.max', lang) : t('ui.purchased', lang)}</span>
                            ) : (
                              <span className={`shrink-0 inline-flex items-center gap-1 text-sm ${canBuy ? 'text-amber-300' : 'text-red-300/90'}`}><CoinIcon size={16} /> {currentCost}</span>
                            )}
                          </span>
                          <span className="block font-body text-purple-100/75 text-xs md:text-[13px] leading-snug mt-0.5">{desc}</span>
                          {upgrade.maxLevel && upgrade.maxLevel > 1 && (
                            // Livelli comprati come tacche
                            <span className="flex gap-1 mt-1.5" aria-label={`${level}/${upgrade.maxLevel}`}>
                              {Array.from({ length: upgrade.maxLevel }, (_, i) => (
                                <span key={i} className={`h-1.5 flex-1 max-w-[22px] rounded-full ${i < level ? 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,.7)]' : 'bg-white/10'}`} />
                              ))}
                            </span>
                          )}
                          {!requiresMet && upgrade.requires && (
                            <span className="block font-body text-red-300 text-xs mt-1">
                              {t('metashop.requires', lang)}: {upgradeTranslations[lang]?.[upgrade.requires]?.name || upgradeTranslations.en?.[upgrade.requires]?.name || upgrade.requires.replace(/_/g, ' ')}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
