import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  BarChart3,
  Clock,
  Home,
  Moon,
  Sparkles,
  Store,
  Sun,
  Tag,
  Users,
} from 'lucide-react';
import { CheerfulHelperIcon } from './components/CheerfulHelperIcon';
import { BusinessProfile } from './components/MyShopTab';
import { CreateAd } from './components/CreateAdTab';
import { CampaignPlanner } from './components/CampaignPlanner';
import { CustomerGroups } from './components/CustomerGroups';
import { OfferRecommender } from './components/OfferRecommender';
import { AnalyticsDashboard } from './components/MyResultsTab';
import { EssentialsSlide } from './components/EssentialsSlide';
import { HomeSlide } from './components/HomeSlide';
import { ToastProvider } from './components/ui';
import type {
  AiTipResponse,
  GeneratedAd,
  LanguageOption,
  ResultsStats,
  ShopProfile,
  TabId,
} from './types';

const DEFAULT_SHOP: ShopProfile = {
  shopName: '',
  cityArea: '',
  category: 'Grocery / Fruits',
};

const DEFAULT_RESULTS: ResultsStats = {
  peopleSaw: 0,
  peopleMessaged: 0,
  adsCreated: 0,
  lastAdItem: '',
};

const ROUTE_BY_TAB: Record<TabId, string> = {
  home: '/',
  essentials: '/essentials',
  shop: '/shop',
  create: '/create-ad',
  campaign: '/campaign',
  customers: '/customers',
  offers: '/offers',
  results: '/results',
};

const TAB_BY_ROUTE: Record<string, TabId> = {
  '/': 'home',
  '': 'home',
  '/home': 'home',
  '/essentials': 'essentials',
  '/shop': 'shop',
  '/create-ad': 'create',
  '/campaign': 'campaign',
  '/customers': 'customers',
  '/offers': 'offers',
  '/results': 'results',
};

const LANGUAGES: Array<{ id: LanguageOption; short: string; label: string }> = [
  { id: 'English', short: 'EN', label: 'English' },
  { id: 'Kannada', short: 'ಕನ್ನಡ', label: 'ಕನ್ನಡ' },
  { id: 'Hindi', short: 'हिन्दी', label: 'हिन्दी' },
];

function parseRouteFromHash(): { tab: TabId; wasUnknown: boolean } {
  if (typeof window === 'undefined') return { tab: 'home', wasUnknown: false };
  const rawHash = window.location.hash;
  if (!rawHash || rawHash === '#' || rawHash === '#/') {
    return { tab: 'home', wasUnknown: false };
  }
  const normalized = (rawHash.startsWith('#') ? rawHash.slice(1) : rawHash).toLowerCase();
  const cleanPath = normalized.startsWith('/') ? normalized : `/${normalized}`;
  const matched = TAB_BY_ROUTE[cleanPath];
  if (matched) {
    return { tab: matched, wasUnknown: false };
  }
  return { tab: 'home', wasUnknown: true };
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<TabId>(() => {
    const { tab } = parseRouteFromHash();
    return tab;
  });
  const [isDark, setIsDark] = useState<boolean>(() =>
    readStorage('marketmate_theme', false)
  );
  const [shop, setShop] = useState<ShopProfile>(() => readStorage('marketmate_shop', DEFAULT_SHOP));
  const [language, setLanguage] = useState<LanguageOption>(() =>
    readStorage('marketmate_language', 'English')
  );
  const [results, setResults] = useState<ResultsStats>(() =>
    readStorage('marketmate_results', DEFAULT_RESULTS)
  );
  const [generatedAd, setGeneratedAd] = useState<GeneratedAd | null>(() =>
    readStorage('marketmate_last_ad', null)
  );
  const [lastProductPrompt, setLastProductPrompt] = useState<string>(() =>
    readStorage('marketmate_last_prompt', '')
  );
  const [cachedTip, setCachedTip] = useState<AiTipResponse | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('marketmate_theme', JSON.stringify(isDark));
    } catch {
      // Ignore storage quota errors
    }
  }, [isDark]);

  useEffect(() => {
    const syncFromHash = () => {
      const { tab, wasUnknown } = parseRouteFromHash();
      if (wasUnknown) {
        window.history.replaceState(null, '', '#/');
      }
      setCurrentPage(tab);
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('marketmate_shop', JSON.stringify(shop));
    } catch {
      // Ignore storage quota errors
    }
  }, [shop]);

  useEffect(() => {
    try {
      localStorage.setItem('marketmate_language', JSON.stringify(language));
    } catch {
      // Ignore storage quota errors
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem('marketmate_results', JSON.stringify(results));
    } catch {
      // Ignore storage quota errors
    }
  }, [results]);

  useEffect(() => {
    try {
      localStorage.setItem('marketmate_last_ad', JSON.stringify(generatedAd));
    } catch {
      // Ignore storage quota errors
    }
  }, [generatedAd]);

  useEffect(() => {
    try {
      localStorage.setItem('marketmate_last_prompt', JSON.stringify(lastProductPrompt));
    } catch {
      // Ignore storage quota errors
    }
  }, [lastProductPrompt]);

  const navigateToPage = (nextTab: TabId) => {
    const targetRoute = ROUTE_BY_TAB[nextTab] ?? '/';
    const targetHash = `#${targetRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    if (nextTab !== currentPage) {
      setCurrentPage(nextTab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdGenerated = (promptText: string, ad: GeneratedAd) => {
    setLastProductPrompt(promptText);
    setGeneratedAd(ad);
    setCachedTip(null);
    const todayLabel = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
    });
    setResults((prev) => ({
      ...prev,
      adsCreated: prev.adsCreated + 1,
      lastAdItem: promptText,
      history: [
        { id: String(Date.now()), item: promptText, dateLabel: todayLabel },
        ...(prev.history ?? []),
      ].slice(0, 5),
    }));
  };

  const handleWhatsAppShared = () => {
    setResults((prev) => ({
      ...prev,
      peopleSaw: prev.peopleSaw === 0 ? 15 : prev.peopleSaw,
    }));
  };

  const handleChangeLanguage = (nextLang: LanguageOption) => {
    setLanguage(nextLang);
    setCachedTip(null);
  };

  const handleApplySample = (
    sampleShop: ShopProfile,
    samplePrompt: string,
    sampleAd: GeneratedAd,
    sampleStats: ResultsStats
  ) => {
    setShop(sampleShop);
    setLastProductPrompt(samplePrompt);
    setGeneratedAd(sampleAd);
    setResults(sampleStats);
    setCachedTip(null);
    navigateToPage('create');
  };

  const navItems: Array<{
    id: TabId;
    label: string;
    shortLabel: string;
    icon: typeof Store;
  }> = [
    { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
    { id: 'shop', label: 'My Shop', shortLabel: 'Shop', icon: Store },
    { id: 'create', label: 'Create Ad', shortLabel: 'Ad', icon: Sparkles },
    { id: 'campaign', label: 'Campaign', shortLabel: 'Plan', icon: Clock },
    { id: 'customers', label: 'Buyers', shortLabel: 'Buyers', icon: Users },
    { id: 'offers', label: 'Offers', shortLabel: 'Offers', icon: Tag },
    { id: 'results', label: 'My Results', shortLabel: 'Results', icon: BarChart3 },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <div className="min-h-screen bg-[var(--mm-bg)] text-[var(--mm-text)] flex flex-col overflow-x-hidden transition-colors duration-200">
          {/* Glassmorphic Persistent Top Navigation Bar */}
          <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-[#E7DED3]/80 dark:border-slate-800">
            <div className="max-w-6xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-3">
              {/* Brand Wordmark -> Home */}
              <button
                type="button"
                onClick={() => navigateToPage('home')}
                className="flex items-center gap-2 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] rounded-xl"
              >
                <CheerfulHelperIcon />
                <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#1F2937] dark:text-white whitespace-nowrap shrink-0">
                  MarketMate <span className="text-[#F25C3B]">AI</span>
                </span>
              </button>

              {/* Desktop Persistent Nav Links with Animated Sliding Active Indicator */}
              <nav
                className="hidden lg:flex items-center gap-1 bg-[#FFF4E8]/80 dark:bg-slate-800/80 p-1 rounded-2xl border border-[#E7DED3]/70 dark:border-slate-700/70"
                aria-label="Primary navigation"
              >
                {navItems.map((item) => {
                  const active = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateToPage(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`relative min-h-[38px] px-3 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                        active
                          ? 'text-white'
                          : 'text-[#4B5563] dark:text-slate-300 hover:text-[#1F2937] dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="top-nav-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0F766E] to-[#115E59] shadow-xs"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Right Controls: Visible Language Switcher + Dark Mode Toggle */}
              <div className="flex items-center gap-2 shrink-0">
                <div
                  className="inline-flex items-center p-0.5 rounded-xl bg-[#FFF4E8] dark:bg-slate-800 border border-[#E7DED3] dark:border-slate-700"
                  role="group"
                  aria-label="Select app language"
                >
                  {LANGUAGES.map((lang) => {
                    const active = language === lang.id;
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => handleChangeLanguage(lang.id)}
                        aria-pressed={active}
                        title={lang.label}
                        className={`min-h-[36px] px-2 sm:px-2.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                          active
                            ? 'bg-white dark:bg-slate-700 text-[#0F766E] dark:text-teal-300 shadow-2xs'
                            : 'text-[#4B5563] dark:text-slate-300 hover:text-[#1F2937] dark:hover:text-white'
                        }`}
                      >
                        {lang.short}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setIsDark((prev) => !prev)}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  aria-pressed={isDark}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[#FFF4E8] dark:bg-slate-800 border border-[#E7DED3] dark:border-slate-700 text-[#1F2937] dark:text-[#FFB400] hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                >
                  {isDark ? (
                    <Sun className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Moon className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </header>

          {/* Active Page View with 300ms Fade + Slide-Up Transition */}
          <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-24 lg:pb-14">
            {currentPage !== 'home' && (
              <div className="mb-4">
                <button
                  type="button"
                  onClick={() => navigateToPage('home')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold text-[#4B5563] dark:text-slate-300 hover:text-[#0F766E] dark:hover:text-teal-300 hover:bg-white/80 dark:hover:bg-slate-800/80 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back to Home</span>
                </button>
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                {currentPage === 'home' && (
                  <HomeSlide
                    shop={shop}
                    results={results}
                    language={language}
                    generatedAd={generatedAd}
                    onNavigate={navigateToPage}
                    onApplySample={handleApplySample}
                  />
                )}

                {currentPage === 'essentials' && (
                  <EssentialsSlide shop={shop} onNavigate={navigateToPage} />
                )}

                {currentPage === 'shop' && (
                  <BusinessProfile
                    shop={shop}
                    onUpdateShop={setShop}
                    onGoToCreateAd={() => navigateToPage('create')}
                  />
                )}

                {currentPage === 'create' && (
                  <CreateAd
                    shop={shop}
                    onUpdateShop={setShop}
                    language={language}
                    onChangeLanguage={handleChangeLanguage}
                    generatedAd={generatedAd}
                    lastProductPrompt={lastProductPrompt}
                    onAdGenerated={handleAdGenerated}
                    onWhatsAppShared={handleWhatsAppShared}
                    onEditShop={() => navigateToPage('shop')}
                  />
                )}

                {currentPage === 'campaign' && (
                  <CampaignPlanner
                    shop={shop}
                    language={language}
                    generatedAd={generatedAd}
                    lastProductPrompt={lastProductPrompt}
                    onAdGenerated={handleAdGenerated}
                    onGoToCreateAd={() => navigateToPage('create')}
                  />
                )}

                {currentPage === 'customers' && (
                  <CustomerGroups
                    shop={shop}
                    language={language}
                    generatedAd={generatedAd}
                    lastProductPrompt={lastProductPrompt}
                    onAdGenerated={handleAdGenerated}
                    onGoToCreateAd={() => navigateToPage('create')}
                  />
                )}

                {currentPage === 'offers' && (
                  <OfferRecommender
                    shop={shop}
                    language={language}
                    generatedAd={generatedAd}
                    lastProductPrompt={lastProductPrompt}
                    onAdGenerated={handleAdGenerated}
                    onGoToCreateAd={() => navigateToPage('create')}
                  />
                )}

                {currentPage === 'results' && (
                  <AnalyticsDashboard
                    shop={shop}
                    language={language}
                    results={results}
                    onUpdateResults={setResults}
                    cachedTip={cachedTip}
                    onTipLoaded={setCachedTip}
                    onGoToCreateAd={() => navigateToPage('create')}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Persistent Mobile Bottom Tab Bar with Animated Sliding Indicator */}
          <nav
            className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[66px] bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-[#E7DED3] dark:border-slate-800 grid grid-cols-7 items-center px-1"
            aria-label="Bottom navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateToPage(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                    active
                      ? 'text-[#0F766E] dark:text-teal-300'
                      : 'text-[#4B5563] dark:text-slate-400 hover:text-[#1F2937] dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-x-1.5 inset-y-1 rounded-xl bg-[#0F766E]/10 dark:bg-teal-400/15"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-4 h-4 ${active ? 'stroke-[2.5]' : 'stroke-[1.9]'}`}
                    aria-hidden="true"
                  />
                  <span className="relative z-10 text-[10px] font-bold whitespace-nowrap leading-none">
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </ToastProvider>
    </MotionConfig>
  );
}
