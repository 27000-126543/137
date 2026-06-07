import React, { useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { Clock, TrendingUp, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TrendData } from '../../../shared/types';

interface TrendChartProps {
  data: TrendData[];
  title?: string;
  className?: string;
}

type TimeRange = '24h' | '7d' | '30d';
type MetricKey = 'totalCalls' | 'avgResponseTime' | 'dispatchRate' | 'successRate';

interface MetricConfig {
  key: MetricKey;
  name: string;
  color: string;
  unit: string;
  enabled: boolean;
}

const TrendChart: React.FC<TrendChartProps> = ({ data, title = '趋势分析', className }) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('30d');
  const [metrics, setMetrics] = useState<MetricConfig[]>([
    { key: 'totalCalls', name: '呼叫量', color: '#165DFF', unit: '次', enabled: true },
    { key: 'avgResponseTime', name: '响应时间', color: '#00B42A', unit: '秒', enabled: true },
    { key: 'dispatchRate', name: '出车率', color: '#FF7D00', unit: '%', enabled: false },
    { key: 'successRate', name: '成功率', color: '#722ED1', unit: '%', enabled: false },
  ]);

  const timeRanges: { key: TimeRange; label: string; days: number }[] = [
    { key: '24h', label: '24小时', days: 1 },
    { key: '7d', label: '7天', days: 7 },
    { key: '30d', label: '30天', days: 30 },
  ];

  const toggleMetric = (key: MetricKey) => {
    setMetrics((prev) =>
      prev.map((m) => (m.key === key ? { ...m, enabled: !m.enabled } : m))
    );
  };

  const filteredData = useMemo(() => {
    const range = timeRanges.find((r) => r.key === timeRange);
    const days = range?.days || 30;
    const count = timeRange === '24h' ? 24 : days;
    return data.slice(-count);
  }, [data, timeRange, timeRanges]);

  const chartOption = useMemo(() => {
    const enabledMetrics = metrics.filter((m) => m.enabled);
    const xAxisData = filteredData.map((d) => {
      if (timeRange === '24h') {
        const hour = d.time.split(' ')[1]?.split(':')[0] || d.time;
        return `${hour}:00`;
      }
      return d.time.split(' ')[0];
    });

    const series = enabledMetrics.map((metric) => {
      const data = filteredData.map((d) => {
        const value = d[metric.key];
        if (metric.key === 'dispatchRate' || metric.key === 'successRate') {
          return Number((value * 100).toFixed(1));
        }
        return value;
      });

      return {
        name: metric.name,
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        showSymbol: false,
        lineStyle: {
          width: 3,
          color: metric.color,
        },
        itemStyle: {
          color: metric.color,
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: `${metric.color}30` },
              { offset: 1, color: `${metric.color}00` },
            ],
          },
        },
        data,
        emphasis: {
          focus: 'series',
          itemStyle: {
            shadowBlur: 10,
            shadowColor: metric.color,
          },
        },
      };
    });

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: 'rgba(16, 42, 67, 0.95)',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        textStyle: {
          color: 'rgba(255, 255, 255, 0.9)',
          fontSize: 12,
        },
        axisPointer: {
          type: 'cross',
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.2)',
          },
          crossStyle: {
            color: 'rgba(255, 255, 255, 0.2)',
          },
        },
        formatter: (params: unknown) => {
          const p = params as Array<{ axisValue: string; seriesName: string; value: number; color: string }>;
          if (!p || p.length === 0) return '';
          let html = `<div style="padding: 4px 0;"><div style="color: rgba(255,255,255,0.7); font-size: 11px; margin-bottom: 8px;">${p[0].axisValue}</div>`;
          p.forEach((item) => {
            const metricConfig = metrics.find((m) => m.name === item.seriesName);
            html += `<div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
              <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${item.color};"></span>
              <span style="color: rgba(255,255,255,0.8);">${item.seriesName}:</span>
              <span style="color: ${item.color}; font-weight: 600; font-family: 'JetBrains Mono', monospace;">${item.value}${metricConfig?.unit || ''}</span>
            </div>`;
          });
          html += '</div>';
          return html;
        },
      },
      legend: {
        show: false,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '10%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: xAxisData,
        axisLine: {
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.1)',
          },
        },
        axisLabel: {
          color: 'rgba(255, 255, 255, 0.5)',
          fontSize: 11,
          rotate: timeRange === '24h' ? 0 : 45,
        },
        splitLine: {
          show: false,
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
            type: 'dashed',
          },
        },
      },
      series,
    };
  }, [filteredData, metrics, timeRange]);

  return (
    <div className={cn('glass-card p-5 h-full flex flex-col', className)}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-primary flex items-center justify-center shadow-glow">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white/90">{title}</h3>
            <p className="text-xs text-white/50 mt-0.5">多指标趋势对比分析</p>
          </div>
        </div>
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

      <div className="flex flex-wrap gap-2 mb-4">
        {metrics.map((metric) => (
          <button
            key={metric.key}
            onClick={() => toggleMetric(metric.key)}
            className={cn(
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200',
              metric.enabled
                ? 'bg-white/15 border border-white/20'
                : 'bg-white/5 border border-white/10 opacity-60 hover:opacity-100'
            )}
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: metric.color }}
            />
            <span className={metric.enabled ? 'text-white/90' : 'text-white/50'}>
              {metric.name}
            </span>
            <Activity
              className={cn(
                'w-3 h-3 transition-all duration-200',
                metric.enabled ? 'text-white/60' : 'text-white/20'
              )}
            />
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-[300px]">
        {metrics.filter((m) => m.enabled).length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-white/40">
            <Clock className="w-12 h-12 mb-2 opacity-50" />
            <p className="text-sm">请选择至少一个指标</p>
          </div>
        ) : (
          <ReactECharts
            option={chartOption}
            style={{ height: '100%', width: '100%' }}
            opts={{ renderer: 'canvas' }}
          />
        )}
      </div>
    </div>
  );
};

export default TrendChart;
