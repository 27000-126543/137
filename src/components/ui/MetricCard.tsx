import React, { useState, useEffect, useRef } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export type MetricColor = "primary" | "success" | "warning" | "danger";
export type TrendDirection = "up" | "down" | "neutral";

interface MetricCardProps {
  title: string;
  value: number;
  unit?: string;
  trend?: number;
  trendDirection?: TrendDirection;
  icon?: React.ReactNode;
  color?: MetricColor;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
  animationDelay?: number;
}

const colorConfig: Record<
  MetricColor,
  {
    gradient: string;
    text: string;
    glow: string;
    border: string;
    iconBg: string;
  }
> = {
  primary: {
    gradient: "from-primary-500/20 to-primary-600/5",
    text: "text-primary-400",
    glow: "shadow-glow",
    border: "border-primary-500/30",
    iconBg: "bg-primary-500/15",
  },
  success: {
    gradient: "from-success-500/20 to-success-600/5",
    text: "text-success-400",
    glow: "shadow-glow-success",
    border: "border-success-500/30",
    iconBg: "bg-success-500/15",
  },
  warning: {
    gradient: "from-warning-500/20 to-warning-600/5",
    text: "text-warning-400",
    glow: "shadow-glow-warning",
    border: "border-warning-500/30",
    iconBg: "bg-warning-500/15",
  },
  danger: {
    gradient: "from-danger-400/20 to-danger-500/5",
    text: "text-danger-400",
    glow: "shadow-glow-danger",
    border: "border-danger-400/30",
    iconBg: "bg-danger-400/15",
  },
};

const easeOutExpo = (t: number): number => {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
};

const formatNumber = (num: number, decimals: number = 0): string => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + "万";
  }
  return num.toLocaleString("zh-CN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  unit,
  trend,
  trendDirection = "neutral",
  icon,
  color = "primary",
  prefix,
  suffix,
  decimals = 0,
  className,
  animationDelay = 0,
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const prevValueRef = useRef(0);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  const config = colorConfig[color];

  useEffect(() => {
    const startValue = prevValueRef.current;
    const endValue = value;
    const duration = 1500;

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) {
        startTimeRef.current = timestamp;
      }

      const elapsed = timestamp - startTimeRef.current - animationDelay;
      if (elapsed < 0) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutExpo(progress);
      const currentValue = startValue + (endValue - startValue) * easedProgress;

      setDisplayValue(currentValue);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setIsAnimating(false);
        prevValueRef.current = endValue;
        startTimeRef.current = null;
      }
    };

    setIsAnimating(true);
    startTimeRef.current = null;
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value, animationDelay]);

  const getTrendIcon = () => {
    switch (trendDirection) {
      case "up":
        return (
          <TrendingUp
            className={cn(
              "w-3.5 h-3.5",
              trend && trend > 0 ? "text-success-400" : "text-white/50"
            )}
          />
        );
      case "down":
        return (
          <TrendingDown
            className={cn(
              "w-3.5 h-3.5",
              trend && trend < 0 ? "text-danger-400" : "text-white/50"
            )}
          />
        );
      default:
        return <Minus className="w-3.5 h-3.5 text-white/50" />;
    }
  };

  const getTrendTextColor = () => {
    if (trend === undefined) return "text-white/50";
    if (trend > 0) return "text-success-400";
    if (trend < 0) return "text-danger-400";
    return "text-white/50";
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl p-5",
        "bg-gradient-to-br bg-[var(--card-bg)]",
        "border border-[var(--card-border)]",
        "backdrop-blur-md",
        "transition-all duration-500",
        "hover:shadow-card-glow hover:border-white/20",
        `staggered-reveal`,
        className
      )}
      style={{ animationDelay: `${animationDelay}ms` }}
    >
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-30",
          config.gradient
        )}
      />

      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-sm font-medium text-white/60 mb-1">{title}</h3>
            <div className="flex items-baseline gap-1">
              {prefix && (
                <span className={cn("text-lg font-medium", config.text)}>
                  {prefix}
                </span>
              )}
              <span
                className={cn(
                  "text-3xl font-bold font-mono-numeric",
                  config.text,
                  isAnimating && "animate-pulse"
                )}
                style={{
                  textShadow: `0 0 30px currentColor, 0 0 60px currentColor`,
                }}
              >
                {formatNumber(displayValue, decimals)}
              </span>
              {suffix && (
                <span className={cn("text-lg font-medium", config.text)}>
                  {suffix}
                </span>
              )}
              {unit && (
                <span className="text-sm text-white/50 ml-1">{unit}</span>
              )}
            </div>
          </div>

          {icon && (
            <div
              className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center",
                config.iconBg,
                config.glow
              )}
            >
              <div className={config.text}>{icon}</div>
            </div>
          )}
        </div>

        {trend !== undefined && (
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "flex items-center gap-1 px-2 py-1 rounded-md",
                "bg-white/5"
              )}
            >
              {getTrendIcon()}
              <span className={cn("text-xs font-medium", getTrendTextColor())}>
                {trend > 0 ? "+" : ""}
                {trend.toFixed(1)}%
              </span>
            </div>
            <span className="text-xs text-white/40">较昨日</span>
          </div>
        )}
      </div>

      <div
        className={cn(
          "absolute bottom-0 left-0 h-1",
          "bg-gradient-to-r from-transparent via-current to-transparent",
          config.text,
          "opacity-40"
        )}
      />
    </div>
  );
};

export default MetricCard;
