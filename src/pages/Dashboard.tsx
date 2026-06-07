import React, { useEffect, useCallback, useState } from 'react';
import {
  PhoneCall,
  Clock,
  Truck,
  HeartPulse,
  ArrowRightLeft,
  RefreshCw,
  MapPin,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/appStore';
import { api } from '@/utils/api';
import MetricCard from '@/components/ui/MetricCard';
import ChinaHeatmap from '@/components/china/ChinaHeatmap';
import RankingList from '@/components/dashboard/RankingList';
import AlertPanel from '@/components/dashboard/AlertPanel';
import type { Alert } from '../../shared/types';

const Dashboard: React.FC = () => {
  const {
    currentRegion,
    stats,
    heatmapData,
    rankingData,
    activeAlerts,
    loading,
    setCurrentRegion,
    updateAlert,
    fetchAllData,
    setError,
  } = useAppStore();

  const [selectedRegion, setSelectedRegion] = useState<{ code: string; name: string } | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!currentRegion) {
      setCurrentRegion('100000', '全国');
    }
    fetchAllData();
  }, [currentRegion, setCurrentRegion, fetchAllData]);

  useEffect(() => {
    const interval = setInterval(() => {
      handleRefresh();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await fetchAllData();
    } catch (error) {
      console.error('Refresh failed:', error);
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  }, [isRefreshing, fetchAllData]);

  const handleRegionClick = useCallback((regionCode: string, regionName: string) => {
    setSelectedRegion({ code: regionCode, name: regionName });
    setCurrentRegion(regionCode, regionName);
    fetchAllData(regionCode);
  }, [setCurrentRegion, fetchAllData]);

  const handleViewAlertDetail = useCallback((alert: Alert) => {
    console.log('View alert detail:', alert);
  }, []);

  const handleAcknowledgeAlert = useCallback(async (alertId: string) => {
    try {
      const updatedAlert = await api.acknowledgeAlert(alertId);
      updateAlert(updatedAlert);
    } catch (error) {
      setError(error instanceof Error ? error.message : '操作失败');
    }
  }, [updateAlert, setError]);

  const handleRankingItemClick = useCallback((regionCode: string, regionName: string) => {
    setSelectedRegion({ code: regionCode, name: regionName });
    setCurrentRegion(regionCode, regionName);
    fetchAllData(regionCode);
  }, [setCurrentRegion, fetchAllData]);

  const metricCards = [
    {
      title: '今日呼叫量',
      value: stats?.totalCalls ?? 0,
      unit: '次',
      icon: <PhoneCall className="w-6 h-6" />,
      color: 'primary' as const,
      trend: 12.5,
      trendDirection: 'up' as const,
      animationDelay: 100,
      decimals: 0,
    },
    {
      title: '平均响应时间',
      value: Math.round((stats?.avgResponseTime ?? 0) / 60),
      unit: '分钟',
      icon: <Clock className="w-6 h-6" />,
      color: 'success' as const,
      trend: -5.2,
      trendDirection: 'down' as const,
      animationDelay: 200,
      decimals: 1,
    },
    {
      title: '出车率',
      value: (stats?.dispatchRate ?? 0) * 100,
      suffix: '%',
      icon: <Truck className="w-6 h-6" />,
      color: 'warning' as const,
      trend: 2.1,
      trendDirection: 'up' as const,
      animationDelay: 300,
      decimals: 1,
    },
    {
      title: '急救成功率',
      value: (stats?.successRate ?? 0) * 100,
      suffix: '%',
      icon: <HeartPulse className="w-6 h-6" />,
      color: 'success' as const,
      trend: 1.8,
      trendDirection: 'up' as const,
      animationDelay: 400,
      decimals: 1,
    },
    {
      title: '转院通畅率',
      value: (stats?.transferRate ?? 0) * 100,
      suffix: '%',
      icon: <ArrowRightLeft className="w-6 h-6" />,
      color: 'primary' as const,
      trend: -0.5,
      trendDirection: 'down' as const,
      animationDelay: 500,
      decimals: 1,
    },
  ];

  return (
    <div className="min-h-screen p-6">
      <div className="mb-6 flex items-center justify-between staggered-reveal">
        <div>
          <h1 className="text-2xl font-bold text-white/90 flex items-center gap-3">
            <MapPin className="w-7 h-7 text-primary-400" />
            急救指挥中心 - 核心看板
          </h1>
          <p className="text-white/50 mt-1 text-sm">
            当前区域: {currentRegion?.name || '全国'}
            {selectedRegion && selectedRegion.code !== currentRegion?.code && (
              <span className="ml-2 text-primary-400">
                → {selectedRegion.name}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {activeAlerts.filter(a => a.status === 'active').length > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-danger-400/15 border border-danger-400/30">
              <AlertTriangle className="w-4 h-4 text-danger-400 animate-pulse" />
              <span className="text-sm text-danger-400 font-medium">
                {activeAlerts.filter(a => a.status === 'active').length} 条未处理预警
              </span>
            </div>
          )}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing || loading}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg',
              'bg-white/8 border border-white/12',
              'text-white/80 hover:bg-white/12 hover:border-white/20',
              'transition-all duration-300',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
          >
            <RefreshCw className={cn('w-4 h-4', isRefreshing && 'animate-spin')} />
            <span className="text-sm font-medium">刷新数据</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {metricCards.map((card, index) => (
          <MetricCard
            key={index}
            title={card.title}
            value={card.value}
            unit={card.unit}
            icon={card.icon}
            color={card.color}
            trend={card.trend}
            trendDirection={card.trendDirection}
            animationDelay={card.animationDelay}
            decimals={card.decimals}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-[600px]">
          <ChinaHeatmap
            data={heatmapData}
            onRegionClick={handleRegionClick}
            animationDelay={600}
          />
        </div>

        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="h-[280px]">
            <RankingList
              data={rankingData}
              maxItems={5}
              animationDelay={700}
              onItemClick={handleRankingItemClick}
            />
          </div>
          <div className="h-[280px]">
            <AlertPanel
              alerts={activeAlerts}
              maxItems={5}
              animationDelay={800}
              onViewDetail={handleViewAlertDetail}
              onAcknowledge={handleAcknowledgeAlert}
            />
          </div>
        </div>
      </div>

      <div className="mt-6 text-center text-xs text-white/30 staggered-reveal" style={{ animationDelay: '900ms' }}>
        数据每 30 秒自动刷新 · 点击地图或列表项可查看区域详情
      </div>
    </div>
  );
};

export default Dashboard;
