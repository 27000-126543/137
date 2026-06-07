import type { Alert, AlertType, EmergencyCall, Ambulance } from '../../shared/types.js';
import { AlertRepository } from '../data/repositories.js';
import { CallRepository } from '../data/repositories.js';
import { AmbulanceRepository } from '../data/repositories.js';
import { RegionRepository } from '../data/repositories.js';

const RESPONSE_TIME_THRESHOLD = 15;
const RESPONSE_TIME_WINDOW_MINUTES = 30;
const IDLE_RATE_THRESHOLD = 0.1;
const IDLE_RATE_WINDOW_DAYS = 2;
const ESCALATION_WINDOW_HOURS = 1;

export class AlertService {
  async checkResponseTimeAlerts(): Promise<Alert[]> {
    const now = new Date();
    const windowStart = new Date(now.getTime() - RESPONSE_TIME_WINDOW_MINUTES * 60 * 1000);
    
    const calls = await CallRepository.findByTimeRange(windowStart, now);
    const regionCalls = this.groupCallsByRegion(calls);
    const alerts: Alert[] = [];

    for (const [regionCode, regionCallList] of regionCalls) {
      const avgResponseTime = this.calculateAvgResponseTime(regionCallList);
      
      if (avgResponseTime > RESPONSE_TIME_THRESHOLD) {
        const existingAlert = await this.findActiveAlert(regionCode, 'response-time');
        
        if (!existingAlert) {
          const alert = await this.createAlert(
            'response-time',
            1,
            regionCode,
            avgResponseTime,
            RESPONSE_TIME_THRESHOLD
          );
          alerts.push(alert);
        }
      }
    }

    return alerts;
  }

  async checkIdleRateAlerts(): Promise<Alert[]> {
    const now = new Date();
    const windowStart = new Date(now.getTime() - IDLE_RATE_WINDOW_DAYS * 24 * 60 * 60 * 1000);
    
    const allAmbulances = await AmbulanceRepository.getAll();
    const regionAmbulances = this.groupAmbulancesByRegion(allAmbulances);
    const alerts: Alert[] = [];

    for (const [regionCode, ambulances] of regionAmbulances) {
      const idleRate = this.calculateIdleRate(ambulances);
      
      if (idleRate < IDLE_RATE_THRESHOLD) {
        const existingAlert = await this.findActiveAlert(regionCode, 'idle-rate');
        
        if (!existingAlert) {
          const alert = await this.createAlert(
            'idle-rate',
            1,
            regionCode,
            idleRate,
            IDLE_RATE_THRESHOLD
          );
          alerts.push(alert);
        }
      }
    }

    return alerts;
  }

  async createAlert(
    type: AlertType,
    level: 1 | 2,
    regionCode: string,
    value: number,
    threshold: number
  ): Promise<Alert> {
    const region = await RegionRepository.getByCode(regionCode);
    
    const alertData: Alert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      level,
      regionCode,
      regionName: region?.name,
      triggerTime: new Date(),
      triggerValue: value,
      threshold,
      status: 'active',
      description: this.generateAlertDescription(type, value, threshold),
    };

    await AlertRepository.create(alertData);
    return alertData;
  }

  async escalateAlert(alertId: string): Promise<Alert | null> {
    const alert = await AlertRepository.getById(alertId);
    if (!alert) return null;

    const now = new Date();
    const triggerTime = new Date(alert.triggerTime);
    const hoursSinceTrigger = (now.getTime() - triggerTime.getTime()) / (1000 * 60 * 60);

    if (hoursSinceTrigger < ESCALATION_WINDOW_HOURS) {
      throw new Error('预警触发未满1小时，无法升级');
    }

    if (alert.level === 2) {
      throw new Error('预警已为最高级别，无法继续升级');
    }

    await AlertRepository.updateStatus(alertId, 'escalated');
    return AlertRepository.getById(alertId) || null;
  }

  async acknowledgeAlert(alertId: string): Promise<Alert | null> {
    const alert = await AlertRepository.getById(alertId);
    if (!alert) return null;

    if (alert.status !== 'active') {
      throw new Error('只能确认处于活跃状态的预警');
    }

    await AlertRepository.updateStatus(alertId, 'acknowledged');
    return AlertRepository.getById(alertId) || null;
  }

  async resolveAlert(alertId: string): Promise<Alert | null> {
    const alert = await AlertRepository.getById(alertId);
    if (!alert) return null;

    if (alert.status === 'resolved') {
      throw new Error('预警已解除');
    }

    await AlertRepository.updateStatus(alertId, 'resolved');
    return AlertRepository.getById(alertId) || null;
  }

  private async findActiveAlert(regionCode: string, type: AlertType): Promise<Alert | null> {
    const activeAlerts = await AlertRepository.checkActiveAlerts(regionCode);
    return activeAlerts.find(alert => alert.type === type) || null;
  }

  private groupCallsByRegion(calls: EmergencyCall[]): Map<string, EmergencyCall[]> {
    const map = new Map<string, EmergencyCall[]>();
    for (const call of calls) {
      if (!map.has(call.regionCode)) {
        map.set(call.regionCode, []);
      }
      map.get(call.regionCode)!.push(call);
    }
    return map;
  }

  private groupAmbulancesByRegion(ambulances: Ambulance[]): Map<string, Ambulance[]> {
    const map = new Map<string, Ambulance[]>();
    for (const ambulance of ambulances) {
      if (!map.has(ambulance.regionCode)) {
        map.set(ambulance.regionCode, []);
      }
      map.get(ambulance.regionCode)!.push(ambulance);
    }
    return map;
  }

  private calculateAvgResponseTime(calls: EmergencyCall[]): number {
    const callsWithResponseTime = calls.filter(call => call.responseTime !== undefined);
    if (callsWithResponseTime.length === 0) return 0;
    const total = callsWithResponseTime.reduce((sum, call) => sum + (call.responseTime || 0), 0);
    return total / callsWithResponseTime.length;
  }

  private calculateIdleRate(ambulances: Ambulance[]): number {
    if (ambulances.length === 0) return 0;
    const idleAmbulances = ambulances.filter(ambulance => ambulance.status === 'idle');
    return idleAmbulances.length / ambulances.length;
  }

  private generateAlertDescription(type: AlertType, value: number, threshold: number): string {
    switch (type) {
      case 'response-time':
        return `平均响应时间 ${value.toFixed(1)} 分钟，超过阈值 ${threshold} 分钟`;
      case 'idle-rate':
        return `救护车闲置率 ${(value * 100).toFixed(1)}%，低于阈值 ${(threshold * 100)}%`;
      case 'bed-shortage':
        return `床位紧张，可用率 ${(value * 100).toFixed(1)}%`;
      case 'medicine-shortage':
        return `药品短缺，库存 ${value.toFixed(0)}`;
      default:
        return `预警触发，当前值 ${value}，阈值 ${threshold}`;
    }
  }
}
