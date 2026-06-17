import { Router, type Request, type Response } from 'express';
import { exhibitService } from '../services/exhibitService.js';
import type { Exhibit } from '../types/index.js';
import { jsonOk, jsonErr } from '../middleware/response.js';

const router = Router();

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const exhibit = await exhibitService.getById(id);
    if (!exhibit) {
      res.status(404).json(jsonErr('展品不存在', 404));
      return;
    }
    res.json(jsonOk(exhibit));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const body = req.body as Partial<Exhibit>;
    const exhibit = await exhibitService.update(id, body);
    if (!exhibit) {
      res.status(404).json(jsonErr('展品不存在', 404));
      return;
    }
    res.json(jsonOk(exhibit, '展品更新成功'));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const success = await exhibitService.delete(id);
    if (!success) {
      res.status(404).json(jsonErr('展品不存在', 404));
      return;
    }
    res.json(jsonOk({ success: true }, '展品删除成功'));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

export default router;
