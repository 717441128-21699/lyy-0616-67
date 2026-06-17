import { useEffect, useState } from 'react';
import {
  QrCode,
  Search,
  Download,
  Filter,
  CheckCircle2,
  XCircle,
  Ticket as TicketIcon,
  User,
  Calendar as CalendarIcon,
  Clock,
  AlertCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { api } from '@/api/client';
import type { VerificationRecord, OrderInfo } from '@/api/types';
import { cn } from '@/lib/utils';

type TabType = 'scan' | 'records';

interface VerifyResult {
  success: boolean;
  message: string;
  order?: OrderInfo;
}

export default function VerificationPage() {
  const [tab, setTab] = useState<TabType>('scan');
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null);
  const [records, setRecords] = useState<VerificationRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<VerificationRecord[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'success' | 'failed'>('all');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecords();
  }, []);

  useEffect(() => {
    let list = [...records];
    if (filterStatus !== 'all') {
      list = list.filter((r) => r.status === filterStatus);
    }
    if (searchText.trim()) {
      const s = searchText.trim().toLowerCase();
      list = list.filter((r) =>
        r.orderNo.toLowerCase().includes(s)
        || r.visitor.toLowerCase().includes(s)
        || r.ticketType.toLowerCase().includes(s),
      );
    }
    setFilteredRecords(list);
  }, [records, filterStatus, searchText]);

  const loadRecords = async () => {
    const data = await api.verification.getRecords();
    setRecords(data);
    setFilteredRecords(data);
    setLoading(false);
  };

  const handleVerify = async () => {
    const trimCode = code.trim();
    if (!trimCode) return;
    setVerifying(true);
    setVerifyResult(null);
    try {
      const result = await api.verification.verify(trimCode);
      setVerifyResult(result);
    } finally {
      setVerifying(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleVerify();
  };

  const exportCSV = () => {
    const headers = ['时间', '订单号', '观众姓名', '票种', '状态', '失败原因'];
    const rows = filteredRecords.map((r) => [
      new Date(r.time).toLocaleString('zh-CN'),
      r.orderNo,
      r.visitor,
      r.ticketType,
      r.status === 'success' ? '成功' : '失败',
      r.reason ?? '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const bom = '\uFEFF';
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `核验记录_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const quickCodes = ['ORD20260617001', 'ORD20260617002', 'ORD20260617003'];

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink-950">核验管理</h1>
          <p className="mt-1 text-sm text-ink-500">扫码核验入场门票，查询核验历史记录</p>
        </div>
      </div>

      <div className="inline-flex rounded-2xl border border-ink-900/10 bg-white p-1.5 shadow-sm">
        {([
          { key: 'scan' as TabType, label: '扫码核验', icon: <QrCode size={16} /> },
          { key: 'records' as TabType, label: '核验记录', icon: <Search size={16} /> },
        ]).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all duration-200',
              tab === item.key
                ? 'bg-gradient-to-r from-gold-400 to-gold-500 text-ink-950 shadow-gold'
                : 'text-ink-600 hover:bg-ivory-50',
            )}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'scan' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="rounded-3xl border border-ink-900/10 bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 p-8 text-white shadow-art lg:col-span-3">
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-gold-400 to-gold-600 shadow-gold">
                <QrCode size={40} className="text-ink-950" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-gold-200">扫码核验</h3>
              <p className="mt-1 text-sm text-gold-500/70">输入订单号或二维码内容进行核验</p>
            </div>

            <div className="relative mb-4">
              <Search size={20} className="absolute left-5 top-1/2 -translate-y-1/2 text-gold-500/60" />
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="请输入订单号或扫描二维码（例：ORD20260617001）"
                className={cn(
                  'w-full rounded-2xl border-2 bg-ink-800/80 py-4 pl-14 pr-14 text-lg placeholder-gold-500/40 backdrop-blur',
                  'transition focus:outline-none focus:ring-4 focus:ring-gold-400/20',
                  verifyResult?.success === true
                    ? 'border-green-500/50 text-green-200'
                    : verifyResult?.success === false
                      ? 'border-rose-500/50 text-rose-200'
                      : 'border-gold-500/20 text-gold-100 focus:border-gold-400',
                )}
              />
              {code && (
                <button
                  type="button"
                  onClick={() => { setCode(''); setVerifyResult(null); }}
                  className="absolute right-5 top-1/2 -translate-y-1/2 text-gold-500/60 hover:text-gold-300"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleVerify}
              disabled={!code.trim() || verifying}
              className={cn(
                'group relative w-full overflow-hidden rounded-2xl py-4 text-lg font-bold transition-all duration-300',
                'bg-gradient-to-r from-gold-400 via-gold-500 to-gold-400 bg-[length:200%_100%] text-ink-950',
                'hover:bg-[position:100%_0] shadow-gold hover:shadow-lg',
                'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[position:0%_0]',
              )}
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {verifying ? (
                  <>
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
                      <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    </svg>
                    核验中...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    立即核验
                  </>
                )}
              </span>
            </button>

            <div className="mt-6">
              <p className="mb-3 text-center text-xs text-gold-500/50">快速测试（点击填入）：</p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {quickCodes.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => { setCode(c); setVerifyResult(null); }}
                    className="rounded-xl border border-gold-500/20 bg-ink-800/50 px-3 py-1.5 text-xs text-gold-400 transition hover:border-gold-400/50 hover:bg-gold-500/10"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art lg:col-span-2">
            {!verifyResult ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-ivory-100 text-ink-400">
                  <TicketIcon size={28} />
                </div>
                <p className="font-medium text-ink-700">等待核验</p>
                <p className="mt-1 text-sm text-ink-500">输入订单号或扫码后显示结果</p>
              </div>
            ) : (
              <div className={cn(
                'h-full rounded-2xl border p-6',
                verifyResult.success
                  ? 'border-green-200 bg-gradient-to-br from-green-50 to-emerald-50'
                  : 'border-rose-200 bg-gradient-to-br from-rose-50 to-pink-50',
              )}>
                <div className={cn(
                  'mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full shadow-lg',
                  verifyResult.success
                    ? 'bg-gradient-to-br from-green-400 to-emerald-600'
                    : 'bg-gradient-to-br from-rose-400 to-red-600',
                )}>
                  {verifyResult.success ? (
                    <CheckCircle2 size={44} className="text-white" />
                  ) : (
                    <XCircle size={44} className="text-white" />
                  )}
                </div>

                <div className="mb-6 text-center">
                  <h4 className={cn(
                    'font-serif text-xl font-bold',
                    verifyResult.success ? 'text-green-800' : 'text-rose-800',
                  )}>
                    {verifyResult.success ? '核验通过' : '核验失败'}
                  </h4>
                  <p className={cn(
                    'mt-1 text-sm',
                    verifyResult.success ? 'text-green-700' : 'text-rose-700',
                  )}>
                    {verifyResult.message}
                  </p>
                </div>

                {verifyResult.order && (
                  <div className="space-y-3 rounded-xl bg-white/70 p-4 backdrop-blur">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-100 text-ink-600">
                        <TicketIcon size={14} />
                      </div>
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-ink-500">订单号</div>
                        <div className="font-mono text-sm font-semibold text-ink-900">{verifyResult.order.orderNo}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-100 text-gold-700">
                        <User size={14} />
                      </div>
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-ink-500">观众</div>
                        <div className="text-sm font-medium text-ink-900">{verifyResult.order.visitor}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
                        <TicketIcon size={14} />
                      </div>
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-ink-500">票种</div>
                        <div className="text-sm font-medium text-ink-900">{verifyResult.order.ticketType}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                        <CalendarIcon size={14} />
                      </div>
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-ink-500">展览 / 日期</div>
                        <div className="text-sm font-medium text-ink-900">{verifyResult.order.exhibition} · {verifyResult.order.date}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-1">
              <div className="relative w-full sm:max-w-xs">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜索订单号/姓名/票种"
                  className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 py-2.5 pl-10 pr-4 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                />
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-ink-900/10 bg-white p-1">
                {[
                  { key: 'all' as const, label: '全部' },
                  { key: 'success' as const, label: '成功' },
                  { key: 'failed' as const, label: '失败' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setFilterStatus(opt.key)}
                    className={cn(
                      'rounded-lg px-3.5 py-1.5 text-xs font-medium transition',
                      filterStatus === opt.key
                        ? 'bg-gold-100 text-gold-800 border border-gold-200'
                        : 'text-ink-600 hover:bg-ivory-50',
                    )}
                  >
                    <span className="flex items-center gap-1.5">
                      <Filter size={12} />
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={exportCSV}
              disabled={filteredRecords.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-ink-800 px-5 py-2.5 text-sm font-medium text-ivory-50 transition hover:bg-ink-700 disabled:opacity-50"
            >
              <Download size={16} />
              导出 CSV
            </button>
          </div>

          {loading ? (
            <div className="py-12 text-center text-ink-500">加载中...</div>
          ) : filteredRecords.length === 0 ? (
            <div className="py-16 text-center">
              <AlertCircle size={40} className="mx-auto mb-3 text-ink-300" />
              <p className="text-ink-500">暂无核验记录</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                <thead>
                  <tr className="border-b border-ink-900/10 text-left text-xs font-semibold uppercase tracking-wider text-ink-500">
                    <th className="py-4 pl-2 pr-4 font-medium"><span className="inline-flex items-center gap-1"><Clock size={12} /> 时间</span></th>
                    <th className="py-4 px-4 font-medium">订单号</th>
                    <th className="py-4 px-4 font-medium">观众</th>
                    <th className="py-4 px-4 font-medium">票种</th>
                    <th className="py-4 px-4 font-medium">状态</th>
                    <th className="py-4 px-4 font-medium">备注</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/5">
                  {filteredRecords.map((r) => (
                    <tr key={r.id} className="transition hover:bg-gold-50/30">
                      <td className="py-4 pl-2 pr-4">
                        <div className="text-sm font-medium text-ink-800">
                          {new Date(r.time).toLocaleDateString('zh-CN')}
                        </div>
                        <div className="text-xs text-ink-500">
                          {new Date(r.time).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <code className="rounded-md bg-ivory-100 px-2 py-1 font-mono text-xs text-ink-700">
                          {r.orderNo}
                        </code>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-100 text-gold-700 text-xs font-semibold">
                            {r.visitor.slice(0, 1)}
                          </div>
                          <span className="text-sm text-ink-800">{r.visitor}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center rounded-full bg-ivory-100 px-3 py-1 text-xs font-medium text-ink-700">
                          {r.ticketType}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
                          r.status === 'success'
                            ? 'border-green-200 bg-green-50 text-green-700'
                            : 'border-rose-200 bg-rose-50 text-rose-700',
                        )}>
                          {r.status === 'success' ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                          {r.status === 'success' ? '成功' : '失败'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        {r.reason ? (
                          <span className="text-xs text-rose-600">{r.reason}</span>
                        ) : (
                          <span className="text-xs text-ink-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-ink-900/5 pt-4 text-xs text-ink-500">
            <span>共 <b className="text-ink-700">{filteredRecords.length}</b> 条记录</span>
            <span>
              成功 <b className="text-green-700">{filteredRecords.filter((r) => r.status === 'success').length}</b> ·
              失败 <b className="text-rose-700"> {filteredRecords.filter((r) => r.status === 'failed').length}</b>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
