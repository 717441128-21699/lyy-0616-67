import { getStore } from '../data/store.js';
import type {
  DashboardStatistics,
  TimeSlotData,
  DailyTrendItem,
  TicketTypeRevenue,
} from '../types/index.js';

const formatDate = (date: Date): string => date.toISOString().split('T')[0];

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const statisticsService = {
  async getDashboard(exhibitionId: string): Promise<DashboardStatistics> {
    const store = getStore();
    const today = formatDate(new Date());

    const exhibitionOrders = store.orders.filter((o) => o.exhibitionId === exhibitionId);
    const exhibitionRecords = store.verifications.filter((r) => r.exhibitionId === exhibitionId);
    const ticketTypes = store.ticketTypes.filter((tt) => tt.exhibitionId === exhibitionId);

    const todayOrders = exhibitionOrders.filter(
      (o) => o.visitDate === today && o.status !== 'cancelled' && o.status !== 'refunded',
    );
    const todayReservations = todayOrders.reduce((sum, o) => sum + o.quantity, 0);

    const todayVerifiedRecords = exhibitionRecords.filter((r) => formatDate(new Date(r.verifiedAt)) === today);
    const todayVerifiedOrders = todayVerifiedRecords.map((r) => r.orderId);
    const todayVerified = exhibitionOrders
      .filter((o) => todayVerifiedOrders.includes(o.id))
      .reduce((sum, o) => sum + o.quantity, 0);

    const paidOrders = exhibitionOrders.filter((o) => o.status === 'paid' || o.status === 'used');
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);

    const verifiedOrderIds = exhibitionRecords.map((r) => r.orderId);
    const totalVisitors = exhibitionOrders
      .filter((o) => verifiedOrderIds.includes(o.id))
      .reduce((sum, o) => sum + o.quantity, 0);

    const timeSlots = ['09:00-11:00', '11:00-13:00', '13:00-15:00', '15:00-17:00', '17:00-18:00'];
    const timeSlotData: TimeSlotData[] = timeSlots.map((slot) => {
      const slotOrders = exhibitionOrders.filter(
        (o) =>
          o.timeSlot === slot &&
          o.visitDate === today &&
          o.status !== 'cancelled' &&
          o.status !== 'refunded',
      );
      const slotOrderIds = slotOrders.map((o) => o.id);
      const slotVerified = todayVerifiedRecords.filter((r) => slotOrderIds.includes(r.orderId));
      const verifiedOrderList = exhibitionOrders.filter((o) => slotVerified.map((sv) => sv.orderId).includes(o.id));

      return {
        slot,
        reservations: slotOrders.reduce((sum, o) => sum + o.quantity, 0),
        verified: verifiedOrderList.reduce((sum, o) => sum + o.quantity, 0),
      };
    });

    const buildDailyTrend = (days: number): DailyTrendItem[] => {
      const trend: DailyTrendItem[] = [];
      const startDate = addDays(new Date(), -(days - 1));

      for (let i = 0; i < days; i++) {
        const currentDate = formatDate(addDays(startDate, i));
        const dayOrders = exhibitionOrders.filter(
          (o) => o.visitDate === currentDate && o.status !== 'cancelled' && o.status !== 'refunded',
        );
        const dayVerifiedRecords = exhibitionRecords.filter((r) => formatDate(new Date(r.verifiedAt)) === currentDate);
        const verifiedIds = dayVerifiedRecords.map((r) => r.orderId);
        const verifiedOrders = exhibitionOrders.filter((o) => verifiedIds.includes(o.id));

        trend.push({
          date: currentDate,
          reservations: dayOrders.reduce((sum, o) => sum + o.quantity, 0),
          verified: verifiedOrders.reduce((sum, o) => sum + o.quantity, 0),
        });
      }
      return trend;
    };

    const dailyTrend7Days = buildDailyTrend(7);
    const dailyTrend30Days = buildDailyTrend(30);

    const ticketTypeRevenue: TicketTypeRevenue[] = ticketTypes.map((tt) => {
      const ttOrders = paidOrders.filter((o) => o.ticketTypeId === tt.id);
      return {
        type: tt.name,
        displayName: tt.displayName,
        amount: ttOrders.reduce((sum, o) => sum + o.totalAmount, 0),
        count: ttOrders.reduce((sum, o) => sum + o.quantity, 0),
      };
    });

    return {
      todayReservations,
      todayVerified,
      totalRevenue,
      totalVisitors,
      timeSlotData,
      dailyTrend7Days,
      dailyTrend30Days,
      ticketTypeRevenue,
    };
  },
};
