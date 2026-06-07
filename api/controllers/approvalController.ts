import { Router, type Request, type Response } from 'express';
import type { Approval, DispatchPlan } from '../../shared/types.js';
import { ApprovalService } from '../services/ApprovalService.js';
import { ApprovalRepository } from '../data/repositories.js';

const router = Router();

const approvalService = new ApprovalService();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, role } = req.query;
    let approvals: Approval[];

    if (role) {
      approvals = await approvalService.getPendingApprovals(role as string);
    } else if (status) {
      approvals = await ApprovalRepository.getAll();
      approvals = approvals.filter(a => a.status === status);
    } else {
      approvals = await ApprovalRepository.getAll();
    }

    res.json({
      success: true,
      data: approvals,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取审批列表失败',
    });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const approval = await ApprovalRepository.getById(id);

    if (!approval) {
      res.status(404).json({
        success: false,
        error: '审批不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: approval,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : '获取审批详情失败',
    });
  }
});

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { alertId, type, dispatchPlan, applicant } = req.body;

    if (!alertId || !type || !dispatchPlan || !applicant) {
      res.status(400).json({
        success: false,
        error: '缺少必要参数',
      });
      return;
    }

    const approval = await approvalService.createApproval(
      alertId,
      type,
      dispatchPlan as DispatchPlan,
      applicant
    );

    res.status(201).json({
      success: true,
      data: approval,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : '创建审批失败',
    });
  }
});

router.post('/:id/approve', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { step, approver, role, comment } = req.body;

    if (!step || !approver || !role) {
      res.status(400).json({
        success: false,
        error: '缺少必要参数',
      });
      return;
    }

    const approval = await approvalService.approveStep(
      id,
      step as 1 | 2 | 3,
      approver,
      role,
      comment
    );

    if (!approval) {
      res.status(404).json({
        success: false,
        error: '审批不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: approval,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : '审批失败',
    });
  }
});

router.post('/:id/reject', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { step, approver, role, comment } = req.body;

    if (!step || !approver || !role) {
      res.status(400).json({
        success: false,
        error: '缺少必要参数',
      });
      return;
    }

    const approval = await approvalService.rejectApproval(
      id,
      step as 1 | 2 | 3,
      approver,
      role,
      comment
    );

    if (!approval) {
      res.status(404).json({
        success: false,
        error: '审批不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: approval,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error instanceof Error ? error.message : '拒绝失败',
    });
  }
});

export default router;
