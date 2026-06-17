import { useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  DollarSign,
  Ticket as TicketIcon,
  Download,
  Calendar,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { api } from '@/api/client';
import type {
  Exhibition,
  StatOverview,
  TrendPoint,
  TimeSlotHeatPoint,
  RevenuePieItem,
  CityDistItem,
} from '@/api/types';
import { cn } from '@/lib/utils';

const SALES_COLORS = ['#C89A46', '#D4B05F', '#B8894E'];

interface OverviewCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  accent: string;
}

function OverviewCard({ title, value, icon, accent }: OverviewCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art transition hover:shadow-art-hover">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-500">{title}</p>
          <p className="mt-3 font-serif text-3xl font-bold text-ink-950">{value}</p>
        </div>
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl', accent)}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function StatisticsPage() {
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([]);
  const [selectedExhId, setSelectedExhId] = useState('');
  const [overview, setOverview] = useState<StatOverview | null>(null);
  const [trend30, setTrend30] = useState<TrendPoint[]>([]);
  const [heatmap, setHeatmap] = useState<TimeSlotHeatPoint[]>([]);
  const [sales, setSales] = useState<RevenuePieItem[]>([]);
  const [cities, setCities] = useState<CityDistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.exhibitions.getAll().then((list) => {
      const published = list.filter((e) => e.status !== 'ended');
      setExhibitions(published);
      if (published.length > 0) setSelectedExhId(published[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedExhId) return;
    setLoading(true);
    Promise.all([
      api.statistics.getOverview(selectedExhId),
      api.statistics.get30DayTrend(),
      api.statistics.getHeatmap(),
      api.statistics.getTicketSales(),
      api.statistics.getCityDistribution(),
    ]).then(([o, t, h, s, c]) => {
      setOverview(o);
      setTrend30(t);
      setHeatmap(h);
      setSales(s);
      setCities(c);
      setLoading(false);
    });
  }, [selectedExhId]);

  const exportCSV = () => {
    const headers = ['日期', '预约人数', '入场人数'];
    const rows = trend30.map((r) => [r.date, r.reservations, r.admissions]);
    const csv = [headers, ...rows]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const bom = '\uFEFF';
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `数据统计_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const { days, hours, heatMatrix } = useMemo(() => {
    const ds = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    const hs = ['09', '10', '11', '12', '13', '14', '15', '16', '17'];
    const matrix: number[][] = ds.map((d) => hs.map((h) => {
      const pt = heatmap.find((p) => p.day === d && p.hour === h);
      return pt?.value ?? 0;
    }));
    return { days: ds, hours: hs, heatMatrix: matrix };
  }, [heatmap]);

  const maxHeatVal = useMemo(() => {
    let m = 0;
    heatMatrix.forEach((row) => row.forEach((v) => { if (v > m) m = v; }));
    return m || 1;
  }, [heatMatrix]);

  const heatColor = (v: number) => {
    const ratio = v / maxHeatVal;
    if (ratio < 0.2) return 'bg-ivory-100 text-ink-500';
    if (ratio < 0.4) return 'bg-gold-50 text-gold-700';
    if (ratio < 0.6) return 'bg-gold-100 text-gold-800';
    if (ratio < 0.8) return 'bg-gold-200 text-gold-900';
    return 'bg-gradient-to-br from-gold-400 to-gold-600 text-ink-950';
  };

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink-950">数据统计</h1>
          <p className="mt-1 text-sm text-ink-500">全维度运营数据可视化分析</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="relative">
            <Calendar size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-500" />
            <select
              value={selectedExhId}
              onChange={(e) => setSelectedExhId(e.target.value)}
              className="appearance-none rounded-xl border border-ink-900/10 bg-white pl-11 pr-10 py-3 text-sm font-medium text-ink-800 transition focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/20 min-w-[260px]"
            >
              <option value="">全部展览</option>
              {exhibitions.map((e) => (
                <option key={e.id} value={e.id}>{e.title}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-600 px-5 py-3 text-sm font-bold text-ink-950 shadow-gold transition hover:shadow-lg"
          >
            <Download size={16} />
            导出 CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <OverviewCard
          title="总预约量"
          value={overview?.totalReservations.toLocaleString() ?? '-'}
          icon={<Calendar size={22} className="text-gold-600" />}
          accent="bg-gold-100"
        />
        <OverviewCard
          title="总入场量"
          value={overview?.totalAdmissions.toLocaleString() ?? '-'}
          icon={<UserCheck size={22} className="text-green-600" />}
          accent="bg-green-100"
        />
        <OverviewCard
          title="总收入"
          value={overview ? `¥${overview.totalRevenue.toLocaleString()}` : '-'}
          icon={<DollarSign size={22} className="text-amber-600" />}
          accent="bg-amber-100"
        />
        <OverviewCard
          title="平均票价"
          value={overview ? `¥${overview.avgTicketPrice.toFixed(1)}` : '-'}
          icon={<TicketIcon size={22} className="text-blue-600" />}
          accent="bg-blue-100"
        />
      </div>

      {loading ? (
        <div className="py-16 text-center text-ink-500">加载中...</div>
      ) : (
        <>
          <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
            <div className="mb-6">
              <h3 className="font-serif text-lg font-bold text-ink-950">30天预约 & 入场趋势</h3>
              <p className="mt-1 text-xs text-ink-500">近30天每日预约人数与实际入场人数对比</p>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend30} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradRes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C89A46" stopOpacity={0.55} />
                      <stop offset="100%" stopColor="#C89A46" stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="gradAdm" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1A1A1A" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#1A1A1A" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" opacity={0.06} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#717171' }}
                    axisLine={{ stroke: '#EBE4D1' }}
                    tickLine={false}
                    interval={3}
                  />
                  <YAxis tick={{ fontSize: 11, fill: '#717171' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: '#1A1A1A',
                      border: '1px solid rgba(200,154,70,0.3)',
                      borderRadius: '12px',
                      color: '#F3E7C8',
                      fontSize: '13px',
                    }}
                    labelStyle={{ color: '#E6CF95', fontWeight: 600, marginBottom: '4px' }}
                  />
                  <Legend wrapperStyle={{ paddingTop: '16px', fontSize: '13px' }} />
                  <Area
                    type="monotone"
                    dataKey="reservations"
                    name="预约人数"
                    stroke="#C89A46"
                    strokeWidth={2.5}
                    fill="url(#gradRes)"
                  />
                  <Area
                    type="monotone"
                    dataKey="admissions"
                    name="入场人数"
                    stroke="#1A1A1A"
                    strokeWidth={2.5}
                    fill="url(#gradAdm)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art lg:col-span-3">
              <div className="mb-6">
                <h3 className="font-serif text-lg font-bold text-ink-950">时段热力图</h3>
                <p className="mt-1 text-xs text-ink-500">一周 x 时段 入场人流分布（颜色越深人数越多）</p>
              </div>
              <div className="overflow-x-auto">
                <div className="min-w-[640px]">
                  <div className="grid grid-cols-[60px_repeat(9,1fr)] gap-1.5 mb-2">
                    <div />
                    {hours.map((h) => (
                      <div key={h} className="text-center text-[11px] font-semibold text-ink-500">
                        {h}:00
                      </div>
                    ))}
                  </div>
                  {days.map((d, di) => (
                    <div key={d} className="grid grid-cols-[60px_repeat(9,1fr)] gap-1.5 mb-1.5">
                      <div className="flex items-center text-xs font-semibold text-ink-600">{d}</div>
                      {hours.map((_, hi) => {
                        const v = heatMatrix[di][hi];
                        return (
                          <div
                            key={`${d}-${hi}`}
                            className={cn(
                              'flex aspect-square items-center justify-center rounded-md text-[10px] font-medium transition hover:scale-105',
                              heatColor(v),
                            )}
                            title={`${d} ${hours[hi]}:00 - ${v}人`}
                          >
                            {v > 30 ? v : ''}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                  <div className="mt-5 flex items-center justify-end gap-2 text-[11px] text-ink-500">
                    <span>少</span>
                    {['bg-ivory-100', 'bg-gold-50', 'bg-gold-100', 'bg-gold-200', 'bg-gradient-to-br from-gold-400 to-gold-600'].map((c, i) => (
                      <span key={i} className={cn('h-4 w-6 rounded', c)} />
                    ))}
                    <span>多</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art lg:col-span-2">
              <div className="mb-6">
                <h3 className="font-serif text-lg font-bold text-ink-950">票种销量占比</h3>
                <p className="mt-1 text-xs text-ink-500">各票种销量构成</p>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sales}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={2}
                      stroke="#fff"
                    >
                      {sales.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={SALES_COLORS[index % SALES_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [`${value.toLocaleString()} 张`, '销量']}
                      contentStyle={{
                        background: '#1A1A1A',
                        border: '1px solid rgba(200,154,70,0.3)',
                        borderRadius: '12px',
                        color: '#F3E7C8',
                        fontSize: '13px',
                      }}
                    />
                    <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ paddingTop: '8px', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
            <div className="mb-6">
              <h3 className="font-serif text-lg font-bold text-ink-950">观众来源城市 TOP10</h3>
              <p className="mt-1 text-xs text-ink-500">按预约用户归属地统计</p>
            </div>
            <div className="h-[380px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={cities}
                  layout="vertical"
                  margin={{ top: 10, right: 40, left: 10, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" opacity={0.06} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#717171' }} axisLine={false} tickLine={false} />
                  <YAxis
                    dataKey="city"
                    type="category"
                    tick={{ fontSize: 12, fill: '#525252' }}
                    axisLine={false}
                    tickLine={false}
                    width={60}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(200,154,70,0.08)' }}
                    formatter={(value: number) => [`${value.toLocaleString()} 人`, '访客数']}
                    contentStyle={{
                      background: '#1A1A1A',
                      border: '1px solid rgba(200,154,70,0.3)',
                      borderRadius: '12px',
                      color: '#F3E7C8',
                      fontSize: '13px',
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="访客数"
                    radius={[0, 8, 8, 0]}
                    barSize={22}
                  >
                    <defs>
                      <linearGradient id="cityBarGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#D4B05F" />
                        <stop offset="100%" stopColor="#8B6914" />
                      </linearGradient>
                    </defs>
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
