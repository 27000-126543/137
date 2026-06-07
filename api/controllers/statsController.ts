import { Router, type Request, type Response } from 'express';
import type { RegionStats, HeatmapData, RankingData, TrendData } from '../../shared/types.js';
import { StatsService } from '../services/StatsService.js';

const router = Router();

const statsService = new StatsService();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { regionCode, period } = req.query;

    if (!regionCode) {
      res.status(400).json({
        success: false,
        error: '缺少 regionCode 参数',
      });
      return;
    }

    const stats: RegionStats = await statsService.calculateRegionStats(
      regionCode as string,
      (period as 'hour' | 'day' | 'week' | 'month') || 'day'
    );

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取区域统计失败',
    });
  }
});

router.get('/heatmap', async (req: Request, res: Response): Promise<void> => {
  try {
    const { regionCode } = req.query;

    if (!regionCode) {
      res.status(400).json({
        success: false,
        error: '缺少 regionCode 参数',
      });
      return;
    }

    const heatmapData: HeatmapData[] = await statsService.getHeatmapData(regionCode as string);

    res.json({
      success: true,
      data: heatmapData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取热力图数据失败',
    });
  }
});

router.get('/ranking', async (req: Request, res: Response): Promise<void> => {
  try {
    const { regionCode } = req.query;

    if (!regionCode) {
      res.status(400).json({
        success: false,
        error: '缺少 regionCode 参数',
      });
      return;
    }

    const rankingData: RankingData[] = await statsService.getRankingData(regionCode as string);

    res.json({
      success: true,
      data: rankingData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取排名数据失败',
    });
  }
});

router.get('/trend', async (req: Request, res: Response): Promise<void> => {
  try {
    const { regionCode, days } = req.query;

    if (!regionCode) {
      res.status(400).json({
        success: false,
        error: '缺少 regionCode 参数',
      });
      return;
    }

    const trendData: TrendData[] = await statsService.getTrendData(
      regionCode as string,
      days ? parseInt(days as string, 10) : 30
    );

    res.json({
      success: true,
      data: trendData,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取趋势数据失败',
    });
  }
});

export default router;
