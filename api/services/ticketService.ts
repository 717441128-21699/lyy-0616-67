import { getStore } from '../data/store.js';
import type {
  TicketType,
  TicketOrder,
  TicketAvailability,
  VerificationRecord,
  OrderStatus,
} from '../types/index.js';

const generateId = (): string =>
  Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

const generateOrderNo = (): string => {
  const now = new Date();
  const timestamp = now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, '0') +
    now.getDate().toString().padStart(2, '0') +
    now.getHours().toString().padStart(2, '0') +
    now.getMinutes().toString().padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD${timestamp}${random}`;
};

const formatDate = (date: Date): string => date.toISOString().split('T')[0];

export const ticketService = {
  async listTicketTypes(exhibitionId: string): Promise<TicketType[]> {
    const store = getStore();
    return store.ticketTypes.filter((tt) => tt.exhibitionId === exhibitionId);
  },

  async checkAvailability(exhibitionId: string, date: string): Promise<TicketAvailability> {
    const store = getStore();
    const ticketTypes = store.ticketTypes.filter((tt) => tt.exhibitionId === exhibitionId);
    const TIME_SLOTS = ['09:00-11:00', '11:00-13:00', '13:00-15:00', '15:00-17:00'];

    const ticketTypeAvailability = ticketTypes.map((tt) => {
      const quota = tt.dailyQuotaPerDate[date] || 0;
      const used = store.orders.filter(
        (o) =>
          o.ticketTypeId === tt.id &&
          o.visitDate === date &&
          o.status !== 'cancelled' &&
          o.status !== 'refunded',
      ).reduce((sum, o) => sum + o.quantity, 0);

      const slotQuota = Math.ceil(quota / TIME_SLOTS.length);
      const timeSlots = TIME_SLOTS.map((slot) => {
        const slotUsed = store.orders.filter(
          (o) =>
            o.ticketTypeId === tt.id &&
            o.visitDate === date &&
            o.timeSlot === slot &&
            o.status !== 'cancelled' &&
            o.status !== 'refunded',
        ).reduce((sum, o) => sum + o.quantity, 0);

        return {
          slot,
          used: slotUsed,
          quota: slotQuota,
          available: Math.max(0, slotQuota - slotUsed),
        };
      });

      return {
        id: tt.id,
        name: tt.name,
        displayName: tt.displayName,
        price: tt.price,
        quota,
        used,
        available: Math.max(0, quota - used),
        timeSlots,
      };
    });

    return {
      date,
      ticketTypes: ticketTypeAvailability,
    };
  },

  async createOrder(
    data: Omit<TicketOrder, 'id' | 'orderNo' | 'status' | 'qrCode' | 'createdAt' | 'paidAt' | 'verifiedAt' | 'totalAmount'>,
  ): Promise<TicketOrder | null> {
    const store = getStore();
    const ticketType = store.ticketTypes.find((tt) => tt.id === data.ticketTypeId);
    if (!ticketType) return null;

    const quota = ticketType.dailyQuotaPerDate[data.visitDate] || 0;
    const used = store.orders.filter(
      (o) =>
        o.ticketTypeId === data.ticketTypeId &&
        o.visitDate === data.visitDate &&
        o.status !== 'cancelled' &&
        o.status !== 'refunded',
    ).reduce((sum, o) => sum + o.quantity, 0);

    if (quota - used < data.quantity) {
      return null;
    }

    const orderId = generateId();
    const order: TicketOrder = {
      ...data,
      id: orderId,
      orderNo: generateOrderNo(),
      totalAmount: ticketType.price * data.quantity,
      status: 'pending',
      qrCode: `https://gallery.example.com/ticket/${orderId}`,
      createdAt: new Date().toISOString(),
    };
    store.addOrder(order);
    return order;
  },

  async getOrdersByPhone(phone: string): Promise<TicketOrder[]> {
    const store = getStore();
    return store.orders
      .filter((o) => o.visitorPhone === phone)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getOrderById(id: string): Promise<TicketOrder | null> {
    const store = getStore();
    return store.orders.find((o) => o.id === id) || null;
  },

  async getOrderByOrderNo(orderNo: string): Promise<TicketOrder | null> {
    const store = getStore();
    return store.orders.find((o) => o.orderNo === orderNo) || null;
  },

  async payOrder(orderId: string): Promise<TicketOrder | null> {
    const store = getStore();
    const order = store.orders.find((o) => o.id === orderId);
    if (!order || order.status !== 'pending') return null;

    const updated = store.updateOrder(orderId, {
      status: 'paid',
      paidAt: new Date().toISOString(),
    });
    return updated || null;
  },

  async scanAndVerify(input: string): Promise<{ order: TicketOrder; record: VerificationRecord } | null> {
    const store = getStore();

    let order: TicketOrder | undefined;
    order = store.orders.find((o) => o.id === input);
    if (!order) {
      order = store.orders.find((o) => o.orderNo === input);
    }
    if (!order) {
      order = store.orders.find((o) => o.qrCode === input || o.qrCode.endsWith(`/${input}`));
    }

    if (!order) return null;
    if (order.status === 'pending') return null;
    if (order.status === 'cancelled' || order.status === 'refunded') return null;
    if (order.status === 'used') return null;

    const verifiedAt = new Date().toISOString();
    const updatedOrder = store.updateOrder(order.id, {
      status: 'used',
      verifiedAt,
    });
    if (!updatedOrder) return null;

    const record: VerificationRecord = {
      id: `ver-${generateId()}`,
      orderId: updatedOrder.id,
      orderNo: updatedOrder.orderNo,
      exhibitionId: updatedOrder.exhibitionId,
      visitorName: updatedOrder.visitorName,
      visitorPhone: updatedOrder.visitorPhone,
      verifiedAt,
      verifier: '扫码核验',
    };
    store.addVerification(record);

    return { order: updatedOrder, record };
  },

  async listVerificationRecords(exhibitionId?: string): Promise<VerificationRecord[]> {
    const store = getStore();
    let records = [...store.verifications];
    if (exhibitionId) {
      records = records.filter((r) => r.exhibitionId === exhibitionId);
    }
    return records.sort((a, b) => new Date(b.verifiedAt).getTime() - new Date(a.verifiedAt).getTime());
  },

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<TicketOrder | null> {
    const store = getStore();
    const updated = store.updateOrder(orderId, { status });
    return updated || null;
  },
};

export const getToday = (): string => formatDate(new Date());
