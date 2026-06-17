import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Users,
  DollarSign,
  UserCheck,
  TrendingUp,
  TrendingDown,
  Trophy,
} from 'lucide-react';
import {
  LineChart,
  Line,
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
import type { DashboardStats, TrendPoint, RevenuePieItem, TimeSlotPoint, HotExhibition } from '@/api/types';
import { cn } from '@/lib/utils';

const COLORS = ['#C89A46', '#D4B05F', '#B8894E', '#E6CF95', '#8B6914'];

interface StatCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ReactNode;
  color: 'gold' | 'ink' | 'emerald' | 'rose';
}

function StatCard({ title, value, change, icon, color }: StatCardProps) {
  const colorMap = {
    gold: 'from-gold-100 to-gold-50 text-gold-700 border-gold-200',
    ink: 'from-ink-100 to-ivory-50 text-ink-700 border-ink-200',
    emerald: 'from-green-50 to-emerald-50 text-green-700 border-green-200',
    rose: 'from-rose-50 to-pink-50 text-rose-700 border-rose-200',
  };

  const iconBgMap = {
    gold: 'bg-gradient-to-br from-gold-400 to-gold-600 text-white shadow-gold',
    ink: 'bg-gradient-to-br from-ink-700 to-ink-900 text-gold-300',
    emerald: 'bg-gradient-to-br from-green-500 to-emerald-600 text-white',
    rose: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white',
  };

  return (
    <div className={cn(
      'relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 shadow-art transition hover:shadow-art-hover',
      colorMap[color],
    )}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium opacity-80">{title}</p>
          <p className="mt-3 font-serif text-3xl font-bold text-ink-900">{value}</p>
          <div className={cn(
            'mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold',
            change >= 0 ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700',
          )}>
            {change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {change >= 0 ? '+' : ''}{change.toFixed(1)}%
            <span className="font-normal opacity-70">同比</span>
          </div>
        </div>
        <div className={cn('flex h-14 w-14 items-center justify-center rounded-xl', iconBgMap[color])}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trend, setTrend] = useState<TrendPoint[]>([]);
  const [revenue, setRevenue] = useState<RevenuePieItem[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlotPoint[]>([]);
  const [hotExhibitions, setHotExhibitions] = useState<HotExhibition[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.dashboard.getStats(),
      api.dashboard.get7DayTrend(),
      api.dashboard.getRevenueByType(),
      api.dashboard.getTodayTimeSlots(),
      api.dashboard.getHotExhibitions(),
    ]).then(([s, t, r, ts, h]) => {
      setStats(s);
      setTrend(t);
      setRevenue(r);
      setTimeSlots(ts);
      setHotExhibitions(h);
      setLoading(false);
    });
  }, []);

  const formatCurrency = (v: number) => `¥${v.toLocaleString('zh-CN')}`;

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-ink-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <h1 className="font-serif text-3xl font-bold text-ink-950">仪表板概览</h1>
        <p className="mt-1 text-sm text-ink-500">查看今日运营数据与展览表现</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="今日预约人数"
          value={stats?.todayReservations.toLocaleString() ?? '0'}
          change={stats?.todayReservationsChange ?? 0}
          icon={<CalendarDays size={24} />}
          color="gold"
        />
        <StatCard
          title="今日入场人数"
          value={stats?.todayAdmissions.toLocaleString() ?? '0'}
          change={stats?.todayAdmissionsChange ?? 0}
          icon={<UserCheck size={24} />}
          color="emerald"
        />
        <StatCard
          title="本月累计收入"
          value={formatCurrency(stats?.monthRevenue ?? 0)}
          change={stats?.monthRevenueChange ?? 0}
          icon={<DollarSign size={24} />}
          color="ink"
        />
        <StatCard
          title="本月总访客"
          value={stats?.monthVisitors.toLocaleString() ?? '0'}
          change={stats?.monthVisitorsChange ?? 0}
          icon={<Users size={24} />}
          color="rose"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art lg:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-serif text-lg font-bold text-ink-950">7天预约 vs 入场趋势</h3>
              <p className="mt-1 text-xs text-ink-500">最近一周预约与实际入场数据对比</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" opacity={0.08} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#525252' }} axisLine={{ stroke: '#EBE4D1' }} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#525252' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: '#1A1A1A',
                    border: '1px solid rgba(200,154,70,0.3)',
                    borderRadius: '12px',
                    color: '#F3E7C8',
                    fontSize: '13px',
                  }}
                  labelStyle={{ color: '#E6CF95', fontWeight: 600, marginBottom: '4px' }}
                  itemStyle={{ padding: '2px 0' }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ paddingTop: '16px', fontSize: '13px' }}
                />
                <Line
                  type="monotone"
                  dataKey="reservations"
                  name="预约人数"
                  stroke="#C89A46"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#C89A46', stroke: '#fff', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="admissions"
                  name="入场人数"
                  stroke="#1A1A1A"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#1A1A1A', stroke: '#fff', strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
          <div className="mb-6">
            <h3 className="font-serif text-lg font-bold text-ink-950">各票种收入占比</h3>
            <p className="mt-1 text-xs text-ink-500">本月各票种销售收入分布</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={revenue}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {revenue.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    background: '#1A1A1A',
                    border: '1px solid rgba(200,154,70,0.3)',
                    borderRadius: '12px',
                    color: '#F3E7C8',
                    fontSize: '13px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
          <div className="mb-6">
            <h3 className="font-serif text-lg font-bold text-ink-950">今日各时段预约</h3>
            <p className="mt-1 text-xs text-ink-500">今日分时段预约人数分布</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeSlots} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" opacity={0.08} vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 12, fill: '#525252' }} axisLine={{ stroke: '#EBE4D1' }} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#525252' }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(200,154,70,0.08)' }}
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
                  name="预约人数"
                  fill="url(#barGradient)"
                  radius={[6, 6, 0, 0]}
                  barSize={32}
                />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D4B05F" />
                    <stop offset="100%" stopColor="#8B6914" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
          <div className="mb-6 flex items-center gap-2">
            <Trophy size={20} className="text-gold-500" />
            <div>
              <h3 className="font-serif text-lg font-bold text-ink-950">热门展览 Top5</h3>
              <p className="mt-1 text-xs text-ink-500">按访客量排名的热门展览</p>
            </div>
          </div>
          <div className="space-y-4">
            {hotExhibitions.map((exh) => (
              <div
                key={exh.rank}
                className="group flex items-center gap-4 rounded-xl p-3 transition hover:bg-gold-50/50"
              >
                <div className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-serif font-bold text-lg',
                  exh.rank === 1 ? 'bg-gradient-to-br from-yellow-300 to-yellow-500 text-yellow-950 shadow-md'
                    : exh.rank === 2 ? 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-800'
                      : exh.rank === 3 ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-amber-950'
                        : 'bg-ivory-100 text-ink-600',
                )}>
                  {exh.rank}
                </div>
                <img
                  src={exh.coverImage}
                  alt={exh.title}
                  className="h-14 w-14 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink-900 group-hover:text-gold-700 transition-colors">
                    {exh.title}
                  </p>
                  <div className="mt-1 flex items-center gap-4 text-xs text-ink-500">
                    <span className="flex items-center gap-1">
                      <Users size={12} />
                      {exh.visitors.toLocaleString()} 访客
                    </span>
                    <span className="text-gold-600 font-medium">
                      {formatCurrency(exh.revenue)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
