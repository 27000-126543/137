import React, { useEffect, useMemo, useState } from 'react';
import {
  FileCheck,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  User,
  MapPin,
  ChevronRight,
  X,
  Plus,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Approval, ApprovalStatus } from '../../shared/types';
import { formatDate, getAlertTypeText } from '@/utils/format';
import StatusBadge from '@/components/ui/StatusBadge';
import AlertBadge from '@/components/ui/AlertBadge';
import ApprovalFlow from '@/components/approval/ApprovalFlow';
import ApprovalForm from '@/components/approval/ApprovalForm';
import { useApprovalStore, type ApprovalTab } from '@/store/approvalStore';
import { useAlertStore } from '@/store/alertStore';
import { useAppStore } from '@/store/appStore';

const stepLabels: Record<number, string> = {
  1: '调度员确认',
  2: '主任复核',
  3: '卫健局批准',
};

const tabConfig: { key: ApprovalTab; label: string; icon: React.ReactNode }[] = [
  { key: 'pending', label: '待我审批', icon: <Clock className="w-4 h-4" /> },
  { key: 'initiated', label: '我发起的', icon: <User className="w-4 h-4" /> },
  { key: 'completed', label: '已完成', icon: <CheckCircle className="w-4 h-4" /> },
];

const ApprovalCenter: React.FC = () => {
  const {
    approvals,
    selectedApprovalId,
    activeTab,
    loading,
    showCreateForm,
    currentUser,
    setActiveTab,
    selectApproval,
    setShowCreateForm,
    fetchApprovals,
    fetchApprovalDetail,
    setCurrentUser,
  } = useApprovalStore();

  const { alerts, fetchAlerts } = useAlertStore();
  const { setError } = useAppStore();

  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      setCurrentUser({
        id: '1',
        username: 'dispatcher01',
        role: 'dispatcher',
        name: '张调度',
        regionCode: '110000',
      });
    }
    fetchApprovals();
    fetchAlerts();
  }, [currentUser, setCurrentUser, fetchApprovals, fetchAlerts]);

  const handleRefresh = async () => {
    if (isRefreshing || loading) return;
    setIsRefreshing(true);
    try {
      await fetchApprovals();
    } catch (error) {
      setError(error instanceof Error ? error.message : '刷新失败');
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const filteredApprovals = useMemo(() => {
    return approvals.filter((approval) => {
      if (activeTab === 'pending') {
        return (
          approval.status.startsWith('pending-') && approval.status !== 'approved' && approval.status !== 'rejected'
        );
      }
      if (activeTab === 'initiated') {
        return currentUser && approval.applicant === currentUser.name;
      }
      if (activeTab === 'completed') {
        return approval.status === 'approved' || approval.status === 'rejected';
      }
      return true;
    });
  }, [approvals, activeTab, currentUser]);

  const selectedApproval = useMemo(
    () => approvals.find((a) => a.id === selectedApprovalId),
    [approvals, selectedApprovalId]
  );

  const relatedAlert = useMemo(() => {
    if (!selectedApproval) return null;
    return alerts.find((a) => a.id === selectedApproval.alertId);
  }, [selectedApproval, alerts]);

  const handleSelectApproval = async (approvalId: string) => {
    selectApproval(approvalId);
    await fetchApprovalDetail(approvalId);
  };

  const getApprovalBadgeStatus = (status: ApprovalStatus): string => {
    if (status === 'approved') return 'approved';
    if (status === 'rejected') return 'rejected';
    if (status.startsWith('pending-')) return 'pending';
    return 'processing';
  };

  const getCurrentStepLabel = (approval: Approval): string => {
    if (approval.status === 'approved') return '已通过';
    if (approval.status === 'rejected') return '已拒绝';
    return stepLabels[approval.currentStep] || '审批中';
  };

  return (
    <div className="min-h-screen p-6">
      <div className="mb-6 flex items-center justify-between staggered-reveal">
        <div>
          <h1 className="text-2xl font-bold text-white/90 flex items-center gap-3">
            <FileCheck className="w-7 h-7 text-primary-400" />
            审批中心
          </h1>
          <p className="text-white/50 mt-1 text-sm">
            当前用户: {currentUser?.name || '未登录'} (
            {currentUser?.role === 'dispatcher'
              ? '调度员'
              : currentUser?.role === 'director'
              ? '急救中心主任'
              : currentUser?.role === 'bureau'
              ? '卫健局'
              : '总指挥'}
            )
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            新建申请
          </button>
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
            <span className="text-sm font-medium">刷新</span>
          </button>
        </div>
      </div>

      <div className="glass-card mb-6 staggered-reveal animate-stagger-1">
        <div className="flex items-center">
          {tabConfig.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                'flex-1 px-6 py-4 flex items-center justify-center gap-2 transition-all duration-200 border-b-2',
                activeTab === tab.key
                  ? 'text-primary-400 border-primary-400 bg-primary-500/10'
                  : 'text-white/50 border-transparent hover:text-white/70 hover:bg-white/5'
              )}
            >
              {tab.icon}
              <span className="font-medium">{tab.label}</span>
              <span
                className={cn(
                  'px-2 py-0.5 rounded-full text-xs',
                  activeTab === tab.key
                    ? 'bg-primary-400/20 text-primary-400'
                    : 'bg-white/10 text-white/50'
                )}
              >
                {filteredApprovals.length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-[calc(100vh-280px)]">
        <div className="lg:col-span-2 h-full glass-card overflow-hidden staggered-reveal animate-stagger-2">
          <div className="p-4 border-b border-white/10">
            <h2 className="text-lg font-semibold text-white/90">
              审批列表
              <span className="text-sm font-normal text-white/50 ml-2">
                ({filteredApprovals.length}条)
              </span>
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredApprovals.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-white/40">
                <FileCheck className="w-12 h-12 mb-3 opacity-50" />
                <p>暂无审批数据</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {filteredApprovals.map((approval) => (
                  <div
                    key={approval.id}
                    onClick={() => handleSelectApproval(approval.id)}
                    className={cn(
                      'p-4 cursor-pointer transition-all duration-200',
                      'hover:bg-white/5',
                      selectedApprovalId === approval.id &&
                        'bg-primary-500/10 border-l-2 border-primary-400'
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <StatusBadge
                            status={getApprovalBadgeStatus(approval.status)}
                            type="approval"
                            size="sm"
                          />
                          {relatedAlert && (
                            <AlertBadge
                              level={
                                relatedAlert.level === 1 ? 'level1' : 'level2'
                              }
                              showText={false}
                            />
                          )}
                        </div>
                        <p className="text-white/90 font-medium mb-1 truncate">
                          {approval.type === 'cross-region-dispatch'
                            ? '跨区调车申请'
                            : '临时调度点申请'}
                        </p>
                        {relatedAlert && (
                          <p className="text-xs text-white/50 mb-1 truncate">
                            关联预警: {getAlertTypeText(relatedAlert.type)}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-xs text-white/40">
                          <User className="w-3 h-3" />
                          <span>{approval.applicant}</span>
                          <span>·</span>
                          <Clock className="w-3 h-3" />
                          <span>{formatDate(approval.applyTime)}</span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-medium text-white/70 mb-1">
                          {getCurrentStepLabel(approval)}
                        </p>
                        <div className="flex items-center gap-1 justify-end">
                          {[1, 2, 3].map((step) => (
                            <div
                              key={step}
                              className={cn(
                                'w-2 h-2 rounded-full transition-all duration-300',
                                step < approval.currentStep ||
                                approval.status === 'approved'
                                  ? 'bg-success-400'
                                  : step === approval.currentStep &&
                                    approval.status !== 'rejected'
                                  ? 'bg-primary-400 animate-pulse'
                                  : approval.status === 'rejected'
                                  ? 'bg-danger-400'
                                  : 'bg-white/20'
                              )}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-3 h-full glass-card overflow-hidden staggered-reveal animate-stagger-3">
          {selectedApproval ? (
            <div className="h-full flex flex-col">
              <div className="p-4 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white/90 flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-primary-400" />
                    审批详情
                  </h2>
                  <StatusBadge
                    status={getApprovalBadgeStatus(selectedApproval.status)}
                    type="approval"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {relatedAlert && (
                  <div className="glass-card p-4 mb-4 bg-warning-500/10 border-warning-500/30">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-warning-400 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm font-medium text-warning-400">
                            关联预警
                          </p>
                          <AlertBadge
                            level={
                              relatedAlert.level === 1 ? 'level1' : 'level2'
                            }
                            showText={false}
                          />
                        </div>
                        <p className="text-sm text-white/80">
                          {relatedAlert.regionName} -{' '}
                          {getAlertTypeText(relatedAlert.type)}
                        </p>
                        <p className="text-xs text-white/50 mt-1">
                          触发时间: {formatDate(relatedAlert.triggerTime)}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-white/30" />
                    </div>
                  </div>
                )}
                <ApprovalFlow
                  approval={selectedApproval}
                  onComplete={() => fetchApprovalDetail(selectedApproval.id)}
                />
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center text-white/40">
                <FileCheck className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">请选择一条审批查看详情</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showCreateForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 fade-in">
          <div className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto slide-in">
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white/90 flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary-400" />
                  创建调车申请
                </h2>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-white/60" />
                </button>
              </div>
              <ApprovalForm onSuccess={() => fetchApprovals()} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalCenter;
