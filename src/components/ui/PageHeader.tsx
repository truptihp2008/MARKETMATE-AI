import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: ReactNode;
  rightSlot?: ReactNode;
}

export function PageHeader({ title, subtitle, badge, icon, rightSlot }: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div className="space-y-2 max-w-2xl">
        {(badge || icon) && (
          <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0F766E] dark:text-teal-300">
            {icon && (
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F766E]/10 dark:bg-teal-400/15 text-[#0F766E] dark:text-teal-300"
                aria-hidden="true"
              >
                {icon}
              </span>
            )}
            {badge && <span>{badge}</span>}
          </div>
        )}
        <h1 className="font-display text-[24px] sm:text-[32px] leading-tight font-bold tracking-tight text-[#1F2937] dark:text-white text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm sm:text-base text-[#4B5563] dark:text-slate-300 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
      {rightSlot && <div className="shrink-0 self-start sm:self-auto">{rightSlot}</div>}
    </div>
  );
}
