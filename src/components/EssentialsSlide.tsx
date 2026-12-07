import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  Clock,
  Layers,
  MessageCircle,
  Sparkles,
  Store,
  Tag,
  Users,
} from 'lucide-react';
import { Button, Card, PageHeader } from './ui';
import type { ShopProfile, TabId } from '../types';

interface EssentialsSlideProps {
  shop: ShopProfile;
  onNavigate: (tab: TabId) => void;
}

type CategoryFilter = 'all' | 'shop' | 'ads' | 'results';

interface EssentialItem {
  id: string;
  number: string;
  title: string;
  shortLine: string;
  details: string;
  howItHelps: string;
  targetSlide: Exclude<TabId, 'home' | 'essentials'>;
  actionLabel: string;
  tone: 'default' | 'teal' | 'rose' | 'sky' | 'sunshine';
  iconBg: string;
  icon: typeof Store;
}

const ESSENTIALS: EssentialItem[] = [
  {
    id: 'profile',
    number: '01.',
    title: 'Create Your Business Profile',
    shortLine: 'Shop name, area & business type',
    details:
      'Enter your shop name, neighbourhood or city, and tap one of the big emoji shop categories (Food/Cafe, Grocery/Fruits, Clothing, Salon, Electronics, or Other).',
    howItHelps:
      'Every WhatsApp message, caption, and video automatically carries your shop name and local area so nearby customers know exactly where to visit.',
    targetSlide: 'shop',
    actionLabel: 'Open My Shop',
    tone: 'default',
    iconBg: 'bg-[#F25C3B]/15 text-[#F25C3B] dark:bg-[#F25C3B]/25 dark:text-orange-300',
    icon: Store,
  },
  {
    id: 'captions',
    number: '02.',
    title: 'Social Media Captions & Video',
    shortLine: 'WhatsApp, IG/FB captions & 9:16 video',
    details:
      'Type or speak what you want to sell today in English, Kannada, or Hindi. MarketMate AI writes a warm WhatsApp message, a ready-to-post Instagram & Facebook caption with hashtags, and builds a 9:16 animated Status video.',
    howItHelps:
      'Share in one tap on WhatsApp or copy captions with zero writing effort.',
    targetSlide: 'create',
    actionLabel: 'Open Create Ad',
    tone: 'teal',
    iconBg: 'bg-white dark:bg-slate-800 text-[#0F766E] dark:text-teal-300',
    icon: MessageCircle,
  },
  {
    id: 'campaigns',
    number: '03.',
    title: 'Tailored Marketing Campaigns',
    shortLine: 'Simple 1-day Morning, Afternoon & Evening plan',
    details:
      'Get a complete 1-day promotion plan tailored to your exact item and local buyers, showing what to post in the morning, afternoon, and evening.',
    howItHelps:
      'You always know the best time to share your offer so more neighbours see it right when they are ready to buy.',
    targetSlide: 'campaign',
    actionLabel: 'Plan Campaign',
    tone: 'rose',
    iconBg: 'bg-white dark:bg-slate-800 text-rose-700 dark:text-rose-300',
    icon: Clock,
  },
  {
    id: 'customers',
    number: '04.',
    title: 'Identify Potential Customer Groups',
    shortLine: 'Know who nearby will buy today',
    details:
      'See 3 everyday local customer groups who match your item today — such as families nearby, morning walkers, students, or office goers — along with why they will love it.',
    howItHelps:
      'Helps you send your offer directly to the right neighbours and WhatsApp groups.',
    targetSlide: 'customers',
    actionLabel: 'See Buyer Groups',
    tone: 'sky',
    iconBg: 'bg-white dark:bg-slate-800 text-sky-700 dark:text-sky-300',
    icon: Users,
  },
  {
    id: 'offers',
    number: '05.',
    title: 'Recommended Offers & Discounts',
    shortLine: 'Easy combos & practical discount tips',
    details:
      'Receive one simple, practical discount or bundle idea (like "Buy 3 kg, get 2 extra free" or a ₹70 morning combo) tailored to your product.',
    howItHelps:
      'Attracts faster walk-ins and bigger orders without hurting your daily profits.',
    targetSlide: 'offers',
    actionLabel: 'Get Offer Ideas',
    tone: 'sunshine',
    iconBg: 'bg-white dark:bg-slate-800 text-amber-800 dark:text-[#FFB400]',
    icon: Tag,
  },
  {
    id: 'analytics',
    number: '06.',
    title: 'Performance Analytics & AI Tips',
    shortLine: 'Traffic-light results, reply rate & advice',
    details:
      'Track how many people saw your offer, how many messaged or visited, your reply rate percentage, and your recent promotions inside an easy traffic-light dashboard.',
    howItHelps:
      'Gemini AI reads your real campaign numbers and gives one friendly, practical tip to get even more replies next time.',
    targetSlide: 'results',
    actionLabel: 'Open My Results',
    tone: 'default',
    iconBg: 'bg-[#0F766E]/15 text-[#0F766E] dark:bg-teal-900/60 dark:text-teal-300',
    icon: BarChart3,
  },
];

export function EssentialsSlide({ shop, onNavigate }: EssentialsSlideProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const visibleItems =
    filter === 'all'
      ? ESSENTIALS
      : filter === 'ads'
      ? ESSENTIALS.filter((item) =>
          ['create', 'campaign', 'customers', 'offers'].includes(item.targetSlide)
        )
      : ESSENTIALS.filter((item) => item.targetSlide === filter);

  return (
    <div className="space-y-8">
      <PageHeader
        badge="All Your Essentials Under One Roof"
        icon={<Layers className="w-4 h-4" />}
        title="All Your Essentials Under One Roof"
        subtitle={`Everything ${shop.shopName.trim() ? shop.shopName.trim() : 'your local shop'} needs to bring in more customers — explained clearly below. Tap any button to jump right in.`}
        rightSlot={
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-[#FFF4E8] dark:bg-slate-800 border border-[#E7DED3] dark:border-slate-700 rounded-2xl"
            role="group"
            aria-label="Filter essentials by slide"
          >
            {[
              { id: 'all' as const, label: 'All (6)' },
              { id: 'shop' as const, label: 'My Shop' },
              { id: 'ads' as const, label: 'Ads & Plans' },
              { id: 'results' as const, label: 'My Results' },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-700 text-[#0F766E] dark:text-teal-300 shadow-xs'
                      : 'text-[#4B5563] dark:text-slate-300 hover:text-[#1F2937] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {visibleItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -3 }}
            >
              <Card tone={item.tone} className="p-6 sm:p-7 h-full flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-center gap-3.5">
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-2xs ${item.iconBg}`}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="font-display font-bold text-lg sm:text-xl text-[#1F2937] dark:text-white leading-snug">
                        <span className="text-[#F25C3B] mr-1.5">{item.number}</span>
                        {item.title}
                      </h2>
                      <p className="text-xs sm:text-sm font-semibold text-[#4B5563] dark:text-slate-300">
                        {item.shortLine}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-slate-900/10 dark:border-slate-700">
                    <p className="text-sm sm:text-base text-[#1F2937] dark:text-slate-200 leading-relaxed">
                      {item.details}
                    </p>
                    <p className="text-sm text-[#4B5563] dark:text-slate-400 leading-relaxed">
                      <span className="font-bold text-[#1F2937] dark:text-slate-200">Why it helps: </span>
                      {item.howItHelps}
                    </p>
                  </div>
                </div>

                <div>
                  <Button
                    variant="primary"
                    onClick={() => onNavigate(item.targetSlide)}
                    className="w-full sm:w-auto"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <Card className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-display font-bold text-lg text-[#1F2937] dark:text-white">
            Ready to try it for your shop?
          </h3>
          <p className="text-sm text-[#4B5563] dark:text-slate-300">
            100% free forever — start by setting up your shop or creating today&apos;s ad.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
          <Button variant="ghost" onClick={() => onNavigate('shop')}>
            <Store className="w-4 h-4 text-[#F25C3B]" aria-hidden="true" />
            <span>My Shop</span>
          </Button>
          <Button variant="coral" onClick={() => onNavigate('create')}>
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Create Today&apos;s Ad</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
