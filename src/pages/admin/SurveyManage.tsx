import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  GripVertical,
  Edit3,
  Eye,
  Trash2,
  CircleDot,
  CheckSquare,
  Star,
  AlignLeft,
  TrendingUp,
  MessageSquare,
  Save,
  Calendar,
  BarChart2,
  X,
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
import { api } from '@/api/client';
import type {
  Exhibition,
  Survey,
  SurveyQuestion,
  SurveyQuestionType,
  SurveyFeedback,
} from '@/api/types';
import { cn } from '@/lib/utils';

type ViewMode = 'edit' | 'preview' | 'feedback';

const questionTypeMeta: Record<SurveyQuestionType, { label: string; icon: React.ReactNode; colorClass: string; desc: string }> = {
  single: { label: '单选题', icon: <CircleDot size={16} />, colorClass: 'from-blue-400 to-blue-600', desc: '用户从多个选项中选择一个' },
  multiple: { label: '多选题', icon: <CheckSquare size={16} />, colorClass: 'from-green-400 to-emerald-600', desc: '用户可选择多个选项' },
  rating: { label: '评分题', icon: <Star size={16} />, colorClass: 'from-amber-400 to-orange-500', desc: '用户进行星级评分' },
  text: { label: '文本题', icon: <AlignLeft size={16} />, colorClass: 'from-purple-400 to-purple-600', desc: '用户输入文字反馈' },
};

const emptyQuestion = (type: SurveyQuestionType): SurveyQuestion => ({
  id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  type,
  title: '',
  options: (type === 'single' || type === 'multiple') ? ['选项1', '选项2'] : undefined,
  required: true,
});

export default function SurveyManage() {
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([]);
  const [selectedExhId, setSelectedExhId] = useState('');
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('edit');
  const [editingQIdx, setEditingQIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ satisfaction: number; items: SurveyFeedback[] } | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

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
    api.surveys.getByExhibition(selectedExhId).then((s) => {
      if (!s) {
        setSurvey({
          id: '',
          exhibitionId: selectedExhId,
          title: '',
          questions: [],
          createdAt: new Date().toISOString(),
          responses: 0,
        });
      } else {
        setSurvey(s);
      }
      setLoading(false);
    });
    setFeedback(null);
  }, [selectedExhId]);

  useEffect(() => {
    if (viewMode === 'feedback' && survey?.id) {
      api.surveys.getFeedback(survey.id).then(setFeedback);
    }
  }, [viewMode, survey?.id]);

  const addQuestion = (type: SurveyQuestionType) => {
    if (!survey) return;
    setSurvey({
      ...survey,
      questions: [...survey.questions, emptyQuestion(type)],
    });
    setEditingQIdx(survey.questions.length);
  };

  const updateQuestion = (idx: number, patch: Partial<SurveyQuestion>) => {
    if (!survey) return;
    const qs = [...survey.questions];
    qs[idx] = { ...qs[idx], ...patch };
    setSurvey({ ...survey, questions: qs });
  };

  const removeQuestion = (idx: number) => {
    if (!survey) return;
    if (!confirm('确认删除该题目？')) return;
    const qs = survey.questions.filter((_, i) => i !== idx);
    setSurvey({ ...survey, questions: qs });
    if (editingQIdx === idx) setEditingQIdx(null);
  };

  const addOption = (qIdx: number) => {
    if (!survey) return;
    const qs = [...survey.questions];
    const q = qs[qIdx];
    if (q.options) {
      q.options = [...q.options, `选项${q.options.length + 1}`];
      setSurvey({ ...survey, questions: qs });
    }
  };

  const updateOption = (qIdx: number, optIdx: number, val: string) => {
    if (!survey) return;
    const qs = [...survey.questions];
    const q = qs[qIdx];
    if (q.options) {
      q.options = [...q.options];
      q.options[optIdx] = val;
      setSurvey({ ...survey, questions: qs });
    }
  };

  const removeOption = (qIdx: number, optIdx: number) => {
    if (!survey) return;
    const qs = [...survey.questions];
    const q = qs[qIdx];
    if (q.options && q.options.length > 2) {
      q.options = q.options.filter((_, i) => i !== optIdx);
      setSurvey({ ...survey, questions: qs });
    }
  };

  const handleSave = async () => {
    if (!survey) return;
    if (!survey.title.trim()) {
      alert('请输入问卷标题');
      return;
    }
    if (survey.questions.length === 0) {
      alert('请至少添加一道题目');
      return;
    }
    for (let i = 0; i < survey.questions.length; i++) {
      if (!survey.questions[i].title.trim()) {
        alert(`第 ${i + 1} 题请填写题干`);
        return;
      }
    }
    setSaving(true);
    try {
      const saved = await api.surveys.save({
        id: survey.id || undefined,
        exhibitionId: survey.exhibitionId,
        title: survey.title.trim(),
        questions: survey.questions,
      });
      setSurvey(saved);
      alert('问卷保存成功');
    } finally {
      setSaving(false);
    }
  };

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    if (!survey) return;
    const qs = [...survey.questions];
    const [moved] = qs.splice(dragIdx, 1);
    qs.splice(idx, 0, moved);
    setSurvey({ ...survey, questions: qs });
    setDragIdx(idx);
  };

  const barColorFor = (idx: number) => {
    const palette = ['#C89A46', '#D4B05F', '#B8894E', '#A37540', '#8B6914'];
    return palette[idx % palette.length];
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink-950">问卷管理</h1>
          <p className="mt-1 text-sm text-ink-500">为展览创建观众反馈问卷，查看统计分析</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <div className="relative">
            <Calendar size={15} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-500" />
            <select
              value={selectedExhId}
              onChange={(e) => setSelectedExhId(e.target.value)}
              className="appearance-none rounded-xl border border-ink-900/10 bg-white pl-11 pr-10 py-3 text-sm font-medium text-ink-800 transition focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/20 min-w-[260px]"
            >
              {exhibitions.map((e) => (
                <option key={e.id} value={e.id}>{e.title}</option>
              ))}
            </select>
          </div>

          <div className="inline-flex rounded-xl border border-ink-900/10 bg-white p-1.5 shadow-sm">
            {([
              { key: 'edit' as ViewMode, label: '编辑', icon: <Edit3 size={14} /> },
              { key: 'preview' as ViewMode, label: '预览', icon: <Eye size={14} /> },
              { key: 'feedback' as ViewMode, label: '反馈统计', icon: <BarChart2 size={14} /> },
            ]).map((v) => (
              <button
                key={v.key}
                type="button"
                onClick={() => setViewMode(v.key)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium transition-all',
                  viewMode === v.key
                    ? 'bg-gradient-to-r from-gold-400 to-gold-500 text-ink-950 shadow-gold'
                    : 'text-ink-600 hover:bg-ivory-50',
                )}
              >
                {v.icon}
                {v.label}
              </button>
            ))}
          </div>

          {viewMode === 'edit' && (
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !survey}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-600 px-5 py-3 text-sm font-bold text-ink-950 shadow-gold transition hover:shadow-lg disabled:opacity-60"
            >
              <Save size={16} />
              {saving ? '保存中...' : '保存问卷'}
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-ink-500">加载中...</div>
      ) : !survey ? (
        <div className="py-16 text-center text-ink-500">请选择展览</div>
      ) : viewMode === 'edit' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          <div className="rounded-2xl border border-ink-900/10 bg-white p-5 shadow-art lg:col-span-1">
            <h4 className="mb-4 font-serif text-base font-bold text-ink-950">题型库（点击添加）</h4>
            <div className="space-y-2.5">
              {(Object.keys(questionTypeMeta) as SurveyQuestionType[]).map((t) => {
                const meta = questionTypeMeta[t];
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => addQuestion(t)}
                    className="group relative flex w-full items-center gap-3 overflow-hidden rounded-xl border border-ink-900/10 p-3.5 text-left transition hover:border-gold-300 hover:shadow-md"
                  >
                    <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-sm', meta.colorClass)}>
                      {meta.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-ink-800 group-hover:text-gold-700">{meta.label}</div>
                      <div className="text-[11px] text-ink-500">{meta.desc}</div>
                    </div>
                    <Plus size={16} className="text-ink-300 group-hover:text-gold-500 transition" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-3">
            <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
              <label className="mb-2 block text-sm font-semibold text-ink-700">问卷标题</label>
              <input
                type="text"
                value={survey.title}
                onChange={(e) => setSurvey({ ...survey, title: e.target.value })}
                placeholder="例如：XX展览观众体验满意度调查"
                className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-lg font-semibold transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20 font-serif"
              />
              {survey.responses > 0 && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-1.5 text-xs font-medium text-green-700 border border-green-200">
                  <TrendingUp size={13} />
                  已收到 {survey.responses.toLocaleString()} 份反馈
                </div>
              )}
            </div>

            {survey.questions.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-ink-200 bg-white/50 p-16 text-center">
                <MessageSquare size={48} className="mx-auto mb-4 text-ink-300" />
                <p className="font-medium text-ink-600">暂未添加题目</p>
                <p className="mt-1 text-sm text-ink-500">从左侧题型库中点击添加题目开始设计问卷</p>
              </div>
            ) : (
              survey.questions.map((q, qIdx) => {
                const meta = questionTypeMeta[q.type];
                const isEditing = editingQIdx === qIdx;
                return (
                  <div
                    key={q.id}
                    draggable
                    onDragStart={() => setDragIdx(qIdx)}
                    onDragEnd={() => setDragIdx(null)}
                    onDragOver={(e) => handleDragOver(e, qIdx)}
                    className={cn(
                      'group rounded-2xl border bg-white p-5 shadow-art transition-all',
                      isEditing ? 'border-gold-400 ring-2 ring-gold-200' : 'border-ink-900/10 hover:border-gold-200',
                      dragIdx === qIdx && 'opacity-50 scale-[0.98]',
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="pt-1 cursor-grab active:cursor-grabbing text-ink-300 hover:text-gold-500 transition">
                        <GripVertical size={18} />
                      </div>

                      <div className="flex-1 min-w-0 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5 flex-1 min-w-0">
                            <span className={cn('inline-flex h-7 items-center rounded-md bg-gradient-to-r px-2.5 text-[11px] font-bold text-white', meta.colorClass)}>
                              Q{qIdx + 1} · {meta.label}
                            </span>
                            {q.required && (
                              <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-medium text-rose-600 border border-rose-100">
                                必填
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditingQIdx(isEditing ? null : qIdx)}
                              className={cn(
                                'inline-flex h-8 w-8 items-center justify-center rounded-lg transition',
                                isEditing ? 'bg-gold-100 text-gold-700' : 'text-ink-400 hover:bg-ink-50 hover:text-ink-700',
                              )}
                              title={isEditing ? '收起编辑' : '编辑题目'}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeQuestion(qIdx)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-400 transition hover:bg-rose-50 hover:text-rose-600"
                              title="删除"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div>
                          <input
                            type="text"
                            value={q.title}
                            onChange={(e) => updateQuestion(qIdx, { title: e.target.value })}
                            placeholder="请输入题目内容..."
                            className="w-full rounded-lg border-0 border-b-2 border-transparent bg-transparent px-1 py-2 text-base font-medium text-ink-900 placeholder-ink-400 transition focus:border-gold-400 focus:outline-none focus:ring-0"
                          />
                        </div>

                        {!isEditing ? (
                          <div className="pl-1 space-y-2">
                            {(q.type === 'single' || q.type === 'multiple') && (q.options ?? []).map((opt, oi) => (
                              <div key={oi} className="flex items-center gap-2.5 text-sm text-ink-700">
                                {q.type === 'single' ? (
                                  <div className="h-4 w-4 rounded-full border-2 border-ink-300" />
                                ) : (
                                  <div className="h-4 w-4 rounded border-2 border-ink-300" />
                                )}
                                <span className="truncate">{opt || `选项${oi + 1}`}</span>
                              </div>
                            ))}
                            {q.type === 'rating' && (
                              <div className="flex items-center gap-1.5">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star key={i} size={22} className="fill-gold-300 text-gold-300" />
                                ))}
                                <span className="ml-2 text-xs text-ink-500">1-5分</span>
                              </div>
                            )}
                            {q.type === 'text' && (
                              <div className="rounded-lg border border-dashed border-ink-300 px-4 py-5 text-sm text-ink-400 italic">
                                用户可在此输入文字反馈...
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="rounded-xl bg-ivory-50/60 p-4 space-y-3">
                            {(q.type === 'single' || q.type === 'multiple') && (
                              <div className="space-y-2">
                                <div className="text-xs font-semibold uppercase tracking-wider text-ink-500">选项列表</div>
                                {(q.options ?? []).map((opt, oi) => (
                                  <div key={oi} className="flex items-center gap-2">
                                    <span className="text-ink-400 text-sm">{oi + 1}.</span>
                                    <input
                                      type="text"
                                      value={opt}
                                      onChange={(e) => updateOption(qIdx, oi, e.target.value)}
                                      className="flex-1 rounded-lg border border-ink-200 bg-white px-3 py-1.5 text-sm transition focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => removeOption(qIdx, oi)}
                                      disabled={(q.options?.length ?? 0) <= 2}
                                      className="inline-flex h-7 w-7 items-center justify-center rounded text-ink-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                                    >
                                      <X size={14} />
                                    </button>
                                  </div>
                                ))}
                                <button
                                  type="button"
                                  onClick={() => addOption(qIdx)}
                                  className="mt-1 inline-flex items-center gap-1 text-xs text-gold-700 hover:text-gold-800 font-medium"
                                >
                                  <Plus size={13} /> 添加选项
                                </button>
                              </div>
                            )}

                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={q.required}
                                onChange={(e) => updateQuestion(qIdx, { required: e.target.checked })}
                                className="h-4 w-4 rounded border-ink-300 text-gold-500 focus:ring-gold-400"
                              />
                              <span className="text-sm text-ink-700">该题为必填项</span>
                            </label>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : viewMode === 'preview' ? (
        <div className="max-w-3xl mx-auto">
          <div className="rounded-3xl border border-ink-900/10 bg-white shadow-art overflow-hidden">
            <div className="bg-gradient-to-br from-gold-400 via-gold-500 to-gold-600 px-8 py-10 text-white">
              <div className="text-xs uppercase tracking-widest opacity-80">观众体验调查问卷</div>
              <h2 className="mt-2 font-serif text-3xl font-bold">{survey.title || '未命名问卷'}</h2>
              <div className="mt-4 flex items-center gap-4 text-sm opacity-90">
                <span>共 {survey.questions.length} 题</span>
                <span>·</span>
                <span>预计耗时 2-3 分钟</span>
              </div>
            </div>
            <div className="p-8 space-y-7">
              {survey.questions.length === 0 ? (
                <div className="py-12 text-center text-ink-500">
                  <MessageSquare size={40} className="mx-auto mb-3 text-ink-300" />
                  尚未添加任何题目
                </div>
              ) : (
                survey.questions.map((q, qIdx) => {
                  const meta = questionTypeMeta[q.type];
                  return (
                    <div key={q.id} className="rounded-2xl bg-ivory-50/50 p-5 border border-ivory-200/60">
                      <div className="mb-4 flex items-start gap-3">
                        <span className={cn('inline-flex h-8 shrink-0 items-center rounded-md bg-gradient-to-r px-3 text-xs font-bold text-white', meta.colorClass)}>
                          Q{qIdx + 1}
                        </span>
                        <div className="flex-1">
                          <p className="text-base font-medium text-ink-900">
                            {q.title || `第${qIdx + 1}题（未填写题干）`}
                            {q.required && <span className="ml-1 text-rose-500">*</span>}
                          </p>
                          <p className="mt-1 text-xs text-ink-500">{meta.label}</p>
                        </div>
                      </div>
                      <div className="pl-11 space-y-2.5">
                        {(q.type === 'single' || q.type === 'multiple') && (q.options ?? []).map((opt, oi) => (
                          <label key={oi} className="flex items-center gap-3 cursor-pointer group">
                            <div className={cn(
                              'flex h-5 w-5 shrink-0 items-center justify-center border-2 border-ink-300 transition group-hover:border-gold-500',
                              q.type === 'single' ? 'rounded-full' : 'rounded',
                            )} />
                            <span className="text-sm text-ink-700 group-hover:text-ink-900">{opt || `选项${oi + 1}`}</span>
                          </label>
                        ))}
                        {q.type === 'rating' && (
                          <div className="flex items-center gap-2 py-2">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <button
                                key={i}
                                type="button"
                                className="text-ink-200 hover:text-gold-400 transition"
                              >
                                <Star size={28} className="hover:fill-gold-300" />
                              </button>
                            ))}
                          </div>
                        )}
                        {q.type === 'text' && (
                          <textarea
                            readOnly
                            rows={3}
                            placeholder="请输入您的反馈..."
                            className="w-full resize-none rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm placeholder-ink-400"
                          />
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              {survey.questions.length > 0 && (
                <button
                  type="button"
                  disabled
                  className="w-full rounded-2xl bg-gradient-to-r from-gold-400 to-gold-600 py-4 text-base font-bold text-ink-950 shadow-gold opacity-70 cursor-not-allowed"
                >
                  提交问卷
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {!feedback ? (
            <div className="py-16 text-center text-ink-500">加载反馈数据中...</div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                <div className="rounded-2xl border border-ink-900/10 bg-gradient-to-br from-gold-50 to-amber-50 p-6 shadow-art">
                  <div className="text-xs font-semibold uppercase tracking-wider text-gold-700">综合满意度</div>
                  <div className="mt-3 flex items-end gap-3">
                    <span className="font-serif text-5xl font-bold text-ink-950">{feedback.satisfaction.toFixed(1)}</span>
                    <div className="pb-1.5 flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={18}
                          className={i < Math.round(feedback.satisfaction) ? 'fill-gold-400 text-gold-400' : 'text-ink-200'}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-ink-500">满分 5.0 分</div>
                </div>
                <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
                  <div className="text-xs font-semibold uppercase tracking-wider text-ink-500">反馈数量</div>
                  <div className="mt-3 font-serif text-5xl font-bold text-ink-950">
                    {survey.responses.toLocaleString()}
                  </div>
                  <div className="mt-2 text-xs text-ink-500">份有效反馈</div>
                </div>
                <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
                  <div className="text-xs font-semibold uppercase tracking-wider text-ink-500">题目数量</div>
                  <div className="mt-3 font-serif text-5xl font-bold text-ink-950">{survey.questions.length}</div>
                  <div className="mt-2 text-xs text-ink-500">道问卷题目</div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {feedback.items.map((item, idx) => {
                  const meta = questionTypeMeta[item.type];
                  return (
                    <div
                      key={item.questionId}
                      className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art"
                    >
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 flex-1 min-w-0">
                          <span className={cn('inline-flex h-7 items-center rounded-md bg-gradient-to-r px-2.5 text-[11px] font-bold text-white shrink-0', meta.colorClass)}>
                            Q{idx + 1} · {meta.label}
                          </span>
                        </div>
                      </div>
                      <h4 className="mb-5 font-medium text-ink-900">{item.questionTitle}</h4>

                      {(item.type === 'single' || item.type === 'multiple') && item.counts && item.options && (() => {
                        const total = Object.values(item.counts).reduce((a, b) => a + b, 0) || 1;
                        const data = item.options.map((opt) => ({
                          name: opt.length > 10 ? opt.slice(0, 10) + '…' : opt,
                          fullName: opt,
                          value: item.counts?.[opt] ?? 0,
                          percent: ((item.counts?.[opt] ?? 0) / total) * 100,
                        }));
                        return (
                          <div>
                            {item.type === 'single' ? (
                              <div className="h-56 mb-4">
                                <ResponsiveContainer width="100%" height="100%">
                                  <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 20 }} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" opacity={0.06} horizontal={false} />
                                    <XAxis type="number" tick={{ fontSize: 11, fill: '#717171' }} axisLine={false} tickLine={false} />
                                    <YAxis
                                      type="category"
                                      dataKey="name"
                                      tick={{ fontSize: 11, fill: '#525252' }}
                                      axisLine={false}
                                      tickLine={false}
                                      width={80}
                                    />
                                    <Tooltip
                                      cursor={{ fill: 'rgba(200,154,70,0.08)' }}
                                      formatter={(val: number, _n, props) => [`${val} 人 (${props.payload.percent.toFixed(1)}%)`, props.payload.fullName]}
                                      contentStyle={{
                                        background: '#1A1A1A',
                                        border: '1px solid rgba(200,154,70,0.3)',
                                        borderRadius: '12px',
                                        color: '#F3E7C8',
                                        fontSize: '12px',
                                      }}
                                    />
                                    <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={18}>
                                      {data.map((_, i) => (
                                        <Cell key={i} fill={barColorFor(i)} />
                                      ))}
                                    </Bar>
                                  </BarChart>
                                </ResponsiveContainer>
                              </div>
                            ) : null}
                            <div className="space-y-2.5">
                              {data.map((d, i) => (
                                <div key={i}>
                                  <div className="mb-1 flex items-center justify-between text-xs">
                                    <span className="text-ink-700 truncate flex-1 mr-2">{d.fullName}</span>
                                    <span className="font-semibold text-ink-800 shrink-0">
                                      {d.value} · {d.percent.toFixed(1)}%
                                    </span>
                                  </div>
                                  <div className="h-2 overflow-hidden rounded-full bg-ivory-100">
                                    <div
                                      className="h-full rounded-full transition-all"
                                      style={{ width: `${d.percent}%`, background: barColorFor(i) }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })()}

                      {item.type === 'rating' && item.avgRating !== undefined && (
                        <div>
                          <div className="mb-5 flex items-center gap-4 rounded-2xl bg-gradient-to-br from-gold-50 to-amber-50 p-6">
                            <div className="text-6xl font-serif font-bold text-gold-700">
                              {item.avgRating.toFixed(1)}
                            </div>
                            <div>
                              <div className="flex gap-1 mb-2">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <Star
                                    key={i}
                                    size={24}
                                    className={i < Math.round(item.avgRating!) ? 'fill-gold-400 text-gold-400' : 'text-ink-200'}
                                  />
                                ))}
                              </div>
                              <div className="text-xs text-ink-500">
                                基于 {survey.responses.toLocaleString()} 位用户评分
                              </div>
                            </div>
                          </div>
                          <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={[
                                  { star: '1星', v: Math.round(survey.responses * 0.03) },
                                  { star: '2星', v: Math.round(survey.responses * 0.07) },
                                  { star: '3星', v: Math.round(survey.responses * 0.15) },
                                  { star: '4星', v: Math.round(survey.responses * 0.35) },
                                  { star: '5星', v: Math.round(survey.responses * 0.4) },
                                ]}
                                margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" opacity={0.06} vertical={false} />
                                <XAxis dataKey="star" tick={{ fontSize: 11, fill: '#717171' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: '#717171' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                  contentStyle={{
                                    background: '#1A1A1A',
                                    border: '1px solid rgba(200,154,70,0.3)',
                                    borderRadius: '12px',
                                    color: '#F3E7C8',
                                    fontSize: '12px',
                                  }}
                                />
                                <Bar dataKey="v" name="人数" radius={[6, 6, 0, 0]} barSize={36}>
                                  {['#8B6914', '#A37540', '#B8894E', '#C89A46', '#D4B05F'].map((c, i) => (
                                    <Cell key={i} fill={c} />
                                  ))}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      )}

                      {item.type === 'text' && item.textResponses && (
                        <div className="space-y-2.5 max-h-72 overflow-y-auto pr-2">
                          {item.textResponses.map((text, i) => (
                            <div key={i} className="rounded-xl bg-ivory-50/60 border border-ivory-200/60 px-4 py-3 text-sm text-ink-800 italic">
                              <span className="text-gold-600 not-italic mr-2">"</span>
                              {text}
                              <span className="text-gold-600 not-italic ml-2">"</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
