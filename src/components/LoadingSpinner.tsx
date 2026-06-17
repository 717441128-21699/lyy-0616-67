import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  label?: string;
  fullScreen?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<LoadingSpinnerProps['size']>, string> = {
  sm: 'w-5 h-5 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-3',
  xl: 'w-16 h-16 border-3',
};

const LABEL_SIZE_CLASSES: Record<NonNullable<LoadingSpinnerProps['size']>, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-lg',
};

export default function LoadingSpinner({
  size = 'md',
  className,
  label,
  fullScreen = false,
}: LoadingSpinnerProps) {
  const content = (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-4',
        fullScreen && 'min-h-[400px] w-full',
        className
      )}
    >
      <div className="relative">
        <div
          className={cn(
            'rounded-full border-transparent border-t-gold-500 animate-spin border-r-gold-500/60',
            SIZE_CLASSES[size]
          )}
        />
        <div
          className={cn(
            'absolute inset-1 rounded-full border-transparent border-t-gold-300/60 animate-spin border-b-gold-400/30',
            size === 'sm' && 'border',
            size === 'md' && 'border',
            (size === 'lg' || size === 'xl') && 'border-2',
          )}
          style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}
        />
        <div
          className={cn(
            'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-500',
            size === 'sm' && 'w-1 h-1',
            size === 'md' && 'w-1.5 h-1.5',
            size === 'lg' && 'w-2 h-2',
            size === 'xl' && 'w-3 h-3'
          )}
        />
      </div>

      {label && (
        <div
          className={cn(
            'font-medium text-ink-700 tracking-wide',
            LABEL_SIZE_CLASSES[size]
          )}
        >
          <span className="inline-flex items-center gap-1">
            {label}
            <span className="inline-flex gap-0.5">
              <span className="w-1 h-1 rounded-full bg-gold-500 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1 h-1 rounded-full bg-gold-500 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1 h-1 rounded-full bg-gold-500 animate-bounce" style={{ animationDelay: '300ms' }} />
            </span>
          </span>
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] w-full animate-fade-in">
        {content}
      </div>
    );
  }

  return content;
}
