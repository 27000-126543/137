import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Map, List, RefreshCw, Wifi, WifiOff, Ambulance, Activity } from 'lucide-react';
import AmbulanceMap from '../components/ambulance/AmbulanceMap';
import AmbulanceList from '../components/ambulance/AmbulanceList';
import MetricCard from '../components/ui/MetricCard';
import { useAppStore } from '../store/appStore';
import { websocket } from '../utils/websocket';
import { cn } from '../lib/utils';
import type { Ambulance as AmbulanceType, EmergencyCall } from '../../shared/types';

type ViewMode = 'split' | 'list' | 'map';

const AmbulanceMonitor: React.FC = () => {
  const navigate = useNavigate();
  const { ambulances, recentCalls, updateAmbulanceLocation, fetchAllData, loading } = useAppStore();
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [isWsConnected, setIsWsConnected] = useState(false);
  const [trackData, setTrackData] = useState<
    Record<string, Array<{ lat: number; lng: number; time: string }>>
  >({});
  const [selectedAmbulanceId, setSelectedAmbulanceId] = useState<string | undefined>();

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  useEffect(() => {
    const handleLocationUpdate = (data: {
      ambulanceId: string;
      location: { lat: number; lng: number };
      timestamp: string;
    }) => {
      updateAmbulanceLocation(data.ambulanceId, data.location);

      setTrackData((prev) => {
        const existingTrack = prev[data.ambulanceId] || [];
        const newTrack = [
          ...existingTrack,
          { lat: data.location.lat, lng: data.location.lng, time: data.timestamp },
        ].slice(-50);
        return {
          ...prev,
          [data.ambulanceId]: newTrack,
        };
      });
    };

    const checkConnection = () => {
      setIsWsConnected(websocket.isConnected());
    };

    websocket.connect();
    websocket.on('ambulanceLocation', handleLocationUpdate);

    const interval = setInterval(checkConnection, 1000);
    checkConnection();

    return () => {
      websocket.off('ambulanceLocation', handleLocationUpdate);
      clearInterval(interval);
    };
  }, [updateAmbulanceLocation]);

  const handleAmbulanceClick = useCallback(
    (ambulance: AmbulanceType) => {
      setSelectedAmbulanceId(ambulance.id);
      navigate(`/ambulance/${ambulance.id}`);
    },
    [navigate]
  );

  const handleRefresh = useCallback(() => {
    fetchAllData();
  }, [fetchAllData]);

  const stats = useMemo(() => {
    const total = ambulances.length;
    const idle = ambulances.filter((a) => a.status === 'idle').length;
    const onMission = ambulances.filter((a) => a.status === 'on-mission' || a.status === 'on-duty').length;
    const maintenance = ambulances.filter((a) => a.status === 'maintenance').length;
    const todayMissions = recentCalls.filter((c: EmergencyCall) => {
      const callDate = new Date(c.callTime);
      const today = new Date();
      return (
        callDate.getDate() === today.getDate() &&
        callDate.getMonth() === today.getMonth() &&
        callDate.getFullYear() === today.getFullYear()
      );
    }).length;

    return { total, idle, onMission, maintenance, todayMissions };
  }, [ambulances, recentCalls]);

  return (
    <div className="h-full flex flex-col p-4 gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
            <Ambulance className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">救护车实时监控</h1>
            <p className="text-xs text-white/50">实时追踪所有救护车位置和状态</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium',
              isWsConnected ? 'bg-success-500/15 text-success-400' : 'bg-danger-500/15 text-danger-400'
            )}
          >
            {isWsConnected ? (
              <>
                <Wifi className="w-3.5 h-3.5" />
                <span>实时连接中</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5" />
                <span>连接已断开</span>
              </>
            )}
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
            刷新
          </button>

          <div className="flex items-center bg-white/5 rounded-lg p-1 border border-white/10">
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'p-2 rounded-md transition-all duration-200',
                viewMode === 'list'
                  ? 'bg-primary-500 text-white shadow-glow'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              )}
              title="列表视图"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={cn(
                'p-2 rounded-md transition-all duration-200',
                viewMode === 'split'
                  ? 'bg-primary-500 text-white shadow-glow'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              )}
              title="分屏视图"
            >
              <Layout className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={cn(
                'p-2 rounded-md transition-all duration-200',
                viewMode === 'map'
                  ? 'bg-primary-500 text-white shadow-glow'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              )}
              title="地图视图"
            >
              <Map className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        <MetricCard
          title="车辆总数"
          value={stats.total}
          icon={<Ambulance className="w-5 h-5" />}
          color="primary"
          animationDelay={0}
        />
        <MetricCard
          title="待命车辆"
          value={stats.idle}
          icon={<Ambulance className="w-5 h-5" />}
          color="success"
          animationDelay={100}
        />
        <MetricCard
          title="出车中"
          value={stats.onMission}
          icon={<Activity className="w-5 h-5" />}
          color="danger"
          animationDelay={200}
        />
        <MetricCard
          title="维修中"
          value={stats.maintenance}
          icon={<Ambulance className="w-5 h-5" />}
          color="warning"
          animationDelay={300}
        />
        <MetricCard
          title="今日出车"
          value={stats.todayMissions}
          icon={<Activity className="w-5 h-5" />}
          color="primary"
          animationDelay={400}
        />
      </div>

      <div
        className={cn(
          'flex-1 min-h-0 gap-4',
          viewMode === 'split' ? 'grid grid-cols-[380px_1fr]' : 'flex'
        )}
      >
        {(viewMode === 'split' || viewMode === 'list') && (
          <div className={cn('h-full', viewMode === 'list' ? 'w-full' : '')}>
            <AmbulanceList
              ambulances={ambulances}
              onAmbulanceClick={handleAmbulanceClick}
              selectedId={selectedAmbulanceId}
            />
          </div>
        )}

        {(viewMode === 'split' || viewMode === 'map') && (
          <div
            className={cn(
              'h-full bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl backdrop-blur-md overflow-hidden',
              viewMode === 'map' ? 'w-full' : ''
            )}
          >
            <AmbulanceMap
              ambulances={ambulances}
              onAmbulanceClick={handleAmbulanceClick}
              trackData={trackData}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AmbulanceMonitor;
