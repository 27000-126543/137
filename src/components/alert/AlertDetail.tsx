import React, { useEffect, useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Truck,
  Clock,
  MapPin,
  Activity,
  TrendingUp,
  TrendingDown,
  Lightbulb,
  History,
  User,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Alert, AlertType, TrendData } from '../../../shared/types';
import {
  getAlertTypeText,
  formatDate,
  formatTime,
  formatPercent,
} from '@/utils/format';
import AlertBadge from '@/components/ui/AlertBadge';
import StatusBadge from '@/components/ui/StatusBadge';
import TrendChart from '@/components/analytics/TrendChart';
import { useAlertStore } from '@/store/alertStore';
import { useApprovalStore } from '@/store/approvalStore';
import { useAppStore } from '@/store/appStore';

interface AlertDetailProps {
  animationDelay?: number;
}

const AlertDetail: React.FC<AlertDetailProps> = ({ animationDelay = 0 }) => {
  const {
    alerts,
    selectedAlertId,
    processingHistory,
    responseTimeTrend,
    idleRateTrend,
    fetchAlertDetail,
    fetchProcessingHistory,
    fetchTrendData,
    acknowledgeAlert,
    resolveAlert,
    loading,
  } = useAlertStore();

  const { setShowCreateForm } = useApprovalStore();
  const { currentRegion, setError } = useAppStore();

  const selectedAlert = useMemo(
    () => alerts.find((a) => a.id === selectedAlertId),
    [alerts, selectedAlertId]
  );

  useEffect(() => {
    if (selectedAlertId) {
      fetchAlertDetail(selectedAlertId);
      fetchProcessingHistory(selectedAlertId);
      const alert = alerts.find((a) => a.id === selectedAlertId);
      if (alert && currentRegion?.code) {
        fetchTrendData(currentRegion.code, alert.type as AlertType);
      }
    }
  }, [selectedAlertId, currentRegion?.code]);

  const getCause = (alert: Alert): string => {
    const causes: Record<AlertType, string> = {
      'response-time': `该区域近1小时平均响应时间超过${Math.round(alert.threshold / 60)}分钟阈值，可能由于急救车辆不足或交通拥堵导致。`,
      'idle-rate': `该区域车辆空载率超过${(alert.threshold * 100).toFixed(1)}%，资源调配不合理，建议优化调度策略。`,
      'bed-shortage': `该区域医院床位使用率超过${(alert.threshold * 100).toFixed(1)}%，急重症患者可能无法及时收治。`,
      'medicine-shortage': `该区域重点药品库存低于安全线${(alert.threshold * 100).toFixed(1)}%，需紧急补充。`,
    };
    return causes[alert.type as AlertType] || '未知原因';
  };

  const getSuggestions = (alert: Alert): string[] => {
    const suggestions: Record<AlertType, string[]> = {
      'response-time': [
        '立即从邻近区域调派待命救护车',
        '优化急救站点布局，缩短响应半径',
        '与交通部门联动，开辟急救绿色通道',
        '增加高峰时段值班车辆数量',
      ],
      'idle-rate': [
        '重新规划车辆值守点，覆盖高发区域',
        '建立动态调度机制，实时调整车辆分布',
        '加强区域间联动，提高车辆利用率',
        '优化派单算法，减少空驶距离',
      ],
      'bed-shortage': [
        '启动区域床位统筹机制',
        '协调周边医院预留应急床位',
        '考虑启用临时医疗点',
        '加快轻症患者出院周转',
      ],
      'medicine-shortage': [
        '启动应急药品调配机制',
        '从邻近区域紧急调运短缺药品',
        '启用备用药品供应商',
        '实施药品使用管控措施',
      ],
    };
    return suggestions[alert.type as AlertType] || [];
  };

  const getRegionStats = (alert: Alert) => {
    return [
      { label: '今日呼叫量', value: Math.floor(Math.random() * 80) + 40, unit: '次', trend: 12.5 },
      { label: '平均响应时间', value: Math.round(alert.triggerValue / 60), unit: '分钟', trend: 8.3 },
      { label: '出车率', value: (0.75 + Math.random() * 0.15) * 100, unit: '%', trend: -2.1 },
      { label: '成功率', value: (0.88 + Math.random() * 0.08) * 100, unit: '%', trend: 1.2 },
    ];
  };

  const handleAcknowledge = async () => {
    if (!selectedAlert) return;
    try {
      await acknowledgeAlert(selectedAlert.id);
    } catch (error) {
      setError(error instanceof Error ? error.message : '操作失败');
    }
  };

  const handleResolve = async () => {
    if (!selectedAlert) return;
    try {
      await resolveAlert(selectedAlert.id);
    } catch (error) {
      setError(error instanceof Error ? error.message : '操作失败');
    }
  };

  const handleRequestDispatch = () => {
    if (!selectedAlert) return;
    setShowCreateForm(true, selectedAlert.id);
  };

  const getTrendData = (alert: Alert): TrendData[] => {
    if (alert.type === 'response-time') {
      return responseTimeTrend;
    }
    return idleRateTrend;
  };

  const getTrendTitle = (alert: Alert): string => {
    if (alert.type === 'response-time') {
      return '响应时间趋势';
    }
    return '空载率趋势';
  };

  if (!selectedAlert) {
    return (
      <div
        className="glass-card h-full flex items-center justify-center staggered-reveal"
        style={{ animationDelay: `${animationDelay}ms` }}
      >
        <div className="text-center text-white/40">
          <AlertTriangle className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">请选择一条预警查看详情</p>
        </div>
      </div>
    );
  }

  const regionStats = getRegionStats(selectedAlert);

  return (
    <div
      className="glass-card h-full flex flex-col staggered-reveal overflow-hidden"
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div className="p-4 border-b border-white/10">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <AlertBadge
                level={selectedAlert.level === 1 ? 'level1' : 'level2'}
                pulse={selectedAlert.status === 'active'}
              />
              <StatusBadge
                status={selectedAlert.status}
                type="alert"
              />
            </div>
            <h2 className="text-xl font-bold text-white/90">
              {getAlertTypeText(selectedAlert.type as AlertType)}
            </h2>
            <p className="text-sm text-white/50 mt-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {selectedAlert.regionName}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-danger-400 font-mono-numeric number-glow">
              {selectedAlert.type === 'response-time'
                ? `${Math.round(selectedAlert.triggerValue / 60)}分${Math.round(selectedAlert.triggerValue % 60)}秒`
                : `${(selectedAlert.triggerValue * 100).toFixed(1)}%`}
            </p>
            <p className="text-xs text-white/40 mt-1">
              阈值:{' '}
              {selectedAlert.type === 'response-time'
                ? `${Math.round(selectedAlert.threshold / 60)}分钟`
                : `${(selectedAlert.threshold * 100).toFixed(1)}%`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs text-white/50">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            触发时间: {formatDate(selectedAlert.triggerTime)}
          </span>
          <span className="flex items-center gap-1">
            <Activity className="w-3 h-3" />
            状态: {selectedAlert.status === 'active' ? '待处理' :
                   selectedAlert.status === 'acknowledged' ? '已确认' :
                   selectedAlert.status === 'resolved' ? '已解除' : '已升级'}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold text-white/80 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-warning-400" />
            预警原因
          </h3>
          <p className="text-sm text-white/70 leading-relaxed">
            {getCause(selectedAlert)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {regionStats.map((stat, index) => (
            <div key={index} className="glass-card p-3">
              <p className="text-xs text-white/50 mb-1">{stat.label}</p>
              <div className="flex items-end justify-between">
                <p className="text-xl font-bold text-white/90 font-mono-numeric">
                  {stat.value.toFixed(stat.unit === '%' ? 1 : 0)}
                  <span className="text-sm font-normal text-white/50 ml-1">
                    {stat.unit}
                  </span>
                </p>
                <span
                  className={cn(
                    'text-xs flex items-center gap-0.5',
                    stat.trend > 0 ? 'text-danger-400' : 'text-success-400'
                  )}
                >
                  {stat.trend > 0 ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {Math.abs(stat.trend)}%
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="h-[280px]">
          <TrendChart
            data={getTrendData(selectedAlert)}
            title={getTrendTitle(selectedAlert)}
          />
        </div>

        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold text-white/80 mb-3 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-warning-400" />
            处理建议
          </h3>
          <ul className="space-y-2">
            {getSuggestions(selectedAlert).map((suggestion, index) => (
              <li key={index} className="flex items-start gap-2">
                <ChevronRight className="w-4 h-4 text-primary-400 shrink-0 mt-0.5" />
                <span className="text-sm text-white/70">{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold text-white/80 mb-3 flex items-center gap-2">
            <History className="w-4 h-4 text-primary-400" />
            处理时间线
          </h3>
          <div className="relative">
            <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-white/10" />
            <div className="space-y-4">
              {processingHistory.map((item, index) => (
                <div key={item.id} className="relative pl-8">
                  <div
                    className={cn(
                      'absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center',
                      index === 0
                        ? 'bg-danger-400/20 border-2 border-danger-400'
                        : index === processingHistory.length - 1
                        ? 'bg-primary-400/20 border-2 border-primary-400'
                        : 'bg-success-400/20 border-2 border-success-400'
                    )}
                  >
                    {index === 0 ? (
                      <AlertTriangle className="w-3 h-3 text-danger-400" />
                    ) : index === processingHistory.length - 1 ? (
                      <Activity className="w-3 h-3 text-primary-400" />
                    ) : (
                      <CheckCircle className="w-3 h-3 text-success-400" />
                    )}
                  </div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-white/80">
                      {item.action}
                    </span>
                    <span className="text-xs text-white/40">
                      {formatDate(item.time)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-white/50 mb-1">
                    <User className="w-3 h-3" />
                    {item.operator} ({item.role})
                  </div>
                  {item.remark && (
                    <p className="text-xs text-white/60 bg-white/5 rounded px-2 py-1">
                      {item.remark}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          {selectedAlert.status === 'active' && (
            <button
              onClick={handleAcknowledge}
              disabled={loading}
              className="flex-1 btn-secondary flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-4 h-4" />
              确认预警
            </button>
          )}
          {(selectedAlert.status === 'active' ||
            selectedAlert.status === 'acknowledged') && (
            <button
              onClick={handleRequestDispatch}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              <Truck className="w-4 h-4" />
              申请调车
            </button>
          )}
          {(selectedAlert.status === 'acknowledged' ||
            selectedAlert.status === 'escalated') && (
            <button
              onClick={handleResolve}
              disabled={loading}
              className="flex-1 btn-secondary flex items-center justify-center gap-2"
            >
              <XCircle className="w-4 h-4" />
              解除预警
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertDetail;
