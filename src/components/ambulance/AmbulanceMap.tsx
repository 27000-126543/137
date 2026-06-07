import React, { useRef, useEffect, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';
import type { Ambulance } from '../../../shared/types';
import { getRegionName } from '../../../shared/regions';
import { getAmbulanceStatusText } from '../../utils/format';

interface AmbulanceMapProps {
  ambulances: Ambulance[];
  onAmbulanceClick?: (ambulance: Ambulance) => void;
  trackData?: Record<string, Array<{ lat: number; lng: number; time: string }>>;
  center?: { lat: number; lng: number };
  zoom?: number;
}

const statusColors: Record<Ambulance['status'], string> = {
  idle: '#00B42A',
  'on-duty': '#165DFF',
  'on-mission': '#F53F3F',
  maintenance: '#86909C',
};

const statusEffectColors: Record<Ambulance['status'], string> = {
  idle: 'rgba(0, 180, 42, 0.3)',
  'on-duty': 'rgba(22, 93, 255, 0.3)',
  'on-mission': 'rgba(245, 63, 63, 0.4)',
  maintenance: 'rgba(134, 144, 156, 0.2)',
};

const AmbulanceMap: React.FC<AmbulanceMapProps> = ({
  ambulances,
  onAmbulanceClick,
  trackData = {},
  center,
  zoom = 10,
}) => {
  const chartRef = useRef<ReactECharts>(null);

  const mapCenter = useMemo(() => {
    if (center) return [center.lng, center.lat];
    if (ambulances.length > 0) {
      const avgLng = ambulances.reduce((sum, a) => sum + a.currentLocation.lng, 0) / ambulances.length;
      const avgLat = ambulances.reduce((sum, a) => sum + a.currentLocation.lat, 0) / ambulances.length;
      return [avgLng, avgLat];
    }
    return [116.4074, 39.9042];
  }, [ambulances, center]);

  const scatterData = useMemo(() => {
    return ambulances.map((ambulance) => ({
      name: ambulance.plateNumber,
      value: [ambulance.currentLocation.lng, ambulance.currentLocation.lat, ambulance.id],
      itemStyle: {
        color: statusColors[ambulance.status],
      },
      ambulance,
    }));
  }, [ambulances]);

  const effectData = useMemo(() => {
    return ambulances
      .filter((a) => a.status === 'on-mission' || a.status === 'on-duty')
      .map((ambulance) => ({
        name: ambulance.plateNumber,
        value: [ambulance.currentLocation.lng, ambulance.currentLocation.lat, ambulance.id],
        itemStyle: {
          color: statusColors[ambulance.status],
          shadowBlur: 20,
          shadowColor: statusEffectColors[ambulance.status],
        },
        rippleEffect: {
          period: 3,
          scale: 4,
          brushType: 'stroke' as const,
        },
        ambulance,
      }));
  }, [ambulances]);

  const trackLines = useMemo(() => {
    const lines: NonNullable<EChartsOption['series']> = [];
    
    Object.entries(trackData).forEach(([ambulanceId, track]) => {
      if (track.length < 2) return;
      
      const ambulance = ambulances.find((a) => a.id === ambulanceId);
      if (!ambulance || ambulance.status !== 'on-mission') return;

      const coords = track.map((p) => [p.lng, p.lat]);
      
      lines.push({
        name: ambulance.plateNumber,
        type: 'lines',
        coordinateSystem: 'geo',
        zlevel: 2,
        effect: {
          show: true,
          period: 4,
          trailLength: 0.3,
          symbol: 'arrow',
          symbolSize: 8,
          color: statusColors[ambulance.status],
        },
        lineStyle: {
          color: statusColors[ambulance.status],
          width: 2,
          opacity: 0.6,
          curveness: 0.1,
        },
        data: [
          {
            coords,
            lineStyle: {
              color: statusColors[ambulance.status],
            },
          },
        ],
      });
    });

    return lines;
  }, [trackData, ambulances]);

  const option: EChartsOption = useMemo(() => {
    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(10, 22, 40, 0.95)',
        borderColor: 'rgba(22, 93, 255, 0.3)',
        borderWidth: 1,
        padding: [12, 16],
        textStyle: {
          color: 'rgba(255, 255, 255, 0.92)',
          fontSize: 12,
        },
        formatter: (params: any) => {
          const ambulance = params.data?.ambulance as Ambulance | undefined;
          if (!ambulance) return '';
          
          const regionName = getRegionName(ambulance.regionCode);
          const updateTime = new Date(ambulance.lastUpdateTime).toLocaleString('zh-CN');
          
          return `
            <div style="font-weight: 600; font-size: 14px; margin-bottom: 8px; color: ${statusColors[ambulance.status]}">
              ${ambulance.plateNumber}
            </div>
            <div style="display: grid; gap: 4px;">
              <div style="display: flex; justify-content: space-between; gap: 20px;">
                <span style="color: rgba(255,255,255,0.5)">状态：</span>
                <span style="color: ${statusColors[ambulance.status]}">${getAmbulanceStatusText(ambulance.status)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; gap: 20px;">
                <span style="color: rgba(255,255,255,0.5)">所属区域：</span>
                <span>${regionName}</span>
              </div>
              <div style="display: flex; justify-content: space-between; gap: 20px;">
                <span style="color: rgba(255,255,255,0.5)">司机：</span>
                <span>${ambulance.driver}</span>
              </div>
              <div style="display: flex; justify-content: space-between; gap: 20px;">
                <span style="color: rgba(255,255,255,0.5)">位置：</span>
                <span style="font-family: monospace;">${ambulance.currentLocation.lng.toFixed(4)}, ${ambulance.currentLocation.lat.toFixed(4)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; gap: 20px;">
                <span style="color: rgba(255,255,255,0.5)">更新时间：</span>
                <span>${updateTime}</span>
              </div>
            </div>
          `;
        },
      },
      geo: {
        map: 'china',
        roam: true,
        zoom,
        center: mapCenter,
        itemStyle: {
          areaColor: 'rgba(16, 42, 67, 0.6)',
          borderColor: 'rgba(22, 93, 255, 0.3)',
          borderWidth: 1,
        },
        emphasis: {
          itemStyle: {
            areaColor: 'rgba(22, 93, 255, 0.2)',
            borderColor: 'rgba(22, 93, 255, 0.6)',
          },
          label: {
            show: false,
          },
        },
        label: {
          show: false,
        },
        silent: false,
      },
      series: [
        ...trackLines,
        {
          name: '救护车轨迹',
          type: 'effectScatter',
          coordinateSystem: 'geo',
          zlevel: 3,
          rippleEffect: {
            period: 3,
            scale: 4,
            brushType: 'stroke',
          },
          symbolSize: 12,
          data: effectData,
          itemStyle: {
            shadowBlur: 15,
            shadowColor: 'rgba(245, 63, 63, 0.5)',
          },
        },
        {
          name: '救护车位置',
          type: 'scatter',
          coordinateSystem: 'geo',
          zlevel: 4,
          symbol: 'circle',
          symbolSize: 10,
          data: scatterData,
          label: {
            show: true,
            position: 'top',
            distance: 8,
            formatter: '{b}',
            fontSize: 10,
            color: 'rgba(255, 255, 255, 0.7)',
            textBorderColor: 'rgba(10, 22, 40, 0.8)',
            textBorderWidth: 2,
          },
          emphasis: {
            scale: 1.5,
            itemStyle: {
              shadowBlur: 20,
              shadowColor: 'rgba(22, 93, 255, 0.8)',
            },
          },
        },
      ],
    };
  }, [scatterData, effectData, trackLines, mapCenter, zoom]);

  useEffect(() => {
    if (!chartRef.current) return;
    
    const chart = chartRef.current.getEchartsInstance();
    
    const handleClick = (params: any) => {
      if (params.data?.ambulance && onAmbulanceClick) {
        onAmbulanceClick(params.data.ambulance as Ambulance);
      }
    };
    
    chart.on('click', handleClick);
    
    return () => {
      chart.off('click', handleClick);
    };
  }, [onAmbulanceClick]);

  useEffect(() => {
    echarts.registerMap('china', {
      type: 'FeatureCollection',
      features: [],
    });
  }, []);

  return (
    <div className="w-full h-full relative">
      <ReactECharts
        ref={chartRef}
        option={option}
        style={{ width: '100%', height: '100%' }}
        opts={{ renderer: 'canvas' }}
        notMerge
      />
      
      <div className="absolute bottom-4 left-4 glass-card p-3 space-y-2">
        <div className="text-xs font-medium text-white/70 mb-2">图例</div>
        {Object.entries(statusColors).map(([status, color]) => (
          <div key={status} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs text-white/70">
              {getAmbulanceStatusText(status as Ambulance['status'])}
            </span>
          </div>
        ))}
      </div>

      <div className="absolute top-4 right-4 flex gap-2">
        <div className="glass-card px-3 py-2 text-xs text-white/70">
          共 <span className="text-white font-mono-numeric">{ambulances.length}</span> 辆救护车
        </div>
      </div>
    </div>
  );
};

export default AmbulanceMap;
