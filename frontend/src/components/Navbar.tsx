import React, { useEffect, useState } from 'react';
import { Bell, RefreshCw, Server, ShieldCheck } from 'lucide-react';
import api from '../utils/api';

interface NavbarProps {
  title: string;
}

const Navbar: React.FC<NavbarProps> = ({ title }) => {
  const [activeAlertCount, setActiveAlertCount] = useState(0);

  const fetchAlertCount = async () => {
    try {
      const response = await api.get('/alerts/active');
      setActiveAlertCount(response.data.length);
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    fetchAlertCount();
    // Poll alerts count every 15 seconds
    const interval = setInterval(fetchAlertCount, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-8 text-textLight">
      {/* Title / Section Name */}
      <div className="flex items-center gap-3">
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        <span className="bg-slate-800 text-xs text-textMuted px-2.5 py-1 rounded-full border border-slate-700 font-mono flex items-center gap-1.5">
          <Server className="w-3.5 h-3.5 text-emerald-500" />
          SECURE CONNECTION
        </span>
      </div>

      {/* Action Center */}
      <div className="flex items-center gap-4">
        {/* Status Indicators */}
        <div className="flex items-center gap-2 text-xs text-textMuted font-mono bg-slate-950/40 px-3 py-1.5 rounded-lg border border-slate-800">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span>AES-256</span>
        </div>

        {/* Notifications Icon */}
        <button className="relative p-2 rounded-full hover:bg-slate-800 transition-colors text-textMuted hover:text-white">
          <Bell className="w-5 h-5" />
          {activeAlertCount > 0 && (
            <span className="absolute top-0 right-0 w-4 h-4 bg-danger text-white rounded-full text-[9px] flex items-center justify-center font-bold animate-pulse">
              {activeAlertCount}
            </span>
          )}
        </button>

        {/* Sync Status Button */}
        <button 
          onClick={() => window.location.reload()}
          className="p-2 rounded-full hover:bg-slate-800 transition-colors text-textMuted hover:text-white"
          title="Refresh Data"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
