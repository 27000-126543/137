import React, { useEffect, useMemo, useState, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  BarChart3,
  PieChart,
  MapPin,
  Calendar,
  Layers,
  RefreshCw,
  PhoneCall,
  Clock,
  Truck,
  HeartPulse,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/appStore';
import { api } from '@/utils/api';
import TrendChart from '@/components/analytics/TrendChart';
import ComparisonChart from '@/components/analytics/ComparisonChart';
import StatsTable from '@/components/analytics/StatsTable';
import MetricCard from '@/components/ui/MetricCard';
import { PROVINCES } from '@/../shared/regions';
import type { RegionStats } from '../../shared/types';

const Analytics: React.FC = () => {
  const {
    currentRegion,
    trendData,
    rankingData,
    activeAlerts,
    loading,
    setCurrentRegion,
    setError,
  } = useAppStore();

  const [selectedRegion, setSelectedRegion] = useState('100000');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([
    'totalCalls',
    'avgResponseTime',
    'dispatchRate',
    'successRate',
  ]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stats, setStats] = useState<RegionStats | null>(null);

  const loadData = useCallback(async () => {
    try {
      const regionName =
        selectedRegion === '100000'
          ? '全国'
          : PROVINCES.find((p) => p.code === selectedRegion)?.name || '未知';
      setCurrentRegion(selectedRegion, regionName);

      const [trend, ranking, alerts, regionStats] = await Promise.all([
        api.getTrend({
          regionCode: selectedRegion,
          days: timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90,
        }),
        api.getRanking(selectedRegion),
        api.getAlerts({ regionCode: selectedRegion, status: 'active' }),
        api.getStats({
          regionCode: selectedRegion,
          period: timeRange === '7d' ? 'week' : 'month',
        }),
      ]);

      useAppStore.getState().setTrendData(trend);
      useAppStore.getState().setRankingData(ranking);
      useAppStore.getState().setActiveAlerts(alerts);
      setStats(regionStats);
    } catch (error) {
      setError(error instanceof Error ? error.message : '获取数据失败');
    }
  }, [selectedRegion, timeRange, setCurrentRegion, setError]);

  useEffect(() => {
    if (!currentRegion) {
      setCurrentRegion('100000', '全国');
    }
    loadData();
  }, [loadData, currentRegion, setCurrentRegion]);

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await loadData();
    } catch (error) {
      console.error('Refresh failed:', error);
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const toggleMetric = (metric: string) => {
    setSelectedMetrics((prev) =>
      prev.includes(metric)
        ? prev.filter((m) => m !== metric)
        : [...prev, metric]
    );
  };

  const pieChartOption = useMemo(
    () => ({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(16, 42, 67, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        textStyle: {
          color: 'rgba(255, 255, 255, 0.9)',
          fontSize: 12,
        },
        formatter: (params: unknown) => {
          const p = params as { name: string; value: number; percent: number; color: string };
          return `<div style="padding: 4px 0;">
            <div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
              <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${p.color};"></span>
              <span style="color: rgba(255,255,255,0.8);">${p.name}:</span>
              <span style="color: ${p.color}; font-weight: 600; font-family: 'JetBrains Mono', monospace;">${p.value}例 (${p.percent}%)</span>
            </div>
          </div>`;
        },
      },
      legend: {
        orient: 'vertical',
        right: '5%',
        top: 'center',
        textStyle: {
          color: 'rgba(255, 255, 255, 0.6)',
          fontSize: 11,
        },
        itemWidth: 10,
        itemHeight: 10,
        itemGap: 12,
      },
      series: [
        {
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 6,
            borderColor: 'rgba(10, 22, 40, 0.8)',
            borderWidth: 2,
          },
          label: {
            show: false,
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold',
              color: '#fff',
            },
            itemStyle: {
              shadowBlur: 20,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
          labelLine: {
            show: false,
          },
          data: [
            { value: 65, name: '急救成功', itemStyle: { color: '#00B42A' } },
            { value: 20, name: '转院治疗', itemStyle: { color: '#165DFF' } },
            { value: 10, name: '现场处理', itemStyle: { color: '#FF7D00' } },
            { value: 5, name: '其他情况', itemStyle: { color: '#722ED1' } },
          ],
        },
      ],
    }),
    []
  );

  const severityChartOption = useMemo(
    () => ({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(16, 42, 67, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        textStyle: {
          color: 'rgba(255, 255, 255, 0.9)',
          fontSize: 12,
        },
        formatter: (params: unknown) => {
          const p = params as { name: string; value: number; percent: number; color: string };
          return `<div style="padding: 4px 0;">
            <div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
              <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${p.color};"></span>
              <span style="color: rgba(255,255,255,0.8);">${p.name}:</span>
              <span style="color: ${p.color}; font-weight: 600; font-family: 'JetBrains Mono', monospace;">${p.value}例 (${p.percent}%)</span>
            </div>
          </div>`;
        },
      },
      legend: {
        orient: 'vertical',
        right: '5%',
        top: 'center',
        textStyle: {
          color: 'rgba(255, 255, 255, 0.6)',
          fontSize: 11,
        },
        itemWidth: 10,
        itemHeight: 10,
        itemGap: 12,
      },
      series: [
        {
          type: 'pie',
          radius: ['40%', '70%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 6,
            borderColor: 'rgba(10, 22, 40, 0.8)',
            borderWidth: 2,
          },
          label: {
            show: false,
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold',
              color: '#fff',
            },
            itemStyle: {
              shadowBlur: 20,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
          labelLine: {
            show: false,
          },
          data: [
            { value: 45, name: '轻伤', itemStyle: { color: '#00B42A' } },
            { value: 30, name: '中度', itemStyle: { color: '#FF7D00' } },
            { value: 18, name: '重伤', itemStyle: { color: '#F53F3F' } },
            { value: 7, name: '危重', itemStyle: { color: '#722ED1' } },
          ],
        },
      ],
    }),
    []
  );

  const metricCards = [
    {
      title: '总呼叫量',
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
  ];

  const regions = [
    { code: '100000', name: '全国' },
    ...PROVINCES.slice(0, 10),
  ];

  const timeRanges = [
    { key: '7d' as const, label: '近7天' },
    { key: '30d' as const, label: '近30天' },
    { key: '90d' as const, label: '近90天' },
  ];

  const availableMetrics = [
    { key: 'totalCalls', label: '呼叫量', icon: <PhoneCall className="w-3.5 h-3.5" /> },
    { key: 'avgResponseTime', label: '响应时间', icon: <Clock className="w-3.5 h-3.5" /> },
    { key: 'dispatchRate', label: '出车率', icon: <Truck className="w-3.5 h-3.5" /> },
    { key: 'successRate', label: '成功率', icon: <HeartPulse className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen p-6">
      <div className="mb-6 flex items-start justify-between staggered-reveal">
        <div>
          <h1 className="text-2xl font-bold text-white/90 flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-primary-400" />
            数据分析中心
          </h1>
          <p className="text-white/50 mt-1 text-sm">
            当前区域: {currentRegion?.name || '全国'} · 数据周期: {timeRanges.find((r) => r.key === timeRange)?.label}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {activeAlerts.filter((a) => a.status === 'active').length > 0 && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-danger-400/15 border border-danger-400/30">
              <AlertTriangle className="w-4 h-4 text-danger-400 animate-pulse" />
              <span className="text-sm text-danger-400 font-medium">
                {activeAlerts.filter((a) => a.status === 'active').length} 条未处理预警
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

      <div className="glass-card p-4 mb-6 staggered-reveal" style={{ animationDelay: '100ms' }}>
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-primary-400" />
            <span className="text-sm text-white/60">选择区域:</span>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className={cn(
                'px-3 py-1.5 rounded-lg',
                'bg-white/8 border border-white/12',
                'text-sm text-white',
                'focus:outline-none focus:border-primary-400/50',
                'transition-colors duration-200',
                'cursor-pointer'
              )}
            >
              {regions.map((region) => (
                <option key={region.code} value={region.code} className="bg-bg-end">
                  {region.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <Calendar className="w-4 h-4 text-success-400" />
            <span className="text-sm text-white/60">时间范围:</span>
            <div className="flex items-center gap-1 p-1 bg-white/5 rounded-lg">
              {timeRanges.map((range) => (
                <button
                  key={range.key}
                  onClick={() => setTimeRange(range.key)}
                  className={cn(
                    'px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200',
                    timeRange === range.key
                      ? 'bg-gradient-primary text-white shadow-glow'
                      : 'text-white/60 hover:text-white hover:bg-white/8'
                  )}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Layers className="w-4 h-4 text-warning-500" />
            <span className="text-sm text-white/60">显示指标:</span>
            <div className="flex flex-wrap gap-2">
              {availableMetrics.map((metric) => (
                <button
                  key={metric.key}
                  onClick={() => toggleMetric(metric.key)}
                  className={cn(
                    'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200',
                    selectedMetrics.includes(metric.key)
                      ? 'bg-white/15 border border-white/20 text-white/90'
                      : 'bg-white/5 border border-white/10 text-white/50 hover:text-white/80'
                  )}
                >
                  {metric.icon}
                  {metric.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {metricCards.map((card, index) => (
          selectedMetrics.includes(['totalCalls', 'avgResponseTime', 'dispatchRate', 'successRate'][index]) && (
            <MetricCard
              key={index}
              title={card.title}
              value={card.value}
              unit={card.unit}
              suffix={card.suffix}
              icon={card.icon}
              color={card.color}
              trend={card.trend}
              trendDirection={card.trendDirection}
              animationDelay={card.animationDelay}
              decimals={card.decimals}
            />
          )
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="h-[400px] staggered-reveal" style={{ animationDelay: '300ms' }}>
          <TrendChart
            data={trendData}
            title="急救呼叫量与响应时间趋势"
          />
        </div>
        <div className="h-[400px] staggered-reveal" style={{ animationDelay: '400ms' }}>
          <ComparisonChart
            data={rankingData}
            title="各城市响应时间对比"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="glass-card p-5 h-[350px] flex flex-col staggered-reveal" style={{ animationDelay: '500ms' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-gradient-danger flex items-center justify-center shadow-glow-danger">
              <PieChart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white/90">急救结果分布</h3>
              <p className="text-xs text-white/50 mt-0.5">不同处理结果占比统计</p>
            </div>
          </div>
          <div className="flex-1">
            <ReactECharts
              option={pieChartOption}
              style={{ height: '100%', width: '100%' }}
              opts={{ renderer: 'canvas' }}
            />
          </div>
        </div>
        <div className="glass-card p-5 h-[350px] flex flex-col staggered-reveal" style={{ animationDelay: '600ms' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-gradient-primary flex items-center justify-center shadow-glow">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white/90">病情严重程度分布</h3>
              <p className="text-xs text-white/50 mt-0.5">不同级别病例占比统计</p>
            </div>
          </div>
          <div className="flex-1">
            <ReactECharts
              option={severityChartOption}
              style={{ height: '100%', width: '100%' }}
              opts={{ renderer: 'canvas' }}
            />
          </div>
        </div>
      </div>

      <div className="h-[500px] staggered-reveal" style={{ animationDelay: '700ms' }}>
        <StatsTable
          data={rankingData}
          title="区域详细统计数据"
        />
      </div>

      <div className="mt-6 text-center text-xs text-white/30">
        数据每 5 分钟自动更新 · 点击表格表头可进行排序 · 支持导出 CSV 格式数据
      </div>
    </div>
  );
};

export default Analytics;
