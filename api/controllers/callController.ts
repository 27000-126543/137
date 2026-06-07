import { Router, type Request, type Response } from 'express';
import type { EmergencyCall } from '../../shared/types.js';
import { CallRepository } from '../data/repositories.js';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { regionCode, status, severity } = req.query;
    let calls = await CallRepository.getAll();

    if (regionCode) {
      calls = calls.filter(call => call.regionCode === regionCode);
    }

    if (status) {
      calls = calls.filter(call => call.status === status);
    }

    if (severity) {
      calls = calls.filter(call => call.severity === severity);
    }

    res.json({
      success: true,
      data: calls,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取呼叫列表失败',
    });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const call = await CallRepository.getById(id);

    if (!call) {
      res.status(404).json({
        success: false,
        error: '呼叫不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: call,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取呼叫详情失败',
    });
  }
});

export default router;
