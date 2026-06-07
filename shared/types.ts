export interface Region {
  code: string;
  name: string;
  level: 'country' | 'province' | 'city' | 'district';
  parentCode?: string;
  lat?: number;
  lng?: number;
}

export interface Ambulance {
  id: string;
  plateNumber: string;
  regionCode: string;
  status: 'idle' | 'on-duty' | 'on-mission' | 'maintenance';
  currentLocation: { lat: number; lng: number };
  driver: string;
  medicalStaff: string[];
  equipment: string[];
  lastUpdateTime: Date;
}

export interface EmergencyCall {
  id: string;
  callTime: Date;
  regionCode: string;
  address: string;
  patientCondition: string;
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
  status: 'pending' | 'dispatched' | 'arrived' | 'transported' | 'completed';
  assignedAmbulanceId?: string;
  responseTime?: number;
  success?: boolean;
}

export interface HospitalBed {
  id: string;
  hospitalName: string;
  regionCode: string;
  totalBeds: number;
  availableBeds: number;
  icuBeds: number;
  availableIcuBeds: number;
  lastUpdateTime: Date;
}

export interface MedicineStock {
  id: string;
  hospitalName: string;
  regionCode: string;
  medicineName: string;
  stock: number;
  unit: string;
  minStock: number;
  lastUpdateTime: Date;
}

export type AlertType = 'response-time' | 'idle-rate' | 'bed-shortage' | 'medicine-shortage';

export interface Alert {
  id: string;
  type: AlertType;
  level: 1 | 2;
  regionCode: string;
  regionName?: string;
  triggerTime: Date;
  triggerValue: number;
  threshold: number;
  status: 'active' | 'acknowledged' | 'resolved' | 'escalated';
  escalationTime?: Date;
  resolvedTime?: Date;
  description?: string;
}

export type ApprovalType = 'cross-region-dispatch' | 'temporary-station';
export type ApprovalStatus = 'pending-dispatcher' | 'pending-director' | 'pending-bureau' | 'approved' | 'rejected';

export interface ApprovalStep {
  step: 1 | 2 | 3;
  approver: string;
  role: string;
  status: 'pending' | 'approved' | 'rejected';
  comment?: string;
  approveTime?: Date;
}

export interface DispatchPlan {
  sourceRegion: string;
  sourceRegionName?: string;
  targetRegion: string;
  targetRegionName?: string;
  ambulanceIds: string[];
  estimatedArrivalTime: number;
  reason: string;
}

export interface Approval {
  id: string;
  alertId: string;
  type: ApprovalType;
  status: ApprovalStatus;
  currentStep: 1 | 2 | 3;
  applicant: string;
  applyTime: Date;
  steps: ApprovalStep[];
  dispatchPlan?: DispatchPlan;
}

export interface RegionStats {
  regionCode: string;
  regionName?: string;
  period: 'hour' | 'day' | 'week' | 'month';
  periodStart: Date;
  periodEnd: Date;
  totalCalls: number;
  avgResponseTime: number;
  dispatchRate: number;
  successRate: number;
  transferRate: number;
  idleRate: number;
}

export interface User {
  id: string;
  username: string;
  role: 'dispatcher' | 'director' | 'bureau' | 'chief';
  name: string;
  regionCode?: string;
}

export interface HeatmapData {
  regionCode: string;
  regionName: string;
  value: number;
}

export interface RankingData {
  regionCode: string;
  regionName: string;
  avgResponseTime: number;
}

export interface TrendData {
  time: string;
  totalCalls: number;
  avgResponseTime: number;
  dispatchRate: number;
  successRate: number;
}

export type AmbulanceStatus = Ambulance['status'];
export type CallSeverity = EmergencyCall['severity'];
export type CallStatus = EmergencyCall['status'];
