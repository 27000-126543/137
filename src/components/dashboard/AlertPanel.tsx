import React, { useState, useEffect, useMemo } from 'react';
import { AlertTriangle, Bell, Clock, MapPin, ChevronRight, AlertCircle, Info, Timer } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Alert, AlertType } from '../../../shared/types';
import { formatDate, getAlertTypeText } from '@/utils/format';
import AlertBadge from '@/components/ui/AlertBadge';

interface AlertPanelProps {
  alerts: Alert[];
  title?: string;
  maxItems?: number;
  className?: string;
  animationDelay?: number;
  onViewDetail?: (alert: Alert) => void;
  onAcknowledge?: (alertId: string) => void;
}

interface AlertTypeIconMap {
  icon: React.ReactNode;
  color: string;
}

const getAlertTypeConfig = (type: AlertType): AlertTypeIconMap => {
  const configMap: Record<AlertType, AlertTypeIconMap> = {
    'response-time': {
      icon: <Timer className="w-4 h-4" />,
      color: 'text-danger-400',
    },
    'idle-rate': {
      icon: <AlertCircle className="w-4 h-4" />,
      color: 'text-warning-400',
    },
    'bed-shortage': {
      icon: <AlertTriangle className="w-4 h-4" />,
      color: 'text-danger-400',
    },
    'medicine-shortage': {
      icon: <Info className="w-4 h-4" />,
      color: 'text-warning-400',
    },
  };
  return configMap[type] || configMap['response-time'];
};

const formatDuration = (startTime: Date | string): string => {
  const start = new Date(startTime).getTime();
  const now = Date.now();
  const diffMs = Math.max(0, now - start);
  
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  if (hours > 0) {
    return `${hours}小时${minutes}分钟`;
  }
  return `${minutes}分钟`;
};

const getEscalationCountdown = (triggerTime: Date | string, level: number): { time: string; urgent: boolean } => {
  const start = new Date(triggerTime).getTime();
  const now = Date.now();
  const elapsedMs = now - start;
  
  const escalationThreshold = level === 1 ? 30 * 60 * 1000 : 15 * 60 * 1000;
  const remainingMs = Math.max(0, escalationThreshold - elapsedMs);
  
  const minutes = Math.floor(remainingMs / (1000 * 60));
  const seconds = Math.floor((remainingMs % (1000 * 60)) / 1000);
  
  const urgent = remainingMs < 5 * 60 * 1000;
  
  return {
    time: `${minutes}:${seconds.toString().padStart(2, '0')}`,
    urgent,
  };
};

const AlertPanel: React.FC<AlertPanelProps> = ({
  alerts,
  title = '实时预警',
  maxItems = 10,
  className,
  animationDelay = 0,
  onViewDetail,
  onAcknowledge,
}) => {
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTick(t => t + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const sortedAlerts = useMemo(() => {
    return [...alerts]
      .sort((a, b) => {
        if (a.level !== b.level) return a.level - b.level;
        return new Date(a.triggerTime).getTime() - new Date(b.triggerTime).getTime();
      })
      .slice(0, maxItems);
  }, [alerts, maxItems]);

  const activeCount = useMemo(() => {
    return alerts.filter(a => a.status === 'active').length;
  }, [alerts]);

  if (sortedAlerts.length === 0) {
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
            <Bell className="w-5 h-5 text-primary-400" />
            {title}
          </h3>
        </div>
        <div className="flex flex-col items-center justify-center py-12 text-white/40">
          <Bell className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm">暂无预警信息</p>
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
          <Bell className="w-5 h-5 text-primary-400" />
          {title}
          {activeCount > 0 && (
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-bold bg-danger-400/20 text-danger-400 border border-danger-400/30">
              {activeCount} 条未处理
            </span>
          )}
        </h3>
        <div className="text-xs text-white/40">
          每 30 秒自动刷新
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 -mr-1">
        {sortedAlerts.map((alert, index) => {
          const typeConfig = getAlertTypeConfig(alert.type);
          const isUnprocessed = alert.status === 'active';
          const countdown = getEscalationCountdown(alert.triggerTime, alert.level);
          const duration = formatDuration(alert.triggerTime);

          return (
            <div
              key={alert.id}
              className={cn(
                'group relative p-4 rounded-xl',
                'bg-white/3 border border-white/5',
                'hover:bg-white/8 hover:border-primary-400/30',
                'transition-all duration-300',
                'staggered-reveal',
                isUnprocessed && 'pulse-glow-danger'
              )}
              style={{ animationDelay: `${animationDelay + index * 60}ms` }}
            >
              {isUnprocessed && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-danger-400 to-danger-500 rounded-l-xl" />
              )}

              <div className="flex items-start gap-3 pl-2">
                <div className={cn('mt-0.5', typeConfig.color)}>
                  {typeConfig.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      <AlertBadge
                        level={alert.level === 1 ? 'level1' : 'level2'}
                        pulse={isUnprocessed && countdown.urgent}
                        showText={false}
                      />
                      <span className="text-white/90 font-medium truncate">
                        {getAlertTypeText(alert.type)}
                      </span>
                      {alert.regionName && (
                        <span className="inline-flex items-center gap-1 text-xs text-white/50">
                          <MapPin className="w-3 h-3" />
                          {alert.regionName}
                        </span>
                      )}
                    </div>
                  </div>

                  {alert.description && (
                    <p className="text-sm text-white/60 mb-3 line-clamp-2">
                      {alert.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 text-xs text-white/50">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        触发: {formatDate(alert.triggerTime)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Timer className="w-3 h-3" />
                        持续: {duration}
                      </span>
                    </div>

                    {isUnprocessed && (
                      <div className={cn(
                        'flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-mono font-bold',
                        countdown.urgent
                          ? 'bg-danger-400/20 text-danger-400 border border-danger-400/30'
                          : 'bg-warning-500/20 text-warning-400 border border-warning-500/30',
                        countdown.urgent && 'animate-pulse'
                      )}>
                        <AlertTriangle className="w-3 h-3" />
                        {countdown.time} 后升级
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-white/5">
                    {isUnprocessed && onAcknowledge && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onAcknowledge(alert.id);
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-all duration-200"
                      >
                        确认收到
                      </button>
                    )}
                    <button
                      onClick={() => onViewDetail?.(alert)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-primary-500/20 border border-primary-400/30 text-primary-300 hover:bg-primary-500/30 hover:text-primary-200 transition-all duration-200 group/btn"
                    >
                      查看详情
                      <ChevronRight className="w-3 h-3 transition-transform group-hover/btn:translate-x-0.5" />
                    </button>
                  </div>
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

      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-white/40">
        <span>共 {sortedAlerts.length} 条预警</span>
        <span>按优先级和触发时间排序</span>
      </div>
    </div>
  );
};

export default AlertPanel;
