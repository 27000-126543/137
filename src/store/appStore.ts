import { create } from 'zustand';
import type {
  Ambulance,
  Alert,
  EmergencyCall,
  RegionStats,
  HeatmapData,
  RankingData,
  TrendData,
  User,
} from '../../shared/types';
import { api } from '../utils/api';

interface CurrentRegion {
  code: string;
  name: string;
}

interface AppState {
  currentRegion: CurrentRegion | null;
  user: User | null;
  ambulances: Ambulance[];
  activeAlerts: Alert[];
  recentCalls: EmergencyCall[];
  stats: RegionStats | null;
  heatmapData: HeatmapData[];
  rankingData: RankingData[];
  trendData: TrendData[];
  loading: boolean;
  error: string | null;

  setCurrentRegion: (code: string, name: string) => void;
  setUser: (user: User | null) => void;
  setAmbulances: (ambulances: Ambulance[]) => void;
  updateAmbulanceLocation: (ambulanceId: string, location: { lat: number; lng: number }) => void;
  setActiveAlerts: (alerts: Alert[]) => void;
  addAlert: (alert: Alert) => void;
  updateAlert: (alert: Alert) => void;
  addCall: (call: EmergencyCall) => void;
  updateCall: (call: EmergencyCall) => void;
  setStats: (stats: RegionStats | null) => void;
  setHeatmapData: (data: HeatmapData[]) => void;
  setRankingData: (data: RankingData[]) => void;
  setTrendData: (data: TrendData[]) => void;
  fetchAllData: (regionCode?: string) => Promise<void>;
  logout: () => void;
  setError: (error: string | null) => void;
}

const DEFAULT_REGION_CODE = '100000';

const getStoredUser = (): User | null => {
  try {
    const stored = localStorage.getItem('ems_user');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // ignore
  }
  return null;
};

export const useAppStore = create<AppState>((set, get) => ({
  currentRegion: null,
  user: getStoredUser(),
  ambulances: [],
  activeAlerts: [],
  recentCalls: [],
  stats: null,
  heatmapData: [],
  rankingData: [],
  trendData: [],
  loading: false,
  error: null,

  setCurrentRegion: (code: string, name: string) => {
    set({ currentRegion: { code, name } });
  },

  setUser: (user: User | null) => {
    set({ user });
  },

  setAmbulances: (ambulances: Ambulance[]) => {
    set({ ambulances });
  },

  setActiveAlerts: (alerts: Alert[]) => {
    set({ activeAlerts: alerts });
  },

  updateAmbulanceLocation: (ambulanceId: string, location: { lat: number; lng: number }) => {
    set((state) => ({
      ambulances: state.ambulances.map((ambulance) =>
        ambulance.id === ambulanceId
          ? { ...ambulance, currentLocation: location, lastUpdateTime: new Date() }
          : ambulance
      ),
    }));
  },

  addAlert: (alert: Alert) => {
    set((state) => {
      const exists = state.activeAlerts.some((a) => a.id === alert.id);
      if (exists) {
        return {
          activeAlerts: state.activeAlerts.map((a) => (a.id === alert.id ? alert : a)),
        };
      }
      return {
        activeAlerts: [alert, ...state.activeAlerts],
      };
    });
  },

  updateAlert: (alert: Alert) => {
    set((state) => ({
      activeAlerts: state.activeAlerts.map((a) => (a.id === alert.id ? alert : a)),
    }));
  },

  addCall: (call: EmergencyCall) => {
    set((state) => {
      const exists = state.recentCalls.some((c) => c.id === call.id);
      if (exists) {
        return {
          recentCalls: state.recentCalls.map((c) => (c.id === call.id ? call : c)),
        };
      }
      return {
        recentCalls: [call, ...state.recentCalls].slice(0, 50),
      };
    });
  },

  updateCall: (call: EmergencyCall) => {
    set((state) => ({
      recentCalls: state.recentCalls.map((c) => (c.id === call.id ? call : c)),
    }));
  },

  setStats: (stats: RegionStats | null) => {
    set({ stats });
  },

  setHeatmapData: (data: HeatmapData[]) => {
    set({ heatmapData: data });
  },

  setRankingData: (data: RankingData[]) => {
    set({ rankingData: data });
  },

  setTrendData: (data: TrendData[]) => {
    set({ trendData: data });
  },

  fetchAllData: async (regionCode?: string) => {
    set({ loading: true, error: null });

    const targetRegionCode = regionCode || get().currentRegion?.code || DEFAULT_REGION_CODE;

    try {
      const [ambulances, calls, alerts, stats, heatmapData, rankingData, trendData] =
        await Promise.all([
          api.getAmbulances({ regionCode: targetRegionCode }),
          api.getCalls({ regionCode: targetRegionCode }),
          api.getAlerts({ regionCode: targetRegionCode, status: 'active' }),
          api.getStats({ regionCode: targetRegionCode, period: 'day' }),
          api.getHeatmapData(targetRegionCode),
          api.getRanking(targetRegionCode),
          api.getTrend({ regionCode: targetRegionCode, days: 30 }),
        ]);

      set({
        ambulances,
        recentCalls: calls.slice(0, 50),
        activeAlerts: alerts,
        stats,
        heatmapData,
        rankingData,
        trendData,
        loading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : '获取数据失败',
        loading: false,
      });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('ems_user');
    localStorage.removeItem('ems_username');
    localStorage.removeItem('ems_remember');
    set({
      user: null,
      currentRegion: null,
      ambulances: [],
      activeAlerts: [],
      recentCalls: [],
      stats: null,
      heatmapData: [],
      rankingData: [],
      trendData: [],
      error: null,
    });
  },

  setError: (error: string | null) => {
    set({ error });
  },
}));
