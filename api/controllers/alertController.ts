import { Router, type Request, type Response } from 'express';
import type { Alert } from '../../shared/types.js';
import { AlertService } from '../services/AlertService.js';
import { AlertRepository } from '../data/repositories.js';

const router = Router();

const alertService = new AlertService();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { level, status, regionCode } = req.query;
    let alerts: Alert[] = await AlertRepository.getAll();

    if (level) {
      alerts = alerts.filter(alert => alert.level === Number(level));
    }

    if (status) {
      alerts = alerts.filter(alert => alert.status === status);
    }

    if (regionCode) {
      alerts = alerts.filter(alert => alert.regionCode === regionCode);
    }

    res.json({
      success: true,
      data: alerts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取预警列表失败',
    });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const alert = await AlertRepository.getById(id);

    if (!alert) {
      res.status(404).json({
        success: false,
        error: '预警不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: alert,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取预警详情失败',
    });
  }
});

router.post('/:id/acknowledge', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const alert = await alertService.acknowledgeAlert(id);

    if (!alert) {
      res.status(404).json({
        success: false,
        error: '预警不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: alert,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : '确认预警失败',
    });
  }
});

router.post('/:id/resolve', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const alert = await alertService.resolveAlert(id);

    if (!alert) {
      res.status(404).json({
        success: false,
        error: '预警不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: alert,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : '解除预警失败',
    });
  }
});

export default router;
