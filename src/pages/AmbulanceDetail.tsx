import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';
import {
  ArrowLeft,
  Ambulance as AmbulanceIcon,
  MapPin,
  User,
  Stethoscope,
  Wrench,
  Clock,
  Calendar,
  TrendingUp,
  Activity,
  Timer,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import AmbulanceMap from '../components/ambulance/AmbulanceMap';
import MetricCard from '../components/ui/MetricCard';
import StatusBadge from '../components/ui/StatusBadge';
import { useAppStore } from '../store/appStore';
import { api } from '../utils/api';
import { websocket } from '../utils/websocket';
import { getRegionName } from '../../shared/regions';
import { formatDate, formatTime } from '../utils/format';
import { cn } from '../lib/utils';
import type { Ambulance, EmergencyCall, TrendData } from '../../shared/types';

const AmbulanceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { ambulances, updateAmbulanceLocation, recentCalls } = useAppStore();
  const [ambulance, setAmbulance] = useState<Ambulance | null>(null);
  const [trackData, setTrackData] = useState<Array<{ lat: number; lng: number; time: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [trendData, setTrendData] = useState<TrendData[]>([]);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [ambulanceData, track, trend] = await Promise.all([
          api.getAmbulance(id),
          api.getAmbulanceTrack(id),
          api.getTrend({ regionCode: '100000', days: 7 }),
        ]);
        setAmbulance(ambulanceData);
        setTrackData(track.track);
        setTrendData(trend);
      } catch (error) {
        console.error('Failed to fetch ambulance detail:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  useEffect(() => {
    if (!id) return;

    const storeAmbulance = ambulances.find((a) => a.id === id);
    if (storeAmbulance && !ambulance) {
      setAmbulance(storeAmbulance);
    }
  }, [ambulances, id, ambulance]);

  useEffect(() => {
    if (!id) return;

    const handleLocationUpdate = (data: {
      ambulanceId: string;
      location: { lat: number; lng: number };
      timestamp: string;
    }) => {
      if (data.ambulanceId === id) {
        updateAmbulanceLocation(id, data.location);
        setAmbulance((prev) =>
          prev
            ? { ...prev, currentLocation: data.location, lastUpdateTime: new Date(data.timestamp) }
            : null
        );
        setTrackData((prev) =>
          [...prev, { lat: data.location.lat, lng: data.location.lng, time: data.timestamp }].slice(-50)
        );
      }
    };

    websocket.connect();
    websocket.on('ambulanceLocation', handleLocationUpdate);

    return () => {
      websocket.off('ambulanceLocation', handleLocationUpdate);
    };
  }, [id, updateAmbulanceLocation]);

  const ambulanceCalls = useMemo(() => {
    if (!id) return [];
    return recentCalls.filter((call: EmergencyCall) => call.assignedAmbulanceId === id).slice(0, 10);
  }, [recentCalls, id]);

  const todayCalls = useMemo(() => {
    const today = new Date();
    return ambulanceCalls.filter((call) => {
      const callDate = new Date(call.callTime);
      return (
        callDate.getDate() === today.getDate() &&
        callDate.getMonth() === today.getMonth() &&
        callDate.getFullYear() === today.getFullYear()
      );
    });
  }, [ambulanceCalls]);

  const responseTimeStats = useMemo(() => {
    const completedCalls = ambulanceCalls.filter((call) => call.responseTime !== undefined);
    if (completedCalls.length === 0) {
      return { avg: 0, min: 0, max: 0, count: 0 };
    }
    const times = completedCalls.map((call) => call.responseTime!);
    return {
      avg: Math.round(times.reduce((a, b) => a + b, 0) / times.length),
      min: Math.min(...times),
      max: Math.max(...times),
      count: completedCalls.length,
    };
  }, [ambulanceCalls]);

  const weeklyTrendOption: EChartsOption = useMemo(() => {
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(10, 22, 40, 0.95)',
        borderColor: 'rgba(22, 93, 255, 0.3)',
        borderWidth: 1,
        textStyle: {
          color: 'rgba(255, 255, 255, 0.92)',
        },
        axisPointer: {
          type: 'shadow',
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: trendData.map((d) => d.time),
        axisLine: {
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.2)',
          },
        },
        axisLabel: {
          color: 'rgba(255, 255, 255, 0.5)',
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'value',
        axisLine: {
          show: false,
        },
        axisTick: {
          show: false,
        },
        axisLabel: {
          color: 'rgba(255, 255, 255, 0.5)',
          fontSize: 11,
        },
        splitLine: {
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.05)',
          },
        },
      },
      series: [
        {
          name: '出车次数',
          type: 'bar',
          data: trendData.map((d) => d.totalCalls),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(22, 93, 255, 0.8)' },
                { offset: 1, color: 'rgba(22, 93, 255, 0.2)' },
              ],
            },
            borderRadius: [4, 4, 0, 0],
          },
          barWidth: '50%',
        },
        {
          name: '平均响应时间',
          type: 'line',
          yAxisIndex: 0,
          data: trendData.map((d) => d.avgResponseTime),
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          lineStyle: {
            color: '#F53F3F',
            width: 2,
          },
          itemStyle: {
            color: '#F53F3F',
            borderWidth: 2,
            borderColor: 'rgba(10, 22, 40, 1)',
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(245, 63, 63, 0.2)' },
                { offset: 1, color: 'rgba(245, 63, 63, 0)' },
              ],
            },
          },
        },
      ],
      legend: {
        show: true,
        top: 0,
        right: 0,
        textStyle: {
          color: 'rgba(255, 255, 255, 0.6)',
          fontSize: 11,
        },
        itemGap: 20,
      },
    };
  }, [trendData]);

  const handleBack = useCallback(() => {
    navigate('/ambulance-monitor');
  }, [navigate]);

  const getResponseTimeColorClass = (time: number) => {
    if (time <= 180) return 'text-success-400';
    if (time <= 300) return 'text-warning-400';
    return 'text-danger-400';
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/60">加载中...</p>
        </div>
      </div>
    );
  }

  if (!ambulance) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-danger-400 mx-auto mb-4" />
          <p className="text-white/60 mb-4">未找到该救护车信息</p>
          <button onClick={handleBack} className="btn-primary">
            返回列表
          </button>
        </div>
      </div>
    );
  }

  const regionName = getRegionName(ambulance.regionCode);
  const trackRecord = { [ambulance.id]: trackData };

  return (
    <div className="h-full flex flex-col p-4 gap-4 overflow-auto">
      <div className="flex items-center gap-4">
        <button
          onClick={handleBack}
          className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <AmbulanceIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-white">{ambulance.plateNumber}</h1>
                <StatusBadge status={ambulance.status} type="ambulance" />
              </div>
              <p className="text-sm text-white/50 mt-0.5">
                {regionName} · 最后更新: {formatDate(ambulance.lastUpdateTime)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <MetricCard
          title="今日出车"
          value={todayCalls.length}
          icon={<Activity className="w-5 h-5" />}
          color="primary"
        />
        <MetricCard
          title="平均响应时间"
          value={responseTimeStats.avg}
          unit="秒"
          icon={<Timer className="w-5 h-5" />}
          color={responseTimeStats.avg <= 180 ? 'success' : responseTimeStats.avg <= 300 ? 'warning' : 'danger'}
        />
        <MetricCard
          title="最快响应"
          value={responseTimeStats.min}
          unit="秒"
          icon={<TrendingUp className="w-5 h-5" />}
          color="success"
        />
        <MetricCard
          title="累计出车"
          value={ambulanceCalls.length}
          icon={<CheckCircle className="w-5 h-5" />}
          color="primary"
        />
      </div>

      <div className="grid grid-cols-[1fr_380px] gap-4 flex-1 min-h-0">
        <div className="flex flex-col gap-4 min-h-0">
          <div className="glass-card p-4 h-[400px] overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary-400" />
                实时位置
              </h2>
              <span className="text-xs text-white/50 font-mono-numeric">
                {ambulance.currentLocation.lng.toFixed(6)}, {ambulance.currentLocation.lat.toFixed(6)}
              </span>
            </div>
            <div className="h-[calc(100%-36px)]">
              <AmbulanceMap
                ambulances={[ambulance]}
                trackData={trackRecord}
                center={ambulance.currentLocation}
                zoom={13}
              />
            </div>
          </div>

          <div className="glass-card p-4 flex-1 min-h-0">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary-400" />
                近7天出车趋势
              </h2>
            </div>
            <div className="h-[calc(100%-36px)]">
              <ReactECharts
                option={weeklyTrendOption}
                style={{ width: '100%', height: '100%' }}
                opts={{ renderer: 'canvas' }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 min-h-0">
          <div className="glass-card p-4">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <User className="w-4 h-4 text-primary-400" />
              基本信息
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-sm text-white/50">车牌号</span>
                <span className="text-sm text-white font-medium">{ambulance.plateNumber}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-sm text-white/50">所属区域</span>
                <span className="text-sm text-white">{regionName}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-white/5">
                <span className="text-sm text-white/50">司机</span>
                <span className="text-sm text-white">{ambulance.driver}</span>
              </div>
              <div className="py-2 border-b border-white/5">
                <span className="text-sm text-white/50 flex items-center gap-2 mb-2">
                  <Stethoscope className="w-3.5 h-3.5" />
                  医护人员
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ambulance.medicalStaff.map((staff, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-primary-500/10 rounded-md text-xs text-primary-400 border border-primary-500/20"
                    >
                      {staff}
                    </span>
                  ))}
                </div>
              </div>
              <div className="py-2">
                <span className="text-sm text-white/50 flex items-center gap-2 mb-2">
                  <Wrench className="w-3.5 h-3.5" />
                  车载设备
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ambulance.equipment.map((equip, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-white/5 rounded-md text-xs text-white/70 border border-white/10"
                    >
                      {equip}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-4">
            <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <Timer className="w-4 h-4 text-primary-400" />
              响应时间统计
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-3 bg-white/5 rounded-lg">
                <div className={cn('text-xl font-bold font-mono-numeric', getResponseTimeColorClass(responseTimeStats.avg))}>
                  {responseTimeStats.avg || '-'}
                </div>
                <div className="text-xs text-white/50 mt-1">平均(秒)</div>
              </div>
              <div className="text-center p-3 bg-white/5 rounded-lg">
                <div className="text-xl font-bold font-mono-numeric text-success-400">
                  {responseTimeStats.min || '-'}
                </div>
                <div className="text-xs text-white/50 mt-1">最快(秒)</div>
              </div>
              <div className="text-center p-3 bg-white/5 rounded-lg">
                <div className="text-xl font-bold font-mono-numeric text-danger-400">
                  {responseTimeStats.max || '-'}
                </div>
                <div className="text-xs text-white/50 mt-1">最慢(秒)</div>
              </div>
            </div>
            <div className="mt-3 text-xs text-white/40 text-center">
              基于 {responseTimeStats.count} 次已完成任务统计
            </div>
          </div>

          <div className="glass-card p-4 flex-1 min-h-0 flex flex-col">
            <h2 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary-400" />
              今日出车记录
            </h2>
            <div className="flex-1 overflow-y-auto space-y-2">
              {todayCalls.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-white/40">
                  <Activity className="w-8 h-8 mb-2 opacity-30" />
                  <p className="text-xs">今日暂无出车记录</p>
                </div>
              ) : (
                todayCalls.map((call) => (
                  <div
                    key={call.id}
                    className="p-3 bg-white/5 rounded-lg border border-white/5 hover:border-white/10 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-white/50 font-mono-numeric">
                        {formatDate(call.callTime)}
                      </span>
                      <StatusBadge status={call.status} type="call" size="sm" showIcon={false} />
                    </div>
                    <p className="text-sm text-white truncate">{call.address}</p>
                    {call.responseTime !== undefined && (
                      <div className="mt-1.5 flex items-center gap-1 text-xs">
                        <span className="text-white/40">响应时间:</span>
                        <span className={cn('font-mono-numeric', getResponseTimeColorClass(call.responseTime))}>
                          {formatTime(call.responseTime)}
                        </span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AmbulanceDetail;
