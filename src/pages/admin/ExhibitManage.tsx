import { useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  X,
  Upload,
  Volume2,
  Calendar,
  QrCode,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '@/api/client';
import type { Exhibition, Exhibit } from '@/api/types';
import { cn } from '@/lib/utils';

interface ExhibitFormData {
  name: string;
  artist: string;
  imageUrl: string;
  description: string;
  valuation: string;
  era: string;
  material: string;
  guideText: string;
  audioUrl: string;
}

const emptyForm: ExhibitFormData = {
  name: '',
  artist: '',
  imageUrl: '',
  description: '',
  valuation: '',
  era: '',
  material: '',
  guideText: '',
  audioUrl: '',
};

export default function ExhibitManage() {
  const [exhibitions, setExhibitions] = useState<Exhibition[]>([]);
  const [selectedExhId, setSelectedExhId] = useState('');
  const [exhibits, setExhibits] = useState<Exhibit[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Exhibit | null>(null);
  const [formData, setFormData] = useState<ExhibitFormData>(emptyForm);
  const [qrModal, setQrModal] = useState<Exhibit | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.exhibitions.getAll().then((list) => {
      setExhibitions(list.filter((e) => e.status !== 'ended'));
      if (list.length > 0) setSelectedExhId(list[0].id);
    });
  }, []);

  const loadExhibits = async (exhId: string) => {
    if (!exhId) return;
    setLoading(true);
    const data = await api.exhibits.getByExhibition(exhId);
    setExhibits(data);
    setLoading(false);
  };

  useEffect(() => {
    if (selectedExhId) loadExhibits(selectedExhId);
  }, [selectedExhId]);

  const openCreate = () => {
    setEditing(null);
    setFormData(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (ex: Exhibit) => {
    setEditing(ex);
    setFormData({
      name: ex.name,
      artist: ex.artist,
      imageUrl: ex.imageUrl,
      description: ex.description,
      valuation: String(ex.valuation),
      era: ex.era,
      material: ex.material,
      guideText: ex.guideText,
      audioUrl: ex.audioUrl ?? '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      alert('请输入展品名称');
      return;
    }
    setSaving(true);
    const payload = {
      exhibitionId: selectedExhId,
      name: formData.name.trim(),
      artist: formData.artist.trim(),
      imageUrl: formData.imageUrl.trim(),
      description: formData.description.trim(),
      valuation: Number(formData.valuation) || 0,
      era: formData.era.trim(),
      material: formData.material.trim(),
      guideText: formData.guideText.trim(),
      audioUrl: formData.audioUrl.trim() || undefined,
    };
    try {
      if (editing) {
        await api.exhibits.update(editing.id, payload);
      } else {
        await api.exhibits.create(payload);
      }
      setModalOpen(false);
      loadExhibits(selectedExhId);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`确认删除展品「${name}」？此操作不可撤销。`)) return;
    await api.exhibits.delete(id);
    loadExhibits(selectedExhId);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink-950">展品管理</h1>
          <p className="mt-1 text-sm text-ink-500">管理各展览下的展品信息，配置导览内容</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <select
              value={selectedExhId}
              onChange={(e) => setSelectedExhId(e.target.value)}
              className="appearance-none rounded-xl border border-ink-900/10 bg-white pl-4 pr-10 py-3 text-sm font-medium text-ink-800 transition focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/20 min-w-[240px"
            >
              {exhibitions.map(e => (
                <option key={e.id} value={e.id}>{e.title}</option>
              ))}
            </select>
            <Calendar size={15} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-500" />
          </div>
          <button
            type="button"
            onClick={openCreate}
            disabled={!selectedExhId}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-600 px-5 py-3 text-sm font-bold text-ink-950 shadow-gold transition hover:shadow-lg hover:brightness-105 disabled:opacity-50"
          >
            <Plus size={18} />
            添加展品
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-ink-900/10 bg-white p-6 shadow-art">
        {loading ? (
          <div className="py-16 text-center text-ink-500">加载中...</div>
        ) : exhibits.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold-50 text-gold-500">
              <QrCode size={28} />
            </div>
            <p className="font-medium text-ink-700">暂无展品</p>
            <p className="mt-1 text-sm text-ink-500">点击右上角"添加展品"开始创建</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {exhibits.map((ex) => (
              <div
                key={ex.id}
                className="group relative overflow-hidden rounded-2xl border border-ink-900/10 bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-art-hover"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-ivory-100">
                  <img
                    src={ex.imageUrl}
                    alt={ex.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 300%22%3E%3Crect fill=%22%23F5F1E8%22 width=%22400%22 height=%22300%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%23717171%22 font-family=%22sans-serif%22 font-size=%2218%22%3E无图像%3C/text%3E%3C/svg%3E'; }}
                  />
                  <div className="absolute inset-0 flex items-end justify-between p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-gradient-to-t from-ink-950/80 via-ink-950/30 to-transparent">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setQrModal(ex)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-ink-800 backdrop-blur transition hover:bg-white"
                        title="查看二维码"
                      >
                        <QrCode size={16} />
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(ex)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-blue-700 backdrop-blur transition hover:bg-white"
                        title="编辑"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(ex.id, ex.name)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-rose-700 backdrop-blur transition hover:bg-white"
                        title="删除"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-serif text-base font-bold text-ink-950">{ex.name}</h3>
                      <p className="mt-0.5 truncate text-xs text-gold-700">{ex.artist || '佚名'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQrModal(ex)}
                      className="shrink-0 rounded-lg border border-gold-200 bg-gold-50 px-2 py-1 text-gold-700 transition hover:bg-gold-100"
                      title="展品二维码"
                    >
                      <QrCode size={14} />
                    </button>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs text-ink-500">{ex.description}</p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ex.era && (
                      <span className="inline-flex items-center rounded-md bg-ivory-100 px-2 py-0.5 text-[11px] font-medium text-ink-600">
                        {ex.era}
                      </span>
                    )}
                    {ex.material && (
                      <span className="inline-flex items-center rounded-md bg-ivory-100 px-2 py-0.5 text-[11px] font-medium text-ink-600">
                        {ex.material}
                      </span>
                    )}
                  </div>

                  {ex.valuation > 0 && (
                    <div className="mt-3 flex items-center justify-between border-t border-ink-900/5 pt-3">
                      <span className="text-[11px] text-ink-500">估值</span>
                      <span className="text-xs font-bold text-gold-700">¥{ex.valuation.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-3xl bg-white shadow-2xl animate-fade-up">
            <div className="sticky top-0 flex items-center justify-between border-b border-ink-900/10 bg-white/95 backdrop-blur px-8 py-5 z-10">
              <div>
                <h3 className="font-serif text-xl font-bold text-ink-950">
                  {editing ? '编辑展品' : '添加展品'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-ink-100 text-ink-500"
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto p-8 space-y-5 max-h-[calc(90vh-170px)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-ink-700">展品图片 URL *</label>
                  <div className="relative">
                    <Upload size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-500" />
                    <input
                      type="text"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 pl-11 pr-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                    />
                  </div>
                  {formData.imageUrl && (
                    <img src={formData.imageUrl} alt="预览" className="mt-3 h-32 w-full rounded-xl object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink-700">展品名称 *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="例如：《飞天图》临本"
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink-700">艺术家/作者</label>
                  <input
                    type="text"
                    value={formData.artist}
                    onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                    placeholder="艺术家姓名"
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink-700">年代</label>
                  <input
                    type="text"
                    value={formData.era}
                    onChange={(e) => setFormData({ ...formData, era: e.target.value })}
                    placeholder="例如：盛唐"
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink-700">材质</label>
                  <input
                    type="text"
                    value={formData.material}
                    onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                    placeholder="例如：绢本设色"
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-ink-700">估值（元）</label>
                  <input
                    type="number"
                    value={formData.valuation}
                    onChange={(e) => setFormData({ ...formData, valuation: e.target.value })}
                    placeholder="0"
                    min="0"
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-ink-700">展品简介</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={2}
                    placeholder="简要介绍展品背景与艺术价值"
                    className="w-full resize-none rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-ink-700">导览文本</label>
                  <textarea
                    value={formData.guideText}
                    onChange={(e) => setFormData({ ...formData, guideText: e.target.value })}
                    rows={4}
                    placeholder="观众扫码后看到的详细导览内容"
                    className="w-full resize-none rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink-700">
                    <Volume2 size={14} className="text-gold-500" />
                    音频导览 URL
                  </label>
                  <input
                    type="text"
                    value={formData.audioUrl}
                    onChange={(e) => setFormData({ ...formData, audioUrl: e.target.value })}
                    placeholder="https://...（可选，mp3 链接"
                    className="w-full rounded-xl border border-ink-900/10 bg-ivory-50 px-4 py-3 text-sm transition focus:border-gold-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gold-400/20"
                  />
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
                {saving ? '保存中...' : '保存展品'}
              </button>
            </div>
          </div>
        </div>
      )}

      {qrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/60 backdrop-blur-sm animate-fade-in" onClick={() => setQrModal(null)}>
          <div
            className="relative w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl animate-fade-up" onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setQrModal(null)}
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-xl transition hover:bg-ink-100 text-ink-500"
            >
              <X size={18} />
            </button>

            <div className="text-center">
              <h3 className="font-serif text-lg font-bold text-ink-950">{qrModal.name}</h3>
              <p className="mt-1 text-xs text-ink-500">
                观众扫码查看导览
              </p>
            </div>

            <div className="mt-6 flex justify-center">
              <div className="rounded-2xl border-2 border-gold-200 bg-white p-5">
              <QRCodeSVG
                value={`${location.origin}/exhibit/${qrModal.id}`}
                size={200}
                level="H"
                includeMargin={false}
                fgColor="#1A1A1A"
                bgColor="#FFFFFF"
              />
              </div>
            </div>

            <div className="mt-6 space-y-1 text-center text-sm">
              <div className="font-medium text-ink-800">{qrModal.artist}</div>
              <div className="text-xs text-ink-500">{qrModal.era} · {qrModal.material}</div>
            </div>

            <button
              type="button"
              onClick={() => setQrModal(null)}
              className="mt-6 w-full rounded-xl bg-ink-900 py-3 text-sm font-medium text-ivory-50 transition hover:bg-ink-800"
            >
              关闭
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
