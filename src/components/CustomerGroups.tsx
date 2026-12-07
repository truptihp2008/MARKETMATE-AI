import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown, MessageCircle, Sparkles, Users } from 'lucide-react';
import type { CustomerGroup, GeneratedAd, LanguageOption, ShopProfile } from '../types';
import { Button, Card, PageHeader, Skeleton, useToast } from './ui';

interface CustomerGroupsProps {
  shop: ShopProfile;
  language: LanguageOption;
  generatedAd: GeneratedAd | null;
  lastProductPrompt: string;
  onAdGenerated: (promptText: string, ad: GeneratedAd) => void;
  onGoToCreateAd: () => void;
}

const DEFAULT_GROUPS_BY_CATEGORY: Record<string, CustomerGroup[]> = {
  'Food / Cafe': [
    {
      emoji: '👨‍👩‍👧‍👦',
      group: 'Families Nearby',
      reason: 'Parents and families looking for fresh hot snacks or quick parcel meals.',
    },
    {
      emoji: '🚶',
      group: 'Morning Walkers',
      reason: 'Regular walkers passing by who enjoy fresh breakfast and hot tea or coffee.',
    },
    {
      emoji: '🎓',
      group: 'Students & Office-Goers',
      reason: 'Nearby college students and staff wanting fast, affordable meal combos.',
    },
  ],
  'Grocery / Fruits': [
    {
      emoji: '👨‍👩‍👧‍👦',
      group: 'Families Nearby',
      reason: 'Households stocking up on fresh fruits, vegetables, and daily kitchen essentials.',
    },
    {
      emoji: '🚶',
      group: 'Morning Walkers',
      reason: 'Neighbourhood regulars picking up fresh morning produce on their walk home.',
    },
    {
      emoji: '💼',
      group: 'Students & Office-Goers',
      reason: 'Busy workers looking for quick evening grocery bags or ready fruit packs.',
    },
  ],
};

const FALLBACK_GROUPS: CustomerGroup[] = [
  {
    emoji: '👨‍👩‍👧‍👦',
    group: 'Families Nearby',
    reason: 'Local households in your neighbourhood looking for trusted quality and value.',
  },
  {
    emoji: '🚶',
    group: 'Morning Walkers',
    reason: 'Regular passersby who notice daily fresh stock and storefront offers.',
  },
  {
    emoji: '🎓',
    group: 'Students & Office-Goers',
    reason: 'Busy students and working folks nearby who prefer quick WhatsApp orders.',
  },
];

const AVATAR_BG_CLASSES = [
  'bg-teal-100 dark:bg-teal-900/60 border-teal-200 dark:border-teal-700',
  'bg-orange-100 dark:bg-orange-900/60 border-orange-200 dark:border-orange-700',
  'bg-amber-100 dark:bg-amber-900/60 border-amber-200 dark:border-amber-700',
];

export function CustomerGroups({
  shop,
  language,
  generatedAd,
  lastProductPrompt,
  onAdGenerated,
  onGoToCreateAd,
}: CustomerGroupsProps) {
  const [productInput, setProductInput] = useState(lastProductPrompt);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [revealedCards, setRevealedCards] = useState<Record<number, boolean>>({ 0: true });
  const { showToast } = useToast();

  const groups =
    generatedAd?.whoWillBuy && generatedAd.whoWillBuy.length > 0
      ? generatedAd.whoWillBuy
      : DEFAULT_GROUPS_BY_CATEGORY[shop.category] ?? FALLBACK_GROUPS;

  const toggleCard = (idx: number) => {
    setRevealedCards((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleFindBuyers = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const activePrompt = productInput.trim();
    if (!activePrompt) {
      setErrorMsg('Please enter what you are selling to identify matching local buyer groups.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/generate-ad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerName: shop.ownerName,
          shopName: shop.shopName,
          cityArea: shop.cityArea,
          phone: shop.phone,
          openHours: shop.openHours,
          tagline: shop.tagline,
          category: shop.category,
          productPrompt: activePrompt,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not load customer groups right now.');
      }
      onAdGenerated(activePrompt, data as GeneratedAd);
      setRevealedCards({ 0: true, 1: true, 2: true });
      showToast('Found 3 matching local buyer groups!');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      <PageHeader
        badge="Step 4 · Local Audience"
        icon={<Users className="w-4 h-4" />}
        title="Potential Customer Groups"
        subtitle={`See 3 local buyer groups around ${
          shop.cityArea.trim() || 'your neighbourhood'
        } who are most likely to buy today. Tap any card to reveal why they will love it.`}
        rightSlot={
          <Button type="button" variant="outline" onClick={onGoToCreateAd}>
            <span>Open Create Ad</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        }
      />

      {/* Product Input */}
      <Card className="p-5 sm:p-6">
        <form onSubmit={handleFindBuyers} className="space-y-4">
          <label
            htmlFor="buyer-product-input"
            className="block font-display text-base font-bold text-[#1F2937] dark:text-white"
          >
            Which item do you want to match with local buyers?
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="buyer-product-input"
              type="text"
              value={productInput}
              onChange={(e) => setProductInput(e.target.value)}
              placeholder="e.g. Fresh Alphonso mangoes, Haircut combo, Festive kurtis..."
              className="flex-1 min-h-[50px] px-4 py-2.5 text-base bg-[#FFF9F2] dark:bg-slate-900/75 border-2 border-[#E7DED3] dark:border-slate-700 rounded-[16px] text-[#1F2937] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F766E] dark:focus:border-teal-400 focus:bg-white dark:focus:bg-slate-900 transition-colors"
            />
            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              loadingLabel="Finding..."
              className="shrink-0"
            >
              <Sparkles className="w-5 h-5" aria-hidden="true" />
              <span>Find 3 Buyer Groups</span>
            </Button>
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="text-sm font-medium text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-[14px] px-4 py-2.5"
            >
              {errorMsg}
            </p>
          )}
        </form>
      </Card>

      {/* 3 Buyer Group Cards: Avatar Bounce-In + Tap-to-Expand */}
      <Card tone="sky" className="p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[#1F2937] dark:text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300">
              <Users className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              Who will buy this nearby?
            </h2>
          </div>

          <span className="text-xs font-semibold text-sky-900 dark:text-sky-200">
            Tap a card to flip open why they’ll buy
          </span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[0, 1, 2].map((idx) => (
              <Skeleton key={idx} className="h-52 w-full rounded-[20px]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            {groups.map((item, idx) => {
              const isOpen = !!revealedCards[idx];
              const shareText =
                generatedAd?.whatsappMessage ||
                `Hello! Special offer at ${shop.shopName.trim() || 'our shop'} for ${
                  item.group
                }: ${productInput.trim() || 'Fresh items available today!'}`;

              return (
                <motion.div
                  key={`${item.group}-${idx}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => toggleCard(idx)}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isOpen}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleCard(idx);
                    }
                  }}
                  className="bg-white/95 dark:bg-slate-800/95 border border-sky-200 dark:border-slate-700 rounded-[20px] p-5 shadow-xs hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <motion.span
                        initial={{ scale: 0.35, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 18,
                          delay: idx * 0.08,
                        }}
                        className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-full border text-3xl shadow-xs ${
                          AVATAR_BG_CLASSES[idx % AVATAR_BG_CLASSES.length]
                        }`}
                        aria-hidden="true"
                      >
                        {item.emoji}
                      </motion.span>
                      <div>
                        <h3 className="font-display font-bold text-lg text-[#1F2937] dark:text-white leading-snug">
                          {item.group}
                        </h3>
                        <p className="text-xs font-semibold text-[#0F766E] dark:text-teal-300 mt-0.5">
                          {isOpen ? 'Why they will love it' : 'Tap to reveal why'}
                        </p>
                      </div>
                    </div>

                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.24 }}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 shrink-0"
                      aria-hidden="true"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </motion.span>
                  </div>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0, rotateX: -12 }}
                        animate={{ opacity: 1, height: 'auto', rotateX: 0 }}
                        exit={{ opacity: 0, height: 0, rotateX: -8 }}
                        transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden space-y-4"
                      >
                        <div className="rounded-[14px] bg-[#FFF9F2] dark:bg-slate-900/70 border border-[#E7DED3] dark:border-slate-700 p-3.5">
                          <p className="text-sm sm:text-base text-[#1F2937] dark:text-slate-200 leading-relaxed">
                            {item.reason}
                          </p>
                        </div>

                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            e.stopPropagation();
                            showToast(`Sharing offer for ${item.group}!`, 'info');
                          }}
                          className="min-h-[48px] px-4 py-2.5 rounded-[14px] bg-[#0F766E] hover:bg-[#0D5E58] text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
                          <span>Send Offer to Group</span>
                        </a>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
