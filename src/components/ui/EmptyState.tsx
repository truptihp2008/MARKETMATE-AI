import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="rounded-[20px] bg-white/90 dark:bg-slate-800/80 border border-dashed border-[#E7DED3] dark:border-slate-700 p-6 sm:p-8 text-center flex flex-col items-center gap-4">
      <motion.svg
        width="88"
        height="88"
        viewBox="0 0 88 88"
        fill="none"
        aria-hidden="true"
        animate={{ y: [-3, 3, -3] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="44" cy="44" r="40" className="fill-[#FFF4E8] dark:fill-slate-700" />
        <rect x="20" y="38" width="48" height="30" rx="6" className="fill-white dark:fill-slate-800 stroke-[#0F766E] dark:stroke-teal-400" strokeWidth="2.5" />
        <path d="M16 38L24 22H64L72 38H16Z" fill="#F25C3B" />
        <path d="M28 22L24 38M44 22V38M60 22L64 38" stroke="#FFF9F2" strokeWidth="2" strokeLinecap="round" />
        <rect x="37" y="49" width="14" height="19" rx="3" fill="#FFB400" />
        <motion.circle
          cx="69"
          cy="20"
          r="5"
          fill="#FFB400"
          animate={{ scale: [0.85, 1.2, 0.85] }}
          transition={{ duration: 2.2, repeat: Infinity }}
        />
      </motion.svg>

      <div className="space-y-1.5 max-w-md">
        <h3 className="font-display text-lg font-bold text-[#1F2937] dark:text-white">{title}</h3>
        <p className="text-sm text-[#4B5563] dark:text-slate-300 leading-relaxed">{description}</p>
      </div>

      <Button variant="primary" onClick={onAction}>
        <span>{actionLabel}</span>
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
