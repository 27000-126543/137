import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, Clock, Award, Medal } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RankingData } from '../../../shared/types';
import { formatTime } from '@/utils/format';

interface RankingListProps {
  data: RankingData[];
  title?: string;
  maxItems?: number;
  className?: string;
  animationDelay?: number;
  onItemClick?: (regionCode: string, regionName: string) => void;
}

interface RankBadgeProps {
  rank: number;
}

const RankBadge: React.FC<RankBadgeProps> = ({ rank }) => {
  if (rank === 1) {
    return (
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center shadow-lg shadow-yellow-500/30">
        <Award className="w-5 h-5 text-white" />
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gray-300 to-gray-500 flex items-center justify-center shadow-lg shadow-gray-400/30">
        <Medal className="w-5 h-5 text-white" />
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center shadow-lg shadow-amber-600/30">
        <Medal className="w-5 h-5 text-white" />
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
      <span className="text-white/60 font-mono text-sm font-bold">{rank}</span>
    </div>
  );
};

const getResponseTimeStatus = (seconds: number) => {
  const minutes = seconds / 60;
  if (minutes < 10) {
    return {
      color: 'text-success-400',
      bg: 'bg-success-500/20',
      border: 'border-success-500/30',
      progressBg: 'bg-gradient-to-r from-success-500 to-success-400',
      label: '优秀',
      icon: <TrendingDown className="w-3.5 h-3.5" />,
    };
  }
  if (minutes <= 15) {
    return {
      color: 'text-warning-400',
      bg: 'bg-warning-500/20',
      border: 'border-warning-500/30',
      progressBg: 'bg-gradient-to-r from-warning-500 to-warning-400',
      label: '良好',
      icon: <TrendingUp className="w-3.5 h-3.5" />,
    };
  }
  return {
    color: 'text-danger-400',
    bg: 'bg-danger-400/20',
    border: 'border-danger-400/30',
    progressBg: 'bg-gradient-to-r from-danger-500 to-danger-400',
    label: '超时',
    icon: <TrendingUp className="w-3.5 h-3.5" />,
  };
};

const RankingList: React.FC<RankingListProps> = ({
  data,
  title = '响应时间排名',
  maxItems = 10,
  className,
  animationDelay = 0,
  onItemClick,
}) => {
  const sortedData = useMemo(() => {
    return [...data]
      .sort((a, b) => a.avgResponseTime - b.avgResponseTime)
      .slice(0, maxItems);
  }, [data, maxItems]);

  const maxTime = useMemo(() => {
    if (sortedData.length === 0) return 900;
    return Math.max(...sortedData.map(d => d.avgResponseTime), 900);
  }, [sortedData]);

  if (sortedData.length === 0) {
    return (
      <div
        className={cn(
          'glass-card p-5',
          'staggered-reveal',
          className
        )}
        style={{ animationDelay: `${animationDelay}ms` }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white/90 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary-400" />
            {title}
          </h3>
        </div>
        <div className="flex flex-col items-center justify-center py-12 text-white/40">
          <Clock className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm">暂无排名数据</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'glass-card p-5 flex flex-col',
        'staggered-reveal',
        className
      )}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white/90 flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary-400" />
          {title}
        </h3>
        <div className="flex items-center gap-3 text-xs text-white/50">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-success-400" />
            <span>&lt;10分钟</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-warning-400" />
            <span>10-15分钟</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-danger-400" />
            <span>&gt;15分钟</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 -mr-1">
        {sortedData.map((item, index) => {
          const rank = index + 1;
          const status = getResponseTimeStatus(item.avgResponseTime);
          const progressPercent = Math.min((item.avgResponseTime / maxTime) * 100, 100);

          return (
            <div
              key={item.regionCode}
              onClick={() => onItemClick?.(item.regionCode, item.regionName)}
              className={cn(
                'group relative flex items-center gap-4 p-3 rounded-xl',
                'bg-white/3 border border-white/5',
                'hover:bg-white/8 hover:border-primary-400/30',
                'transition-all duration-300 cursor-pointer',
                'staggered-reveal'
              )}
              style={{ animationDelay: `${animationDelay + index * 50}ms` }}
            >
              <RankBadge rank={rank} />

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-white/90 font-medium truncate">
                      {item.regionName}
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium',
                        status.bg,
                        status.border,
                        status.color,
                        'border'
                      )}
                    >
                      {status.icon}
                      {status.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 ml-3 flex-shrink-0">
                    <span className={cn('text-lg font-bold font-mono-numeric', status.color)}>
                      {formatTime(item.avgResponseTime)}
                    </span>
                  </div>
                </div>

                <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'absolute left-0 top-0 h-full rounded-full transition-all duration-700 ease-out',
                      status.progressBg
                    )}
                    style={{ width: `${progressPercent}%` }}
                  >
                    <div className="absolute inset-0 progress-stripe opacity-40" />
                  </div>
                  <div
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-white/30"
                    style={{ right: `${100 - progressPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between mt-1.5 text-xs text-white/40">
                  <span>平均响应时间</span>
                  <span className="font-mono">{Math.round(progressPercent)}%</span>
                </div>
              </div>

              <div
                className={cn(
                  'absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none',
                  'bg-gradient-to-r from-transparent via-primary-500/5 to-transparent'
                )}
              />
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-white/5 text-xs text-white/40 text-center">
        共 {sortedData.length} 个地区 · 点击查看详情
      </div>
    </div>
  );
};

export default RankingList;
