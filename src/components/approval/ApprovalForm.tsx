import React, { useState, useMemo, useEffect } from 'react';
import {
  MapPin,
  Truck,
  Clock,
  FileText,
  Send,
  Loader2,
  ChevronDown,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ApprovalType, DispatchPlan, Ambulance } from '../../../shared/types';
import { PROVINCES } from '../../../shared/regions';
import { useApprovalStore } from '@/store/approvalStore';
import { useAlertStore } from '@/store/alertStore';
import { useAppStore } from '@/store/appStore';
import { api } from '@/utils/api';

interface ApprovalFormProps {
  onSuccess?: () => void;
}

const ApprovalForm: React.FC<ApprovalFormProps> = ({ onSuccess }) => {
  const { createApproval, loading, alertIdForApproval, setShowCreateForm } =
    useApprovalStore();
  const { alerts } = useAlertStore();
  const { currentRegion, setError } = useAppStore();

  const [type, setType] = useState<ApprovalType>('cross-region-dispatch');
  const [sourceRegion, setSourceRegion] = useState('');
  const [targetRegion, setTargetRegion] = useState('');
  const [selectedAmbulances, setSelectedAmbulances] = useState<string[]>([]);
  const [estimatedArrivalTime, setEstimatedArrivalTime] = useState(15);
  const [reason, setReason] = useState('');
  const [availableAmbulances, setAvailableAmbulances] = useState<Ambulance[]>([]);

  const relatedAlert = useMemo(
    () => alerts.find((a) => a.id === alertIdForApproval),
    [alerts, alertIdForApproval]
  );

  useEffect(() => {
    if (sourceRegion) {
      api.getAmbulances({ regionCode: sourceRegion, status: 'idle' }).then(
        setAvailableAmbulances
      );
    } else {
      setAvailableAmbulances([]);
    }
    setSelectedAmbulances([]);
  }, [sourceRegion]);

  useEffect(() => {
    if (relatedAlert) {
      setTargetRegion(relatedAlert.regionCode);
      setReason(
        `因${relatedAlert.regionName}响应时间超时，申请调派救护车支援。当前平均响应时间已超过阈值${Math.round(
          (relatedAlert.triggerValue - relatedAlert.threshold) / 60
        )}分钟。`
      );
    }
  }, [relatedAlert]);

  const sourceRegions = PROVINCES.filter(
    (p) => p.code !== targetRegion
  );

  const toggleAmbulance = (ambulanceId: string) => {
    setSelectedAmbulances((prev) =>
      prev.includes(ambulanceId)
        ? prev.filter((id) => id !== ambulanceId)
        : [...prev, ambulanceId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertIdForApproval) {
      setError('请选择关联的预警');
      return;
    }
    if (!sourceRegion || !targetRegion) {
      setError('请选择源区域和目标区域');
      return;
    }
    if (selectedAmbulances.length === 0) {
      setError('请选择至少一辆救护车');
      return;
    }
    if (!reason.trim()) {
      setError('请填写调车原因');
      return;
    }

    const sourceRegionName = PROVINCES.find((p) => p.code === sourceRegion)?.name;
    const targetRegionName = PROVINCES.find((p) => p.code === targetRegion)?.name;

    const dispatchPlan: DispatchPlan = {
      sourceRegion,
      sourceRegionName,
      targetRegion,
      targetRegionName,
      ambulanceIds: selectedAmbulances,
      estimatedArrivalTime,
      reason,
    };

    try {
      await createApproval({
        alertId: alertIdForApproval,
        type,
        dispatchPlan,
      });
      onSuccess?.();
    } catch (error) {
      setError(error instanceof Error ? error.message : '提交失败');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {relatedAlert && (
        <div className="glass-card p-4 bg-warning-500/10 border-warning-500/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-warning-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-warning-400 mb-1">
                关联预警
              </p>
              <p className="text-xs text-white/70">
                {relatedAlert.regionName} - 响应时间超时预警
              </p>
              <p className="text-xs text-white/50 mt-1">
                当前值: {Math.round(relatedAlert.triggerValue / 60)}分钟 · 阈值:{' '}
                {Math.round(relatedAlert.threshold / 60)}分钟
              </p>
            </div>
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2">
          申请类型
        </label>
        <div className="flex gap-3">
          {[
            {
              value: 'cross-region-dispatch' as ApprovalType,
              label: '跨区调车',
              desc: '从其他区域调派救护车',
            },
            {
              value: 'temporary-station' as ApprovalType,
              label: '临时调度点',
              desc: '设立临时救护车停靠点',
            },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setType(item.value)}
              className={cn(
                'flex-1 p-4 rounded-xl border-2 text-left transition-all duration-200',
                type === item.value
                  ? 'border-primary-400 bg-primary-500/15'
                  : 'border-white/10 bg-white/5 hover:border-white/20'
              )}
            >
              <p
                className={cn(
                  'font-medium mb-1',
                  type === item.value ? 'text-primary-400' : 'text-white/80'
                )}
              >
                {item.label}
              </p>
              <p className="text-xs text-white/50">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-2 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-primary-400" />
            源区域
          </label>
          <div className="relative">
            <select
              value={sourceRegion}
              onChange={(e) => setSourceRegion(e.target.value)}
              className={cn(
                'w-full appearance-none pl-3 pr-10 py-2.5 rounded-lg',
                'bg-white/8 border border-white/12',
                'text-white/80 text-sm',
                'focus:outline-none focus:border-primary-400/50',
                'transition-all duration-300 cursor-pointer'
              )}
            >
              <option value="" className="bg-bg-start">
                请选择源区域
              </option>
              {sourceRegions.map((region) => (
                <option key={region.code} value={region.code} className="bg-bg-start">
                  {region.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-white/70 mb-2 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-danger-400" />
            目标区域
          </label>
          <div className="relative">
            <select
              value={targetRegion}
              onChange={(e) => setTargetRegion(e.target.value)}
              className={cn(
                'w-full appearance-none pl-3 pr-10 py-2.5 rounded-lg',
                'bg-white/8 border border-white/12',
                'text-white/80 text-sm',
                'focus:outline-none focus:border-primary-400/50',
                'transition-all duration-300 cursor-pointer'
              )}
            >
              <option value="" className="bg-bg-start">
                请选择目标区域
              </option>
              {PROVINCES.filter((p) => p.code !== sourceRegion).map((region) => (
                <option key={region.code} value={region.code} className="bg-bg-start">
                  {region.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2 flex items-center gap-1">
          <Truck className="w-3.5 h-3.5 text-success-400" />
          调派车辆
          {availableAmbulances.length > 0 && (
            <span className="text-xs text-white/40 font-normal ml-1">
              (可选 {availableAmbulances.length} 辆待命车辆)
            </span>
          )}
        </label>
        {sourceRegion ? (
          availableAmbulances.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-32 overflow-y-auto">
              {availableAmbulances.map((ambulance) => (
                <div
                  key={ambulance.id}
                  onClick={() => toggleAmbulance(ambulance.id)}
                  className={cn(
                    'p-2.5 rounded-lg border cursor-pointer transition-all duration-200',
                    selectedAmbulances.includes(ambulance.id)
                      ? 'border-primary-400 bg-primary-500/15'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  )}
                >
                  <p className="text-sm font-medium text-white/80">
                    {ambulance.plateNumber}
                  </p>
                  <p className="text-xs text-white/40">
                    司机: {ambulance.driver}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-white/40 bg-white/5 rounded-lg p-3 text-center">
              该区域暂无待命车辆
            </p>
          )
        ) : (
          <p className="text-sm text-white/40 bg-white/5 rounded-lg p-3 text-center">
            请先选择源区域
          </p>
        )}
        {selectedAmbulances.length > 0 && (
          <p className="text-xs text-primary-400 mt-2">
            已选择 {selectedAmbulances.length} 辆车
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2 flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-warning-400" />
          预计到达时间
        </label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min="5"
            max="60"
            step="5"
            value={estimatedArrivalTime}
            onChange={(e) => setEstimatedArrivalTime(Number(e.target.value))}
            className="flex-1 h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-primary-500"
          />
          <span className="text-lg font-bold text-primary-400 font-mono-numeric w-16 text-right">
            {estimatedArrivalTime}分钟
          </span>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-white/70 mb-2 flex items-center gap-1">
          <FileText className="w-3.5 h-3.5 text-primary-400" />
          调车原因
        </label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="请详细说明调车原因和必要性..."
          rows={4}
          className={cn(
            'w-full px-3 py-2.5 rounded-lg text-sm resize-none',
            'bg-white/8 border border-white/12',
            'text-white/80 placeholder:text-white/30',
            'focus:outline-none focus:border-primary-400/50',
            'transition-all duration-300'
          )}
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => setShowCreateForm(false)}
          className="px-5 py-2.5 rounded-lg bg-white/8 text-white/70 text-sm font-medium hover:bg-white/12 transition-colors"
        >
          取消
        </button>
        <button
          type="submit"
          disabled={loading || selectedAmbulances.length === 0}
          className="px-5 py-2.5 rounded-lg bg-gradient-primary text-white text-sm font-medium flex items-center gap-2 hover:shadow-glow transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          提交申请
        </button>
      </div>
    </form>
  );
};

export default ApprovalForm;
