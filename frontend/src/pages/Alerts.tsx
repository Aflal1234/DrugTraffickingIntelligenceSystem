import React, { useEffect, useState } from 'react';
import { Bell, AlertTriangle, CheckCircle, RefreshCw, AlertCircle } from 'lucide-react';
import api from '../utils/api';

const Alerts: React.FC = () => {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/alerts');
      setAlerts(res.data);
    } catch (err) {
      setError('Failed to fetch threat alerts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const handleResolve = async (id: number) => {
    try {
      await api.put(`/alerts/${id}/resolve`);
      setAlerts(alerts.map(a => a.id === id ? { ...a, resolved: true } : a));
    } catch (err) {
      alert('Failed to resolve alert.');
    }
  };

  return (
    <div className="bg-card p-6 rounded-xl border border-slate-800 min-h-[500px] flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <Bell className="w-5 h-5 text-warning" /> Intelligence Alerts Directory
        </h3>
        <button 
          onClick={fetchAlerts}
          className="p-1.5 bg-slate-850 hover:bg-slate-700 text-textLight border border-slate-750 rounded transition-colors"
          title="Reload Alerts"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-danger/10 border border-danger/35 rounded-lg flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-textMuted font-mono">Loading alerts...</div>
      ) : alerts.length === 0 ? (
        <div className="py-12 text-center text-textMuted bg-slate-950/20 rounded-lg border border-dashed border-slate-800 flex flex-col items-center justify-center gap-2 my-auto">
          <Bell className="w-8 h-8 text-slate-700" />
          <span>No active threat alerts registered.</span>
        </div>
      ) : (
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-sm text-textMuted">
            <thead className="bg-slate-900/60 text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Alert</th>
                <th className="px-6 py-4">Severity</th>
                <th className="px-6 py-4">Investigation</th>
                <th className="px-6 py-4">Discovered At</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {alerts.map((a) => (
                <tr key={a.id} className="hover:bg-slate-800/10 transition-colors">
                  <td className="px-6 py-4">
                    {a.resolved ? (
                      <span className="flex items-center gap-1 text-emerald-400 text-xs font-medium">
                        <CheckCircle className="w-4 h-4" /> Resolved
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-amber-500 text-xs font-medium animate-pulse">
                        <AlertTriangle className="w-4 h-4" /> Active
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-white">{a.title}</div>
                    <div className="text-xs text-textMuted mt-0.5 max-w-sm leading-normal">{a.message}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      a.severity === 'HIGH' ? 'bg-danger text-white' :
                      a.severity === 'MEDIUM' ? 'bg-warning text-black' :
                      'bg-slate-850 text-textLight'
                    }`}>
                      {a.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-white text-xs">{a.associatedCase.caseId}</td>
                  <td className="px-6 py-4 text-xs font-mono">{new Date(a.createdAt).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    {!a.resolved && (
                      <button
                        onClick={() => handleResolve(a.id)}
                        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs font-medium border border-slate-750 transition-colors"
                      >
                        Resolve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Alerts;
