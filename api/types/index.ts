export type {
  Exhibition,
  Exhibit,
  TicketType,
  TicketOrder,
  SurveySubmission,
  TimeSlotAvailability,
} from '../../shared/types/index.js';

export { DashboardStats as SharedDashboardStats } from '../../shared/types/index.js';

export type ExhibitionStatus = 'draft' | 'published' | 'ended';
export type TicketTypeName = 'free' | 'paid' | 'guide';
export type OrderStatus = 'pending' | 'paid' | 'used' | 'cancelled' | 'refunded';
export type QuestionType = 'single' | 'multiple' | 'rating' | 'text';

export interface HotspotPosition {
  x: number;
  y: number;
}

import type {
  SurveyQuestion as SharedSurveyQuestion,
  Survey as SharedSurvey,
  VerificationRecord as SharedVerificationRecord,
} from '../../shared/types/index.js';

export interface SurveyQuestion extends SharedSurveyQuestion {}

export interface Survey extends Omit<SharedSurvey, 'status'> {
  questions: SurveyQuestion[];
  status: 'draft' | 'published' | 'closed';
}

export interface VerificationRecord {
  id: string;
  orderId: string;
  orderNo: string;
  exhibitionId: string;
  visitorName: string;
  visitorPhone: string;
  verifiedAt: string;
  verifier?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  code?: number;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ExhibitionListParams extends PaginationParams {
  keyword?: string;
  status?: ExhibitionStatus;
}

export interface TimeSlotData {
  slot: string;
  reservations: number;
  verified: number;
}

export interface DailyTrendItem {
  date: string;
  reservations: number;
  verified: number;
}

export interface TicketTypeRevenue {
  type: string;
  displayName: string;
  amount: number;
  count: number;
}

export interface DashboardStatistics {
  todayReservations: number;
  todayVerified: number;
  totalRevenue: number;
  totalVisitors: number;
  timeSlotData: TimeSlotData[];
  dailyTrend7Days: DailyTrendItem[];
  dailyTrend30Days: DailyTrendItem[];
  ticketTypeRevenue: TicketTypeRevenue[];
}

export interface QuestionOptionStat {
  option: string;
  count: number;
  percentage: number;
}

export interface RatingStat {
  average: number;
  distribution: Record<number, number>;
}

export interface QuestionResult {
  questionId: string;
  type: QuestionType;
  title: string;
  totalResponses: number;
  optionStats?: QuestionOptionStat[];
  ratingStat?: RatingStat;
  textResponses?: string[];
}

export interface SurveyResults {
  surveyId: string;
  totalSubmissions: number;
  questionResults: QuestionResult[];
}

export interface TimeSlotAvailabilityItem {
  slot: string;
  used: number;
  quota: number;
  available: number;
}

export interface TicketAvailability {
  date: string;
  ticketTypes: {
    id: string;
    name: TicketTypeName;
    displayName: string;
    price: number;
    quota: number;
    used: number;
    available: number;
    timeSlots: TimeSlotAvailabilityItem[];
  }[];
}
