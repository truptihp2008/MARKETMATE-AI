import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  CheckCircle2,
  Eye,
  Lightbulb,
  MessageSquare,
  Minus,
  Plus,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import type { AiTipResponse, LanguageOption, ResultsStats, ShopProfile } from '../types';
import { Button, Card, EmptyState, PageHeader, Skeleton, useToast } from './ui';

interface MyResultsTabProps {
  shop: ShopProfile;
  language: LanguageOption;
  results: ResultsStats;
  onUpdateResults: (next: ResultsStats) => void;
  cachedTip: AiTipResponse | null;
  onTipLoaded: (tip: AiTipResponse) => void;
  onGoToCreateAd?: () => void;
}

type TrafficLevel = 'green' | 'yellow' | 'red';

function getTrafficLevel(saw: number, messaged: number): TrafficLevel {
  if (messaged >= 8 || (saw >= 25 && messaged >= 5)) return 'green';
  if (messaged >= 2 || saw >= 10) return 'yellow';
  return 'red';
}

function useCountUp(target: number, durationMs = 450): number {
  const [display, setDisplay] = useState(target);
  const prevRef = useRef(target);

  useEffect(() => {
    const start = prevRef.current;
    if (start === target) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      prevRef.current = target;
      setDisplay(target);
      return;
    }

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = Math.round(start + (target - start) * eased);
      setDisplay(val);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return display;
}

export function MyResultsTab({
  shop,
  language,
  results,
  onUpdateResults,
  cachedTip,
  onTipLoaded,
  onGoToCreateAd,
}: MyResultsTabProps) {
  const [isLoadingTip, setIsLoadingTip] = useState(false);
  const [tipError, setTipError] = useState<string | null>(null);
  const { showToast } = useToast();

  const animatedSaw = useCountUp(results.peopleSaw);
  const animatedMessaged = useCountUp(results.peopleMessaged);

  const trafficLevel = getTrafficLevel(results.peopleSaw, results.peopleMessaged);
  const replyRate =
    results.peopleSaw > 0
      ? Math.min(100, Math.round((results.peopleMessaged / results.peopleSaw) * 100))
      : 0;

  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - replyRate / 100);

  const fetchAiTip = useCallback(async () => {
    setIsLoadingTip(true);
    setTipError(null);
    try {
      const res = await fetch('/api/ai-tip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopName: shop.shopName,
          cityArea: shop.cityArea,
          category: shop.category,
          peopleSaw: results.peopleSaw,
          peopleMessaged: results.peopleMessaged,
          lastAdItem: results.lastAdItem,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not load a tip right now.');
      }
      onTipLoaded(data as AiTipResponse);
    } catch (err: unknown) {
      setTipError(err instanceof Error ? err.message : 'Could not load AI tip.');
    } finally {
      setIsLoadingTip(false);
    }
  }, [
    shop.shopName,
    shop.cityArea,
    shop.category,
    results.peopleSaw,
    results.peopleMessaged,
    results.lastAdItem,
    language,
    onTipLoaded,
  ]);

  useEffect(() => {
    if (!cachedTip) {
      void fetchAiTip();
    }
  }, [cachedTip, fetchAiTip]);

  const adjustSaw = (delta: number) => {
    onUpdateResults({
      ...results,
      peopleSaw: Math.max(0, results.peopleSaw + delta),
    });
  };

  const adjustMessaged = (delta: number) => {
    onUpdateResults({
      ...results,
      peopleMessaged: Math.max(0, results.peopleMessaged + delta),
    });
  };

  const statusConfig = {
    green: {
      title: 'Doing Great!',
      subtitle: 'Lots of local customers are seeing and messaging you.',
      tone: 'teal' as const,
      dotClass: 'bg-emerald-400',
      ringStroke: '#0F766E',
      barColor: 'bg-[#0F766E]',
      textColor: 'text-[#0F766E] dark:text-teal-300',
    },
    yellow: {
      title: 'Doing Okay — Keep Going!',
      subtitle: 'People are noticing your offer. Share once more in the evening.',
      tone: 'sunshine' as const,
      dotClass: 'bg-amber-400',
      ringStroke: '#FFB400',
      barColor: 'bg-[#FFB400]',
      textColor: 'text-amber-800 dark:text-amber-300',
    },
    red: {
      title: 'Needs a Boost Today',
      subtitle: 'Post your offer on WhatsApp Status and tap the numbers as replies come in.',
      tone: 'rose' as const,
      dotClass: 'bg-red-500',
      ringStroke: '#F25C3B',
      barColor: 'bg-[#F25C3B]',
      textColor: 'text-[#F25C3B] dark:text-orange-300',
    },
  }[trafficLevel];

  return (
    <div className="space-y-7">
      <PageHeader
        badge="Step 6 · Simple Analytics"
        icon={<BarChart3 className="w-4 h-4" />}
        title="My Results"
        subtitle="Tap the plus buttons when people see your WhatsApp Status or send you a message."
      />

      {results.adsCreated === 0 && results.peopleSaw === 0 && onGoToCreateAd && (
        <EmptyState
          title="Ready to track your first offer!"
          description="Create today's business ad first, or tap the +5 buttons below as customers view your WhatsApp Status."
          actionLabel="Create Today's Ad"
          onAction={onGoToCreateAd}
        />
      )}

      {/* Traffic-Light Status Banner with Pulsing Dot */}
      <Card tone={statusConfig.tone} className="p-6 sm:p-7">
        <section
          aria-label="Shop response status"
          className="flex flex-col sm:flex-row items-start sm:items-center gap-5"
        >
          {/* Clear 3-circle Traffic Light Visual */}
          <div
            className="flex sm:flex-col items-center gap-2.5 bg-slate-900 px-3.5 py-2.5 sm:py-3.5 sm:px-3 rounded-2xl shrink-0 shadow-md"
            aria-hidden="true"
          >
            <span
              className={`relative h-5 w-5 rounded-full transition-opacity ${
                trafficLevel === 'red' ? 'bg-red-500 opacity-100' : 'bg-red-950/70 opacity-45'
              }`}
            >
              {trafficLevel === 'red' && (
                <span className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-65" />
              )}
            </span>
            <span
              className={`relative h-5 w-5 rounded-full transition-opacity ${
                trafficLevel === 'yellow'
                  ? 'bg-amber-400 opacity-100'
                  : 'bg-amber-950/70 opacity-45'
              }`}
            >
              {trafficLevel === 'yellow' && (
                <span className="absolute inset-0 rounded-full bg-amber-300 animate-ping opacity-65" />
              )}
            </span>
            <span
              className={`relative h-5 w-5 rounded-full transition-opacity ${
                trafficLevel === 'green'
                  ? 'bg-emerald-400 opacity-100'
                  : 'bg-emerald-950/70 opacity-45'
              }`}
            >
              {trafficLevel === 'green' && (
                <span className="absolute inset-0 rounded-full bg-emerald-300 animate-ping opacity-65" />
              )}
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {trafficLevel === 'green' ? (
                <CheckCircle2 className="w-6 h-6 text-[#0F766E] dark:text-teal-300" aria-hidden="true" />
              ) : (
                <TrendingUp className="w-6 h-6 text-[#F25C3B]" aria-hidden="true" />
              )}
              <h2 className={`font-display text-xl sm:text-2xl font-bold ${statusConfig.textColor}`}>
                {statusConfig.title}
              </h2>
            </div>
            <p className="text-base text-[#4B5563] dark:text-slate-300 leading-relaxed">
              {statusConfig.subtitle}
            </p>
          </div>
        </section>
      </Card>

      {/* Big Count-Up Number Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#1F2937] dark:text-white font-semibold text-base">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F25C3B]/15 text-[#F25C3B]">
                  <Eye className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>People Saw Offer</span>
              </div>
              <p className="text-sm text-[#4B5563] dark:text-slate-400">
                WhatsApp Status views or walk-ins
              </p>
            </div>
            <span className="text-5xl font-extrabold font-display tabular-nums text-[#1F2937] dark:text-white">
              {animatedSaw}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => adjustSaw(-5)}
              aria-label="Subtract 5 from people who saw offer"
              className="min-h-[48px] rounded-[14px] bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-[#1F2937] dark:text-white font-bold text-base flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
              <span>5</span>
            </button>
            <button
              type="button"
              onClick={() => adjustSaw(5)}
              aria-label="Add 5 to people who saw offer"
              className="min-h-[48px] rounded-[14px] bg-[#FFF3EE] dark:bg-orange-950/60 hover:bg-orange-100 border border-[#FFD1C4] dark:border-orange-800 text-[#F25C3B] dark:text-orange-300 font-bold text-base flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>5</span>
            </button>
            <button
              type="button"
              onClick={() => adjustSaw(20)}
              aria-label="Add 20 to people who saw offer"
              className="min-h-[48px] rounded-[14px] bg-[#F25C3B] hover:bg-[#DC4726] text-white font-bold text-base flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>20</span>
            </button>
          </div>
        </Card>

        <Card className="p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#1F2937] dark:text-white font-semibold text-base">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F766E]/15 text-[#0F766E] dark:text-teal-300">
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>People Messaged</span>
              </div>
              <p className="text-sm text-[#4B5563] dark:text-slate-400">
                Replies, calls, or shop visits
              </p>
            </div>
            <span className="text-5xl font-extrabold font-display tabular-nums text-[#0F766E] dark:text-teal-300">
              {animatedMessaged}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => adjustMessaged(-1)}
              aria-label="Subtract 1 from people who messaged"
              className="min-h-[48px] rounded-[14px] bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-[#1F2937] dark:text-white font-bold text-base flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
              <span>1</span>
            </button>
            <button
              type="button"
              onClick={() => adjustMessaged(1)}
              aria-label="Add 1 to people who messaged"
              className="min-h-[48px] rounded-[14px] bg-[#ECFDF5] dark:bg-teal-950/60 hover:bg-teal-100 border border-[#A7F3D0] dark:border-teal-800 text-[#0F766E] dark:text-teal-300 font-bold text-base flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>1</span>
            </button>
            <button
              type="button"
              onClick={() => adjustMessaged(5)}
              aria-label="Add 5 to people who messaged"
              className="min-h-[48px] rounded-[14px] bg-[#0F766E] hover:bg-[#0D5E58] text-white font-bold text-base flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>5</span>
            </button>
          </div>
        </Card>
      </div>

      {/* Animated Donut Progress Ring + Growing Bar + Recent Campaigns */}
      <Card className="p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Animated Reply Rate Donut Ring */}
            <div className="relative h-20 w-20 shrink-0 flex items-center justify-center">
              <svg
                width="80"
                height="80"
                viewBox="0 0 80 80"
                className="-rotate-90"
                aria-label={`Reply rate ${replyRate}%`}
              >
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-700"
                  strokeWidth="8"
                />
                <motion.circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  stroke={statusConfig.ringStroke}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  initial={{ strokeDashoffset: ringCircumference }}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <span className="absolute font-display font-bold text-base tabular-nums text-[#1F2937] dark:text-white">
                {replyRate}%
              </span>
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-[#1F2937] dark:text-white">
                Simple Offer Performance
              </h2>
              <p className="text-sm text-[#4B5563] dark:text-slate-300">
                How many viewers messaged or visited your shop
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-[#4B5563] dark:text-slate-300 tabular-nums">
            <span className="font-bold text-[#1F2937] dark:text-white">{results.adsCreated}</span>
            <span>ads created</span>
            <span aria-hidden="true">·</span>
            <span className="font-bold text-[#0F766E] dark:text-teal-300">{replyRate}%</span>
            <span>reply rate</span>
          </div>
        </div>

        {/* Animated Growing Horizontal Bar */}
        <div className="w-full h-3.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{
              scaleX: Math.max(replyRate, results.peopleSaw > 0 ? 6 : 0) / 100,
            }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className={`h-full w-full origin-left rounded-full ${statusConfig.barColor}`}
          />
        </div>

        {results.history && results.history.length > 0 && (
          <div className="pt-3 border-t border-[#E7DED3] dark:border-slate-700 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#4B5563] dark:text-slate-400">
              Recent promotions
            </p>
            <ul className="divide-y divide-[#E7DED3]/70 dark:divide-slate-700/70">
              {results.history.slice(0, 3).map((entry, idx) => (
                <li
                  key={entry.id}
                  className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                      <span
                        className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${
                          idx === 0 ? statusConfig.dotClass : 'bg-emerald-400'
                        }`}
                      />
                      <span
                        className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                          idx === 0 ? statusConfig.dotClass : 'bg-emerald-500'
                        }`}
                      />
                    </span>
                    <span className="font-medium text-[#1F2937] dark:text-slate-100 truncate">
                      {entry.item}
                    </span>
                  </div>
                  <span className="text-xs text-[#4B5563] dark:text-slate-400 shrink-0 tabular-nums">
                    {entry.dateLabel}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {/* AI Tip Card with Lightbulb Glow + Skeleton Loader */}
      <Card tone="sky" className="p-6 sm:p-7 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3 text-[#1F2937] dark:text-white">
            <span
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#FFB400]/25 text-amber-600 dark:text-amber-300 shadow-[0_0_24px_rgba(255,180,0,0.45)]"
              aria-hidden="true"
            >
              <Lightbulb className="w-5 h-5" />
            </span>
            <h2 className="font-display text-xl font-bold">Friendly AI tip for next time</h2>
          </div>

          <Button
            type="button"
            variant="outline"
            isLoading={isLoadingTip}
            loadingLabel="Thinking..."
            onClick={() => {
              showToast('Refreshing AI shop tip...', 'info');
              void fetchAiTip();
            }}
            className="self-start sm:self-auto"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Get Fresh Tip</span>
          </Button>
        </div>

        {tipError ? (
          <p className="text-sm font-medium text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded-[14px] px-4 py-3">
            {tipError}
          </p>
        ) : isLoadingTip || !cachedTip ? (
          <div className="space-y-2.5 pt-1">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-1.5"
          >
            <p className="font-display text-lg font-bold text-[#1F2937] dark:text-white">
              {cachedTip.encouragement}
            </p>
            <p className="text-base text-[#4B5563] dark:text-slate-300 leading-relaxed">
              {cachedTip.tip}
            </p>
          </motion.div>
        )}
      </Card>
    </div>
  );
}

export { MyResultsTab as AnalyticsDashboard };
