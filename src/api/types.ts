export type ExhibitionStatus = 'draft' | 'published' | 'ended';

export interface Exhibition {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  images: string[];
  startDate: string;
  endDate: string;
  status: ExhibitionStatus;
  exhibitCount: number;
  tags: string[];
  venue: string;
  curator: string;
  createdAt: string;
}

export interface Exhibit {
  id: string;
  exhibitionId: string;
  name: string;
  artist: string;
  imageUrl: string;
  description: string;
  valuation: number;
  era: string;
  material: string;
  guideText: string;
  audioUrl?: string;
  createdAt: string;
}

export type TicketType = 'adult' | 'student' | 'vip';

export interface TicketConfigItem {
  id: string;
  exhibitionId: string;
  type: TicketType;
  name: string;
  price: number;
  description: string;
  benefits: string[];
}

export interface DailyQuota {
  id: string;
  exhibitionId: string;
  date: string;
  ticketType: TicketType;
  total: number;
  reserved: number;
}

export interface DashboardStats {
  todayReservations: number;
  todayAdmissions: number;
  monthRevenue: number;
  monthVisitors: number;
  todayReservationsChange: number;
  todayAdmissionsChange: number;
  monthRevenueChange: number;
  monthVisitorsChange: number;
}

export interface TrendPoint {
  date: string;
  reservations: number;
  admissions: number;
}

export interface RevenuePieItem {
  name: string;
  value: number;
}

export interface TimeSlotPoint {
  time: string;
  count: number;
}

export interface HotExhibition {
  rank: number;
  title: string;
  visitors: number;
  revenue: number;
  coverImage: string;
}

export type SurveyQuestionType = 'single' | 'multiple' | 'rating' | 'text';

export interface SurveyQuestion {
  id: string;
  type: SurveyQuestionType;
  title: string;
  options?: string[];
  required: boolean;
}

export interface Survey {
  id: string;
  exhibitionId: string;
  title: string;
  questions: SurveyQuestion[];
  createdAt: string;
  responses: number;
}

export interface SurveyFeedback {
  questionId: string;
  questionTitle: string;
  type: SurveyQuestionType;
  options?: string[];
  counts?: Record<string, number>;
  avgRating?: number;
  textResponses?: string[];
}

export interface VerificationRecord {
  id: string;
  time: string;
  orderNo: string;
  visitor: string;
  ticketType: string;
  status: 'success' | 'failed';
  reason?: string;
}

export interface OrderInfo {
  orderNo: string;
  qrCode: string;
  visitor: string;
  ticketType: string;
  exhibition: string;
  date: string;
  status: 'valid' | 'used' | 'expired';
}

export interface StatOverview {
  totalReservations: number;
  totalAdmissions: number;
  totalRevenue: number;
  avgTicketPrice: number;
}

export interface TimeSlotHeatPoint {
  day: string;
  hour: string;
  value: number;
}

export interface CityDistItem {
  city: string;
  count: number;
}

export interface AdminUser {
  username: string;
  avatar: string;
  role: string;
}
