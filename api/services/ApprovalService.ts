import type {
  Approval,
  ApprovalType,
  ApprovalStatus,
  DispatchPlan,
  ApprovalStep,
} from '../../shared/types.js';
import { ApprovalRepository } from '../data/repositories.js';
import { AlertRepository } from '../data/repositories.js';
import { RegionRepository } from '../data/repositories.js';

const stepStatusMap: Record<number, ApprovalStatus> = {
  1: 'pending-dispatcher',
  2: 'pending-director',
  3: 'pending-bureau',
};

export class ApprovalService {
  async createApproval(
    alertId: string,
    type: ApprovalType,
    dispatchPlan: DispatchPlan,
    applicant: string
  ): Promise<Approval> {
    const alert = await AlertRepository.getById(alertId);
    if (!alert) {
      throw new Error('预警不存在');
    }

    const sourceRegion = await RegionRepository.getByCode(dispatchPlan.sourceRegion);
    const targetRegion = await RegionRepository.getByCode(dispatchPlan.targetRegion);

    const steps: ApprovalStep[] = [
      { step: 1, approver: '', role: 'dispatcher', status: 'pending' },
      { step: 2, approver: '', role: 'director', status: 'pending' },
      { step: 3, approver: '', role: 'bureau', status: 'pending' },
    ];

    const approvalData: Approval = {
      id: `approval-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      alertId,
      type,
      status: 'pending-dispatcher',
      currentStep: 1,
      applicant,
      applyTime: new Date(),
      steps,
      dispatchPlan: {
        ...dispatchPlan,
        sourceRegionName: sourceRegion?.name,
        targetRegionName: targetRegion?.name,
      },
    };

    await ApprovalRepository.create(approvalData);
    return approvalData;
  }

  async approveStep(
    approvalId: string,
    step: 1 | 2 | 3,
    approver: string,
    role: string,
    comment?: string
  ): Promise<Approval | null> {
    const approval = await ApprovalRepository.getById(approvalId);
    if (!approval) return null;

    this.validateApprovalStep(approval, step, role);

    await ApprovalRepository.approve(approvalId, step, comment);

    return ApprovalRepository.getById(approvalId);
  }

  async rejectApproval(
    approvalId: string,
    step: 1 | 2 | 3,
    approver: string,
    role: string,
    comment?: string
  ): Promise<Approval | null> {
    const approval = await ApprovalRepository.getById(approvalId);
    if (!approval) return null;

    this.validateApprovalStep(approval, step, role);

    await ApprovalRepository.reject(approvalId, step, comment);

    return ApprovalRepository.getById(approvalId);
  }

  async getPendingApprovals(role: string): Promise<Approval[]> {
    const allApprovals = await ApprovalRepository.getAll();
    const roleStepMap: Record<string, 1 | 2 | 3> = {
      dispatcher: 1,
      director: 2,
      bureau: 3,
    };
    const expectedStep = roleStepMap[role];
    if (!expectedStep) return [];
    
    return allApprovals.filter(a => 
      a.currentStep === expectedStep && 
      a.status !== 'approved' && 
      a.status !== 'rejected'
    );
  }

  private validateApprovalStep(
    approval: Approval,
    step: 1 | 2 | 3,
    role: string
  ): void {
    if (approval.status === 'approved' || approval.status === 'rejected') {
      throw new Error('审批已完成，无法继续操作');
    }

    if (approval.currentStep !== step) {
      throw new Error(`当前审批阶段为第 ${approval.currentStep} 步，无法操作第 ${step} 步`);
    }

    const roleStepMap: Record<string, 1 | 2 | 3> = {
      dispatcher: 1,
      director: 2,
      bureau: 3,
    };

    const expectedStep = roleStepMap[role];
    if (!expectedStep || expectedStep !== step) {
      throw new Error(`角色 ${role} 无权操作第 ${step} 步审批`);
    }

    const currentStep = approval.steps.find(s => s.step === step);
    if (!currentStep) {
      throw new Error('审批步骤不存在');
    }

    if (currentStep.status !== 'pending') {
      throw new Error('当前步骤已处理，无法重复操作');
    }
  }
}
