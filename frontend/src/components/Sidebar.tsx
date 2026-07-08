import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderLock,
  UserX,
  FileText,
  Share2,
  BrainCircuit,
  GitFork,
  BellRing,
  BarChart3,
  FileSpreadsheet,
  ClipboardList,
  Settings,
  LogOut,
  ShieldAlert
} from 'lucide-react';

interface SidebarProps {
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onLogout }) => {
  const role = localStorage.getItem('role') || 'ROLE_INVESTIGATOR';

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Investigations', path: '/cases', icon: FolderLock },
    { name: 'Suspects', path: '/suspects', icon: UserX },
    { name: 'Evidence', path: '/evidence', icon: FileText },
    { name: 'Social Profiles', path: '/social-profiles', icon: Share2 },
    { name: 'AI Analysis', path: '/ai-analysis', icon: BrainCircuit },
    { name: 'Network Graph', path: '/network-graph', icon: GitFork },
    { name: 'Alerts', path: '/alerts', icon: BellRing },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Reports', path: '/reports', icon: FileSpreadsheet },
    ...(role === 'ROLE_ADMIN'
      ? [{ name: 'Audit Logs', path: '/audit-logs', icon: ClipboardList }]
      : []),
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-sidebar min-h-screen text-textLight flex flex-col border-r border-slate-800">
      {/* Platform Title */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <ShieldAlert className="text-primary w-8 h-8 animate-pulse" />
        <div>
          <h1 className="font-bold text-lg leading-tight tracking-wider text-primary">PHOENIX</h1>
          <p className="text-xs text-textMuted font-mono">INTELLIGENCE SUITE</p>
        </div>
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-primary text-white shadow-lg shadow-blue-900/40'
                  : 'text-textMuted hover:bg-slate-800/60 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* User Footer and Logout */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex flex-col gap-2">
        <div className="px-4 py-2 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-bold text-sm text-white">
            {localStorage.getItem('username')?.substring(0, 2).toUpperCase() || 'OFF'}
          </div>
          <div>
            <p className="text-sm font-semibold truncate max-w-[140px]">
              {localStorage.getItem('username') || 'Investigator'}
            </p>
            <p className="text-xs text-textMuted font-mono truncate">
              {role === 'ROLE_ADMIN' ? 'Administrator' : 'Agent'}
            </p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium text-danger hover:bg-red-950/20 hover:text-red-400 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
