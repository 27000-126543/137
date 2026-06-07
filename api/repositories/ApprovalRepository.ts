import { BaseRepository, type IBaseRepository } from './BaseRepository.js';
import type { Approval, ApprovalStatus } from '../../shared/types.js';

export interface IApprovalRepository extends IBaseRepository<Approval> {
  findByAlertId(alertId: string): Promise<Approval[]>;
  findByStatus(status: ApprovalStatus): Promise<Approval[]>;
  findByCurrentStep(step: 1 | 2 | 3): Promise<Approval[]>;
  findPendingByRole(role: string): Promise<Approval[]>;
}

export class ApprovalRepository extends BaseRepository<Approval> implements IApprovalRepository {
  async findByAlertId(alertId: string): Promise<Approval[]> {
    return this.items.filter(approval => approval.alertId === alertId);
  }

  async findByStatus(status: ApprovalStatus): Promise<Approval[]> {
    return this.items.filter(approval => approval.status === status);
  }

  async findByCurrentStep(step: 1 | 2 | 3): Promise<Approval[]> {
    return this.items.filter(approval => approval.currentStep === step);
  }

  async findPendingByRole(role: string): Promise<Approval[]> {
    const stepMap: Record<string, 1 | 2 | 3> = {
      dispatcher: 1,
      director: 2,
      bureau: 3,
    };
    const targetStep = stepMap[role];
    if (!targetStep) return [];
    
    return this.items.filter(
      approval => approval.currentStep === targetStep && approval.status.startsWith('pending')
    );
  }
}
