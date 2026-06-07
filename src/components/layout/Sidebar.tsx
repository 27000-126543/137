import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Ambulance,
  AlertTriangle,
  FileCheck,
  BarChart3,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/appStore";

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
}

interface SidebarProps {
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ className }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const location = useLocation();
  const { user } = useAppStore();

  const menuItems: MenuItem[] = [
    {
      id: "dashboard",
      label: "核心看板",
      icon: <LayoutDashboard className="w-5 h-5" />,
      path: "/dashboard",
    },
    {
      id: "ambulance",
      label: "救护车监控",
      icon: <Ambulance className="w-5 h-5" />,
      path: "/ambulance",
    },
    {
      id: "alert",
      label: "预警中心",
      icon: <AlertTriangle className="w-5 h-5" />,
      path: "/alerts",
    },
    {
      id: "approval",
      label: "审批中心",
      icon: <FileCheck className="w-5 h-5" />,
      path: "/approvals",
    },
    {
      id: "analytics",
      label: "数据分析",
      icon: <BarChart3 className="w-5 h-5" />,
      path: "/analytics",
    },
  ];

  const isActive = (path: string) => {
    if (path === "/dashboard") {
      return location.pathname === "/" || location.pathname.startsWith(path);
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={cn(
        "h-screen fixed left-0 top-0 z-40 flex flex-col",
        "bg-[rgba(10,22,40,0.85)] backdrop-blur-xl",
        "border-r border-white/10",
        "transition-all duration-300 ease-in-out",
        isExpanded ? "w-[200px]" : "w-16",
        className
      )}
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      <div className="flex items-center justify-center h-16 border-b border-white/10">
        <div
          className={cn(
            "flex items-center gap-3 transition-all duration-300",
            isExpanded ? "px-4" : "px-0"
          )}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center shadow-glow shrink-0">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span
            className={cn(
              "font-bold text-white/90 whitespace-nowrap transition-all duration-300",
              isExpanded
                ? "opacity-100 w-auto translate-x-0"
                : "opacity-0 w-0 -translate-x-4"
            )}
          >
            急救调度
          </span>
        </div>
      </div>

      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2">
          {menuItems.map((item, index) => (
            <li key={item.id} className="staggered-reveal" style={{ animationDelay: `${index * 50}ms` }}>
              <NavLink
                to={item.path === "/dashboard" ? "/" : item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                  "group relative",
                  isActive(item.path)
                    ? "bg-gradient-primary text-white shadow-glow"
                    : "text-white/60 hover:text-white hover:bg-white/8"
                )}
              >
                <span className="shrink-0 transition-transform duration-200 group-hover:scale-110">
                  {item.icon}
                </span>
                <span
                  className={cn(
                    "font-medium whitespace-nowrap transition-all duration-300",
                    isExpanded
                      ? "opacity-100 w-auto translate-x-0"
                      : "opacity-0 w-0 -translate-x-4"
                  )}
                >
                  {item.label}
                </span>

                {!isExpanded && (
                  <div
                    className={cn(
                      "absolute left-full ml-2 px-3 py-1.5 rounded-lg",
                      "bg-bg-end/95 border border-white/10",
                      "text-sm font-medium text-white whitespace-nowrap",
                      "opacity-0 invisible group-hover:opacity-100 group-hover:visible",
                      "transition-all duration-200 z-50",
                      "pointer-events-none"
                    )}
                  >
                    {item.label}
                    <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-bg-end/95" />
                  </div>
                )}

                {isActive(item.path) && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-3 border-t border-white/10">
        <div
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-lg",
            "bg-white/5 border border-white/8",
            "transition-all duration-300"
          )}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-success flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-white">
              {(user?.name || '系').charAt(0)}
            </span>
          </div>
          <div
            className={cn(
              "flex flex-col transition-all duration-300 overflow-hidden",
              isExpanded ? "opacity-100 w-auto" : "opacity-0 w-0"
            )}
          >
            <span className="text-sm font-medium text-white/90 whitespace-nowrap">
              {user?.name || '系统管理员'}
            </span>
            <span className="text-xs text-white/50 whitespace-nowrap">
              {user?.role === 'dispatcher' ? '调度员' :
               user?.role === 'director' ? '调度主任' :
               user?.role === 'bureau' ? '卫生局' :
               user?.role === 'chief' ? '总指挥' : '调度中心'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
