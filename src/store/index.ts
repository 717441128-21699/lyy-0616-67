import { create } from 'zustand';
import { get, post } from '@/api/client';

export interface Exhibition {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  images: string[];
  location: string;
  address: string;
  startDate: string;
  endDate: string;
  openTime: string;
  closeTime: string;
  organizer: string;
  tags: string[];
  status: 'draft' | 'published' | 'ended';
  virtualTourAvailable: boolean;
  createdAt: string;
}

export interface Exhibit {
  id: string;
  exhibitionId: string;
  name: string;
  artist: string;
  artistBio: string;
  description: string;
  image: string;
  valuation: string;
  year: string;
  material: string;
  audioUrl: string;
  audioDuration: number;
  guideText: string;
  qrCode: string;
  hotspotPosition?: { x: number; y: number };
  sceneId?: string;
}

export interface ExhibitionListResponse {
  list: Exhibition[];
  total: number;
}

export interface TicketType {
  id: string;
  exhibitionId: string;
  name: 'free' | 'paid' | 'guide';
  displayName: string;
  price: number;
  description: string;
  benefits: string[];
  dailyQuotaPerDate: Record<string, number>;
}

export interface TicketAvailability {
  date: string;
  ticketTypeId: string;
  totalQuota: number;
  sold: number;
  remaining: number;
  timeSlots: { slot: string; remaining: number; total: number }[];
}

export interface TicketOrder {
  id: string;
  orderNo: string;
  exhibitionId: string;
  ticketTypeId: string;
  visitorName: string;
  visitorPhone: string;
  visitDate: string;
  timeSlot: string;
  quantity: number;
  totalAmount: number;
  status: 'pending' | 'paid' | 'used' | 'cancelled' | 'refunded';
  qrCode: string;
  createdAt: string;
  paidAt?: string;
  verifiedAt?: string;
  exhibitionTitle?: string;
  ticketTypeName?: string;
}

export interface CreateOrderParams {
  exhibitionId: string;
  ticketTypeId: string;
  visitorName: string;
  visitorPhone: string;
  visitDate: string;
  timeSlot: string;
  quantity: number;
}

export interface SurveyQuestion {
  id: string;
  type: 'single' | 'multiple' | 'rating' | 'text';
  title: string;
  options?: string[];
  required: boolean;
}

export interface Survey {
  id: string;
  exhibitionId: string;
  title: string;
  description: string;
  questions: SurveyQuestion[];
  status: 'draft' | 'published' | 'closed';
  createdAt: string;
}

export interface SurveySubmission {
  id: string;
  surveyId: string;
  orderId?: string;
  answers: Record<string, unknown>;
  submittedAt: string;
}

export interface SurveyResults {
  surveyId: string;
  totalSubmissions: number;
  questionResults: {
    questionId: string;
    type: SurveyQuestion['type'];
    title: string;
    answers: Record<string, number> | number[] | string[];
    averageRating?: number;
  }[];
}

interface ExhibitionState {
  exhibitions: Exhibition[];
  total: number;
  loading: boolean;
  currentExhibition: Exhibition | null;
  exhibits: Exhibit[];
  error: string | null;
  fetchList: (params?: {
    status?: string;
    keyword?: string;
    page?: number;
    pageSize?: number;
  }) => Promise<void>;
  fetchDetail: (id: string) => Promise<void>;
  fetchExhibits: (exhibitionId: string) => Promise<void>;
}

interface TicketState {
  ticketTypes: TicketType[];
  availability: TicketAvailability[];
  orders: TicketOrder[];
  currentOrder: TicketOrder | null;
  loading: boolean;
  error: string | null;
  fetchTypes: (exhibitionId: string) => Promise<void>;
  fetchAvailability: (
    exhibitionId: string,
    date: string
  ) => Promise<void>;
  createOrder: (params: CreateOrderParams) => Promise<TicketOrder>;
  payOrder: (orderId: string) => Promise<void>;
  fetchMyOrders: (phone: string) => Promise<void>;
  fetchOrder: (id: string) => Promise<void>;
}

interface AuthState {
  isAdminLoggedIn: boolean;
  userPhone: string | null;
  loading: boolean;
  error: string | null;
  adminLogin: (username: string, password: string) => Promise<boolean>;
  adminLogout: () => Promise<void>;
  setPhone: (phone: string) => void;
}

interface SurveyState {
  currentSurvey: Survey | null;
  results: SurveyResults | null;
  loading: boolean;
  error: string | null;
  fetchSurvey: (exhibitionId: string) => Promise<void>;
  submitSurvey: (
    surveyId: string,
    orderId: string | undefined,
    answers: Record<string, unknown>
  ) => Promise<void>;
  fetchResults: (surveyId: string) => Promise<void>;
}

export const useExhibitionStore = create<ExhibitionState>((set) => ({
  exhibitions: [],
  total: 0,
  loading: false,
  currentExhibition: null,
  exhibits: [],
  error: null,

  fetchList: async (params) => {
    set({ loading: true, error: null });
    try {
      const response = await get<ExhibitionListResponse>(
        '/exhibitions',
        params
      );
      set({
        exhibitions: response.list,
        total: response.total,
        loading: false,
      });
    } catch (err) {
      set({
        error:
          err instanceof Error ? err.message : '获取展览列表失败',
        loading: false,
      });
    }
  },

  fetchDetail: async (id) => {
    set({ loading: true, error: null });
    try {
      const exhibition = await get<Exhibition>(`/exhibitions/${id}`);
      set({ currentExhibition: exhibition, loading: false });
    } catch (err) {
      set({
        error:
          err instanceof Error ? err.message : '获取展览详情失败',
        loading: false,
      });
    }
  },

  fetchExhibits: async (exhibitionId) => {
    set({ loading: true, error: null });
    try {
      const exhibits = await get<Exhibit[]>(
        `/exhibitions/${exhibitionId}/exhibits`
      );
      set({ exhibits, loading: false });
    } catch (err) {
      set({
        error:
          err instanceof Error ? err.message : '获取展品列表失败',
        loading: false,
      });
    }
  },
}));

export const useTicketStore = create<TicketState>((set) => ({
  ticketTypes: [],
  availability: [],
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,

  fetchTypes: async (exhibitionId) => {
    set({ loading: true, error: null });
    try {
      const types = await get<TicketType[]>(
        `/exhibitions/${exhibitionId}/ticket-types`
      );
      set({ ticketTypes: types, loading: false });
    } catch (err) {
      set({
        error:
          err instanceof Error ? err.message : '获取票种列表失败',
        loading: false,
      });
    }
  },

  fetchAvailability: async (exhibitionId, date) => {
    set({ loading: true, error: null });
    try {
      const avail = await get<TicketAvailability[]>(
        `/exhibitions/${exhibitionId}/ticket-availability`,
        { date }
      );
      set({ availability: avail, loading: false });
    } catch (err) {
      set({
        error:
          err instanceof Error ? err.message : '获取余票信息失败',
        loading: false,
      });
    }
  },

  createOrder: async (params) => {
    set({ loading: true, error: null });
    try {
      const order = await post<TicketOrder>('/orders', params);
      set({ currentOrder: order, loading: false });
      return order;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '创建订单失败';
      set({ error: errorMessage, loading: false });
      throw err;
    }
  },

  payOrder: async (orderId) => {
    set({ loading: true, error: null });
    try {
      await post(`/orders/${orderId}/pay`);
      set((state) => ({
        currentOrder: state.currentOrder
          ? { ...state.currentOrder, status: 'paid' }
          : null,
        loading: false,
      }));
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : '支付失败',
        loading: false,
      });
      throw err;
    }
  },

  fetchMyOrders: async (phone) => {
    set({ loading: true, error: null });
    try {
      const orders = await get<TicketOrder[]>('/orders/my', { phone });
      set({ orders, loading: false });
    } catch (err) {
      set({
        error:
          err instanceof Error ? err.message : '获取我的订单失败',
        loading: false,
      });
    }
  },

  fetchOrder: async (id) => {
    set({ loading: true, error: null });
    try {
      const order = await get<TicketOrder>(`/orders/${id}`);
      set({ currentOrder: order, loading: false });
    } catch (err) {
      set({
        error:
          err instanceof Error ? err.message : '获取订单详情失败',
        loading: false,
      });
    }
  },
}));

const ADMIN_TOKEN_KEY = 'admin_auth_token';
const USER_PHONE_KEY = 'user_phone';

export const useAuthStore = create<AuthState>((set) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem(ADMIN_TOKEN_KEY) : null;
  const phone = typeof window !== 'undefined' ? localStorage.getItem(USER_PHONE_KEY) : null;

  return {
    isAdminLoggedIn: !!token,
    userPhone: phone,
    loading: false,
    error: null,

    adminLogin: async (username, password) => {
      set({ loading: true, error: null });
      try {
        const response = await post<{ token: string }>('/auth/login', {
          username,
          password,
        });
        if (response && typeof response === 'object' && 'token' in response) {
          localStorage.setItem(ADMIN_TOKEN_KEY, response.token);
        } else {
          localStorage.setItem(ADMIN_TOKEN_KEY, 'mock-admin-token');
        }
        set({ isAdminLoggedIn: true, loading: false });
        return true;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : '管理员登录失败';
        set({ error: errorMessage, loading: false });
        return false;
      }
    },

    adminLogout: async () => {
      try {
        await post('/auth/logout');
      } catch {
      } finally {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        set({ isAdminLoggedIn: false });
      }
    },

    setPhone: (phone) => {
      localStorage.setItem(USER_PHONE_KEY, phone);
      set({ userPhone: phone });
    },
  };
});

export const useSurveyStore = create<SurveyState>((set) => ({
  currentSurvey: null,
  results: null,
  loading: false,
  error: null,

  fetchSurvey: async (exhibitionId) => {
    set({ loading: true, error: null });
    try {
      const surveys = await get<Survey[]>('/surveys', { exhibitionId });
      set({
        currentSurvey: surveys && surveys.length > 0 ? surveys[0] : null,
        loading: false,
      });
    } catch (err) {
      set({
        error:
          err instanceof Error ? err.message : '获取问卷失败',
        loading: false,
      });
    }
  },

  submitSurvey: async (surveyId, orderId, answers) => {
    set({ loading: true, error: null });
    try {
      await post('/surveys/submit', { surveyId, orderId, answers });
      set({ loading: false });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : '提交问卷失败';
      set({ error: errorMessage, loading: false });
      throw err;
    }
  },

  fetchResults: async (surveyId) => {
    set({ loading: true, error: null });
    try {
      const results = await get<SurveyResults>(
        `/surveys/${surveyId}/results`
      );
      set({ results, loading: false });
    } catch (err) {
      set({
        error:
          err instanceof Error ? err.message : '获取问卷结果失败',
        loading: false,
      });
    }
  },
}));
