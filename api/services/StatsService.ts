import type {
  RegionStats,
  EmergencyCall,
  Ambulance,
  HeatmapData,
  RankingData,
  TrendData,
  Region,
} from '../../shared/types.js';
import { CallRepository } from '../data/repositories.js';
import { AmbulanceRepository } from '../data/repositories.js';
import { RegionRepository } from '../data/repositories.js';

type Period = 'hour' | 'day' | 'week' | 'month';

export class StatsService {
  async calculateRegionStats(regionCode: string, period: Period): Promise<RegionStats> {
    const { start, end } = this.getTimeRange(period);
    const calls = await CallRepository.findByRegionAndTimeRange(regionCode, start, end);
    const ambulances = await AmbulanceRepository.findByRegionCode(regionCode);
    const region = await RegionRepository.getByCode(regionCode);

    const transferredCalls = calls.filter(call => call.status === 'transported');

    return {
      regionCode,
      regionName: region?.name,
      period,
      periodStart: start,
      periodEnd: end,
      totalCalls: calls.length,
      avgResponseTime: this.calculateResponseTime(calls),
      dispatchRate: this.calculateDispatchRate(calls),
      successRate: this.calculateSuccessRate(calls),
      transferRate: calls.length > 0 ? transferredCalls.length / calls.length : 0,
      idleRate: this.calculateIdleRate(ambulances),
    };
  }

  calculateResponseTime(calls: EmergencyCall[]): number {
    const callsWithResponseTime = calls.filter(call => call.responseTime !== undefined && call.responseTime !== null);
    if (callsWithResponseTime.length === 0) return 0;
    const total = callsWithResponseTime.reduce((sum, call) => sum + (call.responseTime || 0), 0);
    return (total / callsWithResponseTime.length) * 60;
  }

  calculateDispatchRate(calls: EmergencyCall[]): number {
    if (calls.length === 0) return 0;
    const dispatchedCalls = calls.filter(
      call => call.status !== 'pending'
    );
    return dispatchedCalls.length / calls.length;
  }

  calculateSuccessRate(calls: EmergencyCall[]): number {
    const completedCalls = calls.filter(call => call.status === 'completed');
    if (completedCalls.length === 0) return 0;
    const successfulCalls = completedCalls.filter(call => call.success === true);
    return successfulCalls.length / completedCalls.length;
  }

  calculateIdleRate(ambulances: Ambulance[]): number {
    if (ambulances.length === 0) return 0;
    const idleAmbulances = ambulances.filter(ambulance => ambulance.status === 'idle');
    return idleAmbulances.length / ambulances.length;
  }

  async getHeatmapData(regionCode: string): Promise<HeatmapData[]> {
    const region = await RegionRepository.getByCode(regionCode);
    if (!region) return [];

    const subRegions = await RegionRepository.getChildren(regionCode);
    const result: HeatmapData[] = [];

    for (const subRegion of subRegions) {
      const calls = await CallRepository.findByRegionCode(subRegion.code);
      if (calls.length > 0) {
        result.push({
          regionCode: subRegion.code,
          regionName: subRegion.name,
          value: calls.length,
        });
      }
    }

    return result.sort((a, b) => b.value - a.value);
  }

  async getRankingData(regionCode: string): Promise<RankingData[]> {
    const subRegions = await RegionRepository.getChildren(regionCode);
    const result: RankingData[] = [];

    for (const subRegion of subRegions) {
      const calls = await CallRepository.findByRegionCode(subRegion.code);
      if (calls.length > 0) {
        const avgResponseTime = this.calculateResponseTime(calls);
        result.push({
          regionCode: subRegion.code,
          regionName: subRegion.name,
          avgResponseTime,
        });
      }
    }

    return result.sort((a, b) => a.avgResponseTime - b.avgResponseTime);
  }

  async getTrendData(regionCode: string, days: number): Promise<TrendData[]> {
    const result: TrendData[] = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const calls = await CallRepository.findByRegionAndTimeRange(
        regionCode,
        date,
        nextDate
      );

      result.push({
        time: date.toISOString().split('T')[0],
        totalCalls: calls.length,
        avgResponseTime: this.calculateResponseTime(calls),
        dispatchRate: this.calculateDispatchRate(calls),
        successRate: this.calculateSuccessRate(calls),
      });
    }

    return result;
  }

  private getTimeRange(period: Period): { start: Date; end: Date } {
    const end = new Date();
    const start = new Date();

    switch (period) {
      case 'hour':
        start.setHours(start.getHours() - 1);
        break;
      case 'day':
        start.setDate(start.getDate() - 1);
        break;
      case 'week':
        start.setDate(start.getDate() - 7);
        break;
      case 'month':
        start.setMonth(start.getMonth() - 1);
        break;
    }

    return { start, end };
  }
}
