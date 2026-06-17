import { Router, type Request, type Response } from 'express';
import { statisticsService } from '../services/statisticsService.js';
import { jsonOk, jsonErr } from '../middleware/response.js';

const router = Router();

router.get('/dashboard/:exhibitionId', async (req: Request, res: Response): Promise<void> => {
  try {
    const { exhibitionId } = req.params;
    const stats = await statisticsService.getDashboard(exhibitionId);
    res.json(jsonOk(stats));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

export default router;
