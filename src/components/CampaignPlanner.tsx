import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  Copy,
  MessageCircle,
  Moon,
  Sparkles,
  Sun,
  Sunrise,
} from 'lucide-react';
import type { GeneratedAd, LanguageOption, PostingStep, ShopProfile } from '../types';
import { Button, Card, EmptyState, PageHeader, Skeleton, useToast } from './ui';

interface CampaignPlannerProps {
  shop: ShopProfile;
  language: LanguageOption;
  generatedAd: GeneratedAd | null;
  lastProductPrompt: string;
  onAdGenerated: (promptText: string, ad: GeneratedAd) => void;
  onGoToCreateAd: () => void;
}

const DEFAULT_STEPS_BY_CATEGORY: Record<string, PostingStep[]> = {
  'Food / Cafe': [
    {
      timeLabel: 'Morning · 8:00 AM',
      action: 'Post a fresh photo of your morning batch on WhatsApp Status before breakfast rush.',
    },
    {
      timeLabel: 'Afternoon · 4:00 PM',
      action: 'Remind regular customers on WhatsApp about hot evening snacks and fast parcel pickup.',
    },
    {
      timeLabel: 'Evening · 7:00 PM',
      action: 'Share a quick dinner combo update on Instagram, Facebook, and local WhatsApp groups.',
    },
  ],
  'Grocery / Fruits': [
    {
      timeLabel: 'Morning · 8:30 AM',
      action: 'Post today’s fresh stock arrival and rate on WhatsApp Status while families plan groceries.',
    },
    {
      timeLabel: 'Afternoon · 1:00 PM',
      action: 'Message 5 regular neighbourhood buyers directly with today’s fresh combo price.',
    },
    {
      timeLabel: 'Evening · 5:30 PM',
      action: 'Share once more on WhatsApp Status for office-goers and evening walkers passing by.',
    },
  ],
  Salon: [
    {
      timeLabel: 'Morning · 9:30 AM',
      action: 'Share open morning slots and today’s grooming combo on WhatsApp Status.',
    },
    {
      timeLabel: 'Afternoon · 2:00 PM',
      action: 'Post a quick weekday/afternoon discount to fill quiet midday chairs.',
    },
    {
      timeLabel: 'Evening · 6:00 PM',
      action: 'Invite nearby working professionals and regular clients to book their evening slot.',
    },
  ],
};

const FALLBACK_STEPS: PostingStep[] = [
  {
    timeLabel: 'Morning · 8:30 AM',
    action: 'Post today’s main offer on WhatsApp Status so early risers and families see it first.',
  },
  {
    timeLabel: 'Afternoon · 1:30 PM',
    action: 'Share your offer link or caption in 2–3 local neighbourhood WhatsApp groups.',
  },
  {
    timeLabel: 'Evening · 5:45 PM',
    action: 'Post a friendly last-chance reminder before the evening shopping rush.',
  },
];

const SLOT_STYLES = [
  {
    Icon: Sunrise,
    circleClass: 'bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700',
    label: 'Morning Boost',
  },
  {
    Icon: Sun,
    circleClass: 'bg-orange-100 dark:bg-orange-900/60 text-[#F25C3B] dark:text-orange-300 border-orange-300 dark:border-orange-700',
    label: 'Afternoon Push',
  },
  {
    Icon: Moon,
    circleClass: 'bg-teal-100 dark:bg-teal-900/60 text-[#0F766E] dark:text-teal-300 border-teal-300 dark:border-teal-700',
    label: 'Evening Rush',
  },
];

export function CampaignPlanner({
  shop,
  language,
  generatedAd,
  lastProductPrompt,
  onAdGenerated,
  onGoToCreateAd,
}: CampaignPlannerProps) {
  const [productInput, setProductInput] = useState(lastProductPrompt);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedPlan, setCopiedPlan] = useState(false);
  const { showToast } = useToast();

  const steps =
    generatedAd?.bestTimeToPost && generatedAd.bestTimeToPost.length > 0
      ? generatedAd.bestTimeToPost
      : DEFAULT_STEPS_BY_CATEGORY[shop.category] ?? FALLBACK_STEPS;

  const campaignTitle =
    generatedAd?.campaignIdea?.title ||
    (productInput.trim()
      ? `1-Day Plan for ${productInput.trim()}`
      : `1-Day Plan for ${shop.shopName.trim() || 'Your Shop'}`);

  const campaignSummary =
    generatedAd?.campaignIdea?.summary ||
    `Share your offer three times today at peak local hours for ${
      shop.shopName.trim() || 'your shop'
    }${shop.cityArea.trim() ? ` in ${shop.cityArea.trim()}` : ''}.`;

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const activePrompt = productInput.trim();
    if (!activePrompt) {
      setErrorMsg('Please enter what product or offer you want to plan today.');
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
        throw new Error(data.error || 'Could not generate your campaign plan.');
      }
      onAdGenerated(activePrompt, data as GeneratedAd);
      showToast('1-Day Campaign Plan updated!');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyPlan = async () => {
    const planText = [
      campaignTitle,
      campaignSummary,
      '',
      ...steps.map((s) => `${s.timeLabel}: ${s.action}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(planText);
      setCopiedPlan(true);
      showToast('1-Day Plan copied!');
      window.setTimeout(() => setCopiedPlan(false), 2200);
    } catch {
      setErrorMsg('Could not copy automatically.');
    }
  };

  return (
    <div className="space-y-7">
      <PageHeader
        badge="Step 3 · Daily Timing"
        icon={<Clock className="w-4 h-4" />}
        title="1-Day Campaign Planner"
        subtitle={`Morning, Afternoon, and Evening posting plan tailored to ${
          shop.shopName.trim() || 'your shop'
        }${shop.cityArea.trim() ? ` · ${shop.cityArea.trim()}` : ''}.`}
        rightSlot={
          <Button type="button" variant="outline" onClick={onGoToCreateAd}>
            <span>Open Create Ad</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        }
      />

      {/* Product Input to Refresh Plan */}
      <Card className="p-5 sm:p-6">
        <form onSubmit={handleGeneratePlan} className="space-y-4">
          <label
            htmlFor="campaign-product-input"
            className="block font-display text-base font-bold text-[#1F2937] dark:text-white"
          >
            What product or offer are you promoting today?
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="campaign-product-input"
              type="text"
              value={productInput}
              onChange={(e) => setProductInput(e.target.value)}
              placeholder="e.g. Sweet Alphonso mangoes ₹120/kg or Masala Dosa Combo"
              className="flex-1 min-h-[50px] px-4 py-2.5 text-base bg-[#FFF9F2] dark:bg-slate-900/75 border-2 border-[#E7DED3] dark:border-slate-700 rounded-[16px] text-[#1F2937] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F766E] dark:focus:border-teal-400 focus:bg-white dark:focus:bg-slate-900 transition-colors"
            />
            <Button
              type="submit"
              variant="coral"
              isLoading={isLoading}
              loadingLabel="Planning..."
              className="shrink-0"
            >
              <Sparkles className="w-5 h-5" aria-hidden="true" />
              <span>Update 1-Day Plan</span>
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

      {!generatedAd && !productInput.trim() && (
        <EmptyState
          title="Showing a starter plan for your shop"
          description="Type your product above or create an ad first to customize your Morning, Afternoon, and Evening campaign steps."
          actionLabel="Create Today's Ad"
          onAction={onGoToCreateAd}
        />
      )}

      {/* Vertical Timeline: Morning -> Afternoon -> Evening with Sun-to-Moon Animation */}
      <Card tone="rose" className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 text-[#1F2937] dark:text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F25C3B]/15 text-[#F25C3B]">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold">{campaignTitle}</h2>
            </div>
            <p className="text-base text-[#4B5563] dark:text-slate-300 leading-relaxed max-w-2xl">
              {campaignSummary}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            isSuccess={copiedPlan}
            successLabel="Plan Copied!"
            onClick={() => void handleCopyPlan()}
            className="shrink-0 self-start"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>Copy 1-Day Plan</span>
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[0, 1, 2].map((idx) => (
              <div key={idx} className="flex items-start gap-4">
                <Skeleton className="h-12 w-12 rounded-full shrink-0" />
                <Skeleton className="h-28 w-full rounded-[18px]" />
              </div>
            ))}
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-8 space-y-5">
            {/* Self-drawing vertical timeline track */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-[23px] sm:left-[31px] top-6 bottom-6 w-[3px] origin-top rounded-full bg-gradient-to-b from-[#FFB400] via-[#F25C3B] to-[#0F766E]"
            />

            {steps.map((step, idx) => {
              const slotStyle = SLOT_STYLES[idx % SLOT_STYLES.length];
              const SlotIcon = slotStyle.Icon;
              const waText = generatedAd?.whatsappMessage
                ? generatedAd.whatsappMessage
                : `${shop.shopName.trim() || 'Our Shop'}: ${productInput.trim() || step.action}`;

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.32, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex items-start gap-4 sm:gap-5"
                >
                  {/* Animated Sun -> Noon -> Moon icon node */}
                  <motion.div
                    initial={{ scale: 0.5, rotate: -20 }}
                    whileInView={{ scale: 1, rotate: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18, delay: idx * 0.12 }}
                    className={`relative z-10 -ml-6 sm:-ml-8 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 shadow-sm ${slotStyle.circleClass}`}
                    aria-hidden="true"
                  >
                    <SlotIcon className="w-5 h-5" />
                  </motion.div>

                  <article className="flex-1 bg-white/95 dark:bg-slate-800/95 border border-[#E7DED3] dark:border-slate-700 rounded-[20px] p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-bold text-sm text-[#F25C3B] dark:text-orange-300">
                          {step.timeLabel}
                        </span>
                        <span className="text-xs font-semibold text-[#4B5563] dark:text-slate-400">
                          · {slotStyle.label}
                        </span>
                      </div>
                      <p className="text-base text-[#1F2937] dark:text-slate-100 leading-relaxed">
                        {step.action}
                      </p>
                    </div>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => showToast('Opening WhatsApp to post!', 'info')}
                      className="min-h-[48px] px-4 py-2.5 rounded-[14px] bg-[#0F766E] hover:bg-[#0D5E58] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0 shadow-xs transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Post on WhatsApp</span>
                    </a>
                  </article>
                </motion.div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
