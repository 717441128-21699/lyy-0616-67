import { Router, type Request, type Response } from 'express';
import { exhibitionService } from '../services/exhibitionService.js';
import { exhibitService } from '../services/exhibitService.js';
import type {
  Exhibition,
  ExhibitionListParams,
  Exhibit,
} from '../types/index.js';
import { jsonOk, jsonErr } from '../middleware/response.js';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const params: ExhibitionListParams = {
      keyword: typeof req.query.keyword === 'string' ? req.query.keyword : undefined,
      status: typeof req.query.status === 'string' ? (req.query.status as Exhibition['status']) : undefined,
      page: req.query.page ? Number(req.query.page) : undefined,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : undefined,
    };
    const result = await exhibitionService.list(params);
    res.json(jsonOk(result));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const exhibition = await exhibitionService.getById(id);
    if (!exhibition) {
      res.status(404).json(jsonErr('展览不存在', 404));
      return;
    }
    res.json(jsonOk(exhibition));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as Omit<Exhibition, 'id' | 'createdAt'>;
    const exhibition = await exhibitionService.create(body);
    res.status(201).json(jsonOk(exhibition, '创建成功'));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const body = req.body as Partial<Exhibition>;
    const exhibition = await exhibitionService.update(id, body);
    if (!exhibition) {
      res.status(404).json(jsonErr('展览不存在', 404));
      return;
    }
    res.json(jsonOk(exhibition, '更新成功'));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const success = await exhibitionService.delete(id);
    if (!success) {
      res.status(404).json(jsonErr('展览不存在', 404));
      return;
    }
    res.json(jsonOk({ success: true }, '删除成功'));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.get('/:id/exhibits', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const exhibits = await exhibitionService.listExhibits(id);
    res.json(jsonOk(exhibits));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.post('/:id/exhibits', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const body = req.body as Omit<Exhibit, 'id' | 'exhibitionId' | 'qrCode'>;
    const exhibit = await exhibitService.createForExhibition(id, body);
    res.status(201).json(jsonOk(exhibit, '展品创建成功'));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

export default router;
