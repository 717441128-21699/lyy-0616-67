import { useEffect, useState, useMemo } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Ticket,
  Users,
  Crown,
  GraduationCap,
  CheckCircle2,
  Plus,
  X,
  Settings,
} from 'lucide-react';
import { api } from '@/api/client';
import type {
  Exhibition,
  TicketConfigItem,
  DailyQuota,
  TicketType,
} from '@/api/types';
import { cn } from '@/lib/utils';

const ticketTypeMeta: Record<TicketType, { label: string; icon: React.ReactNode; colorClass: string; }> = {
  adult: { label: '成人票', icon: <Ticket size={20} />, colorClass: 'from-gold-400 to-gold-600' },
  student: { label: '学生票', icon: <GraduationCap size={20} />, colorClass: 'from-blue-400 to-blue-600' },
  vip: { label: 'VIP票', icon: <Crown size={20} />, colorClass: 'from-amber-400 to-rose-500' },
};

interface TicketForm {
  name: string;
  price: string;
  description: string;
  benefits: string[];
}

const emptyForms: Record<TicketType, TicketForm> = {
  adult: { name: '成人票', price: '128', description: '全价票', benefits: [] },
  student: { name: '学生票', price: '68', description: '全日制学生', benefits: [] },
  vip: { name: 'VIP尊享票', price: '298', description: 'VIP体验', benefits: [] },
};

export default function TicketConfig() {
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([]);
  const [selectedExhId, setSelectedExhId] = useState('');
  const [ticketConfigs, setTicketConfigs] = useState<TicketConfigItem[]>([]);
  const [quotas, setQuotas] = useState<DailyQuota[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchConfig, setBatchConfig] = useState<{
    ticketType: TicketType;
    days: string;
    total: string;
    startDate: string;
  }>({
    ticketType: 'adult',
    days: '30',
    total: '200',
    startDate: new Date().toISOString().slice(0, 10),
  });
  const [benefitInputs, setBenefitInputs] = useState<Record<TicketType, string>>({
    adult: '',
    student: '',
    vip: '',
  });
  const [ticketForms, setTicketForms] = useState<Record<TicketType, TicketForm>>(emptyForms);

  useEffect(() => {
    api.exhibitions.getAll().then((list) => {
      const published = list.filter((e) => e.status !== 'ended');
      setExhibitions(published);
      if (published.length > 0) setSelectedExhId(published[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedExhId) return;
    Promise.all([
      api.tickets.getConfig(selectedExhId),
      api.tickets.getDailyQuotas(selectedExhId),
    ]).then(([configs, qs]) => {
      setTicketConfigs(configs);
      setQuotas(qs);
      if (configs.length > 0) {
        const forms = { ...emptyForms };
        configs.forEach((c) => {
          forms[c.type] = {
            name: c.name,
            price: String(c.price),
            description: c.description,
            benefits: [...c.benefits],
          };
        });
        setTicketForms(forms);
      }
      setLoading(false);
    });
  }, [selectedExhId]);

  const addBenefit = (type: TicketType) => {
    const text = benefitInputs[type].trim();
    if (!text) return;
    setTicketForms((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        benefits: [...prev[type].benefits, text],
      },
    }));
    setBenefitInputs((prev) => ({ ...prev, [type]: '' }));
  };

  const removeBenefit = (type: TicketType, idx: number) => {
    setTicketForms((prev) => ({
      ...prev,
      [type]: {
        ...prev[type],
        benefits: prev[type].benefits.filter((_, i) => i !== idx),
      },
    }));
  };

  const saveTicketConfig = async () => {
    setSaving(true);
    const items: TicketConfigItem[] = (['adult', 'student', 'vip'] as TicketType[]).map((type) => {
      const existing = ticketConfigs.find((c) => c.type === type);
      return {
        id: existing?.id ?? `tc-new-${type}`,
        exhibitionId: selectedExhId,
        type,
        name: ticketForms[type].name.trim() || ticketTypeMeta[type].label,
        price: Number(ticketForms[type].price) || 0,
        description: ticketForms[type].description.trim(),
        benefits: ticketForms[type].benefits.filter((b) => b.trim()),
      };
    });
    await api.tickets.saveConfig(items);
    setSaving(false);
    alert('票种配置已保存');
  };

  const calendarCells = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ date: Date | null; key: string }> = [];
    for (let i = 0; i < adjustedFirstDay; i++) cells.push({ date: null, key: `empty-${i}` });
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ date: new Date(year, month, d), key: `day-${d}` });
    }
    while (cells.length % 7 !== 0) cells.push({ date: null, key: `empty-end-${cells.length}` });
    return cells;
  }, [calendarMonth]);

  const handleBatchSet = async () => {
    const daysNum = Number(batchConfig.days);
    const totalNum = Number(batchConfig.total);
    if (!daysNum || daysNum <= 0 || daysNum > 180) {
      alert('请输入 1-180 之间的天数');
      return;
    }
    if (!totalNum || totalNum <= 0) {
      alert('请输入有效的名额数');
      return;
    }
    setSaving(true);
    const result = await api.tickets.batchSetQuotas(
      selectedExhId,
      batchConfig.startDate,
      daysNum,
      batchConfig.ticketType,
      totalNum,
    );
    setQuotas((prev) => {
      const remaining = prev.filter((q) =>
        !(q.ticketType === batchConfig.ticketType
          && result.some((r) => r.date === q.date)),
      );
      return [...remaining, ...result];
    });
    setSaving(false);
    setBatchModalOpen(false);
    alert(`已批量设置 ${daysNum} 天的${ticketTypeMeta[batchConfig.ticketType].label}名额`);
  };

  const weekdayLabels = ['一', '二', '三', '四', '五', '六', '日'];
  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink-950">票务配置</h1>
          <p className="mt-1 text-sm text-ink-500">配置展览票种、价格、权益及每日名额</p>
        </div>
        <div className="relative">
          <Calendar size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-500" />
          <select
            value={selectedExhId}
            onChange={(e) => setSelectedExhId(e.target.value)}
            className="appearance-none rounded-xl border border-ink-900/10 bg-white pl-11 pr-10 py-3 text-sm font-medium text-ink-800 transition focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/20 min-w-[280px]"
          >
            {exhibitions.map((e) => (
              <option key={e.id} value={e.id}>{e.title}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {(['adult', 'student', 'vip'] as TicketType[]).map((type) => {
          const meta = ticketTypeMeta[type];
          const form = ticketForms[type];
          const todayQuota = quotas.find((q) => q.date === todayStr && q.ticketType === type);
          const progress = todayQuota ? (todayQuota.reserved / todayQuota.total) * 100 : 0;

          return (
            <div
              key={type}
              className="overflow-hidden rounded-2xl border border-ink-900/10 bg-white shadow-art transition hover:shadow-art-hover"
            >
              <div className={cn('flex items-center gap-3 bg-gradient-to-r px-6 py-5 text-white', meta.colorClass)}>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur">
                  {meta.icon}
                </div>
                <div className="flex-1">
                  <div className="text-xs uppercase tracking-wider opacity-80">{meta.label}</div>
                  <div className="font-serif text-2xl font-bold">¥{form.price || 0}</div>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-500">票种名称</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setTicketForms((prev) => ({ ...prev, [type]: { ...prev[type], name: e.target.value } }))}
                    className="w-full rounded-lg border border-ink-900/10 bg-ivory-50 px-3 py-2 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-500">价格（元）</label>
                  <input
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => setTicketForms((prev) => ({ ...prev, [type]: { ...prev[type], price: e.target.value } }))}
                    className="w-full rounded-lg border border-ink-900/10 bg-ivory-50 px-3 py-2 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-500">简短描述</label>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) => setTicketForms((prev) => ({ ...prev, [type]: { ...prev[type], description: e.target.value } }))}
                    className="w-full rounded-lg border border-ink-900/10 bg-ivory-50 px-3 py-2 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-500">包含权益</label>
                  <div className="space-y-2">
                    {form.benefits.map((b, idx) => (
                      <div key={idx} className="flex items-center gap-2 rounded-lg bg-gold-50 px-3 py-2 text-sm text-ink-800 border border-gold-100">
                        <CheckCircle2 size={14} className="shrink-0 text-gold-600" />
                        <span className="flex-1 text-xs">{b}</span>
                        <button type="button" onClick={() => removeBenefit(type, idx)} className="text-ink-400 hover:text-rose-600">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={benefitInputs[type]}
                        onChange={(e) => setBenefitInputs((prev) => ({ ...prev, [type]: e.target.value }))}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addBenefit(type))}
                        placeholder="输入权益内容..."
                        className="flex-1 rounded-lg border border-dashed border-ink-300 bg-white px-3 py-2 text-sm transition focus:border-gold-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => addBenefit(type)}
                        className="inline-flex items-center gap-1 rounded-lg bg-ink-800 px-3 py-2 text-xs font-medium text-ivory-50 transition hover:bg-ink-700"
                      >
                        <Plus size={14} />
                        添加
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-ivory-100/60 p-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink-600 flex items-center gap-1">
                      <Users size={13} />
                      今日名额进度
                    </span>
                    <span className="font-bold text-ink-700">
                      {todayQuota?.reserved ?? 0} / {todayQuota?.total ?? 0}
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-white">
                    <div
                      className={cn('h-full rounded-full transition-all duration-500',
                        progress > 90 ? 'bg-status-soldout'
                          : progress > 60 ? 'bg-status-limited'
                            : 'bg-status-available')}
                      style={{ width: `${Math.min(100, progress)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={saveTicketConfig}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-600 px-6 py-3 text-sm font-bold text-ink-950 shadow-gold transition hover:shadow-lg disabled:opacity-60"
        >
          <Settings size={16} />
          {saving ? '保存中...' : '保存票种配置'}
        </button>
      </div>

      <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-serif text-xl font-bold text-ink-950">每日名额配置</h3>
            <p className="mt-1 text-sm text-ink-500">日历视图查看和设置各票种每日可用名额</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-xl border border-ink-900/10 p-1">
              {(['adult', 'student', 'vip'] as TicketType[]).map((t) => (
                <span
                  key={t}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-ink-600"
                >
                  {ticketTypeMeta[t].label}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setBatchModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-ink-800 px-5 py-2.5 text-sm font-medium text-ivory-50 transition hover:bg-ink-700"
            >
              <Plus size={16} />
              批量设置
            </button>
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const m = calendarMonth.month - 1;
                if (m < 0) {
                  setCalendarMonth({ year: calendarMonth.year - 1, month: 11 });
                } else {
                  setCalendarMonth({ ...calendarMonth, month: m });
                }
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-ink-100 text-ink-600"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="font-serif text-lg font-bold text-ink-900 min-w-[140px] text-center">
              {calendarMonth.year} 年 {calendarMonth.month + 1} 月
            </div>
            <button
              type="button"
              onClick={() => {
                const m = calendarMonth.month + 1;
                if (m > 11) {
                  setCalendarMonth({ year: calendarMonth.year + 1, month: 0 });
                } else {
                  setCalendarMonth({ ...calendarMonth, month: m });
                }
              }}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-ink-100 text-ink-600"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="mb-2 grid grid-cols-7 gap-1">
          {weekdayLabels.map((d) => (
            <div key={d} className="py-2 text-center text-xs font-semibold uppercase tracking-wider text-ink-500">
              周{d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {loading ? (
            <div className="col-span-7 py-12 text-center text-ink-500">加载中...</div>
          ) : calendarCells.map(({ date, key }) => {
            if (!date) {
              return <div key={key} className="aspect-[4/5]" />;
            }
            const dateStr = date.toISOString().slice(0, 10);
            const dayQuotas = quotas.filter((q) => q.date === dateStr);
            const isToday = dateStr === todayStr;
            const isPast = date < new Date(todayStr);

            return (
              <div
                key={key}
                className={cn(
                  'relative aspect-[4/5] rounded-xl border p-2 transition-all',
                  isPast ? 'bg-ivory-50/40 border-ink-100 opacity-50'
                    : isToday ? 'border-gold-400 bg-gold-50/50 ring-2 ring-gold-200'
                      : 'border-ink-100 bg-white hover:border-gold-300 hover:shadow-sm',
                )}
              >
                <div className={cn(
                  'text-xs font-semibold',
                  isToday ? 'text-gold-700' : 'text-ink-600',
                )}>
                  {date.getDate()}
                </div>
                <div className="mt-1 space-y-1">
                  {(['adult', 'student', 'vip'] as TicketType[]).map((t) => {
                    const q = dayQuotas.find((x) => x.ticketType === t);
                    const rate = q ? q.reserved / Math.max(1, q.total) : 0;
                    return (
                      <div key={t} className="flex items-center gap-1 text-[10px]">
                        <span className={cn(
                          'h-1.5 w-1.5 rounded-full shrink-0',
                          t === 'adult' ? 'bg-gold-500'
                            : t === 'student' ? 'bg-blue-500'
                              : 'bg-rose-500',
                        )} />
                        <span className="text-ink-500 truncate flex-1">
                          {q ? `${q.reserved}/${q.total}` : '-'}
                        </span>
                        {q && (
                          <span className={cn(
                            'font-medium',
                            rate > 0.9 ? 'text-status-soldout'
                              : rate > 0.6 ? 'text-status-limited'
                                : 'text-status-available',
                          )}>
                            {Math.round(rate * 100)}%
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {batchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/60 backdrop-blur-sm animate-fade-in" onClick={() => setBatchModalOpen(false)}>
          <div
            className="relative w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setBatchModalOpen(false)}
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl transition hover:bg-ink-100 text-ink-500"
            >
              <X size={18} />
            </button>

            <div className="mb-6">
              <h3 className="font-serif text-xl font-bold text-ink-950">批量设置名额</h3>
              <p className="mt-1 text-sm text-ink-500">快速设置未来多天的票种名额</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-ink-700">票种类型</label>
                <select
                  value={batchConfig.ticketType}
                  onChange={(e) => setBatchConfig({ ...batchConfig, ticketType: e.target.value as TicketType })}
                  className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                >
                  {(['adult', 'student', 'vip'] as TicketType[]).map((t) => (
                    <option key={t} value={t}>{ticketTypeMeta[t].label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-ink-700">开始日期</label>
                <input
                  type="date"
                  value={batchConfig.startDate}
                  onChange={(e) => setBatchConfig({ ...batchConfig, startDate: e.target.value })}
                  className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-ink-700">连续天数</label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  value={batchConfig.days}
                  onChange={(e) => setBatchConfig({ ...batchConfig, days: e.target.value })}
                  className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-ink-700">每日名额总数</label>
                <input
                  type="number"
                  min="1"
                  value={batchConfig.total}
                  onChange={(e) => setBatchConfig({ ...batchConfig, total: e.target.value })}
                  className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setBatchModalOpen(false)}
                className="flex-1 rounded-xl border border-ink-900/10 px-6 py-3 text-sm font-medium text-ink-700 transition hover:bg-ink-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleBatchSet}
                disabled={saving}
                className="flex-1 rounded-xl bg-gradient-to-r from-gold-400 to-gold-600 px-6 py-3 text-sm font-bold text-ink-950 shadow-gold transition hover:shadow-lg disabled:opacity-60"
              >
                {saving ? '设置中...' : '确认设置'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
