import { Router, type Request, type Response } from 'express';
import type { Ambulance } from '../../shared/types.js';
import { AmbulanceRepository } from '../data/repositories.js';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { regionCode, status } = req.query;
    let ambulances: Ambulance[];

    if (regionCode) {
      ambulances = await AmbulanceRepository.findByRegionCode(regionCode as string);
    } else {
      ambulances = await AmbulanceRepository.getAll();
    }

    if (status) {
      ambulances = ambulances.filter(a => a.status === status);
    }

    res.json({
      success: true,
      data: ambulances,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取救护车列表失败',
    });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const ambulance = await AmbulanceRepository.getById(id);

    if (!ambulance) {
      res.status(404).json({
        success: false,
        error: '救护车不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: ambulance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取救护车详情失败',
    });
  }
});

router.get('/:id/track', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const ambulance = await AmbulanceRepository.getById(id);

    if (!ambulance) {
      res.status(404).json({
        success: false,
        error: '救护车不存在',
      });
      return;
    }

    const track = generateMockTrack(ambulance.currentLocation.lat, ambulance.currentLocation.lng);

    res.json({
      success: true,
      data: {
        ambulanceId: id,
        currentLocation: ambulance.currentLocation,
        track,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取救护车轨迹失败',
    });
  }
});

function generateMockTrack(lat: number, lng: number): Array<{ lat: number; lng: number; time: string }> {
  const track: Array<{ lat: number; lng: number; time: string }> = [];
  const now = new Date();

  for (let i = 10; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 1000);
    const latOffset = (Math.random() - 0.5) * 0.02;
    const lngOffset = (Math.random() - 0.5) * 0.02;

    track.push({
      lat: parseFloat((lat + latOffset * (10 - i) / 10).toFixed(6)),
      lng: parseFloat((lng + lngOffset * (10 - i) / 10).toFixed(6)),
      time: time.toISOString(),
    });
  }

  track.push({
    lat,
    lng,
    time: now.toISOString(),
  });

  return track;
}

export default router;
