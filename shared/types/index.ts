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
}

export interface Survey {
  id: string;
  exhibitionId: string;
  title: string;
  description: string;
  status: 'draft' | 'published';
  createdAt: string;
}

export interface SurveyQuestion {
  id: string;
  surveyId: string;
  type: 'single' | 'multiple' | 'rating' | 'text';
  title: string;
  options?: string[];
  required: boolean;
  order: number;
}

export interface SurveySubmission {
  id: string;
  surveyId: string;
  orderId?: string;
  visitorName?: string;
  visitorPhone?: string;
  answers: Record<string, unknown>;
  submittedAt: string;
}

export interface VerificationRecord {
  id: string;
  orderId: string;
  exhibitionId: string;
  verifiedAt: string;
  verifierId?: string;
  verifierName: string;
  status: 'success' | 'failed' | 'duplicate';
  note?: string;
}

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export interface TimeSlotAvailability {
  date: string;
  timeSlot: string;
  ticketTypeId: string;
  ticketTypeName: string;
  totalQuota: number;
  reserved: number;
  available: number;
}

export interface DashboardStats {
  todayReservations: number;
  todayVerified: number;
  totalRevenue: number;
  totalVisitors: number;
  timeSlotData: Array<{
    slot: string;
    reservations: number;
    verified: number;
  }>;
  dailyTrend: Array<{
    date: string;
    reservations: number;
    verified: number;
  }>;
  ticketTypeRevenue: Array<{
    type: string;
    amount: number;
    count: number;
  }>;
}
