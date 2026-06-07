import { Router, type Request, type Response } from 'express';
import type { Region } from '../../shared/types.js';
import { RegionRepository } from '../data/repositories.js';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { level, parentCode } = req.query;
    let regions: Region[];

    if (level) {
      regions = await RegionRepository.getAll();
      regions = regions.filter(r => r.level === level);
    } else if (parentCode) {
      regions = await RegionRepository.getChildren(parentCode as string);
    } else {
      regions = await RegionRepository.getAll();
    }

    res.json({
      success: true,
      data: regions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取区域列表失败',
    });
  }
});

router.get('/:code', async (req: Request, res: Response): Promise<void> => {
  try {
    const { code } = req.params;
    const region = await RegionRepository.getByCode(code);

    if (!region) {
      res.status(404).json({
        success: false,
        error: '区域不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: region,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取区域详情失败',
    });
  }
});

router.get('/:code/children', async (req: Request, res: Response): Promise<void> => {
  try {
    const { code } = req.params;
    const children = await RegionRepository.getChildren(code);

    res.json({
      success: true,
      data: children,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取子区域失败',
    });
  }
});

export default router;
