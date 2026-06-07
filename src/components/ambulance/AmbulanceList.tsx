import React, { useState, useMemo } from 'react';
import { Ambulance, MapPin, User, Clock, Filter, Search, ChevronRight } from 'lucide-react';
import type { Ambulance as AmbulanceType } from '../../../shared/types';
import { getRegionName } from '../../../shared/regions';
import { formatDate, getAmbulanceStatusText } from '../../utils/format';
import { cn } from '../../lib/utils';

interface AmbulanceListProps {
  ambulances: AmbulanceType[];
  onAmbulanceClick?: (ambulance: AmbulanceType) => void;
  selectedId?: string;
  showFilter?: boolean;
}

type FilterStatus = 'all' | AmbulanceType['status'];

const filterOptions: { value: FilterStatus; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'idle', label: '待命' },
  { value: 'on-duty', label: '出车中' },
  { value: 'on-mission', label: '执行任务' },
  { value: 'maintenance', label: '维修中' },
];

const statusConfig: Record<AmbulanceType['status'], { bg: string; dot: string; text: string; border: string }> = {
  idle: {
    bg: 'bg-success-500/15',
    dot: 'bg-success-400',
    text: 'text-success-400',
    border: 'border-success-500/30',
  },
  'on-duty': {
    bg: 'bg-primary-500/15',
    dot: 'bg-primary-400',
    text: 'text-primary-400',
    border: 'border-primary-500/30',
  },
  'on-mission': {
    bg: 'bg-danger-500/15',
    dot: 'bg-danger-400',
    text: 'text-danger-400',
    border: 'border-danger-500/30',
  },
  maintenance: {
    bg: 'bg-white/5',
    dot: 'bg-white/40',
    text: 'text-white/60',
    border: 'border-white/10',
  },
};

const AmbulanceList: React.FC<AmbulanceListProps> = ({
  ambulances,
  onAmbulanceClick,
  selectedId,
  showFilter = true,
}) => {
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [searchText, setSearchText] = useState('');

  const filteredAmbulances = useMemo(() => {
    return ambulances.filter((ambulance) => {
      const matchesStatus = filterStatus === 'all' || ambulance.status === filterStatus;
      const matchesSearch =
        !searchText ||
        ambulance.plateNumber.toLowerCase().includes(searchText.toLowerCase()) ||
        ambulance.driver.toLowerCase().includes(searchText.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [ambulances, filterStatus, searchText]);

  const statusCounts = useMemo(() => {
    const counts: Record<AmbulanceType['status'], number> = {
      idle: 0,
      'on-duty': 0,
      'on-mission': 0,
      maintenance: 0,
    };
    ambulances.forEach((a) => {
      counts[a.status]++;
    });
    return counts;
  }, [ambulances]);

  return (
    <div className="h-full flex flex-col bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl backdrop-blur-md">
      {showFilter && (
        <div className="p-4 border-b border-white/10 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
              <input
                type="text"
                placeholder="搜索车牌号、司机姓名..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder-white/40 focus:outline-none focus:border-primary-500/50 transition-colors"
              />
            </div>
            <div className="flex items-center gap-1 px-2 py-1 bg-white/5 border border-white/10 rounded-lg">
              <Filter className="w-4 h-4 text-white/50" />
              <span className="text-xs text-white/70">筛选</span>
            </div>
          </div>

          <div className="flex gap-1 flex-wrap">
            {filterOptions.map((option) => {
              const count = option.value === 'all' ? ambulances.length : statusCounts[option.value as AmbulanceType['status']];
              const isActive = filterStatus === option.value;
              
              return (
                <button
                  key={option.value}
                  onClick={() => setFilterStatus(option.value)}
                  className={cn(
                    'px-3 py-1 rounded-md text-xs font-medium transition-all duration-200',
                    'flex items-center gap-1.5',
                    isActive
                      ? 'bg-primary-500 text-white shadow-glow'
                      : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white/80'
                  )}
                >
                  {option.value !== 'all' && (
                    <span
                      className={cn(
                        'w-1.5 h-1.5 rounded-full',
                        statusConfig[option.value as AmbulanceType['status']].dot
                      )}
                    />
                  )}
                  {option.label}
                  <span className={cn(
                    'font-mono-numeric',
                    isActive ? 'text-white/80' : 'text-white/40'
                  )}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        {filteredAmbulances.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-white/50 p-8">
            <Ambulance className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-sm">暂无符合条件的救护车</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredAmbulances.map((ambulance) => {
              const config = statusConfig[ambulance.status];
              const isSelected = selectedId === ambulance.id;
              const regionName = getRegionName(ambulance.regionCode);

              return (
                <div
                  key={ambulance.id}
                  onClick={() => onAmbulanceClick?.(ambulance)}
                  className={cn(
                    'p-4 cursor-pointer transition-all duration-200',
                    'hover:bg-white/5',
                    isSelected && 'bg-primary-500/10 border-l-2 border-l-primary-500'
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                        config.bg,
                        config.border,
                        'border'
                      )}
                    >
                      <Ambulance className={cn('w-5 h-5', config.text)} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-semibold text-white truncate">
                          {ambulance.plateNumber}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border',
                              config.bg,
                              config.text,
                              config.border
                            )}
                          >
                            <span
                              className={cn(
                                'w-1.5 h-1.5 rounded-full',
                                config.dot,
                                (ambulance.status === 'on-mission' || ambulance.status === 'on-duty') && 'animate-ping'
                              )}
                            />
                            {getAmbulanceStatusText(ambulance.status)}
                          </span>
                          <ChevronRight className="w-4 h-4 text-white/30 flex-shrink-0" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="flex items-center gap-1.5 text-white/50">
                          <MapPin className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{regionName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-white/50">
                          <User className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{ambulance.driver}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-white/40 col-span-2">
                          <Clock className="w-3 h-3 flex-shrink-0" />
                          <span className="font-mono-numeric">
                            {formatDate(ambulance.lastUpdateTime)}
                          </span>
                        </div>
                      </div>

                      {ambulance.medicalStaff.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {ambulance.medicalStaff.slice(0, 3).map((staff, index) => (
                            <span
                              key={index}
                              className="px-1.5 py-0.5 bg-white/5 rounded text-[10px] text-white/50"
                            >
                              {staff}
                            </span>
                          ))}
                          {ambulance.medicalStaff.length > 3 && (
                            <span className="px-1.5 py-0.5 bg-white/5 rounded text-[10px] text-white/40">
                              +{ambulance.medicalStaff.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5">
                    <span className="text-[10px] text-white/40">设备：</span>
                    <div className="flex flex-wrap gap-1">
                      {ambulance.equipment.slice(0, 4).map((equip, index) => (
                        <span
                          key={index}
                          className="px-1.5 py-0.5 bg-primary-500/10 rounded text-[10px] text-primary-400 border border-primary-500/20"
                        >
                          {equip}
                        </span>
                      ))}
                      {ambulance.equipment.length > 4 && (
                        <span className="px-1.5 py-0.5 bg-white/5 rounded text-[10px] text-white/40">
                          +{ambulance.equipment.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-white/10 bg-white/[0.02]">
        <div className="flex items-center justify-between text-xs">
          <span className="text-white/50">
            显示 <span className="text-white font-mono-numeric">{filteredAmbulances.length}</span> / 共{' '}
            <span className="text-white font-mono-numeric">{ambulances.length}</span> 辆
          </span>
          <div className="flex items-center gap-3">
            {Object.entries(statusCounts).map(([status, count]) => (
              <div key={status} className="flex items-center gap-1">
                <span
                  className={cn('w-1.5 h-1.5 rounded-full', statusConfig[status as AmbulanceType['status']].dot)}
                />
                <span className="text-white/40 font-mono-numeric">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AmbulanceList;
