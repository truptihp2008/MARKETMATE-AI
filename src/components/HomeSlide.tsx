import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  Check,
  Clock,
  Copy,
  Eye,
  Layers,
  Loader2,
  MessageCircle,
  MessageSquare,
  Send,
  Sparkles,
  Store,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { CheerfulHelperIcon } from './CheerfulHelperIcon';
import { Button, Card, useToast } from './ui';
import type {
  GeneratedAd,
  LanguageOption,
  ResultsStats,
  ShopProfile,
  TabId,
} from '../types';

interface HomeSlideProps {
  shop: ShopProfile;
  results: ResultsStats;
  language: LanguageOption;
  generatedAd: GeneratedAd | null;
  onNavigate: (tab: TabId) => void;
  onApplySample: (
    sampleShop: ShopProfile,
    samplePrompt: string,
    sampleAd: GeneratedAd,
    sampleStats: ResultsStats
  ) => void;
}

interface AssistantReply {
  answer: string;
  suggestedAction: string;
}

interface SampleScenario {
  id: string;
  emoji: string;
  label: string;
  shop: ShopProfile;
  productPrompt: string;
  stats: ResultsStats;
  ad: GeneratedAd;
}

const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: 'fruits',
    emoji: '🥭',
    label: 'Fruit Shop',
    shop: {
      shopName: 'Sri Lakshmi Fruits',
      cityArea: 'Jayanagar, Bengaluru',
      category: 'Grocery / Fruits',
    },
    productPrompt: 'Sweet Alphonso mangoes ₹120 per kg fresh morning stock',
    stats: {
      peopleSaw: 48,
      peopleMessaged: 11,
      adsCreated: 1,
      lastAdItem: 'Sweet Alphonso mangoes ₹120 per kg',
    },
    ad: {
      whatsappMessage:
        '🥭 Fresh Sweet Alphonso Mangoes Just Arrived! 🌞\n\nVisit Sri Lakshmi Fruits (Jayanagar, Bengaluru) today for hand-picked ripe mangoes at just ₹120/kg!\n\n🎁 Today Special: Buy 3 kg & get 2 extra mangoes FREE!\n📲 Reply on WhatsApp or drop by before evening stock finishes!',
      whoWillBuy: [
        {
          emoji: '👨‍👩‍👧‍👦',
          group: 'Families Nearby',
          reason: 'Parents picking up sweet seasonal fruit for kids and dinner.',
        },
        {
          emoji: '🚶',
          group: 'Morning Walkers',
          reason: 'Neighbours passing by the shop after their morning walk.',
        },
      ],
      offerIdea: {
        title: 'Buy 3 kg, Get 2 Mangoes Free',
        detail: 'Easy family bundle that increases each order without lowering your ₹120/kg price.',
      },
      bestTimeToPost: [
        {
          timeLabel: 'Morning · 8:30 AM',
          action: 'Post on WhatsApp Status while people plan daily groceries.',
        },
        {
          timeLabel: 'Afternoon · 1:00 PM',
          action: 'Send to 5 regular neighbourhood customers.',
        },
        {
          timeLabel: 'Evening · 5:30 PM',
          action: 'Share once more before the evening rush.',
        },
      ],
      videoAd: {
        headline: 'Sweet Alphonso Mangoes',
        priceHighlight: '₹120 / kg Today',
        emojis: ['🥭', '🌞', '🌿'],
        callToAction: 'Call or Order Now!',
      },
    },
  },
  {
    id: 'cafe',
    emoji: '🍛',
    label: 'Tea & Tiffin',
    shop: {
      shopName: 'Annapoorna Tiffin Centre',
      cityArea: 'Indiranagar, Bengaluru',
      category: 'Food / Cafe',
    },
    productPrompt: 'Hot crispy masala dosa + filter coffee combo ₹70 today',
    stats: {
      peopleSaw: 65,
      peopleMessaged: 16,
      adsCreated: 1,
      lastAdItem: 'Hot masala dosa + coffee combo ₹70',
    },
    ad: {
      whatsappMessage:
        '☕ Hot Masala Dosa + Filter Coffee Combo at ₹70! 🍛\n\nMade fresh right now at Annapoorna Tiffin Centre, Indiranagar.\n\n⏰ Fresh morning & evening batch ready!\n📲 Message us on WhatsApp to pack your parcel in 5 minutes!',
      whoWillBuy: [
        {
          emoji: '💼',
          group: 'Office Goers',
          reason: 'Working folks looking for a quick, affordable breakfast or snack.',
        },
        {
          emoji: '🎓',
          group: 'College Students',
          reason: 'Students nearby who love tasty ₹70 meal combos.',
        },
      ],
      offerIdea: {
        title: 'Free Extra Chutney + Fast Parcel',
        detail: 'Offer quick 5-minute WhatsApp pre-order pickup so busy office customers never wait.',
      },
      bestTimeToPost: [
        {
          timeLabel: 'Morning · 7:45 AM',
          action: 'Post hot dosa photo on WhatsApp Status for breakfast crowd.',
        },
        {
          timeLabel: 'Afternoon · 4:15 PM',
          action: 'Remind customers before evening tea & snacks time.',
        },
        {
          timeLabel: 'Night · 7:00 PM',
          action: 'Post dinner parcel timing for families nearby.',
        },
      ],
      videoAd: {
        headline: 'Dosa + Coffee Combo',
        priceHighlight: '₹70 Only Today',
        emojis: ['🍛', '☕', '🔥'],
        callToAction: 'Order Parcel Now!',
      },
    },
  },
  {
    id: 'salon',
    emoji: '💇',
    label: 'Local Salon',
    shop: {
      shopName: 'Glamour Touch Salon',
      cityArea: 'Kothrud, Pune',
      category: 'Salon',
    },
    productPrompt: 'Haircut + relaxing head massage combo ₹199 today',
    stats: {
      peopleSaw: 34,
      peopleMessaged: 9,
      adsCreated: 1,
      lastAdItem: 'Haircut + head massage ₹199',
    },
    ad: {
      whatsappMessage:
        '💇 Fresh Look Today — Haircut + Head Massage at ₹199! ✨\n\nCome relax at Glamour Touch Salon, Kothrud.\n\n🎉 Weekday Special: No waiting if you book on WhatsApp!\n📲 Reply "BOOK" with your preferred time today!',
      whoWillBuy: [
        {
          emoji: '🧑',
          group: 'Working Professionals',
          reason: 'People looking for a neat trim and stress-relieving massage.',
        },
        {
          emoji: '👨‍👦',
          group: 'Weekend Visitors',
          reason: 'Regular customers nearby planning a quick evening visit.',
        },
      ],
      offerIdea: {
        title: 'Bring a Friend, Both Get ₹30 Off',
        detail: 'Simple buddy offer that fills empty afternoon chairs quickly.',
      },
      bestTimeToPost: [
        {
          timeLabel: 'Morning · 9:30 AM',
          action: 'Share open morning slots on WhatsApp Status.',
        },
        {
          timeLabel: 'Afternoon · 2:00 PM',
          action: 'Post the ₹199 combo to fill quiet afternoon hours.',
        },
        {
          timeLabel: 'Evening · 6:00 PM',
          action: 'Invite people returning home from work.',
        },
      ],
      videoAd: {
        headline: 'Haircut + Massage',
        priceHighlight: '₹199 Combo Offer',
        emojis: ['💇', '✨', '💆'],
        callToAction: 'Book Slot Now!',
      },
    },
  },
];

const FLOATING_ITEMS = [
  { emoji: '🥭', label: 'Fresh fruits', posClass: 'top-2 left-2 sm:top-4 sm:left-10 lg:left-16', delay: 0, duration: 3.4, yRange: 8 },
  { emoji: '💬', label: 'WhatsApp chat', posClass: 'top-3 right-2 sm:top-5 sm:right-10 lg:right-18', delay: 0.4, duration: 3.1, yRange: 9 },
  { emoji: '🍛', label: 'Local food', posClass: 'top-28 left-0 sm:top-32 sm:left-3 lg:left-8', delay: 0.8, duration: 3.8, yRange: 7 },
  { emoji: '✨', label: 'Sparkle', posClass: 'top-28 right-1 sm:top-32 sm:right-3 lg:right-10', delay: 0.2, duration: 2.8, yRange: 8 },
  { emoji: '🛍️', label: 'Shopping bag', posClass: 'bottom-4 left-3 sm:bottom-6 sm:left-12 lg:left-20', delay: 0.6, duration: 3.6, yRange: 8 },
  { emoji: '📣', label: 'Offer announcement', posClass: 'bottom-3 right-3 sm:bottom-6 sm:right-12 lg:right-20', delay: 1.0, duration: 3.3, yRange: 9 },
];

export function HomeSlide({
  shop,
  results,
  language,
  generatedAd,
  onNavigate,
  onApplySample,
}: HomeSlideProps) {
  const { showToast } = useToast();
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [askError, setAskError] = useState<string | null>(null);
  const [reply, setReply] = useState<AssistantReply | null>(null);

  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_SCENARIOS[0].id);
  const [copiedSample, setCopiedSample] = useState(false);

  const demoSectionRef = useRef<HTMLElement | null>(null);
  const hasShopName = Boolean(shop.shopName.trim());
  const hasAd = Boolean(generatedAd);
  const hasShared = results.peopleSaw > 0 || results.peopleMessaged > 0;

  const activeSample =
    SAMPLE_SCENARIOS.find((item) => item.id === selectedSampleId) ?? SAMPLE_SCENARIOS[0];

  const scrollToDemoSection = () => {
    window.setTimeout(() => {
      demoSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 40);
  };

  const handleCopySample = async () => {
    try {
      await navigator.clipboard.writeText(activeSample.ad.whatsappMessage);
      setCopiedSample(true);
      showToast('Sample message copied! Ready to paste in WhatsApp.');
      window.setTimeout(() => setCopiedSample(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleAskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAskError(null);

    if (!question.trim()) {
      setAskError('Type a question first — like "How can I price mangoes today?"');
      return;
    }

    setIsAsking(true);
    try {
      const res = await fetch('/api/ask-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          shop,
          results,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not get an answer right now.');
      }
      setReply(data as AssistantReply);
    } catch (err: unknown) {
      setAskError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsAsking(false);
    }
  };

  const heroWords = ['MarketMate', 'AI'];

  const featureCards: Array<{
    target: TabId;
    title: string;
    desc: string;
    icon: typeof Store;
    circleBg: string;
    cardTone: string;
    featured?: boolean;
  }> = [
    {
      target: 'shop',
      title: 'Open My Shop',
      desc: hasShopName ? shop.shopName.trim() : 'Create your business profile',
      icon: Store,
      circleBg: 'bg-[#F25C3B]/15 text-[#F25C3B] dark:bg-[#F25C3B]/25 dark:text-orange-300',
      cardTone:
        'bg-white dark:bg-slate-800/95 border-[#E7DED3] dark:border-slate-700 hover:border-[#F25C3B]/70',
    },
    {
      target: 'create',
      title: 'Open Create Ad',
      desc: 'WhatsApp, captions & 9:16 video',
      icon: Sparkles,
      circleBg: 'bg-white/20 text-white',
      cardTone:
        'bg-gradient-to-br from-[#F25C3B] to-[#D9480F] border-[#F25C3B] text-white',
      featured: true,
    },
    {
      target: 'campaign',
      title: 'Plan Campaign',
      desc: 'Morning, afternoon & evening plan',
      icon: Clock,
      circleBg: 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-200',
      cardTone:
        'bg-[#FFF1F2] dark:bg-rose-950/35 border-[#FECDD3] dark:border-rose-800/60 hover:border-rose-400',
    },
    {
      target: 'customers',
      title: 'See Buyer Groups',
      desc: '3 local buyer groups nearby',
      icon: Users,
      circleBg: 'bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-200',
      cardTone:
        'bg-[#EFF6FF] dark:bg-sky-950/35 border-[#BFDBFE] dark:border-sky-800/60 hover:border-sky-400',
    },
    {
      target: 'offers',
      title: 'Get Offer Ideas',
      desc: 'Practical discounts & bundles',
      icon: Tag,
      circleBg: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200',
      cardTone:
        'bg-[#FFFBEB] dark:bg-amber-950/35 border-[#FDE68A] dark:border-amber-800/60 hover:border-[#FFB400]',
    },
    {
      target: 'results',
      title: 'Open My Results',
      desc: 'Analytics, reply rate & AI tips',
      icon: BarChart3,
      circleBg: 'bg-white/20 text-white',
      cardTone:
        'bg-gradient-to-br from-[#0F766E] to-[#115E59] border-[#0F766E] text-white',
      featured: true,
    },
  ];

  const stepperItems: Array<{ step: number; label: string; done: boolean; target: TabId }> = [
    { step: 1, label: 'Profile', done: hasShopName, target: 'shop' },
    { step: 2, label: 'Ad', done: hasAd, target: 'create' },
    { step: 3, label: 'Share', done: hasShared, target: 'results' },
  ];

  return (
    <div className="py-2 sm:py-4 space-y-9">
      {/* Glassmorphic Animated Hero */}
      <div className="relative max-w-3xl w-full mx-auto px-5 sm:px-14 pt-7 pb-6 rounded-[28px] bg-white/60 dark:bg-slate-900/50 backdrop-blur-md border border-white/80 dark:border-slate-800/80 shadow-[0_14px_40px_-16px_rgba(15,118,110,0.16)] text-center overflow-hidden">
        {/* Animated gradient aura behind main title */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 w-[300px] sm:w-[480px] h-[190px] sm:h-[250px] rounded-full bg-gradient-to-r from-[#F25C3B]/25 via-[#FFB400]/30 to-[#0F766E]/25 blur-3xl animate-hero-gradient"
        />

        {/* Floating emoji shop icons */}
        {FLOATING_ITEMS.map((item) => (
          <motion.div
            key={item.label}
            aria-hidden="true"
            animate={{ y: [-item.yRange, item.yRange, -item.yRange] }}
            transition={{
              duration: item.duration,
              delay: item.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={`hidden sm:flex ${item.posClass} absolute pointer-events-none select-none h-11 w-11 items-center justify-center rounded-full bg-white/95 dark:bg-slate-800/95 border border-[#E7DED3] dark:border-slate-700 shadow-sm text-xl`}
          >
            {item.emoji}
          </motion.div>
        ))}

        {/* Mobile compact floating icons */}
        <div className="flex sm:hidden items-center justify-center gap-3 mb-3 relative z-10" aria-hidden="true">
          {FLOATING_ITEMS.slice(0, 4).map((item) => (
            <motion.span
              key={item.label}
              animate={{ y: [-4, 4, -4] }}
              transition={{
                duration: item.duration,
                delay: item.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 dark:bg-slate-800 border border-[#E7DED3] dark:border-slate-700 shadow-xs text-lg"
            >
              {item.emoji}
            </motion.span>
          ))}
        </div>

        {/* Centerpiece Hero Content */}
        <div className="relative z-10 flex flex-col items-center space-y-4">
          <div className="scale-110 sm:scale-125 mb-1">
            <CheerfulHelperIcon />
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E]/10 dark:bg-teal-400/15 border border-[#0F766E]/25 dark:border-teal-400/30 px-4 py-1.5 text-xs sm:text-sm font-semibold text-[#0F766E] dark:text-teal-200">
            <Sparkles className="w-3.5 h-3.5 text-[#FFB400]" aria-hidden="true" />
            <span>Smart AI Assistant for Small Shops</span>
          </div>

          {/* Headline words revealing one by one */}
          <h1 className="font-display font-extrabold text-[32px] sm:text-5xl tracking-tight text-[#1F2937] dark:text-white text-balance flex flex-wrap items-center justify-center gap-x-3">
            {heroWords.map((word, idx) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
                className={word === 'AI' ? 'text-[#F25C3B]' : undefined}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <p className="max-w-lg text-base text-[#4B5563] dark:text-slate-300 leading-relaxed">
            {hasShopName
              ? `Welcome back, ${shop.ownerName?.trim() || shop.shopName.trim()}! Write WhatsApp offers, make status videos, and check ${shop.shopName.trim()} results in seconds.`
              : 'Your friendly shop helper for WhatsApp offers, status videos, and simple customer tips — no marketing skills needed.'}
          </p>

          {/* Pulsing Create Today's Ad + See Live Example */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
            <div className="relative inline-flex justify-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[16px] bg-[#F25C3B]/45 animate-cta-pulse-ring"
              />
              <Button
                variant="coral"
                onClick={() => onNavigate('create')}
                className="relative z-10 w-full sm:w-auto min-h-[52px] px-7"
              >
                <Sparkles className="w-5 h-5" aria-hidden="true" />
                <span>Create Today&apos;s Ad</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </div>

            <Button
              variant="outline"
              onClick={scrollToDemoSection}
              className="min-h-[52px] px-6"
            >
              <Eye className="w-5 h-5 text-[#F25C3B]" aria-hidden="true" />
              <span>See Live Example</span>
            </Button>
          </div>

          <p className="text-xs sm:text-sm font-medium text-[#4B5563] dark:text-slate-400">
            100% free forever for small shops · No sign-up, no subscription, no hidden fees
          </p>
        </div>
      </div>

      {/* Home Progress Stepper ("1 Profile -> 2 Ad -> 3 Share") */}
      <div className="max-w-2xl w-full mx-auto px-1">
        <div
          className="rounded-[20px] bg-white/90 dark:bg-slate-800/90 border border-[#E7DED3] dark:border-slate-700 px-4 py-3.5 shadow-xs flex items-center justify-between gap-2"
          aria-label="Shop setup progress"
        >
          {stepperItems.map((item, idx) => (
            <div key={item.step} className="flex items-center flex-1 last:flex-initial gap-2 min-w-0">
              <button
                type="button"
                onClick={() => onNavigate(item.target)}
                className="inline-flex items-center gap-2 min-h-[40px] px-2 py-1 rounded-xl hover:bg-[#FFF4E8] dark:hover:bg-slate-700/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                <motion.span
                  animate={item.done ? { scale: [1, 1.15, 1] } : undefined}
                  transition={{ duration: 0.3 }}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    item.done
                      ? 'bg-[#0F766E] text-white'
                      : 'bg-[#FFF4E8] dark:bg-slate-700 text-[#1F2937] dark:text-slate-200 border border-[#E7DED3] dark:border-slate-600'
                  }`}
                >
                  {item.done ? <Check className="w-4 h-4 stroke-[2.8]" aria-hidden="true" /> : item.step}
                </motion.span>
                <span
                  className={`text-xs sm:text-sm font-bold whitespace-nowrap ${
                    item.done
                      ? 'text-[#0F766E] dark:text-teal-300'
                      : 'text-[#1F2937] dark:text-slate-200'
                  }`}
                >
                  {item.label}
                </span>
              </button>
              {idx < stepperItems.length - 1 && (
                <div
                  className={`h-[2px] flex-1 rounded-full ${
                    item.done ? 'bg-[#0F766E]' : 'bg-[#E7DED3] dark:bg-slate-700'
                  }`}
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Search/Prompt Bar */}
      <div className="max-w-2xl w-full mx-auto px-1 space-y-3">
        <form
          onSubmit={handleAskSubmit}
          className="flex items-center gap-2 bg-white dark:bg-slate-800 border-2 border-[#E7DED3] dark:border-slate-700 focus-within:border-[#0F766E] dark:focus-within:border-teal-400 rounded-full p-1.5 pl-4 sm:pl-5 shadow-sm transition-colors"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask MarketMate AI to check stocks, sales, or prices"
            aria-label="Ask MarketMate AI to check stocks, sales, or prices"
            className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-[#1F2937] dark:text-white placeholder:text-slate-400 focus:outline-none py-2.5"
          />
          <button
            type="submit"
            disabled={isAsking}
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0F766E] to-[#115E59] hover:from-[#0D655E] hover:to-[#0F504B] disabled:opacity-75 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 shrink-0 active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
          >
            {isAsking ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Send</span>
          </button>
        </form>

        {!reply && (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#4B5563] dark:text-slate-300">
            <span className="text-slate-500 dark:text-slate-400">Try asking:</span>
            {[
              'Suggest a marketing campaign for today',
              'Recommend a discount offer',
              'Check my sales results and how to improve',
            ].map((sampleQ) => (
              <button
                key={sampleQ}
                type="button"
                onClick={() => setQuestion(sampleQ)}
                className="underline decoration-[#0F766E]/40 underline-offset-4 hover:text-[#0F766E] dark:hover:text-teal-300 transition-colors cursor-pointer"
              >
                {sampleQ}
              </button>
            ))}
          </div>
        )}

        {askError && (
          <p
            role="alert"
            className="text-sm font-medium text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-2xl px-4 py-2.5 text-center"
          >
            {askError}
          </p>
        )}

        <AnimatePresence>
          {reply && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white dark:bg-slate-800 border border-[#A7F3D0] dark:border-teal-800 rounded-[20px] p-5 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-base text-[#1F2937] dark:text-slate-100 leading-relaxed">
                  {reply.answer}
                </p>
                <button
                  type="button"
                  onClick={() => setReply(null)}
                  aria-label="Close answer"
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {reply.suggestedAction !== 'none' && (
                <div className="pt-1 flex flex-wrap gap-2">
                  {reply.suggestedAction === 'create_ad' && (
                    <Button variant="coral" onClick={() => onNavigate('create')}>
                      <span>Create an Ad Now</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  )}
                  {reply.suggestedAction === 'my_results' && (
                    <Button variant="primary" onClick={() => onNavigate('results')}>
                      <span>Open My Results</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  )}
                  {reply.suggestedAction === 'my_shop' && (
                    <Button variant="outline" onClick={() => onNavigate('shop')}>
                      <span>Update My Shop</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 6 Staggered Interactive Feature Cards */}
      <div className="max-w-4xl w-full mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-1">
        {featureCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.target}
              type="button"
              onClick={() => onNavigate(card.target)}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{
                y: -5,
                rotate: idx % 2 === 0 ? -0.7 : 0.7,
                transition: { duration: 0.2 },
              }}
              whileTap={{ scale: 0.97 }}
              className={`group min-h-[118px] p-5 rounded-[20px] border text-left flex flex-col justify-between gap-3 shadow-[0_10px_28px_-14px_rgba(31,41,55,0.2)] hover:shadow-[0_16px_32px_-12px_rgba(15,118,110,0.28)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${card.cardTone}`}
            >
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${card.circleBg}`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <ArrowRight
                  className={`w-5 h-5 transition-transform duration-200 group-hover:translate-x-1.5 ${
                    card.featured ? 'text-white/85' : 'text-slate-400 group-hover:text-[#0F766E] dark:group-hover:text-teal-300'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <div>
                <h2
                  className={`font-display font-bold text-lg ${
                    card.featured ? 'text-white' : 'text-[#1F2937] dark:text-white'
                  }`}
                >
                  {card.title}
                </h2>
                <p
                  className={`text-sm mt-0.5 ${
                    card.featured
                      ? 'text-white/90'
                      : 'text-[#4B5563] dark:text-slate-300'
                  }`}
                >
                  {card.desc}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* All Your Essentials Under One Roof Banner */}
      <div className="max-w-4xl w-full mx-auto px-1">
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => onNavigate('essentials')}
          className="group w-full bg-white dark:bg-slate-800/95 hover:bg-[#FFF4E8]/70 dark:hover:bg-slate-800 border-2 border-[#E7DED3] dark:border-slate-700 hover:border-[#0F766E] dark:hover:border-teal-400 rounded-[20px] p-5 sm:p-6 text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
        >
          <div className="flex items-start gap-3.5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFB400]/20 text-amber-800 dark:text-[#FFB400]">
              <Layers className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1F2937] dark:text-white">
                All Your Essentials Under One Roof
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] dark:text-slate-300">
                See full details on Business Profile, Social Captions & Video, Campaigns, Customer Groups, Offers, and Analytics.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-[16px] bg-gradient-to-r from-[#0F766E] to-[#115E59] text-white font-bold text-sm whitespace-nowrap shrink-0">
            <span>View All Essentials</span>
            <ArrowRight
              className="w-4 h-4 group-hover:translate-x-1 transition-transform"
              aria-hidden="true"
            />
          </span>
        </motion.button>
      </div>

      {/* Interactive Live Example Section */}
      <section
        ref={demoSectionRef}
        aria-label="Interactive live example preview"
        className="scroll-mt-20 max-w-4xl w-full mx-auto"
      >
        <Card className="p-5 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display font-bold text-2xl text-[#1F2937] dark:text-white">
                See a live local shop example
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] dark:text-slate-300">
                Tap any shop below to preview its instant WhatsApp message, offer tip, and results — free sample data, ready to test!
              </p>
            </div>

            <div
              className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-[#FFF4E8] dark:bg-slate-900 rounded-2xl border border-[#E7DED3] dark:border-slate-700 self-start"
              role="group"
              aria-label="Choose sample shop"
            >
              {SAMPLE_SCENARIOS.map((item) => {
                const active = item.id === activeSample.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedSampleId(item.id)}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-700 text-[#0F766E] dark:text-teal-300 shadow-xs'
                        : 'text-[#4B5563] dark:text-slate-300 hover:text-[#1F2937] dark:hover:text-white'
                    }`}
                  >
                    <span aria-hidden="true">{item.emoji}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <Card tone="teal" className="lg:col-span-7 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#0F766E] dark:text-teal-200 font-bold text-base">
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                    <span>{activeSample.shop.shopName}</span>
                  </div>
                  <span className="text-xs font-semibold text-[#0F766E] dark:text-teal-300">
                    {activeSample.shop.cityArea}
                  </span>
                </div>

                <div className="bg-white/95 dark:bg-slate-900/90 border border-[#A7F3D0] dark:border-teal-800 rounded-2xl p-4 text-sm sm:text-base text-[#1F2937] dark:text-slate-100 leading-relaxed whitespace-pre-line">
                  {activeSample.ad.whatsappMessage}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  variant="outline"
                  isSuccess={copiedSample}
                  successLabel="Copied Sample!"
                  onClick={() => void handleCopySample()}
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy Sample Message</span>
                </Button>

                <Button
                  variant="coral"
                  onClick={() =>
                    onApplySample(
                      activeSample.shop,
                      activeSample.productPrompt,
                      activeSample.ad,
                      activeSample.stats
                    )
                  }
                >
                  <span>Open This in Create Ad &amp; Video</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </div>
            </Card>

            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              <Card tone="sky" className="p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-sky-900 dark:text-sky-200 font-bold text-base">
                  <Users className="w-5 h-5" aria-hidden="true" />
                  <span>Who will buy this?</span>
                </div>
                <div className="space-y-2">
                  {activeSample.ad.whoWillBuy.map((group) => (
                    <div key={group.group} className="flex items-start gap-2.5 text-sm">
                      <span className="text-lg leading-none" aria-hidden="true">
                        {group.emoji}
                      </span>
                      <div>
                        <span className="font-bold text-[#1F2937] dark:text-white">
                          {group.group}:{' '}
                        </span>
                        <span className="text-[#4B5563] dark:text-slate-300">{group.reason}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card tone="sunshine" className="p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-950 dark:text-amber-200 font-bold text-base">
                  <Tag className="w-5 h-5" aria-hidden="true" />
                  <span>{activeSample.ad.offerIdea.title}</span>
                </div>
                <p className="text-sm text-[#4B5563] dark:text-slate-300">
                  {activeSample.ad.offerIdea.detail}
                </p>
              </Card>

              <div className="bg-[#FFF9F2] dark:bg-slate-900/80 border border-[#E7DED3] dark:border-slate-700 rounded-[20px] p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 rounded-full bg-emerald-500 animate-pulse shrink-0" aria-hidden="true" />
                  <span className="text-sm font-bold text-[#1F2937] dark:text-white">
                    Sample Results:
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm font-bold tabular-nums">
                  <span className="flex items-center gap-1 text-[#1F2937] dark:text-slate-200">
                    <Eye className="w-4 h-4 text-[#F25C3B]" aria-hidden="true" />
                    {activeSample.stats.peopleSaw} saw
                  </span>
                  <span className="flex items-center gap-1 text-[#0F766E] dark:text-teal-300">
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    {activeSample.stats.peopleMessaged} messaged
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E7DED3] dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-[#4B5563] dark:text-slate-300">
              Totally free to use for your shop — no payment, no login, takes under 30 seconds.
            </p>
            <Button
              variant="primary"
              onClick={() => onNavigate(hasShopName ? 'create' : 'shop')}
              className="w-full sm:w-auto"
            >
              <span>{hasShopName ? 'Make My Own Ad' : 'Set Up My Own Shop'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
