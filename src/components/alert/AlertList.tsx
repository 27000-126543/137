import React, { useMemo } from 'react';
import {
  AlertTriangle,
  Clock,
  MapPin,
  Search,
  Filter,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Alert, AlertType } from '../../../shared/types';
import { getAlertTypeText, formatDate } from '@/utils/format';
import AlertBadge from '@/components/ui/AlertBadge';
import StatusBadge from '@/components/ui/StatusBadge';
import { useAlertStore, type AlertFilter } from '@/store/alertStore';

interface AlertListProps {
  animationDelay?: number;
}

const AlertList: React.FC<AlertListProps> = ({ animationDelay = 0 }) => {
  const { alerts, selectedAlertId, filter, selectAlert, setFilter } =
    useAlertStore();

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      if (filter.level && alert.level !== filter.level) return false;
      if (filter.status && alert.status !== filter.status) return false;
      if (filter.type && alert.type !== filter.type) return false;
      if (filter.searchText) {
        const search = filter.searchText.toLowerCase();
        const regionName = alert.regionName?.toLowerCase() || '';
        const typeText = getAlertTypeText(alert.type).toLowerCase();
        if (!regionName.includes(search) && !typeText.includes(search))
          return false;
      }
      return true;
    });
  }, [alerts, filter]);

  const getDuration = (triggerTime: Date): string => {
    const now = new Date().getTime();
    const trigger = new Date(triggerTime).getTime();
    const diff = now - trigger;
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`;
    }
    return `${minutes}分钟`;
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter({ searchText: e.target.value });
  };

  const handleFilterChange = (key: keyof AlertFilter, value: string | undefined) => {
    if (value === 'all' || value === undefined) {
      setFilter({ [key]: undefined });
    } else {
      setFilter({ [key]: value as AlertFilter[typeof key] });
    }
  };

  const FilterSelect = ({
    label,
    value,
    options,
    filterKey,
  }: {
    label: string;
    value: string | undefined;
    options: { value: string; label: string }[];
    filterKey: keyof AlertFilter;
  }) => (
    <div className="relative">
      <select
        value={value || 'all'}
        onChange={(e) => handleFilterChange(filterKey, e.target.value)}
        className={cn(
          'appearance-none pl-8 pr-8 py-2 rounded-lg',
          'bg-white/8 border border-white/12',
          'text-white/80 text-sm',
          'focus:outline-none focus:border-primary-400/50',
          'transition-all duration-300',
          'cursor-pointer'
        )}
      >
        <option value="all" className="bg-bg-start">
          全部{label}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-bg-start">
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
    </div>
  );

  return (
    <div
      className="glass-card h-full flex flex-col staggered-reveal"
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white/90 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-danger-400" />
            预警列表
            <span className="text-sm font-normal text-white/50">
              ({filteredAlerts.length}条)
            </span>
          </h2>
        </div>

        <div className="flex items-center gap-3 mb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="搜索区域或预警类型..."
              value={filter.searchText || ''}
              onChange={handleSearchChange}
              className={cn(
                'w-full pl-9 pr-4 py-2 rounded-lg',
                'bg-white/8 border border-white/12',
                'text-white/90 placeholder:text-white/30 text-sm',
                'focus:outline-none focus:border-primary-400/50',
                'transition-all duration-300'
              )}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-white/40" />
          <FilterSelect
            label="级别"
            value={filter.level?.toString()}
            filterKey="level"
            options={[
              { value: '1', label: '一级' },
              { value: '2', label: '二级' },
            ]}
          />
          <FilterSelect
            label="状态"
            value={filter.status}
            filterKey="status"
            options={[
              { value: 'active', label: '待处理' },
              { value: 'acknowledged', label: '已确认' },
              { value: 'resolved', label: '已解除' },
              { value: 'escalated', label: '已升级' },
            ]}
          />
          <FilterSelect
            label="类型"
            value={filter.type}
            filterKey="type"
            options={[
              { value: 'response-time', label: '响应时间' },
              { value: 'idle-rate', label: '空载率' },
              { value: 'bed-shortage', label: '床位短缺' },
              { value: 'medicine-shortage', label: '药品短缺' },
            ]}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredAlerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-white/40">
            <AlertTriangle className="w-12 h-12 mb-3 opacity-50" />
            <p>暂无预警数据</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredAlerts.map((alert) => (
              <div
                key={alert.id}
                onClick={() => selectAlert(alert.id)}
                className={cn(
                  'p-4 cursor-pointer transition-all duration-200',
                  'hover:bg-white/5',
                  selectedAlertId === alert.id &&
                    'bg-primary-500/10 border-l-2 border-primary-400'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertBadge
                        level={alert.level === 1 ? 'level1' : 'level2'}
                        pulse={alert.status === 'active'}
                      />
                      <StatusBadge
                        status={alert.status}
                        type="alert"
                        size="sm"
                      />
                    </div>
                    <p className="text-white/90 font-medium mb-1 truncate">
                      {getAlertTypeText(alert.type as AlertType)}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-white/50 mb-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="truncate">{alert.regionName}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-white/40">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDate(alert.triggerTime)}
                      </span>
                      <span>持续: {getDuration(alert.triggerTime)}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xl font-bold text-danger-400 font-mono-numeric">
                      {alert.type === 'response-time'
                        ? `${Math.round(alert.triggerValue / 60)}分`
                        : `${(alert.triggerValue * 100).toFixed(1)}%`}
                    </p>
                    <p className="text-xs text-white/40">
                      阈值:{' '}
                      {alert.type === 'response-time'
                        ? `${Math.round(alert.threshold / 60)}分`
                        : `${(alert.threshold * 100).toFixed(1)}%`}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertList;
