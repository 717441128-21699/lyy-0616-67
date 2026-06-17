import { Check, Sparkles, Headphones, Ticket as TicketIcon, Gift } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TicketType } from '@/store';

interface TicketTypeCardProps {
  ticketType: TicketType;
  selected: boolean;
  recommended?: boolean;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}

const TYPE_ICON: Record<TicketType['name'], React.ReactNode> = {
  free: <Gift className="w-5 h-5" />,
  paid: <TicketIcon className="w-5 h-5" />,
  guide: <Headphones className="w-5 h-5" />,
};

export default function TicketTypeCard({
  ticketType,
  selected,
  recommended = false,
  onClick,
  disabled = false,
  className,
}: TicketTypeCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'relative group w-full text-left p-6 bg-ivory-50 transition-all duration-500',
        'border-2',
        selected
          ? 'border-gold-500 shadow-gold'
          : 'border-ink-900/10 hover:border-gold-500/40 hover:shadow-art',
        disabled && 'opacity-50 cursor-not-allowed hover:border-ink-900/10 hover:shadow-none',
        className
      )}
    >
      {recommended && (
        <div className="absolute -top-px -right-px z-10">
          <div className="relative">
            <div className="absolute inset-0 bg-gold-500" />
            <div
              className="relative px-4 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-ivory-50 tracking-wider"
              style={{
                clipPath: 'polygon(8px 0, 100% 0, 100% 100%, 0 100%, 0 8px)',
              }}
            >
              <Sparkles className="w-3 h-3" />
              推荐
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="absolute top-4 left-4 w-6 h-6 bg-gold-500 flex items-center justify-center z-10 animate-fade-in">
          <Check className="w-4 h-4 text-ivory-50" strokeWidth={3} />
        </div>
      )}

      <div
        className={cn(
          'w-14 h-14 mb-5 flex items-center justify-center border transition-all duration-500',
          selected
            ? 'bg-gold-500 border-gold-500 text-ivory-50'
            : 'bg-ivory-100 border-ink-900/10 text-ink-700 group-hover:border-gold-500/40 group-hover:text-gold-600'
        )}
      >
        {TYPE_ICON[ticketType.name]}
      </div>

      <h3 className="font-serif text-xl font-semibold text-ink-900 mb-2">
        {ticketType.displayName}
      </h3>

      <div className="flex items-baseline gap-1.5 mb-4">
        <span
          className={cn(
            'font-serif text-3xl font-bold',
            selected ? 'text-gold-600' : 'text-ink-900'
          )}
        >
          {ticketType.price === 0 ? '免费' : `¥${ticketType.price}`}
        </span>
        {ticketType.price > 0 && (
          <span className="text-xs text-ink-500">/ 人</span>
        )}
      </div>

      {ticketType.description && (
        <p className="text-sm text-ink-600 leading-relaxed mb-5">
          {ticketType.description}
        </p>
      )}

      {ticketType.benefits?.length > 0 && (
        <ul className="space-y-2.5 pt-4 border-t border-ink-900/5">
          {ticketType.benefits.map((benefit, index) => (
            <li
              key={index}
              className="flex items-start gap-2.5 text-xs text-ink-700"
            >
              <span
                className={cn(
                  'w-4 h-4 mt-0.5 shrink-0 flex items-center justify-center border',
                  selected
                    ? 'bg-gold-500/10 border-gold-500/40 text-gold-600'
                    : 'bg-ivory-100 border-ink-900/10 text-ink-600'
                )}
              >
                <Check className="w-3 h-3" strokeWidth={3} />
              </span>
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      )}

      <div
        className={cn(
          'absolute bottom-0 left-0 right-0 h-0.5 origin-left transition-transform duration-500',
          selected
            ? 'bg-gold-500 scale-x-100'
            : 'bg-gold-500/40 scale-x-0 group-hover:scale-x-100'
        )}
      />
    </button>
  );
}
