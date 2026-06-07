import { BaseRepository, type IBaseRepository } from './BaseRepository.js';
import type { Region } from '../../shared/types.js';

export interface IRegionRepository extends IBaseRepository<Region> {
  findByCode(code: string): Promise<Region | null>;
  findByLevel(level: Region['level']): Promise<Region[]>;
  findByParentCode(parentCode: string): Promise<Region[]>;
}

export class RegionRepository extends BaseRepository<Region> implements IRegionRepository {
  async findByCode(code: string): Promise<Region | null> {
    return this.items.find(region => region.code === code) || null;
  }

  async findByLevel(level: Region['level']): Promise<Region[]> {
    return this.items.filter(region => region.level === level);
  }

  async findByParentCode(parentCode: string): Promise<Region[]> {
    return this.items.filter(region => region.parentCode === parentCode);
  }
}
