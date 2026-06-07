import { runQuery, getOne, getAll } from './database.js';
import type {
  Region,
  Ambulance,
  EmergencyCall,
  HospitalBed,
  MedicineStock,
  Alert,
  Approval,
  RegionStats,
  User,
  HeatmapData,
  RankingData,
  TrendData,
  AmbulanceStatus,
  CallStatus,
} from '../../shared/types.js';

function parseJSON<T>(value: string | null | undefined): T | undefined {
  if (!value) return undefined;
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}

function parseDate(value: string | null | undefined): Date | undefined {
  if (!value) return undefined;
  return new Date(value);
}

function parseBoolean(value: number | null | undefined): boolean | undefined {
  if (value === null || value === undefined) return undefined;
  return value === 1;
}

export class RegionRepository {
  static async getByCode(code: string): Promise<Region | undefined> {
    const row = await getOne<{
      code: string;
      name: string;
      level: string;
      parent_code?: string;
      lat?: number;
      lng?: number;
    }>('SELECT * FROM region WHERE code = ?', [code]);

    if (!row) return undefined;

    return {
      code: row.code,
      name: row.name,
      level: row.level as Region['level'],
      parentCode: row.parent_code,
      lat: row.lat,
      lng: row.lng,
    };
  }

  static async getChildren(parentCode: string): Promise<Region[]> {
    const rows = await getAll<{
      code: string;
      name: string;
      level: string;
      parent_code?: string;
      lat?: number;
      lng?: number;
    }>('SELECT * FROM region WHERE parent_code = ? ORDER BY code', [parentCode]);

    return rows.map((row) => ({
      code: row.code,
      name: row.name,
      level: row.level as Region['level'],
      parentCode: row.parent_code,
      lat: row.lat,
      lng: row.lng,
    }));
  }

  static async getAllProvinces(): Promise<Region[]> {
    const rows = await getAll<{
      code: string;
      name: string;
      level: string;
      parent_code?: string;
      lat?: number;
      lng?: number;
    }>('SELECT * FROM region WHERE level = ? ORDER BY code', ['province']);

    return rows.map((row) => ({
      code: row.code,
      name: row.name,
      level: row.level as Region['level'],
      parentCode: row.parent_code,
      lat: row.lat,
      lng: row.lng,
    }));
  }

  static async create(region: Region): Promise<void> {
    await runQuery(
      'INSERT INTO region (code, name, level, parent_code, lat, lng) VALUES (?, ?, ?, ?, ?, ?)',
      [region.code, region.name, region.level, region.parentCode, region.lat, region.lng]
    );
  }

  static async getAll(): Promise<Region[]> {
    const rows = await getAll<{
      code: string;
      name: string;
      level: string;
      parent_code?: string;
      lat?: number;
      lng?: number;
    }>('SELECT * FROM region ORDER BY code');

    return rows.map((row) => ({
      code: row.code,
      name: row.name,
      level: row.level as Region['level'],
      parentCode: row.parent_code,
      lat: row.lat,
      lng: row.lng,
    }));
  }
}

export class AmbulanceRepository {
  private static getRegionQueryPattern(regionCode: string): { sql: string; params: string[] } {
    if (regionCode === '100000') {
      return { sql: '1=1', params: [] };
    } else if (regionCode.endsWith('0000')) {
      return { sql: 'region_code LIKE ?', params: [regionCode.substring(0, 2) + '%'] };
    } else {
      return { sql: 'region_code = ?', params: [regionCode] };
    }
  }

  static async getAll(): Promise<Ambulance[]> {
    const rows = await getAll<{
      id: string;
      plate_number: string;
      region_code: string;
      status: string;
      current_lat: number;
      current_lng: number;
      driver: string;
      medical_staff: string;
      equipment: string;
      last_update_time: string;
    }>('SELECT * FROM ambulance ORDER BY plate_number');

    return rows.map((row) => ({
      id: row.id,
      plateNumber: row.plate_number,
      regionCode: row.region_code,
      status: row.status as Ambulance['status'],
      currentLocation: { lat: row.current_lat, lng: row.current_lng },
      driver: row.driver,
      medicalStaff: parseJSON<string[]>(row.medical_staff) || [],
      equipment: parseJSON<string[]>(row.equipment) || [],
      lastUpdateTime: parseDate(row.last_update_time)!,
    }));
  }

  static async getById(id: string): Promise<Ambulance | undefined> {
    const row = await getOne<{
      id: string;
      plate_number: string;
      region_code: string;
      status: string;
      current_lat: number;
      current_lng: number;
      driver: string;
      medical_staff: string;
      equipment: string;
      last_update_time: string;
    }>('SELECT * FROM ambulance WHERE id = ?', [id]);

    if (!row) return undefined;

    return {
      id: row.id,
      plateNumber: row.plate_number,
      regionCode: row.region_code,
      status: row.status as Ambulance['status'],
      currentLocation: { lat: row.current_lat, lng: row.current_lng },
      driver: row.driver,
      medicalStaff: parseJSON<string[]>(row.medical_staff) || [],
      equipment: parseJSON<string[]>(row.equipment) || [],
      lastUpdateTime: parseDate(row.last_update_time)!,
    };
  }

  static async updateLocation(id: string, lat: number, lng: number): Promise<void> {
    await runQuery(
      'UPDATE ambulance SET current_lat = ?, current_lng = ?, last_update_time = ? WHERE id = ?',
      [lat, lng, new Date().toISOString(), id]
    );
  }

  static async updateStatus(id: string, status: AmbulanceStatus): Promise<void> {
    await runQuery('UPDATE ambulance SET status = ?, last_update_time = ? WHERE id = ?', [
      status,
      new Date().toISOString(),
      id,
    ]);
  }

  static async create(ambulance: Ambulance): Promise<void> {
    await runQuery(
      'INSERT INTO ambulance (id, plate_number, region_code, status, current_lat, current_lng, driver, medical_staff, equipment, last_update_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        ambulance.id,
        ambulance.plateNumber,
        ambulance.regionCode,
        ambulance.status,
        ambulance.currentLocation.lat,
        ambulance.currentLocation.lng,
        ambulance.driver,
        JSON.stringify(ambulance.medicalStaff),
        JSON.stringify(ambulance.equipment),
        ambulance.lastUpdateTime.toISOString(),
      ]
    );
  }

  static async findByRegionCode(regionCode: string): Promise<Ambulance[]> {
    const { sql, params } = this.getRegionQueryPattern(regionCode);
    const rows = await getAll<{
      id: string;
      plate_number: string;
      region_code: string;
      status: string;
      current_lat: number;
      current_lng: number;
      driver: string;
      medical_staff: string;
      equipment: string;
      last_update_time: string;
    }>(`SELECT * FROM ambulance WHERE ${sql} ORDER BY plate_number`, params);

    return rows.map((row) => ({
      id: row.id,
      plateNumber: row.plate_number,
      regionCode: row.region_code,
      status: row.status as Ambulance['status'],
      currentLocation: { lat: row.current_lat, lng: row.current_lng },
      driver: row.driver,
      medicalStaff: parseJSON<string[]>(row.medical_staff) || [],
      equipment: parseJSON<string[]>(row.equipment) || [],
      lastUpdateTime: parseDate(row.last_update_time)!,
    }));
  }
}

export class CallRepository {
  static async getAll(): Promise<EmergencyCall[]> {
    const rows = await getAll<{
      id: string;
      call_time: string;
      region_code: string;
      address: string;
      patient_condition: string;
      severity: string;
      status: string;
      assigned_ambulance_id?: string;
      response_time?: number;
      success?: number;
    }>('SELECT * FROM emergency_call ORDER BY call_time DESC');

    return rows.map((row) => ({
      id: row.id,
      callTime: parseDate(row.call_time)!,
      regionCode: row.region_code,
      address: row.address,
      patientCondition: row.patient_condition,
      severity: row.severity as EmergencyCall['severity'],
      status: row.status as EmergencyCall['status'],
      assignedAmbulanceId: row.assigned_ambulance_id,
      responseTime: row.response_time,
      success: parseBoolean(row.success),
    }));
  }

  static async getById(id: string): Promise<EmergencyCall | undefined> {
    const row = await getOne<{
      id: string;
      call_time: string;
      region_code: string;
      address: string;
      patient_condition: string;
      severity: string;
      status: string;
      assigned_ambulance_id?: string;
      response_time?: number;
      success?: number;
    }>('SELECT * FROM emergency_call WHERE id = ?', [id]);

    if (!row) return undefined;

    return {
      id: row.id,
      callTime: parseDate(row.call_time)!,
      regionCode: row.region_code,
      address: row.address,
      patientCondition: row.patient_condition,
      severity: row.severity as EmergencyCall['severity'],
      status: row.status as EmergencyCall['status'],
      assignedAmbulanceId: row.assigned_ambulance_id,
      responseTime: row.response_time,
      success: parseBoolean(row.success),
    };
  }

  static async create(call: EmergencyCall): Promise<void> {
    await runQuery(
      'INSERT INTO emergency_call (id, call_time, region_code, address, patient_condition, severity, status, assigned_ambulance_id, response_time, success) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        call.id,
        call.callTime.toISOString(),
        call.regionCode,
        call.address,
        call.patientCondition,
        call.severity,
        call.status,
        call.assignedAmbulanceId,
        call.responseTime,
        call.success !== undefined ? (call.success ? 1 : 0) : null,
      ]
    );
  }

  static async updateStatus(id: string, status: CallStatus): Promise<void> {
    await runQuery('UPDATE emergency_call SET status = ? WHERE id = ?', [status, id]);
  }

  static async assignAmbulance(id: string, ambulanceId: string, responseTime: number): Promise<void> {
    await runQuery(
      'UPDATE emergency_call SET assigned_ambulance_id = ?, response_time = ?, status = ? WHERE id = ?',
      [ambulanceId, responseTime, 'dispatched', id]
    );
  }

  private static getRegionQueryPattern(regionCode: string): { sql: string; params: string[] } {
    if (regionCode === '100000') {
      return { sql: '1=1', params: [] };
    } else if (regionCode.endsWith('0000')) {
      return { sql: 'region_code LIKE ?', params: [regionCode.substring(0, 2) + '%'] };
    } else {
      return { sql: 'region_code = ?', params: [regionCode] };
    }
  }

  static async findByRegionCode(regionCode: string): Promise<EmergencyCall[]> {
    const { sql, params } = this.getRegionQueryPattern(regionCode);
    const rows = await getAll<{
      id: string;
      call_time: string;
      region_code: string;
      address: string;
      patient_condition: string;
      severity: string;
      status: string;
      assigned_ambulance_id?: string;
      response_time?: number;
      success?: number;
    }>(`SELECT * FROM emergency_call WHERE ${sql} ORDER BY call_time DESC`, params);

    return rows.map((row) => ({
      id: row.id,
      callTime: parseDate(row.call_time)!,
      regionCode: row.region_code,
      address: row.address,
      patientCondition: row.patient_condition,
      severity: row.severity as EmergencyCall['severity'],
      status: row.status as EmergencyCall['status'],
      assignedAmbulanceId: row.assigned_ambulance_id,
      responseTime: row.response_time,
      success: parseBoolean(row.success),
    }));
  }

  static async findByTimeRange(start: Date, end: Date): Promise<EmergencyCall[]> {
    const rows = await getAll<{
      id: string;
      call_time: string;
      region_code: string;
      address: string;
      patient_condition: string;
      severity: string;
      status: string;
      assigned_ambulance_id?: string;
      response_time?: number;
      success?: number;
    }>('SELECT * FROM emergency_call WHERE call_time >= ? AND call_time <= ? ORDER BY call_time DESC', 
       [start.toISOString(), end.toISOString()]);

    return rows.map((row) => ({
      id: row.id,
      callTime: parseDate(row.call_time)!,
      regionCode: row.region_code,
      address: row.address,
      patientCondition: row.patient_condition,
      severity: row.severity as EmergencyCall['severity'],
      status: row.status as EmergencyCall['status'],
      assignedAmbulanceId: row.assigned_ambulance_id,
      responseTime: row.response_time,
      success: parseBoolean(row.success),
    }));
  }

  static async findByRegionAndTimeRange(regionCode: string, start: Date, end: Date): Promise<EmergencyCall[]> {
    const { sql, params } = this.getRegionQueryPattern(regionCode);
    const rows = await getAll<{
      id: string;
      call_time: string;
      region_code: string;
      address: string;
      patient_condition: string;
      severity: string;
      status: string;
      assigned_ambulance_id?: string;
      response_time?: number;
      success?: number;
    }>(`SELECT * FROM emergency_call WHERE ${sql} AND call_time >= ? AND call_time <= ? ORDER BY call_time DESC`, 
       [...params, start.toISOString(), end.toISOString()]);

    return rows.map((row) => ({
      id: row.id,
      callTime: parseDate(row.call_time)!,
      regionCode: row.region_code,
      address: row.address,
      patientCondition: row.patient_condition,
      severity: row.severity as EmergencyCall['severity'],
      status: row.status as EmergencyCall['status'],
      assignedAmbulanceId: row.assigned_ambulance_id,
      responseTime: row.response_time,
      success: parseBoolean(row.success),
    }));
  }
}

export class AlertRepository {
  static async getAll(): Promise<Alert[]> {
    const rows = await getAll<{
      id: string;
      type: string;
      level: number;
      region_code: string;
      trigger_time: string;
      trigger_value: number;
      threshold: number;
      status: string;
      escalation_time?: string;
      resolved_time?: string;
      description?: string;
    }>('SELECT * FROM alert ORDER BY trigger_time DESC');

    return rows.map((row) => ({
      id: row.id,
      type: row.type as Alert['type'],
      level: row.level as 1 | 2,
      regionCode: row.region_code,
      triggerTime: parseDate(row.trigger_time)!,
      triggerValue: row.trigger_value,
      threshold: row.threshold,
      status: row.status as Alert['status'],
      escalationTime: parseDate(row.escalation_time),
      resolvedTime: parseDate(row.resolved_time),
      description: row.description,
    }));
  }

  static async getById(id: string): Promise<Alert | undefined> {
    const row = await getOne<{
      id: string;
      type: string;
      level: number;
      region_code: string;
      trigger_time: string;
      trigger_value: number;
      threshold: number;
      status: string;
      escalation_time?: string;
      resolved_time?: string;
      description?: string;
    }>('SELECT * FROM alert WHERE id = ?', [id]);

    if (!row) return undefined;

    return {
      id: row.id,
      type: row.type as Alert['type'],
      level: row.level as 1 | 2,
      regionCode: row.region_code,
      triggerTime: parseDate(row.trigger_time)!,
      triggerValue: row.trigger_value,
      threshold: row.threshold,
      status: row.status as Alert['status'],
      escalationTime: parseDate(row.escalation_time),
      resolvedTime: parseDate(row.resolved_time),
      description: row.description,
    };
  }

  static async create(alert: Alert): Promise<void> {
    await runQuery(
      'INSERT INTO alert (id, type, level, region_code, trigger_time, trigger_value, threshold, status, escalation_time, resolved_time, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        alert.id,
        alert.type,
        alert.level,
        alert.regionCode,
        alert.triggerTime.toISOString(),
        alert.triggerValue,
        alert.threshold,
        alert.status,
        alert.escalationTime?.toISOString() || null,
        alert.resolvedTime?.toISOString() || null,
        alert.description,
      ]
    );
  }

  static async updateStatus(id: string, status: Alert['status']): Promise<void> {
    const now = new Date().toISOString();
    if (status === 'resolved') {
      await runQuery('UPDATE alert SET status = ?, resolved_time = ? WHERE id = ?', [status, now, id]);
    } else if (status === 'escalated') {
      await runQuery('UPDATE alert SET status = ?, escalation_time = ? WHERE id = ?', [status, now, id]);
    } else {
      await runQuery('UPDATE alert SET status = ? WHERE id = ?', [status, id]);
    }
  }

  static async checkActiveAlerts(regionCode?: string): Promise<Alert[]> {
    let sql = 'SELECT * FROM alert WHERE status IN (?, ?, ?) ORDER BY trigger_time DESC';
    let params: any[] = ['active', 'acknowledged', 'escalated'];

    if (regionCode) {
      sql = 'SELECT * FROM alert WHERE region_code = ? AND status IN (?, ?, ?) ORDER BY trigger_time DESC';
      params = [regionCode, 'active', 'acknowledged', 'escalated'];
    }

    const rows = await getAll<{
      id: string;
      type: string;
      level: number;
      region_code: string;
      trigger_time: string;
      trigger_value: number;
      threshold: number;
      status: string;
      escalation_time?: string;
      resolved_time?: string;
      description?: string;
    }>(sql, params);

    return rows.map((row) => ({
      id: row.id,
      type: row.type as Alert['type'],
      level: row.level as 1 | 2,
      regionCode: row.region_code,
      triggerTime: parseDate(row.trigger_time)!,
      triggerValue: row.trigger_value,
      threshold: row.threshold,
      status: row.status as Alert['status'],
      escalationTime: parseDate(row.escalation_time),
      resolvedTime: parseDate(row.resolved_time),
      description: row.description,
    }));
  }
}

export class ApprovalRepository {
  static async getAll(): Promise<Approval[]> {
    const rows = await getAll<{
      id: string;
      alert_id: string;
      type: string;
      status: string;
      current_step: number;
      applicant: string;
      apply_time: string;
      steps: string;
      dispatch_plan?: string;
    }>('SELECT * FROM approval ORDER BY apply_time DESC');

    return rows.map((row) => ({
      id: row.id,
      alertId: row.alert_id,
      type: row.type as Approval['type'],
      status: row.status as Approval['status'],
      currentStep: row.current_step as 1 | 2 | 3,
      applicant: row.applicant,
      applyTime: parseDate(row.apply_time)!,
      steps: parseJSON<Approval['steps']>(row.steps) || [],
      dispatchPlan: parseJSON<Approval['dispatchPlan']>(row.dispatch_plan),
    }));
  }

  static async getById(id: string): Promise<Approval | undefined> {
    const row = await getOne<{
      id: string;
      alert_id: string;
      type: string;
      status: string;
      current_step: number;
      applicant: string;
      apply_time: string;
      steps: string;
      dispatch_plan?: string;
    }>('SELECT * FROM approval WHERE id = ?', [id]);

    if (!row) return undefined;

    return {
      id: row.id,
      alertId: row.alert_id,
      type: row.type as Approval['type'],
      status: row.status as Approval['status'],
      currentStep: row.current_step as 1 | 2 | 3,
      applicant: row.applicant,
      applyTime: parseDate(row.apply_time)!,
      steps: parseJSON<Approval['steps']>(row.steps) || [],
      dispatchPlan: parseJSON<Approval['dispatchPlan']>(row.dispatch_plan),
    };
  }

  static async create(approval: Approval): Promise<void> {
    await runQuery(
      'INSERT INTO approval (id, alert_id, type, status, current_step, applicant, apply_time, steps, dispatch_plan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        approval.id,
        approval.alertId,
        approval.type,
        approval.status,
        approval.currentStep,
        approval.applicant,
        approval.applyTime.toISOString(),
        JSON.stringify(approval.steps),
        approval.dispatchPlan ? JSON.stringify(approval.dispatchPlan) : null,
      ]
    );
  }

  static async approve(id: string, step: 1 | 2 | 3, comment?: string): Promise<void> {
    const row = await getOne<{ steps: string; current_step: number; type: string }>(
      'SELECT steps, current_step, type FROM approval WHERE id = ?',
      [id]
    );

    if (!row) throw new Error('Approval not found');

    const steps = parseJSON<Approval['steps']>(row.steps) || [];
    const stepIndex = steps.findIndex((s) => s.step === step);

    if (stepIndex === -1) throw new Error('Invalid step');

    steps[stepIndex].status = 'approved';
    steps[stepIndex].comment = comment;
    steps[stepIndex].approveTime = new Date();

    let newStatus: Approval['status'];
    let newStep: 1 | 2 | 3 = row.current_step as 1 | 2 | 3;

    if (step === 3) {
      newStatus = 'approved';
    } else {
      newStep = (step + 1) as 1 | 2 | 3;
      if (row.type === 'cross-region-dispatch') {
        newStatus = step === 1 ? 'pending-director' : 'pending-bureau';
      } else {
        newStatus = step === 1 ? 'pending-director' : 'pending-bureau';
      }
    }

    await runQuery(
      'UPDATE approval SET status = ?, current_step = ?, steps = ? WHERE id = ?',
      [newStatus, newStep, JSON.stringify(steps), id]
    );
  }

  static async reject(id: string, step: 1 | 2 | 3, comment?: string): Promise<void> {
    const row = await getOne<{ steps: string }>('SELECT steps FROM approval WHERE id = ?', [id]);

    if (!row) throw new Error('Approval not found');

    const steps = parseJSON<Approval['steps']>(row.steps) || [];
    const stepIndex = steps.findIndex((s) => s.step === step);

    if (stepIndex === -1) throw new Error('Invalid step');

    steps[stepIndex].status = 'rejected';
    steps[stepIndex].comment = comment;
    steps[stepIndex].approveTime = new Date();

    await runQuery(
      'UPDATE approval SET status = ?, steps = ? WHERE id = ?',
      ['rejected', JSON.stringify(steps), id]
    );
  }
}

export class StatsRepository {
  static async getStats(regionCode: string, period: RegionStats['period']): Promise<RegionStats | undefined> {
    const row = await getOne<{
      id: string;
      region_code: string;
      period: string;
      period_start: string;
      period_end: string;
      total_calls: number;
      avg_response_time: number;
      dispatch_rate: number;
      success_rate: number;
      transfer_rate: number;
      idle_rate: number;
    }>(
      'SELECT * FROM region_stats WHERE region_code = ? AND period = ? ORDER BY period_start DESC LIMIT 1',
      [regionCode, period]
    );

    if (!row) return undefined;

    return {
      regionCode: row.region_code,
      period: row.period as RegionStats['period'],
      periodStart: parseDate(row.period_start)!,
      periodEnd: parseDate(row.period_end)!,
      totalCalls: row.total_calls,
      avgResponseTime: row.avg_response_time,
      dispatchRate: row.dispatch_rate,
      successRate: row.success_rate,
      transferRate: row.transfer_rate,
      idleRate: row.idle_rate,
    };
  }

  static async getHeatmapData(period: RegionStats['period']): Promise<HeatmapData[]> {
    const rows = await getAll<{
      region_code: string;
      region_name: string;
      total_calls: number;
    }>(
      `SELECT rs.region_code, r.name as region_name, rs.total_calls
       FROM region_stats rs
       JOIN region r ON rs.region_code = r.code
       WHERE rs.period = ?
       ORDER BY rs.period_start DESC
       LIMIT 34`,
      [period]
    );

    return rows.map((row) => ({
      regionCode: row.region_code,
      regionName: row.region_name,
      value: row.total_calls,
    }));
  }

  static async getRanking(period: RegionStats['period'], limit: number = 10): Promise<RankingData[]> {
    const rows = await getAll<{
      region_code: string;
      region_name: string;
      avg_response_time: number;
    }>(
      `SELECT rs.region_code, r.name as region_name, rs.avg_response_time
       FROM region_stats rs
       JOIN region r ON rs.region_code = r.code
       WHERE rs.period = ?
       ORDER BY rs.avg_response_time ASC
       LIMIT ?`,
      [period, limit]
    );

    return rows.map((row) => ({
      regionCode: row.region_code,
      regionName: row.region_name,
      avgResponseTime: row.avg_response_time,
    }));
  }

  static async getTrendData(regionCode: string, period: RegionStats['period'], limit: number = 30): Promise<TrendData[]> {
    const rows = await getAll<{
      period_start: string;
      total_calls: number;
      avg_response_time: number;
      dispatch_rate: number;
      success_rate: number;
    }>(
      `SELECT period_start, total_calls, avg_response_time, dispatch_rate, success_rate
       FROM region_stats
       WHERE region_code = ? AND period = ?
       ORDER BY period_start DESC
       LIMIT ?`,
      [regionCode, period, limit]
    );

    return rows
      .reverse()
      .map((row) => ({
        time: row.period_start,
        totalCalls: row.total_calls,
        avgResponseTime: row.avg_response_time,
        dispatchRate: row.dispatch_rate,
        successRate: row.success_rate,
      }));
  }

  static async create(stats: RegionStats): Promise<void> {
    const id = `${stats.regionCode}-${stats.period}-${stats.periodStart.toISOString()}`;
    await runQuery(
      'INSERT INTO region_stats (id, region_code, period, period_start, period_end, total_calls, avg_response_time, dispatch_rate, success_rate, transfer_rate, idle_rate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        id,
        stats.regionCode,
        stats.period,
        stats.periodStart.toISOString(),
        stats.periodEnd.toISOString(),
        stats.totalCalls,
        stats.avgResponseTime,
        stats.dispatchRate,
        stats.successRate,
        stats.transferRate,
        stats.idleRate,
      ]
    );
  }
}

export class BedRepository {
  static async getAll(): Promise<HospitalBed[]> {
    const rows = await getAll<{
      id: string;
      hospital_name: string;
      region_code: string;
      total_beds: number;
      available_beds: number;
      icu_beds: number;
      available_icu_beds: number;
      last_update_time: string;
    }>('SELECT * FROM hospital_bed ORDER BY hospital_name');

    return rows.map((row) => ({
      id: row.id,
      hospitalName: row.hospital_name,
      regionCode: row.region_code,
      totalBeds: row.total_beds,
      availableBeds: row.available_beds,
      icuBeds: row.icu_beds,
      availableIcuBeds: row.available_icu_beds,
      lastUpdateTime: parseDate(row.last_update_time)!,
    }));
  }

  static async getById(id: string): Promise<HospitalBed | undefined> {
    const row = await getOne<{
      id: string;
      hospital_name: string;
      region_code: string;
      total_beds: number;
      available_beds: number;
      icu_beds: number;
      available_icu_beds: number;
      last_update_time: string;
    }>('SELECT * FROM hospital_bed WHERE id = ?', [id]);

    if (!row) return undefined;

    return {
      id: row.id,
      hospitalName: row.hospital_name,
      regionCode: row.region_code,
      totalBeds: row.total_beds,
      availableBeds: row.available_beds,
      icuBeds: row.icu_beds,
      availableIcuBeds: row.available_icu_beds,
      lastUpdateTime: parseDate(row.last_update_time)!,
    };
  }

  static async getByRegion(regionCode: string): Promise<HospitalBed[]> {
    const rows = await getAll<{
      id: string;
      hospital_name: string;
      region_code: string;
      total_beds: number;
      available_beds: number;
      icu_beds: number;
      available_icu_beds: number;
      last_update_time: string;
    }>('SELECT * FROM hospital_bed WHERE region_code = ? ORDER BY hospital_name', [regionCode]);

    return rows.map((row) => ({
      id: row.id,
      hospitalName: row.hospital_name,
      regionCode: row.region_code,
      totalBeds: row.total_beds,
      availableBeds: row.available_beds,
      icuBeds: row.icu_beds,
      availableIcuBeds: row.available_icu_beds,
      lastUpdateTime: parseDate(row.last_update_time)!,
    }));
  }

  static async create(bed: HospitalBed): Promise<void> {
    await runQuery(
      'INSERT INTO hospital_bed (id, hospital_name, region_code, total_beds, available_beds, icu_beds, available_icu_beds, last_update_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        bed.id,
        bed.hospitalName,
        bed.regionCode,
        bed.totalBeds,
        bed.availableBeds,
        bed.icuBeds,
        bed.availableIcuBeds,
        bed.lastUpdateTime.toISOString(),
      ]
    );
  }

  static async update(id: string, availableBeds: number, availableIcuBeds: number): Promise<void> {
    await runQuery(
      'UPDATE hospital_bed SET available_beds = ?, available_icu_beds = ?, last_update_time = ? WHERE id = ?',
      [availableBeds, availableIcuBeds, new Date().toISOString(), id]
    );
  }
}

export class MedicineRepository {
  static async getAll(): Promise<MedicineStock[]> {
    const rows = await getAll<{
      id: string;
      hospital_name: string;
      region_code: string;
      medicine_name: string;
      stock: number;
      unit: string;
      min_stock: number;
      last_update_time: string;
    }>('SELECT * FROM medicine_stock ORDER BY hospital_name, medicine_name');

    return rows.map((row) => ({
      id: row.id,
      hospitalName: row.hospital_name,
      regionCode: row.region_code,
      medicineName: row.medicine_name,
      stock: row.stock,
      unit: row.unit,
      minStock: row.min_stock,
      lastUpdateTime: parseDate(row.last_update_time)!,
    }));
  }

  static async getById(id: string): Promise<MedicineStock | undefined> {
    const row = await getOne<{
      id: string;
      hospital_name: string;
      region_code: string;
      medicine_name: string;
      stock: number;
      unit: string;
      min_stock: number;
      last_update_time: string;
    }>('SELECT * FROM medicine_stock WHERE id = ?', [id]);

    if (!row) return undefined;

    return {
      id: row.id,
      hospitalName: row.hospital_name,
      regionCode: row.region_code,
      medicineName: row.medicine_name,
      stock: row.stock,
      unit: row.unit,
      minStock: row.min_stock,
      lastUpdateTime: parseDate(row.last_update_time)!,
    };
  }

  static async getByRegion(regionCode: string): Promise<MedicineStock[]> {
    const rows = await getAll<{
      id: string;
      hospital_name: string;
      region_code: string;
      medicine_name: string;
      stock: number;
      unit: string;
      min_stock: number;
      last_update_time: string;
    }>('SELECT * FROM medicine_stock WHERE region_code = ? ORDER BY hospital_name, medicine_name', [regionCode]);

    return rows.map((row) => ({
      id: row.id,
      hospitalName: row.hospital_name,
      regionCode: row.region_code,
      medicineName: row.medicine_name,
      stock: row.stock,
      unit: row.unit,
      minStock: row.min_stock,
      lastUpdateTime: parseDate(row.last_update_time)!,
    }));
  }

  static async getLowStock(regionCode?: string): Promise<MedicineStock[]> {
    let sql = 'SELECT * FROM medicine_stock WHERE stock < min_stock ORDER BY stock ASC';
    let params: any[] = [];

    if (regionCode) {
      sql = 'SELECT * FROM medicine_stock WHERE region_code = ? AND stock < min_stock ORDER BY stock ASC';
      params = [regionCode];
    }

    const rows = await getAll<{
      id: string;
      hospital_name: string;
      region_code: string;
      medicine_name: string;
      stock: number;
      unit: string;
      min_stock: number;
      last_update_time: string;
    }>(sql, params);

    return rows.map((row) => ({
      id: row.id,
      hospitalName: row.hospital_name,
      regionCode: row.region_code,
      medicineName: row.medicine_name,
      stock: row.stock,
      unit: row.unit,
      minStock: row.min_stock,
      lastUpdateTime: parseDate(row.last_update_time)!,
    }));
  }

  static async create(medicine: MedicineStock): Promise<void> {
    await runQuery(
      'INSERT INTO medicine_stock (id, hospital_name, region_code, medicine_name, stock, unit, min_stock, last_update_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        medicine.id,
        medicine.hospitalName,
        medicine.regionCode,
        medicine.medicineName,
        medicine.stock,
        medicine.unit,
        medicine.minStock,
        medicine.lastUpdateTime.toISOString(),
      ]
    );
  }

  static async updateStock(id: string, stock: number): Promise<void> {
    await runQuery(
      'UPDATE medicine_stock SET stock = ?, last_update_time = ? WHERE id = ?',
      [stock, new Date().toISOString(), id]
    );
  }
}

export class UserRepository {
  static async getAll(): Promise<User[]> {
    const rows = await getAll<{
      id: string;
      username: string;
      role: string;
      name: string;
      region_code?: string;
    }>('SELECT id, username, role, name, region_code FROM user ORDER BY username');

    return rows.map((row) => ({
      id: row.id,
      username: row.username,
      role: row.role as User['role'],
      name: row.name,
      regionCode: row.region_code,
    }));
  }

  static async getById(id: string): Promise<User | undefined> {
    const row = await getOne<{
      id: string;
      username: string;
      role: string;
      name: string;
      region_code?: string;
    }>('SELECT id, username, role, name, region_code FROM user WHERE id = ?', [id]);

    if (!row) return undefined;

    return {
      id: row.id,
      username: row.username,
      role: row.role as User['role'],
      name: row.name,
      regionCode: row.region_code,
    };
  }

  static async getByUsername(username: string): Promise<User | undefined> {
    const row = await getOne<{
      id: string;
      username: string;
      role: string;
      name: string;
      region_code?: string;
    }>('SELECT id, username, role, name, region_code FROM user WHERE username = ?', [username]);

    if (!row) return undefined;

    return {
      id: row.id,
      username: row.username,
      role: row.role as User['role'],
      name: row.name,
      regionCode: row.region_code,
    };
  }

  static async getByUsernameWithPassword(username: string): Promise<{ user: User; passwordHash: string } | undefined> {
    const row = await getOne<{
      id: string;
      username: string;
      password_hash: string;
      role: string;
      name: string;
      region_code?: string;
    }>('SELECT * FROM user WHERE username = ?', [username]);

    if (!row) return undefined;

    return {
      user: {
        id: row.id,
        username: row.username,
        role: row.role as User['role'],
        name: row.name,
        regionCode: row.region_code,
      },
      passwordHash: row.password_hash,
    };
  }

  static async create(user: User, passwordHash: string): Promise<void> {
    await runQuery(
      'INSERT INTO user (id, username, password_hash, role, name, region_code) VALUES (?, ?, ?, ?, ?, ?)',
      [user.id, user.username, passwordHash, user.role, user.name, user.regionCode]
    );
  }
}
