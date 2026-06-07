import React, { useEffect, useCallback } from 'react';
import { AlertTriangle, RefreshCw, MapPin, Calendar, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/appStore';
import { useAlertStore } from '@/store/alertStore';
import { useApprovalStore } from '@/store/approvalStore';
import AlertList from '@/components/alert/AlertList';
import AlertDetail from '@/components/alert/AlertDetail';
import ApprovalForm from '@/components/approval/ApprovalForm';

const AlertCenter: React.FC = () => {
  const { currentRegion, setCurrentRegion, setError } = useAppStore();
  const { fetchAlerts, loading, setFilter } = useAlertStore();
  const { showCreateForm, setShowCreateForm } = useApprovalStore();

  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [startDate, setStartDate] = React.useState('');
  const [endDate, setEndDate] = React.useState('');

  useEffect(() => {
    if (!currentRegion) {
      setCurrentRegion('100000', '全国');
    }
    fetchAlerts(currentRegion?.code);
  }, [currentRegion, setCurrentRegion, fetchAlerts]);

  const handleRefresh = useCallback(async () => {
    if (isRefreshing || loading) return;
    setIsRefreshing(true);
    try {
      await fetchAlerts(currentRegion?.code);
    } catch (error) {
      setError(error instanceof Error ? error.message : '刷新失败');
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  }, [isRefreshing, loading, fetchAlerts, currentRegion?.code, setError]);

  const handleTimeRangeChange = () => {
    if (startDate && endDate) {
      setFilter({
        timeRange: { start: startDate, end: endDate },
      });
    } else {
      setFilter({ timeRange: undefined });
    }
  };

  useEffect(() => {
    handleTimeRangeChange();
  }, [startDate, endDate]);

  return (
    <div className="min-h-screen p-6">
      <div className="mb-6 flex items-center justify-between staggered-reveal">
        <div>
          <h1 className="text-2xl font-bold text-white/90 flex items-center gap-3">
            <AlertTriangle className="w-7 h-7 text-danger-400" />
            预警中心
          </h1>
          <p className="text-white/50 mt-1 text-sm flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5" />
            当前区域: {currentRegion?.name || '全国'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-white/40" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={cn(
                'px-3 py-2 rounded-lg text-sm',
                'bg-white/8 border border-white/12',
                'text-white/80',
                'focus:outline-none focus:border-primary-400/50',
                'transition-all duration-300'
              )}
            />
            <span className="text-white/40">至</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={cn(
                'px-3 py-2 rounded-lg text-sm',
                'bg-white/8 border border-white/12',
                'text-white/80',
                'focus:outline-none focus:border-primary-400/50',
                'transition-all duration-300'
              )}
            />
          </div>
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
            <RefreshCw
              className={cn('w-4 h-4', isRefreshing && 'animate-spin')}
            />
            <span className="text-sm font-medium">刷新数据</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-[calc(100vh-140px)]">
        <div className="lg:col-span-2 h-full">
          <AlertList animationDelay={100} />
        </div>
        <div className="lg:col-span-3 h-full">
          <AlertDetail animationDelay={200} />
        </div>
      </div>

      {showCreateForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 fade-in">
          <div className="w-full max-w-2xl mx-4 slide-in">
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white/90">
                  创建调车申请
                </h2>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-white/60" />
                </button>
              </div>
              <ApprovalForm />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlertCenter;
