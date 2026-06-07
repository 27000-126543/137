import React from "react";
import {
  Play,
  Pause,
  Circle,
  Phone,
  PhoneOff,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Ambulance,
  Loader2,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type StatusBadgeType = "ambulance" | "call" | "alert" | "approval";

export type AmbulanceStatus = "idle" | "on-duty" | "on-mission" | "maintenance";
export type CallStatus = "ringing" | "connected" | "completed" | "missed";
export type AlertStatus = "active" | "acknowledged" | "resolved" | "escalated";
export type ApprovalStatus = "pending" | "approved" | "rejected" | "processing";

interface StatusBadgeProps {
  status: string;
  type: StatusBadgeType;
  showText?: boolean;
  showIcon?: boolean;
  className?: string;
  size?: "sm" | "md";
}

const ambulanceStatusConfig: Record<
  AmbulanceStatus,
  {
    label: string;
    icon: React.ReactNode;
    dotColor: string;
    bg: string;
    text: string;
    border: string;
    pulse?: boolean;
  }
> = {
  idle: {
    label: "待命",
    icon: <Ambulance className="w-3.5 h-3.5" />,
    dotColor: "bg-success-400",
    bg: "bg-success-500/15",
    text: "text-success-400",
    border: "border-success-500/30",
  },
  "on-duty": {
    label: "出车中",
    icon: <Play className="w-3.5 h-3.5" />,
    dotColor: "bg-primary-400",
    bg: "bg-primary-500/15",
    text: "text-primary-400",
    border: "border-primary-500/30",
    pulse: true,
  },
  "on-mission": {
    label: "执行任务",
    icon: <Activity className="w-3.5 h-3.5" />,
    dotColor: "bg-danger-400",
    bg: "bg-danger-500/15",
    text: "text-danger-400",
    border: "border-danger-500/30",
    pulse: true,
  },
  maintenance: {
    label: "维修中",
    icon: <Circle className="w-3.5 h-3.5" />,
    dotColor: "bg-white/40",
    bg: "bg-white/5",
    text: "text-white/60",
    border: "border-white/10",
  },
};

const callStatusConfig: Record<
  CallStatus,
  {
    label: string;
    icon: React.ReactNode;
    dotColor: string;
    bg: string;
    text: string;
    border: string;
    pulse?: boolean;
  }
> = {
  ringing: {
    label: "呼叫中",
    icon: <Phone className="w-3.5 h-3.5" />,
    dotColor: "bg-primary-400",
    bg: "bg-primary-500/15",
    text: "text-primary-400",
    border: "border-primary-500/30",
    pulse: true,
  },
  connected: {
    label: "通话中",
    icon: <Phone className="w-3.5 h-3.5" />,
    dotColor: "bg-success-400",
    bg: "bg-success-500/15",
    text: "text-success-400",
    border: "border-success-500/30",
    pulse: true,
  },
  completed: {
    label: "已完成",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    dotColor: "bg-success-400",
    bg: "bg-success-500/15",
    text: "text-success-400",
    border: "border-success-500/30",
  },
  missed: {
    label: "未接通",
    icon: <PhoneOff className="w-3.5 h-3.5" />,
    dotColor: "bg-danger-400",
    bg: "bg-danger-400/15",
    text: "text-danger-400",
    border: "border-danger-400/30",
  },
};

const alertStatusConfig: Record<
  AlertStatus,
  {
    label: string;
    icon: React.ReactNode;
    dotColor: string;
    bg: string;
    text: string;
    border: string;
    pulse?: boolean;
  }
> = {
  active: {
    label: "待处理",
    icon: <AlertCircle className="w-3.5 h-3.5" />,
    dotColor: "bg-danger-400",
    bg: "bg-danger-400/15",
    text: "text-danger-400",
    border: "border-danger-400/30",
    pulse: true,
  },
  acknowledged: {
    label: "已确认",
    icon: <Clock className="w-3.5 h-3.5" />,
    dotColor: "bg-warning-400",
    bg: "bg-warning-500/15",
    text: "text-warning-400",
    border: "border-warning-500/30",
  },
  resolved: {
    label: "已解除",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    dotColor: "bg-success-400",
    bg: "bg-success-500/15",
    text: "text-success-400",
    border: "border-success-500/30",
  },
  escalated: {
    label: "已升级",
    icon: <AlertCircle className="w-3.5 h-3.5" />,
    dotColor: "bg-danger-400",
    bg: "bg-danger-400/15",
    text: "text-danger-400",
    border: "border-danger-400/30",
    pulse: true,
  },
};

const approvalStatusConfig: Record<
  ApprovalStatus,
  {
    label: string;
    icon: React.ReactNode;
    dotColor: string;
    bg: string;
    text: string;
    border: string;
    pulse?: boolean;
  }
> = {
  pending: {
    label: "待审批",
    icon: <Clock className="w-3.5 h-3.5" />,
    dotColor: "bg-warning-400",
    bg: "bg-warning-500/15",
    text: "text-warning-400",
    border: "border-warning-500/30",
  },
  processing: {
    label: "审批中",
    icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
    dotColor: "bg-primary-400",
    bg: "bg-primary-500/15",
    text: "text-primary-400",
    border: "border-primary-500/30",
    pulse: true,
  },
  approved: {
    label: "已通过",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    dotColor: "bg-success-400",
    bg: "bg-success-500/15",
    text: "text-success-400",
    border: "border-success-500/30",
  },
  rejected: {
    label: "已驳回",
    icon: <XCircle className="w-3.5 h-3.5" />,
    dotColor: "bg-danger-400",
    bg: "bg-danger-400/15",
    text: "text-danger-400",
    border: "border-danger-400/30",
  },
};

const getStatusConfig = (type: StatusBadgeType, status: string) => {
  switch (type) {
    case "ambulance":
      return (
        ambulanceStatusConfig[status as AmbulanceStatus] ||
        ambulanceStatusConfig.idle
      );
    case "call":
      return (
        callStatusConfig[status as CallStatus] || callStatusConfig.completed
      );
    case "alert":
      return (
        alertStatusConfig[status as AlertStatus] || alertStatusConfig.resolved
      );
    case "approval":
      return (
        approvalStatusConfig[status as ApprovalStatus] ||
        approvalStatusConfig.pending
      );
    default:
      return ambulanceStatusConfig.idle;
  }
};

const sizeConfig = {
  sm: {
    padding: "px-2 py-0.5",
    text: "text-[11px]",
    gap: "gap-1",
    dot: "w-1.5 h-1.5",
  },
  md: {
    padding: "px-2.5 py-1",
    text: "text-xs",
    gap: "gap-1.5",
    dot: "w-2 h-2",
  },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  type,
  showText = true,
  showIcon = true,
  className,
  size = "md",
}) => {
  const config = getStatusConfig(type, status);
  const sizeStyles = sizeConfig[size];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border backdrop-blur-sm font-medium",
        "transition-all duration-300",
        sizeStyles.padding,
        sizeStyles.text,
        sizeStyles.gap,
        config.bg,
        config.text,
        config.border,
        config.pulse && "animate-pulse",
        className
      )}
    >
      <span
        className={cn(
          "rounded-full shrink-0",
          sizeStyles.dot,
          config.dotColor,
          config.pulse && "animate-ping"
        )}
      />
      {showIcon && config.icon}
      {showText && <span>{config.label}</span>}
    </span>
  );
};

export default StatusBadge;
