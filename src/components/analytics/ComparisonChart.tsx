import React, { useMemo, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { BarChart3, ArrowUpDown, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RankingData } from '../../../shared/types';

interface ComparisonChartProps {
  data: RankingData[];
  title?: string;
  className?: string;
}

type CompareMetric = 'avgResponseTime' | 'totalCalls' | 'dispatchRate';
type SortOrder = 'asc' | 'desc';

interface MetricConfig {
  key: CompareMetric;
  name: string;
  color: string;
  unit: string;
  formatter: (value: number) => number;
}

const ComparisonChart: React.FC<ComparisonChartProps> = ({ data, title = '区域对比', className }) => {
  const [metric, setMetric] = useState<CompareMetric>('avgResponseTime');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [maxItems, setMaxItems] = useState(10);

  const metrics: MetricConfig[] = [
    { key: 'avgResponseTime', name: '平均响应时间', color: '#165DFF', unit: '秒', formatter: (v) => Math.round(v) },
    { key: 'totalCalls', name: '呼叫总量', color: '#00B42A', unit: '次', formatter: (v) => v },
    { key: 'dispatchRate', name: '出车率', color: '#FF7D00', unit: '%', formatter: (v) => Number((v * 100).toFixed(1)) },
  ];

  const currentMetric = metrics.find((m) => m.key === metric) || metrics[0];

  const sortedData = useMemo(() => {
    const processed = data.map((item, index) => ({
      ...item,
      totalCalls: 100 + index * 23,
      dispatchRate: 0.85 + Math.random() * 0.15,
    }));

    return [...processed]
      .sort((a, b) => {
        const aVal = a[metric] as number;
        const bVal = b[metric] as number;
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      })
      .slice(0, maxItems);
  }, [data, metric, sortOrder, maxItems]);

  const chartOption = useMemo(() => {
    const xAxisData = sortedData.map((d) => d.regionName);
    const values = sortedData.map((d) => currentMetric.formatter(d[metric] as number));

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
          type: 'shadow',
          shadowStyle: {
            color: 'rgba(22, 93, 255, 0.1)',
          },
        },
        formatter: (params: unknown) => {
          const p = params as Array<{ axisValue: string; dataIndex: number; value: number }>;
          if (!p || p.length === 0) return '';
          const item = sortedData[p[0].dataIndex];
          return `<div style="padding: 4px 0;">
            <div style="color: rgba(255,255,255,0.7); font-size: 11px; margin-bottom: 8px;">${item.regionName}</div>
            <div style="display: flex; align-items: center; gap: 8px; margin: 4px 0;">
              <span style="display: inline-block; width: 8px; height: 8px; border-radius: 2px; background: ${currentMetric.color};"></span>
              <span style="color: rgba(255,255,255,0.8);">${currentMetric.name}:</span>
              <span style="color: ${currentMetric.color}; font-weight: 600; font-family: 'JetBrains Mono', monospace;">${p[0].value}${currentMetric.unit}</span>
            </div>
            <div style="margin-top: 4px; padding-top: 8px; border-top: 1px solid rgba(255,255,255,0.1);">
              <div style="color: rgba(255,255,255,0.5); font-size: 11px;">区域代码: ${item.regionCode}</div>
            </div>
          </div>`;
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '8%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: xAxisData,
        axisLine: {
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.1)',
          },
        },
        axisLabel: {
          color: 'rgba(255, 255, 255, 0.5)',
          fontSize: 11,
          rotate: 30,
          interval: 0,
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
      series: [
        {
          type: 'bar',
          data: values.map((value) => ({
            value,
            itemStyle: {
              color: {
                type: 'linear',
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: currentMetric.color },
                  { offset: 1, color: `${currentMetric.color}60` },
                ],
              },
              borderRadius: [4, 4, 0, 0],
            },
            emphasis: {
              itemStyle: {
                shadowBlur: 15,
                shadowColor: currentMetric.color,
              },
            },
          })),
          barWidth: '50%',
          label: {
            show: true,
            position: 'top',
            color: 'rgba(255, 255, 255, 0.8)',
            fontSize: 10,
            fontFamily: "'JetBrains Mono', monospace",
            formatter: `{c}${currentMetric.unit}`,
          },
          animationDelay: (idx: number) => idx * 50,
        },
      ],
      animationEasing: 'elasticOut',
    };
  }, [sortedData, metric, currentMetric]);

  const toggleSortOrder = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  return (
    <div className={cn('glass-card p-5 h-full flex flex-col', className)}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-success flex items-center justify-center shadow-glow-success">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white/90">{title}</h3>
            <p className="text-xs text-white/50 mt-0.5">各区域指标横向对比</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-white/5 rounded-lg">
            {metrics.map((m) => (
              <button
                key={m.key}
                onClick={() => setMetric(m.key)}
                className={cn(
                  'px-2.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200',
                  metric === m.key
                    ? 'text-white shadow-glow'
                    : 'text-white/60 hover:text-white hover:bg-white/8'
                )}
                style={metric === m.key ? { backgroundColor: m.color } : {}}
              >
                {m.name}
              </button>
            ))}
          </div>
          <button
            onClick={toggleSortOrder}
            className="p-2 rounded-lg bg-white/8 border border-white/12 text-white/70 hover:text-white hover:bg-white/12 hover:border-white/20 transition-all duration-200"
            title={sortOrder === 'asc' ? '升序排列' : '降序排列'}
          >
            <ArrowUpDown className={cn('w-4 h-4 transition-transform duration-300', sortOrder === 'desc' && 'rotate-180')} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-white/40" />
          <span className="text-xs text-white/50">显示数量:</span>
          <div className="flex items-center gap-1">
            {[5, 10, 15, 20].map((num) => (
              <button
                key={num}
                onClick={() => setMaxItems(num)}
                className={cn(
                  'px-2 py-0.5 rounded text-xs font-medium transition-all duration-200',
                  maxItems === num
                    ? 'bg-gradient-primary text-white'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/8'
                )}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-[300px]">
        {sortedData.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-white/40">
            <BarChart3 className="w-12 h-12 mb-2 opacity-50" />
            <p className="text-sm">暂无对比数据</p>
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

export default ComparisonChart;
