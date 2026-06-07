import type {
  AlertType,
  AmbulanceStatus,
  CallStatus,
  CallSeverity,
  ApprovalStatus,
  User,
} from '../../shared/types';

export function formatTime(seconds: number): string {
  if (!seconds || seconds < 0) return '0分0秒';

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  if (mins > 0) {
    return `${mins}分${secs}秒`;
  }
  return `${secs}秒`;
}

export function formatDate(date: Date | string | number): string {
  const d = new Date(date);

  if (isNaN(d.getTime())) {
    return '-';
  }

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function formatPercent(value: number): string {
  if (value === undefined || value === null || isNaN(value)) {
    return '-';
  }
  return `${(value * 100).toFixed(1)}%`;
}

export function getResponseTimeColor(time: number): string {
  if (!time || time < 0) return 'text-gray-500';
  if (time <= 180) return 'text-green-600';
  if (time <= 300) return 'text-yellow-600';
  if (time <= 600) return 'text-orange-600';
  return 'text-red-600';
}

const statusTextMap: Record<CallStatus, string> = {
  pending: '待派车',
  dispatched: '已派车',
  arrived: '已到达',
  transported: '转运中',
  completed: '已完成',
};

const ambulanceStatusTextMap: Record<AmbulanceStatus, string> = {
  idle: '待命',
  'on-duty': '出车中',
  'on-mission': '执行任务',
  maintenance: '维修中',
};

const severityTextMap: Record<CallSeverity, string> = {
  mild: '轻度',
  moderate: '中度',
  severe: '重度',
  critical: '危重',
};

const alertTypeTextMap: Record<AlertType, string> = {
  'response-time': '响应时间超时',
  'idle-rate': '空载率过高',
  'bed-shortage': '床位短缺',
  'medicine-shortage': '药品短缺',
};

const approvalStatusTextMap: Record<ApprovalStatus, string> = {
  'pending-dispatcher': '待调度员审批',
  'pending-director': '待主任审批',
  'pending-bureau': '待局领导审批',
  approved: '已通过',
  rejected: '已拒绝',
};

const roleTextMap: Record<User['role'], string> = {
  dispatcher: '调度员',
  director: '主任',
  bureau: '局领导',
  chief: '总指挥',
};

export function getStatusText(status: CallStatus): string {
  return statusTextMap[status] || status;
}

export function getAmbulanceStatusText(status: AmbulanceStatus): string {
  return ambulanceStatusTextMap[status] || status;
}

export function getSeverityText(severity: CallSeverity): string {
  return severityTextMap[severity] || severity;
}

export function getAlertTypeText(type: AlertType): string {
  return alertTypeTextMap[type] || type;
}

export function getApprovalStatusText(status: ApprovalStatus): string {
  return approvalStatusTextMap[status] || status;
}

export function getRoleText(role: User['role']): string {
  return roleTextMap[role] || role;
}

export function getSeverityColor(severity: CallSeverity): string {
  const colorMap: Record<CallSeverity, string> = {
    mild: 'bg-green-100 text-green-800',
    moderate: 'bg-yellow-100 text-yellow-800',
    severe: 'bg-orange-100 text-orange-800',
    critical: 'bg-red-100 text-red-800',
  };
  return colorMap[severity] || 'bg-gray-100 text-gray-800';
}

export function getAlertLevelColor(level: 1 | 2): string {
  return level === 1 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800';
}

export function getStatusColor(status: CallStatus): string {
  const colorMap: Record<CallStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    dispatched: 'bg-blue-100 text-blue-800',
    arrived: 'bg-purple-100 text-purple-800',
    transported: 'bg-orange-100 text-orange-800',
    completed: 'bg-green-100 text-green-800',
  };
  return colorMap[status] || 'bg-gray-100 text-gray-800';
}

export function getAmbulanceStatusColor(status: AmbulanceStatus): string {
  const colorMap: Record<AmbulanceStatus, string> = {
    idle: 'bg-green-100 text-green-800',
    'on-duty': 'bg-blue-100 text-blue-800',
    'on-mission': 'bg-red-100 text-red-800',
    maintenance: 'bg-gray-100 text-gray-800',
  };
  return colorMap[status] || 'bg-gray-100 text-gray-800';
}

export function getApprovalStatusColor(status: ApprovalStatus): string {
  const colorMap: Record<ApprovalStatus, string> = {
    'pending-dispatcher': 'bg-yellow-100 text-yellow-800',
    'pending-director': 'bg-orange-100 text-orange-800',
    'pending-bureau': 'bg-purple-100 text-purple-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  };
  return colorMap[status] || 'bg-gray-100 text-gray-800';
}
