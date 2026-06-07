import { create } from 'zustand';
import type { Alert, AlertType, TrendData } from '../../shared/types';
import { api } from '../utils/api';

export interface AlertFilter {
  level?: 1 | 2;
  status?: Alert['status'];
  type?: AlertType;
  timeRange?: { start: string; end: string };
  searchText?: string;
}

interface AlertProcessingHistory {
  id: string;
  alertId: string;
  action: string;
  operator: string;
  role: string;
  time: Date;
  remark?: string;
}

interface AlertState {
  alerts: Alert[];
  selectedAlertId: string | null;
  filter: AlertFilter;
  loading: boolean;
  processingHistory: AlertProcessingHistory[];
  responseTimeTrend: TrendData[];
  idleRateTrend: TrendData[];

  setFilter: (filter: Partial<AlertFilter>) => void;
  selectAlert: (alertId: string | null) => void;
  fetchAlerts: (regionCode?: string) => Promise<void>;
  fetchAlertDetail: (alertId: string) => Promise<void>;
  fetchProcessingHistory: (alertId: string) => Promise<void>;
  fetchTrendData: (regionCode: string, alertType: AlertType) => Promise<void>;
  acknowledgeAlert: (alertId: string) => Promise<void>;
  resolveAlert: (alertId: string) => Promise<void>;
  escalateAlert: (alertId: string) => Promise<void>;
  setLoading: (loading: boolean) => void;
}

export const useAlertStore = create<AlertState>((set, get) => ({
  alerts: [],
  selectedAlertId: null,
  filter: {},
  loading: false,
  processingHistory: [],
  responseTimeTrend: [],
  idleRateTrend: [],

  setFilter: (filter) => {
    set((state) => ({
      filter: { ...state.filter, ...filter },
    }));
  },

  selectAlert: (alertId) => {
    set({ selectedAlertId: alertId });
  },

  fetchAlerts: async (regionCode) => {
    set({ loading: true });
    try {
      const { filter } = get();
      const alerts = await api.getAlerts({
        regionCode,
        level: filter.level,
        status: filter.status,
      });
      set({ alerts, loading: false });
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  fetchAlertDetail: async (alertId) => {
    set({ loading: true });
    try {
      const alert = await api.getAlert(alertId);
      set((state) => ({
        alerts: state.alerts.map((a) => (a.id === alertId ? alert : a)),
        loading: false,
      }));
    } catch (error) {
      set({ loading: false });
      throw error;
    }
  },

  fetchProcessingHistory: async (alertId) => {
    const mockHistory: AlertProcessingHistory[] = [
      {
        id: '1',
        alertId,
        action: '预警触发',
        operator: '系统',
        role: '系统监控',
        time: new Date(Date.now() - 3600000 * 2),
        remark: '响应时间超过阈值5分钟',
      },
      {
        id: '2',
        alertId,
        action: '预警确认',
        operator: '张调度',
        role: '调度员',
        time: new Date(Date.now() - 3600000 * 1.5),
        remark: '已确认，正在处理中',
      },
      {
        id: '3',
        alertId,
        action: '申请调车',
        operator: '张调度',
        role: '调度员',
        time: new Date(Date.now() - 3600000),
        remark: '申请从A区调派2辆救护车支援',
      },
    ];
    set({ processingHistory: mockHistory });
  },

  fetchTrendData: async (regionCode, alertType) => {
    const trendData: TrendData[] = [];
    for (let i = 23; i >= 0; i--) {
      const time = new Date(Date.now() - i * 3600000);
      const baseValue = alertType === 'response-time' ? 280 : 0.35;
      trendData.push({
        time: `${time.getHours().toString().padStart(2, '0')}:00`,
        totalCalls: Math.floor(Math.random() * 50) + 30,
        avgResponseTime: baseValue + (Math.random() - 0.5) * (alertType === 'response-time' ? 120 : 0.15),
        dispatchRate: 0.85 + Math.random() * 0.1,
        successRate: 0.9 + Math.random() * 0.05,
      });
    }

    if (alertType === 'response-time') {
      set({ responseTimeTrend: trendData });
    } else if (alertType === 'idle-rate') {
      set({ idleRateTrend: trendData });
    }
  },

  acknowledgeAlert: async (alertId) => {
    const updatedAlert = await api.acknowledgeAlert(alertId);
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === alertId ? updatedAlert : a)),
    }));
  },

  resolveAlert: async (alertId) => {
    const updatedAlert = await api.resolveAlert(alertId);
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === alertId ? updatedAlert : a)),
    }));
  },

  escalateAlert: async (alertId) => {
    const updatedAlert = await api.getAlert(alertId);
    const escalated: Alert = {
      ...updatedAlert,
      status: 'escalated',
      escalationTime: new Date(),
    };
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === alertId ? escalated : a)),
    }));
  },

  setLoading: (loading) => {
    set({ loading });
  },
}));
