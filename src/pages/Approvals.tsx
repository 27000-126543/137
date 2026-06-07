import React from 'react';
import { FileCheck } from 'lucide-react';

const Approvals: React.FC = () => {
  return (
    <div className="min-h-screen p-6 flex items-center justify-center">
      <div className="text-center">
        <FileCheck className="w-16 h-16 text-primary-400 mx-auto mb-4 opacity-50" />
        <h1 className="text-2xl font-bold text-white/90 mb-2">审批中心</h1>
        <p className="text-white/50">功能开发中，敬请期待...</p>
      </div>
    </div>
  );
};

export default Approvals;
