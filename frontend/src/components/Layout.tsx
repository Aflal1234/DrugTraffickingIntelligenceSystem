import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout: React.FC = () => {
  const token = localStorage.getItem('token');
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('role');
    window.location.href = '/login';
  };

  // Map route paths to page titles in the header
  const getPageTitle = (pathname: string) => {
    if (pathname === '/') return 'Dashboard';
    if (pathname.startsWith('/cases')) return 'Case Directory & Intelligence';
    if (pathname.startsWith('/suspects')) return 'Suspect Profiles';
    if (pathname.startsWith('/evidence')) return 'Evidence Locker';
    if (pathname.startsWith('/social-profiles')) return 'Cross-Platform Profiler';
    if (pathname.startsWith('/ai-analysis')) return 'AI OCR & Entity Analysis';
    if (pathname.startsWith('/network-graph')) return 'Network Link Analysis Graph';
    if (pathname.startsWith('/alerts')) return 'Intelligence Alerts';
    if (pathname.startsWith('/analytics')) return 'System Analytics';
    if (pathname.startsWith('/reports')) return 'Compiled Reports';
    if (pathname.startsWith('/audit-logs')) return 'Security Audit Trail';
    if (pathname.startsWith('/settings')) return 'System Settings';
    return 'Phoenix Intelligence Platform';
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar Navigation */}
      <Sidebar onLogout={handleLogout} />

      {/* Main Panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <Navbar title={getPageTitle(location.pathname)} />

        {/* Dynamic Route Content */}
        <main className="flex-1 overflow-y-auto p-8 bg-slate-950/20">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
