import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAppStore } from '@/store/appStore';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import AmbulanceMonitor from '@/pages/AmbulanceMonitor';
import AmbulanceDetail from '@/pages/AmbulanceDetail';
import AlertCenter from '@/pages/AlertCenter';
import ApprovalCenter from '@/pages/ApprovalCenter';
import Analytics from '@/pages/Analytics';
import { cn } from '@/lib/utils';

const ProtectedRoute: React.FC = () => {
  const { user } = useAppStore();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <Outlet />;
};

const AppLayout: React.FC = () => {
  const { user, currentRegion, setCurrentRegion, activeAlerts } = useAppStore();

  const handleRegionChange = (code: string) => {
    const regionName = code === '100000' ? '全国' : code;
    setCurrentRegion(code, regionName);
  };

  return (
    <div className="min-h-screen bg-gradient-dark">
      <Sidebar />
      <Header
        selectedRegionCode={currentRegion?.code || '100000'}
        onRegionChange={handleRegionChange}
        alertCount={activeAlerts.filter(a => a.status === 'active').length}
        className={cn(!user && 'hidden')}
      />
      <main className="lg:pl-16 pt-16 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Navigate to="/" replace />} />
            <Route path="/ambulance" element={<AmbulanceMonitor />} />
            <Route path="/ambulance/:id" element={<AmbulanceDetail />} />
            <Route path="/alerts" element={<AlertCenter />} />
            <Route path="/approvals" element={<ApprovalCenter />} />
            <Route path="/analytics" element={<Analytics />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
