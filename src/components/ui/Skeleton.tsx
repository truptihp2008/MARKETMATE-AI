interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = 'h-4 w-full' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden rounded-xl bg-slate-200/80 dark:bg-slate-700/70 ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 dark:via-slate-500/30 to-transparent animate-shimmer-slide" />
    </div>
  );
}
