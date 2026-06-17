import { QRCodeSVG } from 'qrcode.react';
import {
  Calendar,
  Clock,
  MapPin,
  UserRound,
  Ticket,
  CheckCircle2,
  CircleDashed,
  Ban,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TicketOrder } from '@/store';

interface TicketCardProps {
  order: TicketOrder;
  onClick?: () => void;
  className?: string;
  compact?: boolean;
}

const STATUS_CONFIG: Record<
  TicketOrder['status'],
  { label: string; icon: React.ReactNode; className: string; dotClass: string }
> = {
  pending: {
    label: '待支付',
    icon: <CircleDashed className="w-3.5 h-3.5" />,
    className: 'bg-ink-700/10 text-ink-700 border-ink-700/20',
    dotClass: 'bg-ink-500',
  },
  paid: {
    label: '未使用',
    icon: <Ticket className="w-3.5 h-3.5" />,
    className: 'bg-status-available/10 text-status-available border-status-available/30',
    dotClass: 'bg-status-available',
  },
  used: {
    label: '已入场',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    className: 'bg-stone-sage/10 text-stone-sage border-stone-sage/30',
    dotClass: 'bg-stone-sage',
  },
  cancelled: {
    label: '已取消',
    icon: <Ban className="w-3.5 h-3.5" />,
    className: 'bg-ink-900/10 text-ink-500 border-ink-900/20',
    dotClass: 'bg-ink-400',
  },
  refunded: {
    label: '已退款',
    icon: <Ban className="w-3.5 h-3.5" />,
    className: 'bg-status-soldout/10 text-status-soldout border-status-soldout/30',
    dotClass: 'bg-status-soldout',
  },
};

export default function TicketCard({
  order,
  onClick,
  className,
  compact = false,
}: TicketCardProps) {
  const statusConfig = STATUS_CONFIG[order.status];
  const isUsable = order.status === 'paid';

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        'group relative bg-ivory-50 overflow-hidden transition-all duration-500',
        onClick && 'cursor-pointer hover:shadow-art-hover hover:-translate-y-0.5',
        className
      )}
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-gold-500/0 via-gold-500/60 to-gold-500/0" />

      <div
        className={cn(
          'flex flex-col md:flex-row',
          compact ? 'p-4' : 'p-5 md:p-6'
        )}
      >
        <div
          className={cn(
            'relative shrink-0 flex justify-center',
            compact
              ? 'mb-4 md:mb-0 md:pr-5'
              : 'mb-5 md:mb-0 md:pr-6 md:w-52',
            !compact && 'md:border-r md:border-dashed md:border-ink-900/15'
          )}
        >
          {!compact && (
            <div className="hidden md:block absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 bg-ivory-100 border-b border-r border-dashed border-ink-900/15 rounded-full z-10" />
          )}
          {!compact && (
            <div className="hidden md:block absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 bg-ivory-100 border-t border-l border-dashed border-ink-900/15 rounded-full z-10" />
          )}

          <div className="relative">
            <div
              className={cn(
                'absolute -inset-1.5 border transition-all duration-500',
                isUsable
                  ? 'border-gold-500/20 group-hover:border-gold-500/40'
                  : 'border-ink-900/10'
              )}
            />
            <div
              className={cn(
                'bg-ivory-50 p-2.5',
                !isUsable && 'opacity-60 grayscale'
              )}
            >
              <QRCodeSVG
                value={order.qrCode || order.id}
                size={compact ? 100 : 132}
                level="M"
                fgColor="#1A1A1A"
                bgColor="#FBF9F3"
                includeMargin={false}
              />
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="min-w-0">
              <div
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 border text-[11px] font-medium mb-2',
                  statusConfig.className
                )}
              >
                <span
                  className={cn('w-1.5 h-1.5 rounded-full', statusConfig.dotClass)}
                />
                {statusConfig.icon}
                {statusConfig.label}
              </div>
              <h3
                className={cn(
                  'font-serif font-semibold text-ink-900 leading-snug line-clamp-2 group-hover:text-gold-700 transition-colors',
                  compact ? 'text-base' : 'text-lg'
                )}
              >
                {order.exhibitionTitle || '展览名称'}
              </h3>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[10px] text-ink-500 tracking-wider uppercase mb-0.5">
                票号
              </div>
              <div className="font-mono text-xs text-ink-700 tracking-wide">
                {order.orderNo}
              </div>
            </div>
          </div>

          <div
            className={cn(
              'grid gap-2 mb-4',
              compact ? 'grid-cols-2 text-xs' : 'grid-cols-2 md:grid-cols-2 text-xs'
            )}
          >
            <InfoItem icon={<Calendar className="w-3.5 h-3.5" />} label="参观日期">
              <span className="font-mono">{formatDate(order.visitDate)}</span>
            </InfoItem>
            <InfoItem icon={<Clock className="w-3.5 h-3.5" />} label="入场时段">
              {order.timeSlot}
            </InfoItem>
            <InfoItem icon={<UserRound className="w-3.5 h-3.5" />} label="观展人">
              <span className="line-clamp-1">{order.visitorName}</span>
            </InfoItem>
            <InfoItem icon={<Ticket className="w-3.5 h-3.5" />} label="数量">
              {order.quantity} 张 · {order.ticketTypeName || '普通票'}
            </InfoItem>
          </div>

          {order.exhibitionId && !compact && (
            <div className="mt-auto pt-3 border-t border-ink-900/5 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] text-ink-500">
                <MapPin className="w-3 h-3 text-gold-500" />
                <span>凭二维码入场</span>
              </div>
              <div className="text-right">
                <span className="font-serif text-lg font-semibold text-gold-600">
                  ¥{order.totalAmount}
                </span>
              </div>
            </div>
          )}

          {compact && order.totalAmount > 0 && (
            <div className="mt-auto">
              <span className="font-serif text-base font-semibold text-gold-600">
                ¥{order.totalAmount}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-gold-500/0 via-gold-500/30 to-gold-500/0" />
    </div>
  );
}

interface InfoItemProps {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}

function InfoItem({ icon, label, children }: InfoItemProps) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-gold-500 shrink-0 mt-0.5">{icon}</span>
      <div className="min-w-0">
        <div className="text-[10px] text-ink-500 mb-0.5 tracking-wide uppercase">
          {label}
        </div>
        <div className="text-ink-700">{children}</div>
      </div>
    </div>
  );
}
