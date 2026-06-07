import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactECharts from 'echarts-for-react';
import type { EChartsOption, ECharts } from 'echarts';
import { MapPin, ZoomIn, ZoomOut, RotateCcw, ChevronLeft, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  registerChinaMap,
  registerProvinceMap,
  getHeatmapVisualMap,
  getMapTooltip,
  type MapRegionData,
} from '@/utils/echartsChina';
import type { HeatmapData } from '../../../shared/types';
import { getRegionByCode, getChildrenRegions } from '../../../shared/regions';

interface ChinaHeatmapProps {
  data: HeatmapData[];
  onRegionClick?: (regionCode: string, regionName: string) => void;
  className?: string;
  animationDelay?: number;
}

interface DrillLevel {
  code: string;
  name: string;
  mapName: string;
}

const ChinaHeatmap: React.FC<ChinaHeatmapProps> = ({
  data,
  onRegionClick,
  className,
  animationDelay = 0,
}) => {
  const chartRef = useRef<ReactECharts>(null);
  const [loading, setLoading] = useState(true);
  const [mapReady, setMapReady] = useState(false);
  const [drillStack, setDrillStack] = useState<DrillLevel[]>([]);
  const [currentMapName, setCurrentMapName] = useState<string>('china');
  const [isDrilling, setIsDrilling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentLevel = drillStack.length > 0 ? drillStack[drillStack.length - 1] : null;

  useEffect(() => {
    const initMap = async () => {
      try {
        setLoading(true);
        setError(null);
        await registerChinaMap();
        setCurrentMapName('china');
        setMapReady(true);
      } catch (err) {
        setError('地图加载失败，请刷新页面重试');
        console.error('Failed to init map:', err);
      } finally {
        setLoading(false);
      }
    };
    initMap();
  }, []);

  const handleDrillDown = useCallback(async (regionCode: string, regionName: string) => {
    const children = getChildrenRegions(regionCode);
    if (children.length === 0) {
      onRegionClick?.(regionCode, regionName);
      return;
    }

    setIsDrilling(true);
    try {
      const mapName = await registerProvinceMap(regionCode);
      setDrillStack(prev => [...prev, { code: regionCode, name: regionName, mapName }]);
      setCurrentMapName(mapName);
      
      const chart = chartRef.current?.getEchartsInstance();
      if (chart) {
        chart.dispatchAction({
          type: 'takeGlobalCursor',
          key: 'dataZoomSelect',
        });
      }
      
      onRegionClick?.(regionCode, regionName);
    } catch (err) {
      console.error('Failed to drill down:', err);
    } finally {
      setIsDrilling(false);
    }
  }, [onRegionClick]);

  const handleDrillUp = useCallback(() => {
    if (drillStack.length === 0) return;

    setIsDrilling(true);
    const newStack = drillStack.slice(0, -1);
    setDrillStack(newStack);
    
    if (newStack.length > 0) {
      setCurrentMapName(newStack[newStack.length - 1].mapName);
    } else {
      setCurrentMapName('china');
    }
    setIsDrilling(false);
  }, [drillStack]);

  const handleReset = useCallback(() => {
    setDrillStack([]);
    setCurrentMapName('china');
    const chart = chartRef.current?.getEchartsInstance();
    if (chart) {
      chart.dispatchAction({
        type: 'restore',
      });
    }
  }, []);

  const handleZoomIn = useCallback(() => {
    const chart = chartRef.current?.getEchartsInstance();
    if (chart) {
      chart.dispatchAction({
        type: 'zoom',
        dataZoomIndex: 0,
        zoomLock: false,
        start: (chart.getOption() as EChartsOption).dataZoom?.[0]?.start ?? 0,
        end: (chart.getOption() as EChartsOption).dataZoom?.[0]?.end ?? 100,
      });
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    const chart = chartRef.current?.getEchartsInstance();
    if (chart) {
      chart.dispatchAction({
        type: 'zoom',
        dataZoomIndex: 0,
        zoomLock: false,
      });
    }
  }, []);

  const convertToMapData = useCallback((): MapRegionData[] => {
    const targetCode = currentLevel?.code || '100000';
    const children = getChildrenRegions(targetCode);
    
    if (children.length === 0) {
      return data.map(d => ({
        name: d.regionName,
        value: d.value,
        adcode: d.regionCode,
      }));
    }

    return children.map(child => {
      const found = data.find(d => d.regionCode === child.code);
      return {
        name: child.name,
        value: found?.value ?? 0,
        adcode: child.code,
      };
    });
  }, [data, currentLevel]);

  const getOption = useCallback((): EChartsOption => {
    const mapData = convertToMapData();
    const maxValue = Math.max(...mapData.map(d => d.value), 100);

    return {
      backgroundColor: 'transparent',
      tooltip: getMapTooltip(),
      visualMap: {
        ...getHeatmapVisualMap(),
        max: Math.ceil(maxValue / 10) * 10,
      },
      geo: {
        map: currentMapName,
        roam: true,
        zoom: 1.2,
        scaleLimit: {
          min: 0.8,
          max: 5,
        },
        label: {
          show: true,
          color: 'rgba(255, 255, 255, 0.8)',
          fontSize: 11,
        },
        itemStyle: {
          areaColor: 'rgba(22, 93, 255, 0.1)',
          borderColor: 'rgba(22, 93, 255, 0.4)',
          borderWidth: 1,
        },
        emphasis: {
          label: {
            show: true,
            color: '#fff',
            fontSize: 13,
            fontWeight: 600,
          },
          itemStyle: {
            areaColor: 'rgba(22, 93, 255, 0.3)',
            borderColor: '#4080FF',
            borderWidth: 2,
            shadowColor: 'rgba(22, 93, 255, 0.5)',
            shadowBlur: 20,
          },
        },
        select: {
          label: {
            show: true,
            color: '#fff',
          },
          itemStyle: {
            areaColor: 'rgba(247, 186, 30, 0.4)',
            borderColor: '#F7BA1E',
            borderWidth: 2,
          },
        },
      },
      series: [
        {
          name: '呼叫量',
          type: 'map',
          map: currentMapName,
          geoIndex: 0,
          data: mapData,
          animationDuration: 1000,
          animationEasing: 'cubicOut',
          animationDurationUpdate: 800,
          animationEasingUpdate: 'cubicInOut',
        },
      ],
    };
  }, [currentMapName, convertToMapData]);

  const onEvents = useCallback(() => ({
    click: (params: { name: string; data?: MapRegionData }) => {
      if (isDrilling) return;
      
      const adcode = params.data?.adcode;
      if (adcode) {
        handleDrillDown(adcode, params.name);
      } else {
        const region = getRegionByCode(params.name);
        if (region) {
          handleDrillDown(region.code, region.name);
        }
      }
    },
    finished: () => {
      setLoading(false);
    },
  }), [isDrilling, handleDrillDown]);

  if (error) {
    return (
      <div className={cn(
        'flex flex-col items-center justify-center h-full glass-card',
        'staggered-reveal',
        className
      )} style={{ animationDelay: `${animationDelay}ms` }}>
        <MapPin className="w-12 h-12 text-danger-400 mb-4" />
        <p className="text-white/70 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="btn-primary"
        >
          重新加载
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative glass-card overflow-hidden',
        'staggered-reveal',
        className
      )}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary-400" />
            <span className="text-white/90 font-medium">
              {currentLevel?.name || '全国'}
            </span>
          </div>
          {drillStack.length > 0 && (
            <div className="flex items-center gap-1 text-white/50 text-sm">
              <span>/</span>
              <span className="text-white/70">{drillStack.length} 级下钻</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {drillStack.length > 0 && (
            <button
              onClick={handleDrillUp}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-all duration-200"
              title="返回上一级"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="text-sm">返回</span>
            </button>
          )}
          <button
            onClick={handleReset}
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-all duration-200"
            title="重置视图"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomIn}
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-all duration-200"
            title="放大"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-all duration-200"
            title="缩小"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[var(--card-bg)]/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
            <span className="text-white/70 text-sm">地图加载中...</span>
          </div>
        </div>
      )}

      {mapReady && (
        <ReactECharts
          ref={chartRef}
          option={getOption()}
          style={{ height: '100%', width: '100%' }}
          onEvents={onEvents()}
          notMerge={false}
          lazyUpdate={true}
          opts={{
            renderer: 'canvas',
          }}
        />
      )}

      <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between">
        <div className="text-xs text-white/40">
          点击区域可下钻查看详情
        </div>
        <div className="text-xs text-white/40">
          滚轮缩放 · 拖拽平移
        </div>
      </div>

      {isDrilling && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[var(--card-bg)]/50 backdrop-blur-sm">
          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-500/20 border border-primary-400/30">
            <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />
            <span className="text-primary-300 text-sm font-medium">加载中...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChinaHeatmap;
