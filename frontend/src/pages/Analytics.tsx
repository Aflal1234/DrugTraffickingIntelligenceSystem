import React from 'react';
import { BarChart3, TrendingUp, ShieldAlert, FileText } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';

const Analytics: React.FC = () => {
  // Mock data representing comprehensive analytics logs for drug trafficking OSINT
  const riskTrendData = [
    { name: 'Risk 0-20%', Suspects: 4 },
    { name: 'Risk 21-40%', Suspects: 7 },
    { name: 'Risk 41-60%', Suspects: 15 },
    { name: 'Risk 61-80%', Suspects: 24 },
    { name: 'Risk 81-100%', Suspects: 18 }
  ];

  const caseTimelineData = [
    { month: 'Jan', Telegram: 4, Instagram: 2, WhatsApp: 1 },
    { month: 'Feb', Telegram: 6, Instagram: 4, WhatsApp: 2 },
    { month: 'Mar', Telegram: 9, Instagram: 7, WhatsApp: 4 },
    { month: 'Apr', Telegram: 14, Instagram: 10, WhatsApp: 6 },
    { month: 'May', Telegram: 18, Instagram: 12, WhatsApp: 8 },
    { month: 'Jun', Telegram: 25, Instagram: 16, WhatsApp: 11 }
  ];

  const evidenceDistribution = [
    { name: 'Screenshots', value: 45 },
    { name: 'Chat logs', value: 30 },
    { name: 'PDF Reports', value: 15 },
    { name: 'Videos', value: 10 }
  ];

  const COLORS = ['#2563EB', '#0EA5E9', '#14B8A6', '#8B5CF6'];

  return (
    <div className="space-y-8">
      {/* Overview */}
      <div className="bg-card p-6 rounded-xl border border-slate-800">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
          <BarChart3 className="text-primary w-5 h-5" /> Threat Analytics Summary
        </h3>
        <p className="text-xs text-textMuted leading-relaxed">
          Aggregated data points showing platforms correlation trends, suspect risk profiles, and evidence distributions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Risk score distribution */}
        <div className="bg-card p-6 rounded-xl border border-slate-800">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-danger" /> Suspect Risk Score Spread
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskTrendData}>
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#475569', color: '#fff' }} />
                <Bar dataKey="Suspects" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Evidence type shares */}
        <div className="bg-card p-6 rounded-xl border border-slate-800">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-warning" /> Evidence Types Share
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={evidenceDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent ? percent * 100 : 0).toFixed(0)}%`}
                >
                  {evidenceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#475569', color: '#fff' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform activity trends */}
        <div className="bg-card p-6 rounded-xl border border-slate-800 lg:col-span-2">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-success" /> Monthly Platform Trafficking Signals Trend
          </h4>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={caseTimelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderColor: '#475569', color: '#fff' }} />
                <Legend />
                <Line type="monotone" dataKey="Telegram" stroke="#0EA5E9" strokeWidth={2} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="Instagram" stroke="#EC4899" strokeWidth={2} />
                <Line type="monotone" dataKey="WhatsApp" stroke="#10B981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Analytics;
