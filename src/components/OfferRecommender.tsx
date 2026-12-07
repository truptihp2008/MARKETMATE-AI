import { useState } from 'react';
import { ArrowRight, Copy, MessageCircle, Sparkles, Tag, Ticket } from 'lucide-react';
import type { GeneratedAd, LanguageOption, OfferIdea, ShopProfile } from '../types';
import { Button, Card, PageHeader, Skeleton, useToast } from './ui';

interface OfferRecommenderProps {
  shop: ShopProfile;
  language: LanguageOption;
  generatedAd: GeneratedAd | null;
  lastProductPrompt: string;
  onAdGenerated: (promptText: string, ad: GeneratedAd) => void;
  onGoToCreateAd: () => void;
}

const DEFAULT_OFFER_BY_CATEGORY: Record<string, OfferIdea> = {
  'Food / Cafe': {
    title: 'Morning Chai + Snack Combo Deal',
    detail:
      'Bundle a popular snack with tea or coffee at one round price so customers buy both together.',
  },
  'Grocery / Fruits': {
    title: 'Buy 3 kg, Get 2 Extra Pieces Free',
    detail:
      'Reward families for slightly bigger basket sizes with a small free bonus instead of cutting your base price.',
  },
  Clothing: {
    title: 'Buy 2 Items, Get ₹150 Off Total Bill',
    detail:
      'Encourage shoppers to pick a second item for family or gifting with one easy flat discount.',
  },
  Salon: {
    title: 'Bring a Friend — ₹50 Off for Both',
    detail:
      'Simple buddy offer that fills afternoon slots and brings in brand-new neighbourhood customers.',
  },
  Electronics: {
    title: 'Free Screen Guard with Any Cover or Cable',
    detail:
      'Add a low-cost useful freebie with a main purchase so buyers feel great value.',
  },
  Other: {
    title: 'Today’s Happy-Hour 10% Neighbourhood Discount',
    detail:
      'Offer a clean 10% savings or small free bonus for customers who show your WhatsApp message.',
  },
};

export function OfferRecommender({
  shop,
  language,
  generatedAd,
  lastProductPrompt,
  onAdGenerated,
  onGoToCreateAd,
}: OfferRecommenderProps) {
  const [productInput, setProductInput] = useState(lastProductPrompt);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedOffer, setCopiedOffer] = useState(false);
  const { showToast } = useToast();

  const offer =
    generatedAd?.offerIdea?.title
      ? generatedAd.offerIdea
      : DEFAULT_OFFER_BY_CATEGORY[shop.category] ?? DEFAULT_OFFER_BY_CATEGORY.Other;

  const handleGetOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const activePrompt = productInput.trim();
    if (!activePrompt) {
      setErrorMsg('Please enter the product or service you want an offer idea for.');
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
        throw new Error(data.error || 'Could not suggest an offer right now.');
      }
      onAdGenerated(activePrompt, data as GeneratedAd);
      showToast('Fresh offer idea ready!');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  const offerShareText = `${shop.shopName.trim() || 'Special Shop Offer'}: ${offer.title}\n${
    offer.detail
  }${shop.cityArea.trim() ? `\n📍 ${shop.cityArea.trim()}` : ''}`;

  const handleCopyOffer = async () => {
    try {
      await navigator.clipboard.writeText(offerShareText);
      setCopiedOffer(true);
      showToast('Offer copied to clipboard!');
      window.setTimeout(() => setCopiedOffer(false), 2200);
    } catch {
      setErrorMsg('Could not copy automatically.');
    }
  };

  return (
    <div className="space-y-7">
      <PageHeader
        badge="Step 5 · Smart Promotions"
        icon={<Tag className="w-4 h-4" />}
        title="Offer & Discount Recommender"
        subtitle="Get one practical discount or bundle idea suited to your product — no complicated coupons needed."
        rightSlot={
          <Button type="button" variant="outline" onClick={onGoToCreateAd}>
            <span>Open Create Ad</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        }
      />

      {/* Product Input */}
      <Card className="p-5 sm:p-6">
        <form onSubmit={handleGetOffer} className="space-y-4">
          <label
            htmlFor="offer-product-input"
            className="block font-display text-base font-bold text-[#1F2937] dark:text-white"
          >
            What product or service do you want a discount or bundle idea for?
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="offer-product-input"
              type="text"
              value={productInput}
              onChange={(e) => setProductInput(e.target.value)}
              placeholder="e.g. Sweet Alphonso mangoes ₹120/kg or Haircut ₹199"
              className="flex-1 min-h-[50px] px-4 py-2.5 text-base bg-[#FFF9F2] dark:bg-slate-900/75 border-2 border-[#E7DED3] dark:border-slate-700 rounded-[16px] text-[#1F2937] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F766E] dark:focus:border-teal-400 focus:bg-white dark:focus:bg-slate-900 transition-colors"
            />
            <Button
              type="submit"
              variant="sunshine"
              isLoading={isLoading}
              loadingLabel="Thinking..."
              className="shrink-0"
            >
              <Sparkles className="w-5 h-5" aria-hidden="true" />
              <span>Get Offer Idea</span>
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

      {/* Coupon-Style Ticket Card with Dashed Edge & Shine Sweep */}
      <Card tone="sunshine" className="p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2.5 text-[#1F2937] dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFB400]/30 text-amber-900 dark:text-amber-300">
            <Ticket className="w-5 h-5" aria-hidden="true" />
          </span>
          <h2 className="font-display text-xl font-bold">Recommended Offer for Your Shop</h2>
        </div>

        {isLoading ? (
          <Skeleton className="h-36 w-full rounded-[20px]" />
        ) : (
          <div className="relative overflow-hidden rounded-[20px] bg-white dark:bg-slate-800 border-2 border-dashed border-[#FFB400] dark:border-amber-500/80 p-6 sm:p-7 shadow-sm">
            {/* Ticket Notches */}
            <span
              aria-hidden="true"
              className="absolute -left-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#FFFBEB] dark:bg-amber-950/80 border-r-2 border-dashed border-[#FFB400] dark:border-amber-500/80"
            />
            <span
              aria-hidden="true"
              className="absolute -right-3.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-[#FFFBEB] dark:bg-amber-950/80 border-l-2 border-dashed border-[#FFB400] dark:border-amber-500/80"
            />

            {/* Periodic Shine Sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/45 dark:via-amber-400/15 to-transparent animate-coupon-shine"
            />

            <div className="relative z-10 px-2 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F25C3B] dark:text-amber-300">
                {shop.shopName.trim() || shop.category} · Today’s Offer Ticket
              </p>
              <p className="font-display text-xl sm:text-2xl font-bold text-[#1F2937] dark:text-white">
                {offer.title}
              </p>
              <p className="text-base sm:text-lg text-[#4B5563] dark:text-slate-300 leading-relaxed">
                {offer.detail}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(offerShareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => showToast('Opening WhatsApp to share offer!', 'info')}
            className="min-h-[48px] px-5 py-2.5 rounded-[16px] bg-gradient-to-r from-[#0F766E] to-[#115E59] hover:from-[#0D655E] hover:to-[#0F504B] text-white font-display font-bold text-sm sm:text-base flex items-center gap-2 shadow-[0_8px_20px_-6px_rgba(15,118,110,0.45)] transition-all"
          >
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
            <span>Share Offer on WhatsApp</span>
          </a>

          <Button
            type="button"
            variant="outline"
            isSuccess={copiedOffer}
            successLabel="Copied Offer!"
            onClick={() => void handleCopyOffer()}
          >
            <Copy className="w-5 h-5" aria-hidden="true" />
            <span>Copy Offer</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
