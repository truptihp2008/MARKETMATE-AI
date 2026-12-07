import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  MapPin,
  Phone,
  RotateCcw,
  Sparkles,
  Store,
  User,
} from 'lucide-react';
import type { ShopCategory, ShopProfile } from '../types';
import { Button, Card, Chip, PageHeader, useToast } from './ui';

interface MyShopTabProps {
  shop: ShopProfile;
  onUpdateShop: (next: ShopProfile) => void;
  onGoToCreateAd: () => void;
}

const CATEGORIES: Array<{ id: ShopCategory; emoji: string; label: string; hint: string }> = [
  { id: 'Food / Cafe', emoji: '🍛', label: 'Food / Cafe', hint: 'Tea, snacks, tiffin, bakery' },
  { id: 'Grocery / Fruits', emoji: '🥬', label: 'Grocery / Fruits', hint: 'Kirana, vegetables, fruits' },
  { id: 'Clothing', emoji: '👕', label: 'Clothing', hint: 'Sarees, kurtis, kids wear' },
  { id: 'Salon', emoji: '💇', label: 'Salon', hint: 'Haircut, parlour, grooming' },
  { id: 'Electronics', emoji: '📱', label: 'Electronics', hint: 'Mobiles, repairs, accessories' },
  { id: 'Other', emoji: '🛍️', label: 'Other', hint: 'Hardware, gifts, flowers & more' },
];

const HOURS_PRESETS = ['8 AM – 9 PM', '9 AM – 10 PM', '10 AM – 8 PM', 'Open 24 Hours'];

const CONFETTI_PIECES = [
  { x: -110, y: -75, r: -45, color: '#0F766E' },
  { x: -75, y: -115, r: 30, color: '#F25C3B' },
  { x: -30, y: -130, r: -25, color: '#FFB400' },
  { x: 20, y: -125, r: 40, color: '#0F766E' },
  { x: 75, y: -110, r: -55, color: '#F25C3B' },
  { x: 115, y: -70, r: 65, color: '#FFB400' },
  { x: -135, y: -25, r: -80, color: '#FFB400' },
  { x: 135, y: -25, r: 80, color: '#0F766E' },
  { x: -95, y: 20, r: -35, color: '#F25C3B' },
  { x: 95, y: 20, r: 35, color: '#FFB400' },
  { x: -50, y: -85, r: 15, color: '#14B8A6' },
  { x: 50, y: -85, r: -15, color: '#FB7185' },
  { x: -15, y: -95, r: 60, color: '#34D399' },
  { x: 15, y: -95, r: -60, color: '#FBBF24' },
];

function ConfettiBurst({ burstKey }: { burstKey: number }) {
  if (burstKey === 0) return null;
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return null;

  return (
    <div
      key={burstKey}
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
    >
      {CONFETTI_PIECES.map((piece, idx) => (
        <motion.span
          key={idx}
          initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
          animate={{
            x: piece.x,
            y: piece.y,
            scale: [0.4, 1.15, 0.9],
            opacity: [1, 1, 0],
            rotate: piece.r * 3,
          }}
          transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
          style={{ backgroundColor: piece.color }}
          className="absolute block h-2.5 w-2.5 rounded-[3px]"
        />
      ))}
    </div>
  );
}

const inputClasses =
  'w-full min-h-[50px] px-4 py-2.5 text-base bg-[#FFF9F2] dark:bg-slate-900/75 border-2 border-[#E7DED3] dark:border-slate-700 rounded-[16px] text-[#1F2937] dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0F766E] dark:focus:border-teal-400 focus:bg-white dark:focus:bg-slate-900 transition-colors';

export function MyShopTab({ shop, onUpdateShop, onGoToCreateAd }: MyShopTabProps) {
  const [savedAction, setSavedAction] = useState<'stay' | 'continue' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confettiKey, setConfettiKey] = useState(0);
  const { showToast } = useToast();

  const selectedCategoryObj =
    CATEGORIES.find((c) => c.id === shop.category) ?? CATEGORIES[1];

  const handleSaveOnly = () => {
    setErrorMsg(null);
    if (!shop.shopName.trim()) {
      setErrorMsg('Please enter your Shop / Business Name to save your business account.');
      return;
    }
    setSavedAction('stay');
    setConfettiKey((k) => k + 1);
    showToast('Business Account saved! Your ads will include these details.');
    window.setTimeout(() => setSavedAction(null), 2200);
  };

  const handleSaveAndContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!shop.shopName.trim()) {
      setErrorMsg('Please enter your Shop / Business Name first.');
      return;
    }
    setSavedAction('continue');
    setConfettiKey((k) => k + 1);
    showToast('Business Account saved!');
    window.setTimeout(() => {
      setSavedAction(null);
      onGoToCreateAd();
    }, 420);
  };

  const handleReset = () => {
    setErrorMsg(null);
    onUpdateShop({
      ownerName: '',
      shopName: '',
      cityArea: '',
      phone: '',
      openHours: '',
      tagline: '',
      category: 'Grocery / Fruits',
    });
    showToast('Cleared shop details', 'info');
  };

  return (
    <form onSubmit={handleSaveAndContinue} className="space-y-7">
      <PageHeader
        badge="Step 1 · Business Profile"
        icon={<Store className="w-4 h-4" />}
        title="Your Business Account"
        subtitle="Add your owner name, shop details, contact number, and timings once. MarketMate AI uses your business account in every WhatsApp ad, social caption, and status video."
        rightSlot={
          (shop.shopName.trim() || shop.ownerName?.trim() || shop.cityArea.trim()) && (
            <Button type="button" variant="ghost" onClick={handleReset}>
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Clear Details</span>
            </Button>
          )
        }
      />

      {/* Live Business Account Card Preview */}
      {(shop.shopName.trim() || shop.ownerName?.trim() || shop.cityArea.trim()) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Card tone="teal" className="p-5 sm:p-6">
            <div
              aria-label="Business account preview"
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white dark:bg-slate-800 border border-[#A7F3D0] dark:border-teal-700 text-3xl shadow-xs"
                  aria-hidden="true"
                >
                  {selectedCategoryObj.emoji}
                </span>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display font-bold text-xl text-[#1F2937] dark:text-white">
                      {shop.shopName.trim() || 'Your Shop Name'}
                    </h2>
                    <span className="text-xs font-bold text-[#0F766E] dark:text-teal-300">
                      · Active Account
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#374151] dark:text-slate-200">
                    {shop.ownerName?.trim() && <span>Owner: {shop.ownerName.trim()}</span>}
                    {shop.cityArea.trim() && <span>📍 {shop.cityArea.trim()}</span>}
                    {shop.phone?.trim() && <span>📞 {shop.phone.trim()}</span>}
                    {shop.openHours?.trim() && <span>🕒 {shop.openHours.trim()}</span>}
                  </div>
                  {shop.tagline?.trim() && (
                    <p className="text-sm text-[#0F766E] dark:text-teal-300 font-medium pt-0.5">
                      “{shop.tagline.trim()}”
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Essential Account Fields */}
        <Card className="lg:col-span-6 p-6 sm:p-7 space-y-5">
          <h2 className="font-display text-lg font-bold text-[#1F2937] dark:text-white">
            Essential Business Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="owner-name"
                className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F25C3B]/15 text-[#F25C3B]">
                  <User className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>Your Name (Owner)</span>
              </label>
              <input
                id="owner-name"
                type="text"
                value={shop.ownerName ?? ''}
                onChange={(e) => onUpdateShop({ ...shop, ownerName: e.target.value })}
                placeholder="e.g. Ramesh Kumar"
                className={inputClasses}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="shop-phone"
                className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F766E]/15 text-[#0F766E] dark:text-teal-300">
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>WhatsApp / Phone</span>
              </label>
              <input
                id="shop-phone"
                type="tel"
                value={shop.phone ?? ''}
                onChange={(e) => onUpdateShop({ ...shop, phone: e.target.value })}
                placeholder="e.g. 98765 43210"
                className={inputClasses}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="shop-name"
              className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F25C3B]/15 text-[#F25C3B]">
                <Store className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>Shop / Business Name *</span>
            </label>
            <input
              id="shop-name"
              type="text"
              value={shop.shopName}
              onChange={(e) => onUpdateShop({ ...shop, shopName: e.target.value })}
              placeholder="e.g. Sri Lakshmi Fruits"
              className={inputClasses}
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="city-area"
              className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F766E]/15 text-[#0F766E] dark:text-teal-300">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>City / Area & Landmark</span>
            </label>
            <input
              id="city-area"
              type="text"
              value={shop.cityArea}
              onChange={(e) => onUpdateShop({ ...shop, cityArea: e.target.value })}
              placeholder="e.g. Jayanagar 4th Block, Bengaluru"
              className={inputClasses}
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="open-hours"
              className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFB400]/20 text-amber-700 dark:text-amber-300">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>Shop Timings</span>
            </label>
            <input
              id="open-hours"
              type="text"
              value={shop.openHours ?? ''}
              onChange={(e) => onUpdateShop({ ...shop, openHours: e.target.value })}
              placeholder="e.g. 8:00 AM – 9:30 PM"
              className={inputClasses}
            />
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs">
              <span className="text-[#4B5563] dark:text-slate-400">Quick pick:</span>
              {HOURS_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onUpdateShop({ ...shop, openHours: preset })}
                  className="underline decoration-[#F25C3B]/60 underline-offset-4 text-[#1F2937] dark:text-slate-200 hover:text-[#F25C3B] cursor-pointer min-h-[28px]"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="shop-tagline"
              className="flex items-center gap-2 text-sm font-semibold text-[#1F2937] dark:text-slate-100"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F766E]/15 text-[#0F766E] dark:text-teal-300">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span>What Makes Your Shop Special (Optional)</span>
            </label>
            <input
              id="shop-tagline"
              type="text"
              value={shop.tagline ?? ''}
              onChange={(e) => onUpdateShop({ ...shop, tagline: e.target.value })}
              placeholder="e.g. Fresh farm stock daily & free nearby delivery"
              className={inputClasses}
            />
          </div>
        </Card>

        {/* Right column: Bouncing category chips */}
        <Card className="lg:col-span-6 p-6 sm:p-7 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#1F2937] dark:text-white">
              Business Category
            </h2>
            <p className="text-sm text-[#4B5563] dark:text-slate-300">
              Tap one big button that matches your shop best.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5" role="radiogroup" aria-label="Shop category">
            {CATEGORIES.map((cat) => (
              <Chip
                key={cat.id}
                role="radio"
                selected={shop.category === cat.id}
                onClick={() => onUpdateShop({ ...shop, category: cat.id })}
                icon={cat.emoji}
                label={cat.label}
                sublabel={cat.hint}
              />
            ))}
          </div>
        </Card>
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="text-sm font-medium text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-[16px] px-4 py-3"
        >
          {errorMsg}
        </p>
      )}

      {/* Save Business Account & Next Step Buttons with Confetti Burst */}
      <div className="relative flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
        <div className="relative">
          <ConfettiBurst burstKey={confettiKey} />
          <Button
            type="button"
            variant="primary"
            fullWidth
            isSuccess={savedAction === 'stay'}
            successLabel="Business Account Saved!"
            onClick={handleSaveOnly}
            className="min-h-[54px] px-7"
          >
            <span>Save Business Account</span>
          </Button>
        </div>

        <Button
          type="submit"
          variant="coral"
          isSuccess={savedAction === 'continue'}
          successLabel="Saved! Opening Create Ad..."
          className="min-h-[54px] px-8"
        >
          <span>Save &amp; Make Today's Ad</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}

export { MyShopTab as BusinessProfile };
