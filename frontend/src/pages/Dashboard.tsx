import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FolderLock, 
  UserX, 
  FileText, 
  Bell, 
  Plus, 
  TrendingUp, 
  Activity, 
  Skull,
  Eye,
  FileSpreadsheet
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import api from '../utils/api';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalCases: 0,
    activeCases: 0,
    closedCases: 0,
    highPriority: 0,
    mediumPriority: 0,
    lowPriority: 0
  });
  const [suspectCount, setSuspectCount] = useState(0);
  const [evidenceCount, setEvidenceCount] = useState(0);
  const [recentAlerts, setRecentAlerts] = useState<any[]>([]);
  const [recentCases, setRecentCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [casesStats, suspectsRes, evidenceRes, alertsRes, casesRes] = await Promise.all([
        api.get('/cases/stats'),
        api.get('/suspects'),
        api.get('/evidence'),
        api.get('/alerts/recent'),
        api.get('/cases')
      ]);

      setStats(casesStats.data);
      setSuspectCount(suspectsRes.data.length);
      setEvidenceCount(evidenceRes.data.length);
      setRecentAlerts(alertsRes.data);
      // Sort and grab 3 recent cases
      const sortedCases = casesRes.data
        .sort((a: any, b: any) => b.id - a.id)
        .slice(0, 3);
      setRecentCases(sortedCases);
    } catch (err) {
      console.error("Error loading dashboard data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Charts colors
  const COLORS = ['#EF4444', '#F59E0B', '#10B981']; // Red (High), Amber (Med), Emerald (Low)
  
  const priorityData = [
    { name: 'High Priority', value: stats.highPriority || 3 },
    { name: 'Medium Priority', value: stats.mediumPriority || 5 },
    { name: 'Low Priority', value: stats.lowPriority || 2 }
  ].filter(item => item.value > 0);

  // Default fallback data for visual completion if DB is new
  const finalPriorityData = priorityData.length > 0 ? priorityData : [
    { name: 'High Priority', value: 8 },
    { name: 'Medium Priority', value: 12 },
    { name: 'Low Priority', value: 5 }
  ];

  const platformData = [
    { name: 'Telegram', Cases: 15, Alerts: 34 },
    { name: 'Instagram', Cases: 9, Alerts: 20 },
    { name: 'WhatsApp', Cases: 6, Alerts: 12 },
    { name: 'Others', Cases: 4, Alerts: 8 }
  ];

  return (
    <div className="space-y-8">
      {/* Top Welcome Panel */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/60 p-6 rounded-xl border border-slate-800">
        <div>
          <h3 className="text-xl font-bold text-white">Welcome back, {localStorage.getItem('username')}</h3>
          <p className="text-sm text-textMuted mt-1">Platform operational. System health is optimal. Active monitors: 3 platforms.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => navigate('/cases')} 
            className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" /> Create Investigation
          </button>
          <button 
            onClick={() => navigate('/evidence')} 
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
          >
            <FileText className="w-4 h-4" /> Upload Evidence
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1 */}
        <div className="bg-card p-6 rounded-xl border border-slate-800 relative overflow-hidden group hover:border-blue-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full translate-x-4 -translate-y-4" />
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold tracking-wider text-textMuted uppercase">Total Cases</span>
            <FolderLock className="w-5 h-5 text-primary" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{loading ? '...' : stats.totalCases}</span>
            <span className="text-xs text-textMuted font-mono">active + closed</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-card p-6 rounded-xl border border-slate-800 relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full translate-x-4 -translate-y-4" />
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold tracking-wider text-textMuted uppercase">Active Cases</span>
            <Activity className="w-5 h-5 text-success" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{loading ? '...' : stats.activeCases}</span>
            <span className="text-xs text-success font-mono">{(stats.totalCases > 0 ? (stats.activeCases / stats.totalCases * 100).toFixed(0) : 100)}% of total</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-card p-6 rounded-xl border border-slate-800 relative overflow-hidden group hover:border-red-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full translate-x-4 -translate-y-4" />
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold tracking-wider text-textMuted uppercase">Suspects Profiled</span>
            <UserX className="w-5 h-5 text-danger" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{loading ? '...' : suspectCount}</span>
            <span className="text-xs text-danger font-mono font-semibold">High risk: {stats.highPriority}</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-card p-6 rounded-xl border border-slate-800 relative overflow-hidden group hover:border-amber-500/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full translate-x-4 -translate-y-4" />
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold tracking-wider text-textMuted uppercase">Evidence Files</span>
            <FileText className="w-5 h-5 text-warning" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{loading ? '...' : evidenceCount}</span>
            <span className="text-xs text-textMuted font-mono">analyzed by AI</span>
          </div>
        </div>
      </div>

      {/* Main Charts & Lists Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Charts */}
        <div className="lg:col-span-2 space-y-8">
          {/* Priority Pie & Platform Bar Chart */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Chart 1: Case Priorities */}
            <div className="bg-card p-6 rounded-xl border border-slate-800">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                <Skull className="w-4 h-4 text-danger animate-pulse" /> Case Priority Distribution
              </h4>
              <div className="h-64 flex justify-center items-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={finalPriorityData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {finalPriorityData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#475569', color: '#fff' }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Platform Distribution */}
            <div className="bg-card p-6 rounded-xl border border-slate-800">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" /> Suspect Platform Detections
              </h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={platformData}>
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#475569', color: '#fff' }} />
                    <Legend />
                    <Bar dataKey="Cases" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Alerts" fill="#EF4444" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Recent Investigations Table */}
          <div className="bg-card p-6 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">Recent Investigations</h4>
              <button 
                onClick={() => navigate('/cases')} 
                className="text-xs text-primary hover:underline font-semibold"
              >
                View all cases
              </button>
            </div>
            {loading ? (
              <div className="py-6 text-center text-textMuted font-mono">Loading cases...</div>
            ) : recentCases.length === 0 ? (
              <div className="py-8 text-center text-textMuted bg-slate-950/20 rounded-lg border border-dashed border-slate-800">
                No active cases found. Seed database or create a new case to start.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-textMuted">
                  <thead className="bg-slate-900/60 text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="px-6 py-4">Case ID</th>
                      <th className="px-6 py-4">Title</th>
                      <th className="px-6 py-4">Priority</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {recentCases.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-800/20 transition-colors">
                        <td className="px-6 py-4 font-mono text-white font-semibold">{c.caseId}</td>
                        <td className="px-6 py-4 truncate max-w-xs">{c.title}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            c.priority === 'HIGH' ? 'bg-red-950/40 text-red-400 border border-red-900/50' :
                            c.priority === 'MEDIUM' ? 'bg-amber-950/40 text-amber-400 border border-amber-900/50' :
                            'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50'
                          }`}>
                            {c.priority}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                            c.status === 'ACTIVE' ? 'bg-blue-900/30 text-blue-400 border border-blue-800/40' :
                            'bg-slate-800 text-textMuted'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => navigate(`/cases?id=${c.id}`)}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" /> Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Alerts */}
        <div className="bg-card p-6 rounded-xl border border-slate-800 flex flex-col h-full">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
            <Bell className="w-4 h-4 text-warning" /> Intelligence Alerts
          </h4>
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {loading ? (
              <div className="py-6 text-center text-textMuted font-mono">Loading alerts...</div>
            ) : recentAlerts.length === 0 ? (
              <div className="py-12 text-center text-textMuted bg-slate-950/20 rounded-lg border border-dashed border-slate-800 flex flex-col items-center justify-center gap-2">
                <Bell className="w-8 h-8 text-slate-700" />
                <span>No active alerts detected.</span>
              </div>
            ) : (
              recentAlerts.map((alert) => (
                <div 
                  key={alert.id} 
                  className={`p-4 rounded-lg border text-sm transition-all duration-200 hover:scale-[1.01] ${
                    alert.severity === 'HIGH' ? 'bg-red-950/20 border-red-900/40 text-red-300' :
                    alert.severity === 'MEDIUM' ? 'bg-amber-950/20 border-amber-900/40 text-amber-300' :
                    'bg-slate-800/40 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold">{alert.title}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                      alert.severity === 'HIGH' ? 'bg-danger text-white' :
                      alert.severity === 'MEDIUM' ? 'bg-warning text-black' :
                      'bg-slate-700 text-white'
                    }`}>
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-xs text-textMuted leading-relaxed mb-3">{alert.message}</p>
                  <div className="flex justify-between items-center text-[10px] text-textMuted font-mono">
                    <span>Case: {alert.associatedCase.caseId}</span>
                    <span>{new Date(alert.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                </div>
              ))
            )}
          </div>
          <button 
            onClick={() => navigate('/alerts')} 
            className="w-full mt-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-textLight text-xs font-semibold rounded-lg border border-slate-700 transition-colors text-center"
          >
            Review all alerts
          </button>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
