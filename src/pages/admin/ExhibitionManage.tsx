import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  X,
  Image as ImageIcon,
  Tag,
  Calendar,
  MapPin,
  User,
  Upload,
} from 'lucide-react';
import { api } from '@/api/client';
import type { Exhibition, ExhibitionStatus } from '@/api/types';
import { cn } from '@/lib/utils';

const statusMap: Record<ExhibitionStatus, { label: string; className: string }> = {
  draft: { label: '草稿', className: 'bg-ink-100 text-ink-700 border-ink-200' },
  published: { label: '已发布', className: 'bg-green-50 text-green-700 border-green-200' },
  ended: { label: '已结束', className: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const availableTags = ['敦煌', '丝路', '壁画', '非遗', '当代艺术', '水墨', '国画', '青铜器', '商周', '考古', '印象派', '油画', '西方艺术', '瓷器', '明清', '御窑', '书法', '雕塑', '摄影', '现代艺术'];

interface ExhibitionFormData {
  title: string;
  description: string;
  coverImage: string;
  images: string;
  startDate: string;
  endDate: string;
  status: ExhibitionStatus;
  tags: string[];
  venue: string;
  curator: string;
}

const emptyForm: ExhibitionFormData = {
  title: '',
  description: '',
  coverImage: '',
  images: '',
  startDate: '',
  endDate: '',
  status: 'draft',
  tags: [],
  venue: '',
  curator: '',
};

export default function ExhibitionManage() {
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([]);
  const [filtered, setFiltered] = useState<Exhibition[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Exhibition | null>(null);
  const [formData, setFormData] = useState<ExhibitionFormData>(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    const data = await api.exhibitions.getAll();
    setExhibitions(data);
    setFiltered(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const s = search.trim().toLowerCase();
    if (!s) {
      setFiltered(exhibitions);
    } else {
      setFiltered(exhibitions.filter((e) =>
        e.title.toLowerCase().includes(s)
        || e.venue.toLowerCase().includes(s)
        || e.curator.toLowerCase().includes(s)
        || e.tags.some((t) => t.toLowerCase().includes(s)),
      ));
    }
  }, [search, exhibitions]);

  const openCreate = () => {
    setEditing(null);
    setFormData(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (exh: Exhibition) => {
    setEditing(exh);
    setFormData({
      title: exh.title,
      description: exh.description,
      coverImage: exh.coverImage,
      images: exh.images.join('\n'),
      startDate: exh.startDate,
      endDate: exh.endDate,
      status: exh.status,
      tags: [...exh.tags],
      venue: exh.venue,
      curator: exh.curator,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      alert('请输入展览标题');
      return;
    }
    setSaving(true);
    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      coverImage: formData.coverImage.trim(),
      images: formData.images.split('\n').map((s) => s.trim()).filter(Boolean),
      startDate: formData.startDate,
      endDate: formData.endDate,
      status: formData.status,
      tags: formData.tags,
      venue: formData.venue.trim(),
      curator: formData.curator.trim(),
    };
    try {
      if (editing) {
        await api.exhibitions.update(editing.id, payload);
      } else {
        await api.exhibitions.create(payload);
      }
      setModalOpen(false);
      loadData();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`确认删除展览「${title}」吗？此操作不可撤销。`)) return;
    await api.exhibitions.delete(id);
    loadData();
  };

  const toggleStatus = async (exh: Exhibition) => {
    if (exh.status === 'ended') return;
    const newStatus: ExhibitionStatus = exh.status === 'published' ? 'draft' : 'published';
    await api.exhibitions.updateStatus(exh.id, newStatus);
    loadData();
  };

  const toggleTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
    }));
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink-950">展览管理</h1>
          <p className="mt-1 text-sm text-ink-500">管理所有展览信息，编辑展览详情与上架状态</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-600 px-5 py-3 text-sm font-bold text-ink-950 shadow-gold transition hover:shadow-lg hover:brightness-105"
        >
          <Plus size={18} />
          新建展览
        </button>
      </div>

      <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索展览标题、地点、策展人、标签..."
              className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 py-3 pl-12 pr-4 text-sm text-ink-900 placeholder-ink-500/50 transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-ink-500">加载中...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <ImageIcon size={48} className="mx-auto mb-4 text-ink-300" />
            <p className="text-ink-500">暂无展览数据</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-ink-900/10 text-left text-xs font-semibold uppercase tracking-wider text-ink-500">
                  <th className="py-4 pl-2 pr-4 font-medium">展览信息</th>
                  <th className="py-4 px-4 font-medium">展期</th>
                  <th className="py-4 px-4 font-medium">状态</th>
                  <th className="py-4 px-4 font-medium">展品</th>
                  <th className="py-4 px-4 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-900/5">
                {filtered.map((exh) => (
                  <tr key={exh.id} className="transition hover:bg-gold-50/30">
                    <td className="py-4 pl-2 pr-4">
                      <div className="flex items-start gap-4">
                        <img
                          src={exh.coverImage}
                          alt={exh.title}
                          className="h-20 w-28 shrink-0 rounded-lg object-cover shadow-sm"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-ink-900">{exh.title}</p>
                          <p className="mt-1 line-clamp-2 text-xs text-ink-500">{exh.description}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            {exh.tags.slice(0, 3).map((t) => (
                              <span key={t} className="inline-flex items-center rounded-full bg-gold-50 px-2.5 py-0.5 text-xs font-medium text-gold-700 border border-gold-100">
                                <Tag size={10} className="mr-1" />
                                {t}
                              </span>
                            ))}
                            {exh.tags.length > 3 && (
                              <span className="text-xs text-ink-400">+{exh.tags.length - 3}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm">
                        <div className="flex items-center gap-1 text-ink-700">
                          <Calendar size={13} className="text-gold-500" />
                          <span className="font-medium">{exh.startDate}</span>
                        </div>
                        <div className="mt-1 text-xs text-ink-500">至 {exh.endDate}</div>
                        <div className="mt-1 flex items-center gap-1 text-xs text-ink-500">
                          <MapPin size={12} />
                          {exh.venue || '—'}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className={cn(
                        'inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold',
                        statusMap[exh.status].className,
                      )}>
                        {statusMap[exh.status].label}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm font-semibold text-ink-900">{exh.exhibitCount}</div>
                      <div className="text-xs text-ink-500">件展品</div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => toggleStatus(exh)}
                          disabled={exh.status === 'ended'}
                          title={exh.status === 'published' ? '下架' : '上架'}
                          className={cn(
                            'inline-flex h-9 w-9 items-center justify-center rounded-lg transition',
                            exh.status === 'ended'
                              ? 'cursor-not-allowed bg-ink-100 text-ink-400'
                              : exh.status === 'published'
                                ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                                : 'bg-green-50 text-green-700 hover:bg-green-100',
                          )}
                        >
                          {exh.status === 'published' ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(exh)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition hover:bg-blue-100"
                          title="编辑"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(exh.id, exh.title)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-700 transition hover:bg-rose-100"
                          title="删除"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-3xl bg-white shadow-2xl animate-fade-up">
            <div className="sticky top-0 flex items-center justify-between border-b border-ink-900/10 bg-white/95 backdrop-blur px-8 py-5 z-10">
              <div>
                <h3 className="font-serif text-xl font-bold text-ink-950">
                  {editing ? '编辑展览' : '新建展览'}
                </h3>
                <p className="mt-1 text-xs text-ink-500">
                  {editing ? '修改展览相关信息' : '填写展览基本信息，创建后可继续完善展品'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-ink-100 text-ink-500"
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto p-8 space-y-6 max-h-[calc(90vh-170px)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-ink-700">展览标题 *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="例如：千年敦煌·丝路瑰宝特展"
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-ink-700">展览描述</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    placeholder="简要介绍展览主题、特色与亮点"
                    className="w-full resize-none rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink-700">封面图片 URL</label>
                  <div className="relative">
                    <Upload size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-500" />
                    <input
                      type="text"
                      value={formData.coverImage}
                      onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 pl-11 pr-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                    />
                  </div>
                  {formData.coverImage && (
                    <img src={formData.coverImage} alt="预览" className="mt-3 h-24 w-full rounded-lg object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink-700">展期状态</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as ExhibitionStatus })}
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  >
                    <option value="draft">草稿</option>
                    <option value="published">已发布</option>
                    <option value="ended">已结束</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink-700">开始日期</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink-700">结束日期</label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-700">
                    <MapPin size={14} className="text-gold-500" />
                    展览地点
                  </label>
                  <input
                    type="text"
                    value={formData.venue}
                    onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                    placeholder="例如：第一展厅A区"
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>
                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-700">
                    <User size={14} className="text-gold-500" />
                    策展人
                  </label>
                  <input
                    type="text"
                    value={formData.curator}
                    onChange={(e) => setFormData({ ...formData, curator: e.target.value })}
                    placeholder="策展人姓名"
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-ink-700">更多图片 URL（每行一张）</label>
                  <textarea
                    value={formData.images}
                    onChange={(e) => setFormData({ ...formData, images: e.target.value })}
                    rows={3}
                    placeholder="每行一个图片地址..."
                    className="w-full resize-none rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm font-mono text-xs transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-ink-700">标签（可多选）</label>
                  <div className="flex flex-wrap gap-2">
                    {availableTags.map((tag) => {
                      const active = formData.tags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-medium transition',
                            active
                              ? 'border-gold-400 bg-gold-100 text-gold-800 shadow-sm'
                              : 'border-ink-200 bg-white text-ink-600 hover:border-gold-300 hover:bg-gold-50',
                          )}
                        >
                          <Tag size={11} />
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-ink-900/10 bg-white/95 backdrop-blur px-8 py-5">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-ink-900/10 px-6 py-3 text-sm font-medium text-ink-700 transition hover:bg-ink-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-600 px-6 py-3 text-sm font-bold text-ink-950 shadow-gold transition hover:shadow-lg disabled:opacity-60"
              >
                {saving ? '保存中...' : '保存展览'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
