import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight,
  ChevronDown,
  MapPin,
  Bell,
  User,
  Settings,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PROVINCES, CITIES, getRegionByCode } from "@/../shared/regions";
import { useAppStore } from "@/store/appStore";
import type { Region } from "@/../shared/types";

interface HeaderProps {
  className?: string;
  selectedRegionCode?: string;
  onRegionChange?: (code: string) => void;
  alertCount?: number;
}

interface Notification {
  id: string;
  title: string;
  level: "danger" | "warning" | "info";
  time: string;
  read: boolean;
}

const Header: React.FC<HeaderProps> = ({
  className,
  selectedRegionCode = "100000",
  onRegionChange,
  alertCount = 5,
}) => {
  const navigate = useNavigate();
  const { user, logout } = useAppStore();
  const [regionDropdownOpen, setRegionDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const regionDropdownRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const currentRegion = getRegionByCode(selectedRegionCode);

  const notifications: Notification[] = [
    {
      id: "1",
      title: "北京市朝阳区响应时间超过阈值",
      level: "danger",
      time: "2分钟前",
      read: false,
    },
    {
      id: "2",
      title: "上海市救护车资源紧张",
      level: "warning",
      time: "15分钟前",
      read: false,
    },
    {
      id: "3",
      title: "广东省深圳市出车率达95%",
      level: "info",
      time: "1小时前",
      read: true,
    },
    {
      id: "4",
      title: "跨区调车申请已审批",
      level: "info",
      time: "2小时前",
      read: true,
    },
  ];

  const getBreadcrumbs = (): { code: string; name: string }[] => {
    const crumbs: { code: string; name: string }[] = [];
    crumbs.push({ code: "100000", name: "全国" });

    if (selectedRegionCode === "100000") return crumbs;

    const province = PROVINCES.find((p) =>
      selectedRegionCode.startsWith(p.code.slice(0, 2))
    );
    if (province) {
      crumbs.push({ code: province.code, name: province.name });

      if (selectedRegionCode !== province.code) {
        const cityList = CITIES[province.code] || [];
        const city = cityList.find((c) => c.code === selectedRegionCode);
        if (city) {
          crumbs.push({ code: city.code, name: city.name });
        }
      }
    }

    return crumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  const getAvailableRegions = (): Region[] => {
    if (currentRegion?.level === "country" || !currentRegion) {
      return PROVINCES;
    }
    if (currentRegion.level === "province") {
      return CITIES[currentRegion.code] || [];
    }
    return [];
  };

  const filteredRegions = getAvailableRegions().filter((r) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        regionDropdownRef.current &&
        !regionDropdownRef.current.contains(event.target as Node)
      ) {
        setRegionDropdownOpen(false);
        setSearchQuery("");
      }
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setNotificationOpen(false);
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleRegionSelect = (code: string) => {
    onRegionChange?.(code);
    setRegionDropdownOpen(false);
    setSearchQuery("");
  };

  const getNotificationIcon = (level: string) => {
    switch (level) {
      case "danger":
        return <AlertTriangle className="w-4 h-4 text-danger-400" />;
      case "warning":
        return <Clock className="w-4 h-4 text-warning-500" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-success-500" />;
    }
  };

  return (
    <header
      className={cn(
        "h-16 fixed top-0 right-0 z-30 left-16",
        "bg-[rgba(10,22,40,0.75)] backdrop-blur-xl",
        "border-b border-white/10",
        "flex items-center justify-between px-6",
        "transition-all duration-300",
        className
      )}
    >
      <div className="flex items-center gap-4">
        <nav className="flex items-center text-sm">
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={crumb.code}>
              {index > 0 && (
                <ChevronRight className="w-4 h-4 text-white/30 mx-2" />
              )}
              <button
                onClick={() => handleRegionSelect(crumb.code)}
                className={cn(
                  "transition-colors duration-200",
                  index === breadcrumbs.length - 1
                    ? "text-white font-medium"
                    : "text-white/50 hover:text-white/80"
                )}
              >
                {crumb.name}
              </button>
            </React.Fragment>
          ))}
        </nav>

        <div ref={regionDropdownRef} className="relative">
          <button
            onClick={() => setRegionDropdownOpen(!regionDropdownOpen)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg",
              "bg-white/8 border border-white/12",
              "text-white/80 hover:text-white",
              "hover:bg-white/12 hover:border-white/20",
              "transition-all duration-200"
            )}
          >
            <MapPin className="w-4 h-4 text-primary-400" />
            <span className="text-sm font-medium">
              {currentRegion?.name || "选择区域"}
            </span>
            <ChevronDown
              className={cn(
                "w-4 h-4 transition-transform duration-200",
                regionDropdownOpen && "rotate-180"
              )}
            />
          </button>

          {regionDropdownOpen && (
            <div
              className={cn(
                "absolute top-full left-0 mt-2 w-72 rounded-xl",
                "bg-bg-end/95 backdrop-blur-xl border border-white/10",
                "shadow-[0_8px_32px_rgba(0,0,0,0.4)]",
                "overflow-hidden",
                "animate-fade-in"
              )}
            >
              <div className="p-2 border-b border-white/10">
                <input
                  type="text"
                  placeholder="搜索区域..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={cn(
                    "w-full px-3 py-2 rounded-lg",
                    "bg-white/5 border border-white/10",
                    "text-sm text-white placeholder-white/40",
                    "focus:outline-none focus:border-primary-400/50",
                    "transition-colors duration-200"
                  )}
                />
              </div>
              <div className="max-h-72 overflow-y-auto p-2">
                {filteredRegions.length > 0 ? (
                  filteredRegions.map((region) => (
                    <button
                      key={region.code}
                      onClick={() => handleRegionSelect(region.code)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg",
                        "text-left transition-all duration-150",
                        "hover:bg-white/8",
                        selectedRegionCode === region.code &&
                          "bg-primary-500/20 text-primary-300"
                      )}
                    >
                      <MapPin className="w-4 h-4 text-white/40" />
                      <span className="text-sm text-white/80">
                        {region.name}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="text-center py-6 text-white/40 text-sm">
                    未找到匹配区域
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div ref={notificationRef} className="relative">
          <button
            onClick={() => setNotificationOpen(!notificationOpen)}
            className={cn(
              "relative p-2.5 rounded-lg",
              "bg-white/8 border border-white/12",
              "text-white/70 hover:text-white",
              "hover:bg-white/12 hover:border-white/20",
              "transition-all duration-200"
            )}
          >
            <Bell className="w-5 h-5" />
            {alertCount > 0 && (
              <span
                className={cn(
                  "absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1",
                  "bg-gradient-danger rounded-full",
                  "text-[11px] font-bold text-white",
                  "flex items-center justify-center",
                  "shadow-glow-danger pulse-glow-danger"
                )}
              >
                {alertCount > 99 ? "99+" : alertCount}
              </span>
            )}
          </button>

          {notificationOpen && (
            <div
              className={cn(
                "absolute top-full right-0 mt-2 w-80 rounded-xl",
                "bg-bg-end/95 backdrop-blur-xl border border-white/10",
                "shadow-[0_8px_32px_rgba(0,0,0,0.4)]",
                "overflow-hidden",
                "animate-slide-in-right"
              )}
            >
              <div className="p-4 border-b border-white/10">
                <h3 className="font-semibold text-white">预警通知</h3>
                <p className="text-xs text-white/50 mt-0.5">
                  共 {notifications.length} 条通知，
                  {notifications.filter((n) => !n.read).length} 条未读
                </p>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={cn(
                      "flex items-start gap-3 p-4 border-b border-white/5 last:border-b-0",
                      "transition-colors duration-150",
                      !notification.read && "bg-primary-500/5",
                      "hover:bg-white/5 cursor-pointer"
                    )}
                  >
                    <div
                      className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                        notification.level === "danger" && "bg-danger-400/15",
                        notification.level === "warning" && "bg-warning-500/15",
                        notification.level === "info" && "bg-primary-500/15"
                      )}
                    >
                      {getNotificationIcon(notification.level)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          "text-sm leading-relaxed",
                          notification.read
                            ? "text-white/60"
                            : "text-white/90 font-medium"
                        )}
                      >
                        {notification.title}
                      </p>
                      <p className="text-xs text-white/40 mt-1">
                        {notification.time}
                      </p>
                    </div>
                    {!notification.read && (
                      <span className="w-2 h-2 rounded-full bg-danger-400 shrink-0 mt-1.5 pulse-glow-danger" />
                    )}
                  </div>
                ))}
              </div>
              <div className="p-3 border-t border-white/10">
                <button className="w-full text-sm text-primary-400 hover:text-primary-300 transition-colors py-2">
                  查看全部预警
                </button>
              </div>
            </div>
          )}
        </div>

        <div ref={userMenuRef} className="relative">
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-lg",
              "bg-white/8 border border-white/12",
              "hover:bg-white/12 hover:border-white/20",
              "transition-all duration-200"
            )}
          >
            <div className="w-8 h-8 rounded-full bg-gradient-primary flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-white" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium text-white/90 leading-tight">
                {user?.name || '系统管理员'}
              </p>
              <p className="text-xs text-white/50 leading-tight">
                {user?.role === 'dispatcher' ? '调度员' :
                 user?.role === 'director' ? '调度主任' :
                 user?.role === 'bureau' ? '卫生局' :
                 user?.role === 'chief' ? '总指挥' : '调度中心'}
              </p>
            </div>
            <ChevronDown
              className={cn(
                "w-4 h-4 text-white/50 transition-transform duration-200",
                userMenuOpen && "rotate-180"
              )}
            />
          </button>

          {userMenuOpen && (
            <div
              className={cn(
                "absolute top-full right-0 mt-2 w-48 rounded-xl",
                "bg-bg-end/95 backdrop-blur-xl border border-white/10",
                "shadow-[0_8px_32px_rgba(0,0,0,0.4)]",
                "overflow-hidden",
                "animate-fade-in"
              )}
            >
              <div className="p-3 border-b border-white/10">
                <p className="text-sm font-medium text-white">
                  {user?.name || '系统管理员'}
                </p>
                <p className="text-xs text-white/50 mt-0.5">
                  {user?.username || 'admin@ems.gov.cn'}
                </p>
              </div>
              <div className="p-2">
                <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/8 transition-all duration-150">
                  <User className="w-4 h-4" />
                  个人中心
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/8 transition-all duration-150">
                  <Settings className="w-4 h-4" />
                  系统设置
                </button>
              </div>
              <div className="p-2 border-t border-white/10">
                <button
                  onClick={() => {
                    logout();
                    navigate('/login', { replace: true });
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-danger-400 hover:text-danger-300 hover:bg-danger-400/10 transition-all duration-150"
                >
                  <LogOut className="w-4 h-4" />
                  退出登录
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
