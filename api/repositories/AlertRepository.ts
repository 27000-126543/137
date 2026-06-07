import { BaseRepository, type IBaseRepository } from './BaseRepository.js';
import type { Alert, AlertType } from '../../shared/types.js';

export interface IAlertRepository extends IBaseRepository<Alert> {
  findByType(type: AlertType): Promise<Alert[]>;
  findByRegionCode(regionCode: string): Promise<Alert[]>;
  findActiveAlerts(): Promise<Alert[]>;
  findActiveAlertsByType(type: AlertType): Promise<Alert[]>;
  findActiveAlertsByRegion(regionCode: string): Promise<Alert[]>;
}

export class AlertRepository extends BaseRepository<Alert> implements IAlertRepository {
  async findByType(type: AlertType): Promise<Alert[]> {
    return this.items.filter(alert => alert.type === type);
  }

  async findByRegionCode(regionCode: string): Promise<Alert[]> {
    return this.items.filter(alert => alert.regionCode === regionCode);
  }

  async findActiveAlerts(): Promise<Alert[]> {
    return this.items.filter(alert => alert.status === 'active' || alert.status === 'acknowledged' || alert.status === 'escalated');
  }

  async findActiveAlertsByType(type: AlertType): Promise<Alert[]> {
    return this.items.filter(
      alert => alert.type === type && (alert.status === 'active' || alert.status === 'acknowledged' || alert.status === 'escalated')
    );
  }

  async findActiveAlertsByRegion(regionCode: string): Promise<Alert[]> {
    return this.items.filter(
      alert => alert.regionCode === regionCode && (alert.status === 'active' || alert.status === 'acknowledged' || alert.status === 'escalated')
    );
  }
}
