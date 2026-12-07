import type { ReactNode } from 'react';
import { motion } from 'motion/react';

export type CardTone = 'default' | 'teal' | 'coral' | 'sunshine' | 'sky' | 'rose' | 'glass';

interface CardProps {
  tone?: CardTone;
  hoverable?: boolean;
  className?: string;
  children: ReactNode;
}

const TONE_CLASSES: Record<CardTone, string> = {
  default:
    'bg-white dark:bg-slate-800/95 border border-[#E7DED3] dark:border-slate-700',
  teal:
    'bg-[#ECFDF5] dark:bg-teal-950/45 border border-[#A7F3D0] dark:border-teal-800/70',
  coral:
    'bg-[#FFF3EE] dark:bg-orange-950/40 border border-[#FFD1C4] dark:border-orange-800/70',
  sunshine:
    'bg-[#FFFBEB] dark:bg-amber-950/40 border border-[#FDE68A] dark:border-amber-800/70',
  sky:
    'bg-[#EFF6FF] dark:bg-sky-950/40 border border-[#BFDBFE] dark:border-sky-800/70',
  rose:
    'bg-[#FFF1F2] dark:bg-rose-950/40 border border-[#FECDD3] dark:border-rose-800/70',
  glass:
    'bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-white/70 dark:border-slate-700/80',
};

export function Card({ tone = 'default', hoverable = false, className = '', children }: CardProps) {
  const baseClasses = `rounded-[20px] shadow-[0_8px_28px_-12px_rgba(31,41,55,0.12),0_2px_6px_-1px_rgba(31,41,55,0.05)] dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)] ${TONE_CLASSES[tone]} ${className}`;

  if (hoverable) {
    return (
      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className={baseClasses}
      >
        {children}
      </motion.div>
    );
  }

  return <div className={baseClasses}>{children}</div>;
}
