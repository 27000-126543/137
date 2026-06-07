import type {
  Region,
  Ambulance,
  EmergencyCall,
  Alert,
  Approval,
  RegionStats,
  HeatmapData,
  RankingData,
  TrendData,
  User,
  DispatchPlan,
} from '../../shared/types';

const API_BASE_URL = 'http://localhost:3001/api';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

interface FetchOptions extends RequestInit {
  params?: { [key: string]: string | number | boolean | undefined };
}

async function fetchWrapper<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { params, ...fetchOptions } = options;

  let url = `${API_BASE_URL}${endpoint}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const response = await fetch(url, {
    ...fetchOptions,
    headers: {
      ...defaultHeaders,
      ...fetchOptions.headers,
    },
  });

  const data = (await response.json()) as ApiResponse<T>;

  if (!data.success) {
    throw new Error(data.error || '请求失败');
  }

  return data.data;
}

export interface GetAmbulancesParams {
  regionCode?: string;
  status?: Ambulance['status'];
}

export interface GetCallsParams {
  regionCode?: string;
  status?: EmergencyCall['status'];
  severity?: EmergencyCall['severity'];
}

export interface GetAlertsParams {
  level?: number;
  status?: Alert['status'];
  regionCode?: string;
}

export interface GetApprovalsParams {
  status?: Approval['status'];
  role?: string;
}

export interface GetStatsParams {
  regionCode: string;
  period?: RegionStats['period'];
}

export interface GetTrendParams {
  regionCode: string;
  days?: number;
}

export interface LoginData {
  username: string;
  password: string;
}

export interface CreateApprovalData {
  alertId: string;
  type: Approval['type'];
  dispatchPlan: DispatchPlan;
  applicant: string;
}

export interface ApproveApprovalData {
  step: 1 | 2 | 3;
  approver: string;
  role: string;
  comment?: string;
}

export interface RejectApprovalData {
  step: 1 | 2 | 3;
  approver: string;
  role: string;
  comment?: string;
}

export interface AmbulanceTrack {
  ambulanceId: string;
  currentLocation: { lat: number; lng: number };
  track: Array<{ lat: number; lng: number; time: string }>;
}

export const api = {
  getRegions: (): Promise<Region[]> =>
    fetchWrapper<Region[]>('/regions'),

  getRegion: (code: string): Promise<Region> =>
    fetchWrapper<Region>(`/regions/${code}`),

  getRegionChildren: (code: string): Promise<Region[]> =>
    fetchWrapper<Region[]>(`/regions/${code}/children`),

  getAmbulances: (params?: GetAmbulancesParams): Promise<Ambulance[]> =>
    fetchWrapper<Ambulance[]>('/ambulances', { params: params as FetchOptions['params'] }),

  getAmbulance: (id: string): Promise<Ambulance> =>
    fetchWrapper<Ambulance>(`/ambulances/${id}`),

  getAmbulanceTrack: (id: string): Promise<AmbulanceTrack> =>
    fetchWrapper<AmbulanceTrack>(`/ambulances/${id}/track`),

  getCalls: (params?: GetCallsParams): Promise<EmergencyCall[]> =>
    fetchWrapper<EmergencyCall[]>('/calls', { params: params as FetchOptions['params'] }),

  getCall: (id: string): Promise<EmergencyCall> =>
    fetchWrapper<EmergencyCall>(`/calls/${id}`),

  getAlerts: (params?: GetAlertsParams): Promise<Alert[]> =>
    fetchWrapper<Alert[]>('/alerts', { params: params as FetchOptions['params'] }),

  getAlert: (id: string): Promise<Alert> =>
    fetchWrapper<Alert>(`/alerts/${id}`),

  acknowledgeAlert: (id: string): Promise<Alert> =>
    fetchWrapper<Alert>(`/alerts/${id}/acknowledge`, { method: 'POST' }),

  resolveAlert: (id: string): Promise<Alert> =>
    fetchWrapper<Alert>(`/alerts/${id}/resolve`, { method: 'POST' }),

  getApprovals: (params?: GetApprovalsParams): Promise<Approval[]> =>
    fetchWrapper<Approval[]>('/approvals', { params: params as FetchOptions['params'] }),

  getApproval: (id: string): Promise<Approval> =>
    fetchWrapper<Approval>(`/approvals/${id}`),

  createApproval: (data: CreateApprovalData): Promise<Approval> =>
    fetchWrapper<Approval>('/approvals', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  approveApproval: (id: string, data: ApproveApprovalData): Promise<Approval> =>
    fetchWrapper<Approval>(`/approvals/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  rejectApproval: (id: string, data: RejectApprovalData): Promise<Approval> =>
    fetchWrapper<Approval>(`/approvals/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getStats: (params: GetStatsParams): Promise<RegionStats> =>
    fetchWrapper<RegionStats>('/stats', { params: params as unknown as FetchOptions['params'] }),

  getHeatmapData: (regionCode: string): Promise<HeatmapData[]> =>
    fetchWrapper<HeatmapData[]>('/stats/heatmap', { params: { regionCode } }),

  getRanking: (regionCode: string): Promise<RankingData[]> =>
    fetchWrapper<RankingData[]>('/stats/ranking', { params: { regionCode } }),

  getTrend: (params: GetTrendParams): Promise<TrendData[]> =>
    fetchWrapper<TrendData[]>('/stats/trend', { params: params as unknown as FetchOptions['params'] }),

  login: (data: LoginData): Promise<User> =>
    fetchWrapper<User>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};
