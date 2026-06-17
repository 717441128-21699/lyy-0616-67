import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Calendar,
  Clock,
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  X,
  Ticket,
  ArrowRight,
  Headphones,
  Info,
  User,
  Sparkles,
  Package,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useExhibitionStore, useTicketStore } from '@/store';
import type { Exhibit, TicketAvailability } from '@/store';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import AvailabilityBadge, { getAvailabilityStatus } from '@/components/AvailabilityBadge';
import ExhibitCard from '@/components/ExhibitCard';
import TicketTypeCard from '@/components/TicketTypeCard';

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function ExhibitionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { currentExhibition, exhibits, loading: exhibitionLoading, fetchDetail, fetchExhibits } = useExhibitionStore();
  const { ticketTypes, availability, loading: ticketLoading, fetchTypes, fetchAvailability } = useTicketStore();

  const [liked, setLiked] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState<Date>(() => new Date());
  const [selectedExhibit, setSelectedExhibit] = useState<Exhibit | null>(null);
  const [selectedTicketId, setSelectedTicketId] = useState<string>('');

  useEffect(() => {
    if (!id) return;
    fetchDetail(id);
    fetchExhibits(id);
    fetchTypes(id);
  }, [id, fetchDetail, fetchExhibits, fetchTypes]);

  useEffect(() => {
    if (ticketTypes.length > 0 && !selectedTicketId) {
      setSelectedTicketId(ticketTypes[0].id);
    }
  }, [ticketTypes, selectedTicketId]);

  const exhibition = currentExhibition;

  const startDateObj = useMemo(() => (exhibition ? new Date(exhibition.startDate) : null), [exhibition]);
  const endDateObj = useMemo(() => (exhibition ? new Date(exhibition.endDate) : null), [exhibition]);
  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  const minSelectableDate = useMemo(() => {
    if (!startDateObj) return today;
    return startDateObj > today ? startDateObj : today;
  }, [startDateObj, today]);

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentMonth.getFullYear(), currentMonth.getMonth());
  const firstDay = getFirstDayOfMonth(currentMonth.getFullYear(), currentMonth.getMonth());
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const monthNames = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

  const calendarDays: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

  const isDateSelectable = (day: number): boolean => {
    if (!endDateObj) return false;
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    d.setHours(0, 0, 0, 0);
    return d >= minSelectableDate && d <= endDateObj;
  };

  const isDateInExhibitionRange = (day: number): boolean => {
    if (!startDateObj || !endDateObj) return false;
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    d.setHours(0, 0, 0, 0);
    const s = new Date(startDateObj);
    s.setHours(0, 0, 0, 0);
    const e = new Date(endDateObj);
    e.setHours(0, 0, 0, 0);
    return d >= s && d <= e;
  };

  const handleDateSelect = (day: number) => {
    if (!isDateSelectable(day)) return;
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    setSelectedDate(d);
    if (id) {
      fetchAvailability(id, formatDate(d));
    }
  };

  const getDateAvailabilityInfo = (day: number) => {
    if (!isDateInExhibitionRange(day)) return { available: false, totalRemaining: 0 };
    if (!isDateSelectable(day)) return { available: false, totalRemaining: 0 };
    return { available: true, totalRemaining: -1 };
  };

  const timeSlotChartData = useMemo(() => {
    if (availability.length === 0) return [];
    const slotMap = new Map<string, { remaining: number; total: number }>();
    for (const av of availability) {
      for (const ts of av.timeSlots) {
        const existing = slotMap.get(ts.slot) || { remaining: 0, total: 0 };
        existing.remaining += ts.remaining;
        existing.total += ts.total;
        slotMap.set(ts.slot, existing);
      }
    }
    return Array.from(slotMap.entries())
      .map(([slot, data]) => ({ slot, remaining: data.remaining, total: data.total }))
      .sort((a, b) => a.slot.localeCompare(b.slot));
  }, [availability]);

  const getBarColor = (remaining: number, total: number) => {
    const status = getAvailabilityStatus(remaining, total);
    if (status === 'soldout') return '#8B3A3A';
    if (status === 'limited') return '#C67A2A';
    return '#B8894E';
  };

  const getAvailabilityForTicketType = (ticketTypeId: string): TicketAvailability | undefined => {
    return availability.find((a) => a.ticketTypeId === ticketTypeId);
  };

  const sortedTicketTypes = useMemo(() => {
    const order: Record<string, number> = { free: 0, paid: 1, guide: 2 };
    return [...ticketTypes].sort((a, b) => (order[a.name] ?? 99) - (order[b.name] ?? 99));
  }, [ticketTypes]);

  if (exhibitionLoading && !exhibition) {
    return <LoadingSpinner fullScreen size="xl" label="加载展览详情" />;
  }

  if (!exhibition) {
    return (
      <div className="min-h-screen">
        <EmptyState type="exhibitions" title="展览不存在" description="您访问的展览可能已下线或不存在。" />
      </div>
    );
  }

  return (
    <div className="min-h-screen animate-fade-in pb-32">
      <section className="relative h-[70vh] min-h-[500px] overflow-hidden">
        <img
          src={exhibition.coverImage}
          alt={exhibition.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 via-ink-950/40 to-ink-950/80" />
        <div className="absolute inset-0 flex items-end pb-16">
          <div className="container max-w-6xl">
            <div className="animate-fade-up">
              {exhibition.tags && exhibition.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-5">
                  {exhibition.tags.map((tag) => (
                    <span
                      key={tag}
                      className="tag bg-ivory-50/10 backdrop-blur-sm text-ivory-100 border-ivory-50/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-ivory-50 mb-4 leading-tight max-w-4xl">
                {exhibition.title}
              </h1>
              <div className="flex flex-wrap items-center gap-6 text-ivory-100/90">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-gold-500/30 flex items-center justify-center border border-gold-500/50">
                    <User className="w-5 h-5 text-gold-300" />
                  </div>
                  <div>
                    <p className="text-xs text-ivory-100/60">策展方</p>
                    <p className="font-medium">{exhibition.organizer}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-gold-400" />
                  <span>{exhibition.location}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container max-w-6xl -mt-10 relative z-20">
        <div className="card p-6 lg:p-8 animate-fade-up">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-gold-50 flex items-center justify-center shrink-0">
                <Calendar className="w-6 h-6 text-gold-600" />
              </div>
              <div>
                <p className="label">展览时间</p>
                <p className="text-ink-900 font-medium">
                  {exhibition.startDate} ~ {exhibition.endDate}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-gold-50 flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6 text-gold-600" />
              </div>
              <div>
                <p className="label">展览地点</p>
                <p className="text-ink-900 font-medium">{exhibition.location}</p>
                {exhibition.address && <p className="text-xs text-ink-500 mt-1">{exhibition.address}</p>}
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-gold-50 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6 text-gold-600" />
              </div>
              <div>
                <p className="label">开放时间</p>
                <p className="text-ink-900 font-medium">
                  {exhibition.openTime} - {exhibition.closeTime}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-ink-900/5">
            <button
              onClick={() => setLiked(!liked)}
              className={`btn-ghost !px-4 !py-2 ${liked ? 'text-status-soldout' : ''}`}
            >
              <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
              {liked ? '已收藏' : '收藏'}
            </button>
            <button className="btn-outline !px-4 !py-2">
              <Share2 className="w-4 h-4" />
              分享
            </button>
          </div>
        </div>
      </section>

      <section className="container max-w-6xl py-16">
        <div className="mb-10 animate-fade-up">
          <h2 className="text-3xl font-serif text-ink-900 mb-3">
            <span className="gold-line">余票看板</span>
          </h2>
          <p className="text-ink-500 text-sm">选择观展日期，查看各时段余票情况</p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 animate-fade-up">
          <div className="lg:col-span-3 card p-6 lg:p-8">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                className="w-9 h-9 flex items-center justify-center hover:bg-ink-900/5 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h3 className="font-serif text-xl text-ink-900">
                {currentMonth.getFullYear()}年 {monthNames[currentMonth.getMonth()]}
              </h3>
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                className="w-9 h-9 flex items-center justify-center hover:bg-ink-900/5 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {weekDays.map((d) => (
                <div key={d} className="text-center text-xs text-ink-500 py-2 font-medium">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, idx) => {
                if (day === null) return <div key={idx} />;
                const dateInfo = getDateAvailabilityInfo(day);
                const selectable = isDateSelectable(day);
                const inRange = isDateInExhibitionRange(day);
                const isSelected =
                  selectedDate?.getDate() === day &&
                  selectedDate?.getMonth() === currentMonth.getMonth() &&
                  selectedDate?.getFullYear() === currentMonth.getFullYear();
                return (
                  <button
                    key={idx}
                    onClick={() => handleDateSelect(day)}
                    disabled={!selectable}
                    className={`
                      aspect-square rounded-lg text-sm font-medium transition-all relative
                      ${isSelected ? 'bg-gold-500 text-ivory-50 shadow-gold' : ''}
                      ${selectable && !isSelected ? 'border-2 border-gold-500/60 text-ink-900 hover:bg-gold-50 hover:border-gold-500' : ''}
                      ${inRange && !selectable ? 'bg-ink-900/5 text-ink-400 cursor-not-allowed line-through' : ''}
                      ${!inRange ? 'text-ink-300 cursor-not-allowed' : ''}
                    `}
                  >
                    {day}
                    {selectable && !isSelected && dateInfo.totalRemaining >= 0 && (
                      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-gold-500 border-2 border-ivory-50" />
                    )}
                    {inRange && !selectable && (
                      <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-ink-400 border-2 border-ivory-50" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-6 mt-6 pt-6 border-t border-ink-900/5 text-xs">
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-gold-500/60 rounded" />
                可预约
              </span>
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 bg-gold-500 rounded shadow-gold" />
                已选择
              </span>
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 bg-ink-900/5 rounded" />
                已满员 / 已过期
              </span>
            </div>
          </div>

          <div className="lg:col-span-2 card p-6 lg:p-8">
            <h3 className="font-serif text-lg text-ink-900 mb-2">
              {selectedDate
                ? `${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日 余票`
                : '请选择日期'}
            </h3>
            <p className="text-xs text-ink-500 mb-6">各时段剩余名额</p>

            {selectedDate ? (
              ticketLoading && availability.length === 0 ? (
                <div className="h-64 flex items-center justify-center">
                  <LoadingSpinner size="md" label="加载余票" />
                </div>
              ) : timeSlotChartData.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={timeSlotChartData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#EBE4D1" horizontal={false} />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 11, fill: '#717171' }}
                      />
                      <YAxis
                        type="category"
                        dataKey="slot"
                        tick={{ fontSize: 12, fill: '#1A1A1A' }}
                        width={60}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(value: number, _name, props: { payload: { total: number } }) => [
                          `${value}/${props.payload.total}`,
                          '剩余',
                        ]}
                      />
                      <Bar dataKey="remaining" radius={[0, 6, 6, 0]} barSize={20}>
                        {timeSlotChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getBarColor(entry.remaining, entry.total)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState type="calendar" className="py-0 min-h-[200px]" />
              )
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center">
                <Calendar className="w-12 h-12 text-ink-300 mb-3" />
                <p className="text-ink-500 text-sm">
                  在左侧日历中选择日期
                  <br />
                  查看该日余票情况
                </p>
              </div>
            )}
          </div>
        </div>

        {selectedDate && sortedTicketTypes.length > 0 && (
          <div className="mt-10 animate-fade-up">
            <h3 className="font-serif text-xl text-ink-900 mb-6">
              <span className="gold-line">票种详情</span>
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              {sortedTicketTypes.map((tt) => {
                const av = getAvailabilityForTicketType(tt.id);
                const remaining = av?.remaining ?? 0;
                const totalQuota = av?.totalQuota ?? 0;
                const soldOut = av ? remaining <= 0 : false;
                const status = av ? getAvailabilityStatus(remaining, totalQuota) : 'available';
                return (
                  <div key={tt.id} className="relative">
                    <TicketTypeCard
                      ticketType={tt}
                      selected={selectedTicketId === tt.id}
                      onClick={() => !soldOut && setSelectedTicketId(tt.id)}
                      disabled={soldOut}
                    />
                    {av && (
                      <div className="mt-3 flex items-center justify-between">
                        <AvailabilityBadge status={status} remaining={remaining} total={totalQuota} showCount size="sm" />
                        <button
                          onClick={() => navigate(`/ticket-purchase/${id}?type=${tt.id}`)}
                          disabled={soldOut}
                          className={`text-xs font-medium px-4 py-1.5 transition-all ${
                            soldOut
                              ? 'bg-ink-900/10 text-ink-400 cursor-not-allowed'
                              : 'bg-gold-500 text-ivory-50 hover:shadow-gold'
                          }`}
                        >
                          {soldOut ? '售罄' : '立即购买'}
                        </button>
                      </div>
                    )}
                    {soldOut && (
                      <div className="absolute top-3 right-3 z-20">
                        <span className="inline-flex items-center px-2.5 py-1 text-[10px] font-semibold bg-status-soldout text-ivory-50 tracking-wider">
                          售罄
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <section className="container max-w-6xl py-16">
        <div className="mb-10 animate-fade-up">
          <h2 className="text-3xl font-serif text-ink-900 mb-3">
            <span className="gold-line">展品墙</span>
          </h2>
          <p className="text-ink-500 text-sm">点击展品查看详情与数字导览</p>
        </div>

        {exhibitionLoading && exhibits.length === 0 ? (
          <LoadingSpinner fullScreen size="lg" label="加载展品" />
        ) : exhibits.length > 0 ? (
          <div className="columns-waterfall animate-fade-up">
            {exhibits.map((ex, i) => (
              <div
                key={ex.id}
                className="break-inside-avoid mb-6"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <ExhibitCard exhibit={ex} onClick={() => setSelectedExhibit(ex)} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState type="exhibits" />
        )}
      </section>

      <section className="container max-w-6xl py-16">
        <div className="card p-8 animate-fade-up">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-gold-50 flex items-center justify-center">
              <Info className="w-5 h-5 text-gold-600" />
            </div>
            <h2 className="text-2xl font-serif text-ink-900">展览介绍</h2>
          </div>
          <p className="text-ink-700 leading-relaxed whitespace-pre-wrap">
            {exhibition.description}
          </p>
        </div>
      </section>

      {exhibition.virtualTourAvailable && (
        <section className="container max-w-6xl py-8 mb-8">
          <div
            onClick={() => navigate(`/virtual-tour/${id}`)}
            className="card-frame relative overflow-hidden cursor-pointer group animate-fade-up"
          >
            <div className="grid md:grid-cols-2 gap-0">
              <div className="relative h-64 md:h-auto overflow-hidden bg-ink-900">
                <img
                  src={exhibition.images?.[0] || exhibition.coverImage}
                  alt="虚拟展厅"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-ivory-50 md:block hidden" />
              </div>
              <div className="p-8 lg:p-12 flex flex-col justify-center">
                <span className="tag bg-gold-500/10 text-gold-700 border-gold-500/30 mb-4 self-start">
                  限时免费
                </span>
                <h3 className="font-serif text-3xl text-ink-900 mb-3">提前漫游虚拟展厅</h3>
                <p className="text-ink-600 mb-6 leading-relaxed">
                  360°全景沉浸体验，在家中即可漫步展厅，聆听策展人深度讲解，近距离观赏每一件艺术珍品。
                </p>
                <button className="btn-gold self-start">
                  进入虚拟展厅
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {sortedTicketTypes.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-ink-900/10 bg-ivory-50/95 backdrop-blur-lg shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.15)]">
          <div className="container max-w-6xl py-4">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
              <div className="md:hidden">
                <p className="text-xs text-ink-500 mb-2">选择票种</p>
                <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1">
                  {sortedTicketTypes.map((t) => {
                    const av = getAvailabilityForTicketType(t.id);
                    const soldOut = av ? av.remaining <= 0 : false;
                    return (
                      <button
                        key={t.id}
                        onClick={() => !soldOut && setSelectedTicketId(t.id)}
                        disabled={soldOut}
                        className={`shrink-0 px-4 py-2 text-xs font-medium rounded-lg border transition-all ${
                          selectedTicketId === t.id
                            ? 'bg-gold-500 text-ivory-50 border-gold-500'
                            : soldOut
                              ? 'bg-ink-900/5 text-ink-400 border-ink-900/10 cursor-not-allowed'
                              : 'bg-ivory-50 text-ink-700 border-ink-900/15 hover:border-gold-500'
                        }`}
                      >
                        {t.displayName} {t.price === 0 ? '免费' : `¥${t.price}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="hidden md:flex items-center gap-3 flex-1">
                {sortedTicketTypes.map((t) => {
                  const av = getAvailabilityForTicketType(t.id);
                  const soldOut = av ? av.remaining <= 0 : false;
                  return (
                    <button
                      key={t.id}
                      onClick={() => !soldOut && setSelectedTicketId(t.id)}
                      disabled={soldOut}
                      className={`p-4 rounded-lg border text-left transition-all min-w-[160px] relative ${
                        selectedTicketId === t.id
                          ? 'bg-gold-50 border-gold-500 shadow-gold'
                          : soldOut
                            ? 'bg-ink-900/5 border-ink-900/10 cursor-not-allowed opacity-60'
                            : 'bg-ivory-50 border-ink-900/10 hover:border-gold-500/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-ink-900">{t.displayName}</span>
                        {selectedTicketId === t.id && (
                          <span className="w-4 h-4 rounded-full bg-gold-500 flex items-center justify-center">
                            <X className="w-3 h-3 text-ivory-50 rotate-45" />
                          </span>
                        )}
                      </div>
                      <p className="text-lg font-serif text-gold-600 font-semibold">
                        {t.price === 0 ? '免费' : `¥${t.price}`}
                      </p>
                      <p className="text-[11px] text-ink-500 mt-1 line-clamp-1">{t.description}</p>
                      {soldOut && (
                        <span className="absolute top-2 right-2 inline-flex items-center px-1.5 py-0.5 text-[9px] font-semibold bg-status-soldout text-ivory-50">
                          售罄
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <p className="text-xs text-ink-500">票价起</p>
                  <p className="text-2xl font-serif text-gold-600 font-semibold">
                    {(() => {
                      const selected = sortedTicketTypes.find((t) => t.id === selectedTicketId);
                      if (!selected) return '-';
                      return selected.price === 0 ? '免费' : `¥${selected.price}`;
                    })()}
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/ticket-purchase/${id}?type=${selectedTicketId}`)}
                  disabled={!selectedTicketId}
                  className="btn-gold !px-8 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Ticket className="w-4 h-4" />
                  立即购票
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedExhibit && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-ink-950/80 backdrop-blur-sm animate-fade-in">
          <div className="card-frame max-w-4xl w-full max-h-[90vh] overflow-hidden animate-fade-up">
            <div className="relative">
              <button
                onClick={() => setSelectedExhibit(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-ivory-50/90 backdrop-blur flex items-center justify-center hover:bg-ivory-50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="grid md:grid-cols-2 gap-0">
                <div className="relative h-80 md:h-auto md:min-h-[500px] bg-ink-900">
                  <img
                    src={selectedExhibit.image}
                    alt={selectedExhibit.name}
                    className="w-full h-full object-contain p-8"
                  />
                </div>
                <div className="p-8 flex flex-col overflow-y-auto">
                  <h3 className="font-serif text-2xl text-ink-900 mb-2">{selectedExhibit.name}</h3>
                  <p className="text-ink-600 mb-4">
                    {selectedExhibit.artist}
                    {selectedExhibit.year && ` · ${selectedExhibit.year}`}
                  </p>
                  {selectedExhibit.artistBio && (
                    <p className="text-xs text-ink-500 italic mb-4">{selectedExhibit.artistBio}</p>
                  )}
                  <div className="grid grid-cols-2 gap-3 mb-5 text-sm">
                    {selectedExhibit.material && (
                      <div className="flex items-start gap-2">
                        <Package className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[10px] text-ink-500 uppercase tracking-wide">材质</p>
                          <p className="text-ink-700">{selectedExhibit.material}</p>
                        </div>
                      </div>
                    )}
                    {selectedExhibit.valuation && (
                      <div className="flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[10px] text-ink-500 uppercase tracking-wide">估值</p>
                          <p className="text-ink-700 font-mono">{selectedExhibit.valuation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                  {selectedExhibit.guideText && (
                    <p className="text-ink-700 leading-relaxed mb-6 whitespace-pre-wrap">
                      {selectedExhibit.guideText}
                    </p>
                  )}
                  {selectedExhibit.description && !selectedExhibit.guideText && (
                    <p className="text-ink-700 leading-relaxed mb-6 whitespace-pre-wrap">
                      {selectedExhibit.description}
                    </p>
                  )}
                  <div className="mt-auto flex flex-wrap gap-3">
                    {selectedExhibit.audioUrl && (
                      <button
                        onClick={() => {
                          setSelectedExhibit(null);
                          navigate(`/digital-guide/${id}/${selectedExhibit.id}`);
                        }}
                        className="btn-gold"
                      >
                        <Headphones className="w-4 h-4" />
                        查看数字导览
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
