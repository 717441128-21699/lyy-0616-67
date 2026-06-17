import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Phone,
  ChevronRight,
  ClipboardList,
  MessageSquare,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Calendar,
  Clock,
  UserRound,
  Ticket,
  CheckCircle2,
  CircleDashed,
  Ban,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTicketStore, useAuthStore, useExhibitionStore, type TicketOrder, type Exhibition, type TicketType } from '@/store';
import EmptyState from '@/components/EmptyState';
import LoadingSpinner from '@/components/LoadingSpinner';
import { get } from '@/api/client';

type TabId = 'all' | 'unused' | 'used' | 'expired';

const tabs: { id: TabId; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'unused', label: '未使用' },
  { id: 'used', label: '已使用' },
  { id: 'expired', label: '已过期或取消' },
];

function isTodayOrAfter(dateStr: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const visitDate = new Date(dateStr);
  visitDate.setHours(0, 0, 0, 0);
  return visitDate >= today;
}

function getEffectiveStatus(order: TicketOrder): TicketOrder['status'] | 'expired' {
  if (order.status === 'paid' && !isTodayOrAfter(order.visitDate)) {
    return 'expired';
  }
  return order.status;
}

interface EnrichedOrder extends TicketOrder {
  exhibitionTitle?: string;
  ticketTypeName?: string;
}

const STATUS_CONFIG: Record<
  TicketOrder['status'] | 'expired',
  { label: string; icon: React.ReactNode; className: string; dotClass: string }
> = {
  pending: {
    label: '待支付',
    icon: <CircleDashed className="w-3.5 h-3.5" />,
    className: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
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
    className: 'bg-ink-900/5 text-ink-500 border-ink-900/10',
    dotClass: 'bg-ink-400',
  },
  cancelled: {
    label: '已取消',
    icon: <Ban className="w-3.5 h-3.5" />,
    className: 'bg-status-soldout/10 text-status-soldout border-status-soldout/30',
    dotClass: 'bg-status-soldout',
  },
  refunded: {
    label: '已退款',
    icon: <Ban className="w-3.5 h-3.5" />,
    className: 'bg-status-soldout/10 text-status-soldout border-status-soldout/30',
    dotClass: 'bg-status-soldout',
  },
  expired: {
    label: '已过期',
    icon: <AlertCircle className="w-3.5 h-3.5" />,
    className: 'bg-ink-900/5 text-ink-500 border-ink-900/10',
    dotClass: 'bg-ink-400',
  },
};

function TicketCardItem({
  order,
  onClick,
  onSurveyClick,
}: {
  order: EnrichedOrder;
  onClick: () => void;
  onSurveyClick: () => void;
}) {
  const effectiveStatus = getEffectiveStatus(order);
  const statusConfig = STATUS_CONFIG[effectiveStatus];
  const isUsable = effectiveStatus === 'paid';
  const canSurvey = effectiveStatus === 'used' || effectiveStatus === 'expired';

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
  };

  return (
    <div className="card overflow-hidden animate-fade-up">
      <div
        onClick={onClick}
        className="cursor-pointer group transition-all duration-500 hover:shadow-art-hover hover:-translate-y-0.5"
      >
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-gold-500/0 via-gold-500/60 to-gold-500/0" />

        <div className="flex flex-col md:flex-row p-5 md:p-6">
          <div className="relative shrink-0 flex justify-center mb-5 md:mb-0 md:pr-6 md:w-52 md:border-r md:border-dashed md:border-ink-900/15">
            <div className="hidden md:block absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 bg-ivory-100 border-b border-r border-dashed border-ink-900/15 rounded-full z-10" />
            <div className="hidden md:block absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 bg-ivory-100 border-t border-l border-dashed border-ink-900/15 rounded-full z-10" />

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
                  size={132}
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
                    className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      statusConfig.dotClass
                    )}
                  />
                  {statusConfig.icon}
                  {statusConfig.label}
                  {isUsable && (
                    <span className="ml-1 text-[10px] opacity-80">凭此码入场</span>
                  )}
                </div>
                <h3 className="font-serif font-semibold text-lg text-ink-900 leading-snug line-clamp-2 group-hover:text-gold-700 transition-colors">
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

            <div className="grid grid-cols-2 md:grid-cols-2 gap-2 mb-4 text-xs">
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

            <div className="mt-auto pt-3 border-t border-ink-900/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {canSurvey && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSurveyClick();
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-gold-600 hover:text-gold-700 transition-colors px-3 py-1.5 border border-gold-500/30 rounded hover:border-gold-500/50 hover:bg-gold-50"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    填写观展反馈
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-semibold text-gold-600">
                  ¥{order.totalAmount}
                </span>
                <ChevronRight className="w-5 h-5 text-ink-400 group-hover:text-gold-500 group-hover:translate-x-1 transition-all shrink-0" />
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-gold-500/0 via-gold-500/30 to-gold-500/0" />
      </div>
    </div>
  );
}

function InfoItem({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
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

export default function MyTickets() {
  const navigate = useNavigate();

  const { userPhone, setPhone } = useAuthStore();
  const { orders, loading, fetchMyOrders, error } = useTicketStore();
  const { exhibitions, fetchList: fetchExhibitions } = useExhibitionStore();

  const [phoneInput, setPhoneInput] = useState('');
  const [activeTab, setActiveTab] = useState<TabId>('all');
  const [queried, setQueried] = useState(false);
  const [exhibitionCache, setExhibitionCache] = useState<Map<string, Exhibition>>(new Map());
  const [ticketTypeCache, setTicketTypeCache] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    const stored = userPhone || localStorage.getItem('user_phone');
    if (stored) {
      setPhoneInput(stored);
    }
  }, [userPhone]);

  useEffect(() => {
    if (queried && exhibitions.length === 0) {
      fetchExhibitions();
    }
  }, [queried, exhibitions.length, fetchExhibitions]);

  const enrichOrders = useCallback(
    async (orderList: TicketOrder[]): Promise<EnrichedOrder[]> => {
      const result: EnrichedOrder[] = [];
      const exhibitionsToFetch = new Set<string>();
      const ticketTypesToFetch = new Set<string>();

      for (const order of orderList) {
        if (!order.exhibitionTitle) {
          exhibitionsToFetch.add(order.exhibitionId);
        }
        if (!order.ticketTypeName) {
          ticketTypesToFetch.add(`${order.exhibitionId}:${order.ticketTypeId}`);
        }
      }

      const newExhibitionCache = new Map(exhibitionCache);
      const newTicketTypeCache = new Map(ticketTypeCache);

      for (const exhId of exhibitionsToFetch) {
        if (!newExhibitionCache.has(exhId)) {
          const local = exhibitions.find((e) => e.id === exhId);
          if (local) {
            newExhibitionCache.set(exhId, local);
          } else {
            try {
              const exh = await get<Exhibition>(`/exhibitions/${exhId}`);
              if (exh) newExhibitionCache.set(exhId, exh);
            } catch {
              // ignore
            }
          }
        }
      }

      for (const key of ticketTypesToFetch) {
        if (!newTicketTypeCache.has(key)) {
          const [exhId] = key.split(':');
          try {
            const types = await get<TicketType[]>(`/exhibitions/${exhId}/ticket-types`);
            if (types && types.length > 0) {
              for (const t of types) {
                newTicketTypeCache.set(`${t.exhibitionId}:${t.id}`, t.displayName);
              }
            }
          } catch {
            // ignore
          }
        }
      }

      if (newExhibitionCache.size !== exhibitionCache.size) {
        setExhibitionCache(newExhibitionCache);
      }
      if (newTicketTypeCache.size !== ticketTypeCache.size) {
        setTicketTypeCache(newTicketTypeCache);
      }

      for (const order of orderList) {
        result.push({
          ...order,
          exhibitionTitle:
            order.exhibitionTitle ||
            newExhibitionCache.get(order.exhibitionId)?.title,
          ticketTypeName:
            order.ticketTypeName ||
            newTicketTypeCache.get(`${order.exhibitionId}:${order.ticketTypeId}`),
        });
      }

      return result;
    },
    [exhibitionCache, ticketTypeCache, exhibitions]
  );

  const [enrichedOrders, setEnrichedOrders] = useState<EnrichedOrder[]>([]);

  useEffect(() => {
    if (orders.length > 0) {
      enrichOrders(orders).then(setEnrichedOrders);
    } else {
      setEnrichedOrders([]);
    }
  }, [orders, enrichOrders]);

  const handleQuery = useCallback(async () => {
    if (!/^1\d{10}$/.test(phoneInput)) {
      return;
    }
    setQueried(true);
    setPhone(phoneInput);
    localStorage.setItem('user_phone', phoneInput);
    await fetchMyOrders(phoneInput);
  }, [phoneInput, setPhone, fetchMyOrders]);

  useEffect(() => {
    if (userPhone && /^1\d{10}$/.test(userPhone)) {
      setPhoneInput(userPhone);
      setQueried(true);
      fetchMyOrders(userPhone);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredOrders = useMemo(() => {
    return enrichedOrders.filter((order) => {
      const effectiveStatus = getEffectiveStatus(order);
      switch (activeTab) {
        case 'all':
          return true;
        case 'unused':
          return effectiveStatus === 'paid';
        case 'used':
          return effectiveStatus === 'used';
        case 'expired':
          return (
            effectiveStatus === 'expired' ||
            effectiveStatus === 'cancelled' ||
            effectiveStatus === 'refunded'
          );
        default:
          return true;
      }
    });
  }, [enrichedOrders, activeTab]);

  const tabCounts = useMemo(() => {
    const counts: Record<TabId, number> = {
      all: enrichedOrders.length,
      unused: 0,
      used: 0,
      expired: 0,
    };
    for (const order of enrichedOrders) {
      const eff = getEffectiveStatus(order);
      if (eff === 'paid') counts.unused++;
      else if (eff === 'used') counts.used++;
      else if (eff === 'expired' || eff === 'cancelled' || eff === 'refunded') counts.expired++;
    }
    return counts;
  }, [enrichedOrders]);

  return (
    <div className="min-h-screen animate-fade-in py-12">
      <div className="container max-w-5xl">
        <div className="mb-10 animate-fade-up">
          <h1 className="text-4xl font-serif text-ink-900 mb-3">
            <span className="gold-line">我的电子票</span>
          </h1>
          <p className="text-ink-500">查询和管理您的所有展览门票</p>
        </div>

        <div className="card p-6 mb-8 animate-fade-up">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
              <input
                type="tel"
                placeholder="请输入购票时使用的手机号"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, '').slice(0, 11))}
                onKeyDown={(e) => e.key === 'Enter' && handleQuery()}
                maxLength={11}
                className="input pl-12"
              />
            </div>
            <button
              onClick={handleQuery}
              disabled={loading || !/^1\d{10}$/.test(phoneInput)}
              className="btn-gold md:px-8 justify-center disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-ivory-50/30 border-t-ivory-50 rounded-full animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              查询我的票
            </button>
          </div>
          <p className="text-xs text-ink-400 mt-4">
            提示：电子票将发送至您的手机，也可通过手机号在此查询
          </p>
          {error && (
            <p className="text-xs text-status-soldout mt-2">{error}</p>
          )}
        </div>

        {!queried ? (
          <div className="card animate-fade-up">
            <EmptyState
              type="custom"
              icon={<ClipboardList className="w-12 h-12" />}
              title="请输入购票手机号查询电子票"
              description="输入您在购票时使用的手机号，即可查看所有电子票记录"
            />
          </div>
        ) : loading ? (
          <div className="card p-16">
            <LoadingSpinner label="正在加载订单" />
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6 flex-wrap gap-4 animate-fade-up">
              <div className="flex items-center gap-1 p-1 bg-ivory-200/60 rounded-lg">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'px-5 py-2.5 rounded-md text-sm font-medium transition-all',
                      activeTab === tab.id
                        ? 'bg-ivory-50 text-ink-900 shadow-sm'
                        : 'text-ink-500 hover:text-ink-700'
                    )}
                  >
                    {tab.label}
                    <span
                      className={cn(
                        'ml-2 text-xs',
                        activeTab === tab.id ? 'text-gold-600' : 'text-ink-400'
                      )}
                    >
                      {tabCounts[tab.id]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="card animate-fade-up">
                <EmptyState
                  type="custom"
                  icon={<ClipboardList className="w-12 h-12" />}
                  title="该手机号暂无购票记录"
                  description={
                    activeTab === 'all'
                      ? '还没有使用该手机号购买过任何展览门票'
                      : `当前分类下没有找到门票记录`
                  }
                  actionLabel="浏览展览"
                  actionHref="/exhibitions"
                  actionIcon={<ChevronRight className="w-4 h-4" />}
                />
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order, i) => (
                  <div
                    key={order.id}
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <TicketCardItem
                      order={order}
                      onClick={() => navigate(`/ticket/${order.id}`)}
                      onSurveyClick={() =>
                        navigate(`/survey/${order.exhibitionId}?orderId=${order.id}`)
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
