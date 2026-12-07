import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';

interface ChipProps {
  selected?: boolean;
  onClick?: () => void;
  icon?: ReactNode;
  label: string;
  sublabel?: string;
  role?: 'radio' | 'button';
  className?: string;
}

export function Chip({
  selected = false,
  onClick,
  icon,
  label,
  sublabel,
  role = 'button',
  className = '',
}: ChipProps) {
  return (
    <motion.button
      type="button"
      role={role}
      aria-checked={role === 'radio' ? selected : undefined}
      aria-pressed={role === 'button' ? selected : undefined}
      onClick={onClick}
      animate={selected ? { scale: [1, 1.05, 1] } : { scale: 1 }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className={`relative flex flex-col items-center justify-center text-center min-h-[108px] p-4 rounded-[20px] border-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
        selected
          ? 'bg-[#FFF3EE] dark:bg-teal-950/60 border-[#F25C3B] dark:border-teal-400 text-slate-900 dark:text-white shadow-[0_8px_20px_-8px_rgba(242,92,59,0.32)]'
          : 'bg-[#FFF9F2] dark:bg-slate-900/70 border-[#E7DED3] dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-[#F25C3B]/60 dark:hover:border-teal-500/60'
      } ${className}`}
    >
      {selected && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 24 }}
          className="absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#F25C3B] dark:bg-teal-500 text-white shadow-xs"
          aria-hidden="true"
        >
          <Check className="w-3.5 h-3.5 stroke-[3]" />
        </motion.span>
      )}
      {icon && (
        <span
          className={`mb-2 flex h-12 w-12 items-center justify-center rounded-full text-2xl transition-colors ${
            selected
              ? 'bg-white dark:bg-slate-800 shadow-xs'
              : 'bg-[#FFF4E8] dark:bg-slate-800'
          }`}
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
      <span className="font-display text-sm sm:text-base font-bold leading-snug">{label}</span>
      {sublabel && (
        <span className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-1">
          {sublabel}
        </span>
      )}
    </motion.button>
  );
}
