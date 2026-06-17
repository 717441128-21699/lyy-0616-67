import { Router, type Request, type Response } from 'express';
import { ticketService } from '../services/ticketService.js';
import { jsonOk, jsonErr } from '../middleware/response.js';

const router = Router();

router.post('/scan', async (req: Request, res: Response): Promise<void> => {
  try {
    const { qrCode, orderId } = req.body as { qrCode?: string; orderId?: string };
    const input = qrCode || orderId;
    if (!input) {
      res.status(400).json(jsonErr('缺少 qrCode 或 orderId 参数', 400));
      return;
    }
    const result = await ticketService.scanAndVerify(input);
    if (!result) {
      res.status(400).json(jsonErr('核验失败：订单不存在、状态异常或已使用', 400));
      return;
    }
    res.json(jsonOk(result, '核验成功'));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.get('/records', async (req: Request, res: Response): Promise<void> => {
  try {
    const { exhibitionId } = req.query;
    const records = await ticketService.listVerificationRecords(
      typeof exhibitionId === 'string' ? exhibitionId : undefined,
    );
    res.json(jsonOk(records));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

export default router;
