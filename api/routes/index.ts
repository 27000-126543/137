import { Router, type Request, type Response } from 'express';
import regionController from '../controllers/regionController.js';
import ambulanceController from '../controllers/ambulanceController.js';
import callController from '../controllers/callController.js';
import alertController from '../controllers/alertController.js';
import approvalController from '../controllers/approvalController.js';
import statsController from '../controllers/statsController.js';
import authController from '../controllers/authController.js';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      message: 'EMS API',
      version: '1.0.0',
      endpoints: {
        regions: '/api/regions',
        ambulances: '/api/ambulances',
        calls: '/api/calls',
        alerts: '/api/alerts',
        approvals: '/api/approvals',
        stats: '/api/stats',
        auth: '/api/auth',
      },
    },
  });
});

router.use('/regions', regionController);
router.use('/ambulances', ambulanceController);
router.use('/calls', callController);
router.use('/alerts', alertController);
router.use('/approvals', approvalController);
router.use('/stats', statsController);
router.use('/auth', authController);

export default router;
