import React from 'react';
import { AlertTriangle } from 'lucide-react';

const Alerts: React.FC = () => {
  return (
    <div className="min-h-screen p-6 flex items-center justify-center">
      <div className="text-center">
        <AlertTriangle className="w-16 h-16 text-warning-500 mx-auto mb-4 opacity-50" />
        <h1 className="text-2xl font-bold text-white/90 mb-2">预警中心</h1>
        <p className="text-white/50">功能开发中，敬请期待...</p>
      </div>
    </div>
  );
};

export default Alerts;
