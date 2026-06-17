import { Router, type Request, type Response } from 'express';
import { surveyService } from '../services/surveyService.js';
import type { Survey } from '../types/index.js';
import { jsonOk, jsonErr } from '../middleware/response.js';

const router = Router();

router.get('/check-access', async (req: Request, res: Response): Promise<void> => {
  try {
    const { exhibitionId, phone, orderId } = req.query;
    if (!exhibitionId || typeof exhibitionId !== 'string') {
      res.status(400).json(jsonErr('缺少 exhibitionId 参数', 400));
      return;
    }
    const result = await surveyService.checkAccess(
      exhibitionId,
      typeof phone === 'string' ? phone : undefined,
      typeof orderId === 'string' ? orderId : undefined,
    );
    res.json(jsonOk(result));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { exhibitionId } = req.query;
    const surveys = await surveyService.list(
      typeof exhibitionId === 'string' ? exhibitionId : undefined,
    );
    res.json(jsonOk(surveys));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as Omit<Survey, 'id' | 'createdAt'>;
    const survey = await surveyService.create(body);
    res.status(201).json(jsonOk(survey, '问卷创建成功'));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.post('/submit', async (req: Request, res: Response): Promise<void> => {
  try {
    const { surveyId, answers, orderId } = req.body as {
      surveyId: string;
      answers: Record<string, string | string[] | number>;
      orderId?: string;
    };
    if (!surveyId) {
      res.status(400).json(jsonErr('缺少 surveyId 参数', 400));
      return;
    }
    if (!answers) {
      res.status(400).json(jsonErr('缺少 answers 参数', 400));
      return;
    }
    const submission = await surveyService.submit(surveyId, answers, orderId);
    if (!submission) {
      res.status(400).json(jsonErr('提交失败，问卷不存在或必填项未完成', 400));
      return;
    }
    res.json(jsonOk(submission, '问卷提交成功，感谢您的反馈！'));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

router.get('/:id/results', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const results = await surveyService.getResults(id);
    if (!results) {
      res.status(404).json(jsonErr('问卷不存在', 404));
      return;
    }
    res.json(jsonOk(results));
  } catch (err) {
    const message = err instanceof Error ? err.message : '服务器错误';
    res.status(500).json(jsonErr(message, 500));
  }
});

export default router;
