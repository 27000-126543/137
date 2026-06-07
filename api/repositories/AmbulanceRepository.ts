import { BaseRepository, type IBaseRepository } from './BaseRepository.js';
import type { Ambulance } from '../../shared/types.js';

export interface IAmbulanceRepository extends IBaseRepository<Ambulance> {
  findByRegionCode(regionCode: string): Promise<Ambulance[]>;
  findByStatus(status: Ambulance['status']): Promise<Ambulance[]>;
  findByRegionAndStatus(regionCode: string, status: Ambulance['status']): Promise<Ambulance[]>;
}

export class AmbulanceRepository extends BaseRepository<Ambulance> implements IAmbulanceRepository {
  async findByRegionCode(regionCode: string): Promise<Ambulance[]> {
    return this.items.filter(ambulance => ambulance.regionCode === regionCode);
  }

  async findByStatus(status: Ambulance['status']): Promise<Ambulance[]> {
    return this.items.filter(ambulance => ambulance.status === status);
  }

  async findByRegionAndStatus(regionCode: string, status: Ambulance['status']): Promise<Ambulance[]> {
    return this.items.filter(
      ambulance => ambulance.regionCode === regionCode && ambulance.status === status
    );
  }
}
