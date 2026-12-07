import { useState, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'coral' | 'sunshine' | 'outline' | 'ghost';

interface Ripple {
  id: number;
  x: number;
  y: number;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
  isSuccess?: boolean;
  loadingLabel?: string;
  successLabel?: string;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-[#0F766E] to-[#115E59] hover:from-[#0D655E] hover:to-[#0F504B] text-white shadow-[0_8px_20px_-6px_rgba(15,118,110,0.45)] focus-visible:outline-[#0F766E]',
  coral:
    'bg-gradient-to-r from-[#F25C3B] to-[#E04322] hover:from-[#E44E2D] hover:to-[#CC3819] text-white shadow-[0_8px_20px_-6px_rgba(242,92,59,0.45)] focus-visible:outline-[#F25C3B]',
  sunshine:
    'bg-gradient-to-r from-[#FFB400] to-[#F59E0B] hover:from-[#F59E0B] hover:to-[#D97706] text-slate-950 shadow-[0_8px_20px_-6px_rgba(255,180,0,0.45)] focus-visible:outline-[#FFB400]',
  outline:
    'bg-white dark:bg-slate-800 hover:bg-[#FFF4E8] dark:hover:bg-slate-700 border-2 border-[#0F766E] dark:border-teal-400 text-[#0F766E] dark:text-teal-300 focus-visible:outline-[#0F766E]',
  ghost:
    'bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 focus-visible:outline-[#0F766E]',
};

export function Button({
  variant = 'primary',
  isLoading = false,
  isSuccess = false,
  loadingLabel,
  successLabel,
  fullWidth = false,
  className = '',
  onClick,
  disabled,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled || isLoading) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 520);
    onClick?.(e);
  };

  const stateKey = isLoading ? 'loading' : isSuccess ? 'success' : 'idle';

  return (
    <motion.button
      type={type}
      whileTap={disabled || isLoading ? undefined : { scale: 0.97 }}
      onClick={handleClick}
      disabled={disabled || isLoading}
      className={`relative overflow-hidden min-h-[48px] px-5 py-3 rounded-[16px] font-display font-bold text-base inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 ${
        VARIANT_CLASSES[variant]
      } ${fullWidth ? 'w-full' : ''} ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {/* Click Ripple */}
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          aria-hidden="true"
          initial={{ scale: 0, opacity: 0.35 }}
          animate={{ scale: 6, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{ left: r.x - 16, top: r.y - 16 }}
          className="pointer-events-none absolute h-8 w-8 rounded-full bg-white/60"
        />
      ))}

      <AnimatePresence mode="wait" initial={false}>
        {stateKey === 'loading' ? (
          <motion.span
            key="loading"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.16 }}
            className="inline-flex items-center justify-center gap-2"
          >
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
            <span>{loadingLabel ?? 'Working...'}</span>
          </motion.span>
        ) : stateKey === 'success' ? (
          <motion.span
            key="success"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ type: 'spring', stiffness: 450, damping: 24 }}
            className="inline-flex items-center justify-center gap-2"
          >
            <Check className="w-5 h-5 stroke-[2.8]" aria-hidden="true" />
            <span>{successLabel ?? 'Done!'}</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="inline-flex items-center justify-center gap-2"
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
