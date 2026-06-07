import { BaseRepository, type IBaseRepository } from './BaseRepository.js';
import type { EmergencyCall } from '../../shared/types.js';

export interface IEmergencyCallRepository extends IBaseRepository<EmergencyCall> {
  findByRegionCode(regionCode: string): Promise<EmergencyCall[]>;
  findByTimeRange(start: Date, end: Date): Promise<EmergencyCall[]>;
  findByRegionAndTimeRange(regionCode: string, start: Date, end: Date): Promise<EmergencyCall[]>;
}

export class EmergencyCallRepository extends BaseRepository<EmergencyCall> implements IEmergencyCallRepository {
  async findByRegionCode(regionCode: string): Promise<EmergencyCall[]> {
    return this.items.filter(call => call.regionCode === regionCode);
  }

  async findByTimeRange(start: Date, end: Date): Promise<EmergencyCall[]> {
    return this.items.filter(call => call.callTime >= start && call.callTime <= end);
  }

  async findByRegionAndTimeRange(regionCode: string, start: Date, end: Date): Promise<EmergencyCall[]> {
    return this.items.filter(
      call => call.regionCode === regionCode && call.callTime >= start && call.callTime <= end
    );
  }
}
