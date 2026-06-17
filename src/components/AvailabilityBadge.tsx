import { cn } from '@/lib/utils';

export type AvailabilityStatus = 'available' | 'limited' | 'soldout';

interface AvailabilityBadgeProps {
  status: AvailabilityStatus;
  remaining?: number;
  total?: number;
  showCount?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

const STATUS_CONFIG: Record<
  AvailabilityStatus,
  {
    label: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    dotClass: string;
  }
> = {
  available: {
    label: '充足',
    bgClass: 'bg-status-available/10',
    textClass: 'text-status-available',
    borderClass: 'border-status-available/30',
    dotClass: 'bg-status-available',
  },
  limited: {
    label: '紧张',
    bgClass: 'bg-status-limited/10',
    textClass: 'text-status-limited',
    borderClass: 'border-status-limited/30',
    dotClass: 'bg-status-limited',
  },
  soldout: {
    label: '售罄',
    bgClass: 'bg-status-soldout/10',
    textClass: 'text-status-soldout',
    borderClass: 'border-status-soldout/30',
    dotClass: 'bg-status-soldout',
  },
};

export default function AvailabilityBadge({
  status,
  remaining,
  total,
  showCount = false,
  size = 'md',
  className,
}: AvailabilityBadgeProps) {
  const config = STATUS_CONFIG[status];

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px] gap-1',
    md: 'px-3 py-1.5 text-xs gap-1.5',
  };

  const dotSizeClasses = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium border',
        config.bgClass,
        config.textClass,
        config.borderClass,
        sizeClasses[size],
        className
      )}
    >
      <span
        className={cn(
          'rounded-full shrink-0 animate-pulse',
          config.dotClass,
          dotSizeClasses[size]
        )}
      />
      <span>{config.label}</span>
      {showCount && typeof remaining === 'number' && (
        <span className="opacity-80 font-mono">
          {typeof total === 'number' ? ` ${remaining}/${total}` : ` 剩${remaining}`}
        </span>
      )}
    </span>
  );
}

export function getAvailabilityStatus(remaining: number, total: number): AvailabilityStatus {
  if (remaining <= 0) return 'soldout';
  const ratio = remaining / total;
  if (ratio <= 0.2) return 'limited';
  return 'available';
}
