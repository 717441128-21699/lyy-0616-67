import type {
  Exhibition,
  ExhibitionStatus,
  Exhibit,
  TicketConfigItem,
  DailyQuota,
  DashboardStats,
  TrendPoint,
  RevenuePieItem,
  TimeSlotPoint,
  HotExhibition,
  Survey,
  SurveyFeedback,
  VerificationRecord,
  OrderInfo,
  StatOverview,
  TimeSlotHeatPoint,
  CityDistItem,
  AdminUser,
  SurveyQuestion,
} from './types';

const delay = <T>(data: T, ms = 300): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(data), ms));

const mockExhibitions: Exhibition[] = [
  {
    id: 'exh-001',
    title: '千年敦煌·丝路瑰宝特展',
    description: '汇集敦煌研究院珍贵壁画临本、彩塑复制品及数字化展示，再现千年丝路文明',
    coverImage: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600',
    images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800'],
    startDate: '2026-05-01',
    endDate: '2026-08-31',
    status: 'published',
    exhibitCount: 128,
    tags: ['敦煌', '丝路', '壁画', '非遗'],
    venue: '第一展厅A区',
    curator: '李明远',
    createdAt: '2026-03-15T10:00:00Z',
  },
  {
    id: 'exh-002',
    title: '当代水墨·新意象十人展',
    description: '集结十位当代水墨艺术家最新力作，探索传统媒材的当代表达',
    coverImage: 'https://images.unsplash.com/photo-1544967082-d9d25d867d66?w=600',
    images: ['https://images.unsplash.com/photo-1544967082-d9d25d867d66?w=800'],
    startDate: '2026-06-01',
    endDate: '2026-07-15',
    status: 'published',
    exhibitCount: 86,
    tags: ['当代艺术', '水墨', '国画'],
    venue: '第二展厅',
    curator: '王雅琴',
    createdAt: '2026-04-01T09:30:00Z',
  },
  {
    id: 'exh-003',
    title: '青铜时代·商周礼乐文明',
    description: '馆藏青铜器精品展，呈现商周时期礼乐制度的物质载体',
    coverImage: 'https://images.unsplash.com/photo-1569587112025-0d460e81a126?w=600',
    images: ['https://images.unsplash.com/photo-1569587112025-0d460e81a126?w=800'],
    startDate: '2026-04-01',
    endDate: '2026-06-30',
    status: 'published',
    exhibitCount: 64,
    tags: ['青铜器', '商周', '考古'],
    venue: '第三展厅',
    curator: '张博文',
    createdAt: '2026-02-20T14:00:00Z',
  },
  {
    id: 'exh-004',
    title: '印象派之光·莫奈与他的时代',
    description: '法国奥赛博物馆借展，呈现印象派大师们的光影世界',
    coverImage: 'https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?w=600',
    images: ['https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?w=800'],
    startDate: '2026-07-01',
    endDate: '2026-10-07',
    status: 'draft',
    exhibitCount: 72,
    tags: ['印象派', '油画', '西方艺术'],
    venue: '特展厅B',
    curator: '陈思远',
    createdAt: '2026-05-10T11:20:00Z',
  },
  {
    id: 'exh-005',
    title: '明清瓷器·皇家御窑精选',
    description: '明清两朝御窑瓷器精品，展示中国瓷器艺术的巅峰成就',
    coverImage: 'https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=600',
    images: ['https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=800'],
    startDate: '2026-01-15',
    endDate: '2026-04-30',
    status: 'ended',
    exhibitCount: 95,
    tags: ['瓷器', '明清', '御窑'],
    venue: '第四展厅',
    curator: '刘婷婷',
    createdAt: '2025-12-20T08:00:00Z',
  },
];

const mockExhibits: Exhibit[] = [
  {
    id: 'exb-001',
    exhibitionId: 'exh-001',
    name: '《飞天图》临本',
    artist: '敦煌研究院',
    imageUrl: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800',
    description: '盛唐时期莫高窟第320窟飞天壁画临本，身姿轻盈，飘带飞扬',
    valuation: 580000,
    era: '盛唐（复制品）',
    material: '矿物颜料·绢本',
    guideText: '飞天是佛教中乾闼婆与紧那罗的化身，是佛教艺术中最具代表性的形象之一。此图中飞天一手托花篮，一手散花，衣带飘举，神态怡然自得。',
    audioUrl: '',
    createdAt: '2026-03-16T10:00:00Z',
  },
  {
    id: 'exb-002',
    exhibitionId: 'exh-001',
    name: '《九色鹿经图》局部',
    artist: '敦煌研究院',
    imageUrl: 'https://images.unsplash.com/photo-1544967082-d9d25d867d66?w=800',
    description: '北魏时期莫高窟第257窟九色鹿本生故事壁画临本',
    valuation: 420000,
    era: '北魏（复制品）',
    material: '矿物颜料·泥底',
    guideText: '九色鹿的故事讲述了一只美丽的鹿王救起落水人，反被出卖的故事，宣扬善恶有报的佛教思想。',
    audioUrl: '',
    createdAt: '2026-03-16T11:00:00Z',
  },
  {
    id: 'exb-003',
    exhibitionId: 'exh-002',
    name: '《山水印象》',
    artist: '赵无极',
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800',
    description: '融合西方抽象表现与东方山水意境的水墨作品',
    valuation: 2800000,
    era: '2025年',
    material: '水墨·宣纸',
    guideText: '赵无极先生将中国传统山水画的意境与西方抽象艺术的形式美相融合，创造出独特的视觉语言。',
    audioUrl: '',
    createdAt: '2026-04-02T09:00:00Z',
  },
  {
    id: 'exb-004',
    exhibitionId: 'exh-002',
    name: '《墨荷》',
    artist: '刘国松',
    imageUrl: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?w=800',
    description: '以泼墨技法表现荷塘清趣的现代水墨作品',
    valuation: 1600000,
    era: '2025年',
    material: '水墨·宣纸',
    guideText: '刘国松是台湾现代水墨运动的重要推手，此作以大胆的泼墨技法和留白处理展现荷塘的生意。',
    audioUrl: '',
    createdAt: '2026-04-02T10:00:00Z',
  },
  {
    id: 'exb-005',
    exhibitionId: 'exh-003',
    name: '司母戊鼎（仿制）',
    artist: '—',
    imageUrl: 'https://images.unsplash.com/photo-1569587112025-0d460e81a126?w=800',
    description: '商代晚期青铜重器，是目前已知最大的青铜器之一',
    valuation: 980000,
    era: '商代晚期（复制品）',
    material: '青铜',
    guideText: '司母戊鼎是商代晚期王室用于祭祀的重器，鼎腹内壁铸有"司母戊"三字，重达832.84公斤。',
    audioUrl: '',
    createdAt: '2026-02-21T14:00:00Z',
  },
  {
    id: 'exb-006',
    exhibitionId: 'exh-003',
    name: '四羊方尊（仿制）',
    artist: '—',
    imageUrl: 'https://images.unsplash.com/photo-1554907984-15263bfd63bd?w=800',
    description: '商代晚期青铜礼器，以四羊头环绕器身为特色',
    valuation: 760000,
    era: '商代晚期（复制品）',
    material: '青铜',
    guideText: '四羊方尊是商代青铜铸造工艺的巅峰之作，四角各饰一大卷角羊，造型雄奇，工艺精湛。',
    audioUrl: '',
    createdAt: '2026-02-21T15:00:00Z',
  },
];

const mockTicketConfigs: TicketConfigItem[] = [
  { id: 'tc-001', exhibitionId: 'exh-001', type: 'adult', name: '成人票', price: 128, description: '全价票，可参观全部展区', benefits: ['全部展区参观', '展品语音导览', '纪念折页1份'] },
  { id: 'tc-002', exhibitionId: 'exh-001', type: 'student', name: '学生票', price: 68, description: '全日制学生凭学生证入场', benefits: ['全部展区参观', '展品语音导览'] },
  { id: 'tc-003', exhibitionId: 'exh-001', type: 'vip', name: 'VIP尊享票', price: 298, description: '尊享策展人导览及专属休息区', benefits: ['全部展区参观', '专属策展人导览(限1次)', 'VIP休息区', '文创礼品1份', '免费讲解器'] },
  { id: 'tc-004', exhibitionId: 'exh-002', type: 'adult', name: '成人票', price: 98, description: '全价票', benefits: ['全部展区参观', '展品语音导览'] },
  { id: 'tc-005', exhibitionId: 'exh-002', type: 'student', name: '学生票', price: 48, description: '全日制学生票', benefits: ['全部展区参观', '展品语音导览'] },
  { id: 'tc-006', exhibitionId: 'exh-002', type: 'vip', name: 'VIP票', price: 228, description: 'VIP尊享体验', benefits: ['全部展区参观', '艺术家导览', '展览图册1本'] },
  { id: 'tc-007', exhibitionId: 'exh-003', type: 'adult', name: '成人票', price: 108, description: '全价票', benefits: ['全部展区参观', '展品语音导览'] },
  { id: 'tc-008', exhibitionId: 'exh-003', type: 'student', name: '学生票', price: 54, description: '学生优惠票', benefits: ['全部展区参观', '展品语音导览'] },
  { id: 'tc-009', exhibitionId: 'exh-003', type: 'vip', name: 'VIP票', price: 258, description: 'VIP尊享', benefits: ['全部展区参观', '考古专家导览', 'VR体验一次'] },
];

const generateDailyQuotas = (exhibitionId: string): DailyQuota[] => {
  const result: DailyQuota[] = [];
  const today = new Date();
  for (let i = 0; i < 60; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().slice(0, 10);
    (['adult', 'student', 'vip'] as const).forEach((type) => {
      const total = type === 'adult' ? 200 : type === 'student' ? 100 : 30;
      result.push({
        id: `dq-${exhibitionId}-${dateStr}-${type}`,
        exhibitionId,
        date: dateStr,
        ticketType: type,
        total,
        reserved: Math.floor(Math.random() * total),
      });
    });
  }
  return result;
};

const mockSurveys: Survey[] = [
  {
    id: 'srv-001',
    exhibitionId: 'exh-001',
    title: '敦煌特展观众体验问卷',
    questions: [
      { id: 'q-1', type: 'single', title: '您是通过什么渠道了解本次展览的？', options: ['社交媒体', '朋友推荐', '博物馆官网', '线下海报', '其他'], required: true },
      { id: 'q-2', type: 'multiple', title: '您最喜欢展览中的哪些部分？（多选）', options: ['飞天壁画区', '彩塑艺术区', '数字投影区', '文创周边', '互动体验区'], required: true },
      { id: 'q-3', type: 'rating', title: '请为本次展览整体体验打分', required: true },
      { id: 'q-4', type: 'text', title: '您对本次展览有什么建议？', required: false },
    ],
    createdAt: '2026-03-18T10:00:00Z',
    responses: 1286,
  },
  {
    id: 'srv-002',
    exhibitionId: 'exh-002',
    title: '当代水墨展满意度调查',
    questions: [
      { id: 'q-1', type: 'rating', title: '请为展览策展理念打分', required: true },
      { id: 'q-2', type: 'rating', title: '请为展品布展效果打分', required: true },
      { id: 'q-3', type: 'single', title: '您认为票价是否合理？', options: ['物超所值', '比较合理', '偏贵但可接受', '太贵了'], required: true },
      { id: 'q-4', type: 'text', title: '您最期待看到什么主题的展览？', required: false },
    ],
    createdAt: '2026-04-05T09:00:00Z',
    responses: 562,
  },
];

const mockVerificationRecords: VerificationRecord[] = Array.from({ length: 20 }, (_, i) => ({
  id: `vr-${i + 1}`,
  time: new Date(Date.now() - i * 3600 * 1000 * 2.5).toISOString(),
  orderNo: `ORD${String(20260617001 + i).padStart(12, '0')}`,
  visitor: ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'][i % 8] + String.fromCharCode(65 + (i % 26)),
  ticketType: ['成人票', '学生票', 'VIP尊享票'][i % 3],
  status: i % 7 === 0 ? 'failed' : 'success',
  reason: i % 7 === 0 ? ['二维码已使用', '非本展览票', '票已过期'][i % 3] : undefined,
}));

const mockOrders: Record<string, OrderInfo> = {
  ORD20260617001: { orderNo: 'ORD20260617001', qrCode: 'ORD20260617001-XYZ-001', visitor: '张三A', ticketType: '成人票', exhibition: '千年敦煌·丝路瑰宝特展', date: '2026-06-17', status: 'valid' },
  ORD20260617002: { orderNo: 'ORD20260617002', qrCode: 'ORD20260617002-XYZ-002', visitor: '李四B', ticketType: 'VIP尊享票', exhibition: '千年敦煌·丝路瑰宝特展', date: '2026-06-17', status: 'used' },
  ORD20260617003: { orderNo: 'ORD20260617003', qrCode: 'ORD20260617003-XYZ-003', visitor: '王五C', ticketType: '学生票', exhibition: '当代水墨·新意象十人展', date: '2026-06-16', status: 'expired' },
};

export const api = {
  auth: {
    login: async (username: string, password: string): Promise<AdminUser | null> => {
      if (username === 'admin' && password === 'admin123') {
        return delay({ username: 'admin', avatar: 'https://api.dicebear.com/7.x/shapes/svg?seed=admin', role: '超级管理员' });
      }
      return delay(null);
    },
  },

  dashboard: {
    getStats: async (): Promise<DashboardStats> => delay({
      todayReservations: 386,
      todayAdmissions: 254,
      monthRevenue: 868420,
      monthVisitors: 15428,
      todayReservationsChange: 12.5,
      todayAdmissionsChange: 8.3,
      monthRevenueChange: 23.6,
      monthVisitorsChange: 18.9,
    }),
    get7DayTrend: async (): Promise<TrendPoint[]> => {
      const arr: TrendPoint[] = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        arr.push({
          date: `${d.getMonth() + 1}/${d.getDate()}`,
          reservations: 300 + Math.floor(Math.random() * 200),
          admissions: 200 + Math.floor(Math.random() * 150),
        });
      }
      return delay(arr);
    },
    getRevenueByType: async (): Promise<RevenuePieItem[]> => delay([
      { name: '成人票', value: 486500 },
      { name: '学生票', value: 142380 },
      { name: 'VIP票', value: 239540 },
    ]),
    getTodayTimeSlots: async (): Promise<TimeSlotPoint[]> => {
      const times = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
      return delay(times.map((t) => ({ time: t, count: 15 + Math.floor(Math.random() * 80) })));
    },
    getHotExhibitions: async (): Promise<HotExhibition[]> => delay(mockExhibitions
      .filter((e) => e.status === 'published')
      .slice(0, 5)
      .map((e, i) => ({
        rank: i + 1,
        title: e.title,
        visitors: 5000 - i * 800 + Math.floor(Math.random() * 500),
        revenue: 500000 - i * 80000 + Math.floor(Math.random() * 30000),
        coverImage: e.coverImage,
      }))),
  },

  exhibitions: {
    getAll: async (): Promise<Exhibition[]> => delay([...mockExhibitions]),
    getById: async (id: string): Promise<Exhibition | null> => delay(mockExhibitions.find((e) => e.id === id) ?? null),
    create: async (data: Partial<Exhibition>): Promise<Exhibition> => {
      const newItem: Exhibition = {
        id: `exh-${Date.now()}`,
        title: data.title ?? '',
        description: data.description ?? '',
        coverImage: data.coverImage ?? '',
        images: data.images ?? [],
        startDate: data.startDate ?? '',
        endDate: data.endDate ?? '',
        status: data.status ?? 'draft',
        exhibitCount: 0,
        tags: data.tags ?? [],
        venue: data.venue ?? '',
        curator: data.curator ?? '',
        createdAt: new Date().toISOString(),
      };
      mockExhibitions.unshift(newItem);
      return delay(newItem);
    },
    update: async (id: string, data: Partial<Exhibition>): Promise<Exhibition | null> => {
      const idx = mockExhibitions.findIndex((e) => e.id === id);
      if (idx >= 0) {
        mockExhibitions[idx] = { ...mockExhibitions[idx], ...data };
        return delay(mockExhibitions[idx]);
      }
      return delay(null);
    },
    delete: async (id: string): Promise<boolean> => {
      const idx = mockExhibitions.findIndex((e) => e.id === id);
      if (idx >= 0) {
        mockExhibitions.splice(idx, 1);
        return delay(true);
      }
      return delay(false);
    },
    updateStatus: async (id: string, status: ExhibitionStatus): Promise<Exhibition | null> => {
      return api.exhibitions.update(id, { status });
    },
  },

  exhibits: {
    getByExhibition: async (exhibitionId: string): Promise<Exhibit[]> => delay(mockExhibits.filter((e) => e.exhibitionId === exhibitionId)),
    create: async (data: Partial<Exhibit>): Promise<Exhibit> => {
      const newItem: Exhibit = {
        id: `exb-${Date.now()}`,
        exhibitionId: data.exhibitionId ?? '',
        name: data.name ?? '',
        artist: data.artist ?? '',
        imageUrl: data.imageUrl ?? '',
        description: data.description ?? '',
        valuation: data.valuation ?? 0,
        era: data.era ?? '',
        material: data.material ?? '',
        guideText: data.guideText ?? '',
        audioUrl: data.audioUrl,
        createdAt: new Date().toISOString(),
      };
      mockExhibits.unshift(newItem);
      return delay(newItem);
    },
    update: async (id: string, data: Partial<Exhibit>): Promise<Exhibit | null> => {
      const idx = mockExhibits.findIndex((e) => e.id === id);
      if (idx >= 0) {
        mockExhibits[idx] = { ...mockExhibits[idx], ...data };
        return delay(mockExhibits[idx]);
      }
      return delay(null);
    },
    delete: async (id: string): Promise<boolean> => {
      const idx = mockExhibits.findIndex((e) => e.id === id);
      if (idx >= 0) {
        mockExhibits.splice(idx, 1);
        return delay(true);
      }
      return delay(false);
    },
  },

  tickets: {
    getConfig: async (exhibitionId: string): Promise<TicketConfigItem[]> => delay(mockTicketConfigs.filter((t) => t.exhibitionId === exhibitionId)),
    saveConfig: async (items: TicketConfigItem[]): Promise<TicketConfigItem[]> => {
      const kept = mockTicketConfigs.filter((t) => !items.find((i) => i.id === t.id));
      items.forEach((item) => {
        const idx = mockTicketConfigs.findIndex((t) => t.id === item.id);
        if (idx >= 0) mockTicketConfigs[idx] = item;
        else mockTicketConfigs.push(item);
      });
      return delay([...kept, ...items]);
    },
    getDailyQuotas: async (exhibitionId: string): Promise<DailyQuota[]> => delay(generateDailyQuotas(exhibitionId)),
    setDailyQuota: async (exhibitionId: string, date: string, ticketType: string, total: number): Promise<DailyQuota | null> => {
      return delay({
        id: `dq-${exhibitionId}-${date}-${ticketType}`,
        exhibitionId,
        date,
        ticketType: ticketType as 'adult' | 'student' | 'vip',
        total,
        reserved: Math.floor(Math.random() * total),
      });
    },
    batchSetQuotas: async (exhibitionId: string, startDate: string, days: number, ticketType: string, total: number): Promise<DailyQuota[]> => {
      const result: DailyQuota[] = [];
      const d = new Date(startDate);
      for (let i = 0; i < days; i++) {
        const cur = new Date(d);
        cur.setDate(cur.getDate() + i);
        result.push({
          id: `dq-${exhibitionId}-${cur.toISOString().slice(0, 10)}-${ticketType}`,
          exhibitionId,
          date: cur.toISOString().slice(0, 10),
          ticketType: ticketType as 'adult' | 'student' | 'vip',
          total,
          reserved: Math.floor(Math.random() * total),
        });
      }
      return delay(result);
    },
  },

  verification: {
    verify: async (code: string): Promise<{ success: boolean; order?: OrderInfo; message: string }> => {
      const order = mockOrders[code];
      if (!order) {
        return delay({ success: false, message: '订单不存在或二维码无效' });
      }
      if (order.status === 'used') return delay({ success: false, message: '该票已使用', order });
      if (order.status === 'expired') return delay({ success: false, message: '该票已过期', order });
      order.status = 'used';
      return delay({ success: true, message: '核验成功！欢迎参观', order });
    },
    getRecords: async (): Promise<VerificationRecord[]> => delay([...mockVerificationRecords]),
  },

  statistics: {
    getOverview: async (_exhibitionId?: string): Promise<StatOverview> => delay({
      totalReservations: 28650,
      totalAdmissions: 24380,
      totalRevenue: 4865200,
      avgTicketPrice: 119.6,
    }),
    get30DayTrend: async (): Promise<TrendPoint[]> => {
      const arr: TrendPoint[] = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        arr.push({
          date: `${d.getMonth() + 1}/${d.getDate()}`,
          reservations: 600 + Math.floor(Math.random() * 400),
          admissions: 400 + Math.floor(Math.random() * 300),
        });
      }
      return delay(arr);
    },
    getHeatmap: async (): Promise<TimeSlotHeatPoint[]> => {
      const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
      const hours = ['09', '10', '11', '12', '13', '14', '15', '16', '17'];
      const result: TimeSlotHeatPoint[] = [];
      days.forEach((day) => {
        hours.forEach((hour) => {
          const base = (day === '周六' || day === '周日') ? 60 : 30;
          const peak = (hour === '10' || hour === '14' || hour === '15') ? 1.5 : 1;
          result.push({ day, hour, value: Math.floor((base + Math.random() * 40) * peak) });
        });
      });
      return delay(result);
    },
    getTicketSales: async (): Promise<RevenuePieItem[]> => delay([
      { name: '成人票', value: 18260 },
      { name: '学生票', value: 5840 },
      { name: 'VIP票', value: 3010 },
    ]),
    getCityDistribution: async (): Promise<CityDistItem[]> => delay([
      { city: '北京', count: 6820 },
      { city: '上海', count: 5430 },
      { city: '广州', count: 3210 },
      { city: '深圳', count: 2680 },
      { city: '成都', count: 2150 },
      { city: '杭州', count: 1820 },
      { city: '南京', count: 1560 },
      { city: '武汉', count: 1280 },
      { city: '西安', count: 1120 },
      { city: '其他', count: 2570 },
    ]),
  },

  surveys: {
    getByExhibition: async (exhibitionId: string): Promise<Survey | null> => delay(mockSurveys.find((s) => s.exhibitionId === exhibitionId) ?? null),
    save: async (survey: Omit<Survey, 'id' | 'createdAt' | 'responses'> & { id?: string }): Promise<Survey> => {
      if (survey.id) {
        const idx = mockSurveys.findIndex((s) => s.id === survey.id);
        if (idx >= 0) {
          mockSurveys[idx] = { ...mockSurveys[idx], ...survey };
          return delay(mockSurveys[idx]);
        }
      }
      const newItem: Survey = {
        id: `srv-${Date.now()}`,
        exhibitionId: survey.exhibitionId,
        title: survey.title,
        questions: survey.questions as SurveyQuestion[],
        createdAt: new Date().toISOString(),
        responses: 0,
      };
      mockSurveys.unshift(newItem);
      return delay(newItem);
    },
    getFeedback: async (_surveyId: string): Promise<{ satisfaction: number; items: SurveyFeedback[] }> => delay({
      satisfaction: 4.6,
      items: [
        { questionId: 'q-1', questionTitle: '您是通过什么渠道了解本次展览的？', type: 'single', options: ['社交媒体', '朋友推荐', '博物馆官网', '线下海报', '其他'], counts: { '社交媒体': 420, '朋友推荐': 356, '博物馆官网': 218, '线下海报': 158, '其他': 134 } },
        { questionId: 'q-2', questionTitle: '您最喜欢展览中的哪些部分？（多选）', type: 'multiple', options: ['飞天壁画区', '彩塑艺术区', '数字投影区', '文创周边', '互动体验区'], counts: { '飞天壁画区': 980, '彩塑艺术区': 720, '数字投影区': 856, '文创周边': 420, '互动体验区': 568 } },
        { questionId: 'q-3', questionTitle: '请为本次展览整体体验打分', type: 'rating', avgRating: 4.7 },
        { questionId: 'q-4', questionTitle: '您对本次展览有什么建议？', type: 'text', textResponses: ['希望能增加更多互动体验', '导览器可以再改进', '文创产品种类丰富一些', '希望能有夜场活动', '展品说明文字可以更详细'] },
      ],
    }),
  },
};

export class RequestError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'RequestError';
  }
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  code?: number;
}

function buildQueryString(params?: Record<string, unknown>): string {
  if (!params) return '';
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

async function request<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  try {
    const response = await fetch(`/api${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    const result = (await response.json()) as ApiResponse<T>;

    if (!response.ok || !result.success) {
      throw new RequestError(
        result.message || '请求失败',
        result.code || response.status,
      );
    }

    return result.data as T;
  } catch (error) {
    if (error instanceof RequestError) {
      throw error;
    }
    throw new RequestError(
      error instanceof Error ? error.message : '未知错误',
      500,
    );
  }
}

export async function get<T>(
  url: string,
  params?: Record<string, unknown>,
): Promise<T> {
  const queryString = buildQueryString(params);
  return request<T>(`${url}${queryString}`, {
    method: 'GET',
  });
}

export async function post<T>(
  url: string,
  body?: Record<string, unknown> | unknown,
): Promise<T> {
  return request<T>(url, {
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function put<T>(
  url: string,
  body?: Record<string, unknown> | unknown,
): Promise<T> {
  return request<T>(url, {
    method: 'PUT',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function del<T>(url: string): Promise<T> {
  return request<T>(url, {
    method: 'DELETE',
  });
}
