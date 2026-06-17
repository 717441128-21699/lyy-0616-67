import { Router, type Request, type Response } from 'express';
import { ticketService } from '../services/ticketService.js';
import type { TicketOrder } from '../types/index.js';
import { jsonOk, jsonErr } from '../middleware/response.js';

const router = Router();

router.get('/exhibitions/:id/ticket-types', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const ticketTypes = await ticketService.listTicketTypes(id);
    res.json(jsonOk(ticketTypes));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.get('/exhibitions/:id/availability', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { date } = req.query;
    if (!date || typeof date !== 'string') {
      res.status(400).json(jsonErr('缺少 date 参数', 400));
      return;
    }
    const availability = await ticketService.checkAvailability(id, date);
    res.json(jsonOk(availability));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.post('/orders', async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as Omit<TicketOrder, 'id' | 'orderNo' | 'status' | 'qrCode' | 'createdAt' | 'paidAt' | 'verifiedAt' | 'totalAmount'>;
    const order = await ticketService.createOrder(body);
    if (!order) {
      res.status(400).json(jsonErr('创建订单失败，可能余票不足', 400));
      return;
    }
    res.status(201).json(jsonOk(order, '订单创建成功'));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.get('/orders/my', async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone } = req.query;
    if (!phone || typeof phone !== 'string') {
      res.status(400).json(jsonErr('缺少 phone 参数', 400));
      return;
    }
    const orders = await ticketService.getOrdersByPhone(phone);
    res.json(jsonOk(orders));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.get('/orders/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const order = await ticketService.getOrderById(id);
    if (!order) {
      res.status(404).json(jsonErr('订单不存在', 404));
      return;
    }
    res.json(jsonOk(order));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.post('/orders/:id/pay', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const order = await ticketService.payOrder(id);
    if (!order) {
      res.status(400).json(jsonErr('支付失败，订单状态异常或不存在', 400));
      return;
    }
    res.json(jsonOk(order, '支付成功'));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

export default router;
