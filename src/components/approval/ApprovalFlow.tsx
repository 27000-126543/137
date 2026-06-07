import React, { useState } from 'react';
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  MessageSquare,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Approval, ApprovalStep } from '../../../shared/types';
import { formatDate, getRoleText } from '@/utils/format';
import { useApprovalStore } from '@/store/approvalStore';
import { useAppStore } from '@/store/appStore';

interface ApprovalFlowProps {
  approval: Approval;
  onComplete?: () => void;
}

const stepConfig = [
  { step: 1, title: '调度员确认', role: 'dispatcher' },
  { step: 2, title: '急救中心主任复核', role: 'director' },
  { step: 3, title: '卫健局批准', role: 'bureau' },
];

const ApprovalFlow: React.FC<ApprovalFlowProps> = ({ approval, onComplete }) => {
  const { approveApproval, rejectApproval, loading, currentUser } = useApprovalStore();
  const { setError } = useAppStore();
  const [comment, setComment] = useState('');
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);

  const getStepStatus = (stepNum: 1 | 2 | 3): 'pending' | 'approved' | 'rejected' | 'current' => {
    const step = approval.steps.find((s) => s.step === stepNum);
    if (step) {
      if (step.status === 'rejected') return 'rejected';
      if (step.status === 'approved') return 'approved';
    }
    if (approval.status === 'rejected') return 'rejected';
    if (approval.status === 'approved') return 'approved';
    if (approval.currentStep === stepNum) return 'current';
    if (approval.currentStep > stepNum) return 'approved';
    return 'pending';
  };

  const canApprove = (stepNum: 1 | 2 | 3): boolean => {
    if (!currentUser) return false;
    if (approval.status !== `pending-${['dispatcher', 'director', 'bureau'][stepNum - 1]}`) return false;
    if (approval.currentStep !== stepNum) return false;
    return currentUser.role === ['dispatcher', 'director', 'bureau'][stepNum - 1] || currentUser.role === 'chief';
  };

  const handleApprove = async () => {
    if (!actionType) return;
    try {
      if (actionType === 'approve') {
        await approveApproval(approval.id, comment);
      } else {
        await rejectApproval(approval.id, comment);
      }
      setComment('');
      setActionType(null);
      onComplete?.();
    } catch (error) {
      setError(error instanceof Error ? error.message : '操作失败');
    }
  };

  const renderStepIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-success-400" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-danger-400" />;
      case 'current':
        return <Clock className="w-5 h-5 text-primary-400 animate-pulse" />;
      default:
        return <Clock className="w-5 h-5 text-white/30" />;
    }
  };

  const getStepBgColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-success-400/20 border-success-400';
      case 'rejected':
        return 'bg-danger-400/20 border-danger-400';
      case 'current':
        return 'bg-primary-400/20 border-primary-400 animate-pulse';
      default:
        return 'bg-white/5 border-white/20';
    }
  };

  const getTextColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'text-success-400';
      case 'rejected':
        return 'text-danger-400';
      case 'current':
        return 'text-primary-400';
      default:
        return 'text-white/40';
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative">
        <div className="absolute top-6 left-6 right-6 h-0.5 bg-white/10" />
        <div className="grid grid-cols-3 gap-4 relative">
          {stepConfig.map((config) => {
            const step = approval.steps.find((s) => s.step === config.step);
            const status = getStepStatus(config.step as 1 | 2 | 3);
            const canAct = canApprove(config.step as 1 | 2 | 3);

            return (
              <div key={config.step} className="flex flex-col items-center">
                <div
                  className={cn(
                    'w-12 h-12 rounded-full border-2 flex items-center justify-center z-10 transition-all duration-300',
                    getStepBgColor(status)
                  )}
                >
                  {renderStepIcon(status)}
                </div>
                <h3
                  className={cn(
                    'text-sm font-semibold mt-3 text-center',
                    getTextColor(status)
                  )}
                >
                  {config.title}
                </h3>
                {step && (
                  <div className="mt-2 text-center">
                    <p className="text-xs text-white/60 flex items-center justify-center gap-1">
                      <User className="w-3 h-3" />
                      {step.approver}
                    </p>
                    <p className="text-xs text-white/40">
                      {getRoleText(step.role as any)}
                    </p>
                    {step.approveTime && (
                      <p className="text-xs text-white/30 mt-1">
                        {formatDate(step.approveTime)}
                      </p>
                    )}
                    {step.comment && (
                      <div className="mt-2 p-2 bg-white/5 rounded-lg">
                        <p className="text-xs text-white/50 flex items-start gap-1">
                          <MessageSquare className="w-3 h-3 shrink-0 mt-0.5" />
                          {step.comment}
                        </p>
                      </div>
                    )}
                  </div>
                )}
                {status === 'current' && !step && (
                  <p className="text-xs text-white/40 mt-2">等待审批...</p>
                )}
                {canAct && !actionType && (
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => setActionType('approve')}
                      className="px-3 py-1.5 rounded-lg bg-success-500/20 text-success-400 text-xs font-medium hover:bg-success-500/30 transition-colors flex items-center gap-1"
                    >
                      <CheckCircle className="w-3 h-3" />
                      通过
                    </button>
                    <button
                      onClick={() => setActionType('reject')}
                      className="px-3 py-1.5 rounded-lg bg-danger-500/20 text-danger-400 text-xs font-medium hover:bg-danger-500/30 transition-colors flex items-center gap-1"
                    >
                      <XCircle className="w-3 h-3" />
                      拒绝
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {actionType && (
        <div className="glass-card p-4 slide-in">
          <h4 className="text-sm font-medium text-white/80 mb-3 flex items-center gap-2">
            {actionType === 'approve' ? (
              <CheckCircle className="w-4 h-4 text-success-400" />
            ) : (
              <XCircle className="w-4 h-4 text-danger-400" />
            )}
            {actionType === 'approve' ? '审批通过' : '审批拒绝'}
          </h4>
          <div className="mb-4">
            <label className="block text-xs text-white/50 mb-2">
              审批意见
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="请输入审批意见（选填）"
              rows={3}
              className={cn(
                'w-full px-3 py-2 rounded-lg text-sm resize-none',
                'bg-white/8 border border-white/12',
                'text-white/80 placeholder:text-white/30',
                'focus:outline-none focus:border-primary-400/50',
                'transition-all duration-300'
              )}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                setActionType(null);
                setComment('');
              }}
              className="px-4 py-2 rounded-lg bg-white/8 text-white/70 text-sm hover:bg-white/12 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleApprove}
              disabled={loading}
              className={cn(
                'px-4 py-2 rounded-lg text-white text-sm font-medium flex items-center gap-2',
                actionType === 'approve'
                  ? 'bg-gradient-success hover:shadow-glow-success'
                  : 'bg-gradient-danger hover:shadow-glow-danger'
              )}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
              确认{actionType === 'approve' ? '通过' : '拒绝'}
            </button>
          </div>
        </div>
      )}

      <div className="glass-card p-4">
        <h4 className="text-sm font-semibold text-white/80 mb-3">审批详情</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-white/50">申请类型</span>
            <span className="text-white/80">
              {approval.type === 'cross-region-dispatch'
                ? '跨区调车'
                : '临时调度点'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/50">申请人</span>
            <span className="text-white/80">{approval.applicant}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/50">申请时间</span>
            <span className="text-white/80">
              {formatDate(approval.applyTime)}
            </span>
          </div>
          {approval.dispatchPlan && (
            <>
              <div className="border-t border-white/10 my-2 pt-2" />
              <div className="flex justify-between">
                <span className="text-white/50">源区域</span>
                <span className="text-white/80">
                  {approval.dispatchPlan.sourceRegionName ||
                    approval.dispatchPlan.sourceRegion}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">目标区域</span>
                <span className="text-white/80">
                  {approval.dispatchPlan.targetRegionName ||
                    approval.dispatchPlan.targetRegion}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">调派车辆</span>
                <span className="text-white/80">
                  {approval.dispatchPlan.ambulanceIds.length} 辆
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">预计到达</span>
                <span className="text-white/80">
                  {approval.dispatchPlan.estimatedArrivalTime} 分钟
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/50">调车原因</span>
                <span className="text-white/80 text-right max-w-[60%]">
                  {approval.dispatchPlan.reason}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApprovalFlow;
