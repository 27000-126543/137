import React from "react";
import { AlertTriangle, AlertCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export type AlertLevel = "level1" | "level2" | "level3" | "info";

interface AlertBadgeProps {
  level: AlertLevel;
  showText?: boolean;
  className?: string;
  pulse?: boolean;
}

const levelConfig: Record<
  AlertLevel,
  {
    label: string;
    bg: string;
    text: string;
    border: string;
    glow: string;
    icon: React.ReactNode;
  }
> = {
  level1: {
    label: "一级预警",
    bg: "bg-danger-400/15",
    text: "text-danger-400",
    border: "border-danger-400/30",
    glow: "shadow-glow-danger",
    icon: <AlertTriangle className="w-3.5 h-3.5" />,
  },
  level2: {
    label: "二级预警",
    bg: "bg-warning-500/15",
    text: "text-warning-400",
    border: "border-warning-500/30",
    glow: "shadow-glow-warning",
    icon: <AlertCircle className="w-3.5 h-3.5" />,
  },
  level3: {
    label: "三级预警",
    bg: "bg-primary-500/15",
    text: "text-primary-400",
    border: "border-primary-500/30",
    glow: "shadow-glow",
    icon: <Info className="w-3.5 h-3.5" />,
  },
  info: {
    label: "通知",
    bg: "bg-success-500/15",
    text: "text-success-400",
    border: "border-success-500/30",
    glow: "shadow-glow-success",
    icon: <Info className="w-3.5 h-3.5" />,
  },
};

const AlertBadge: React.FC<AlertBadgeProps> = ({
  level,
  showText = true,
  className,
  pulse = false,
}) => {
  const config = levelConfig[level];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full",
        "border backdrop-blur-sm",
        "font-medium text-xs",
        "transition-all duration-300",
        config.bg,
        config.text,
        config.border,
        pulse && "pulse-glow-danger",
        className
      )}
    >
      <span className={cn(pulse && "animate-pulse")}>{config.icon}</span>
      {showText && <span>{config.label}</span>}
    </span>
  );
};

export default AlertBadge;
