import React, { useEffect, useState } from 'react';
import { ClipboardList, RefreshCw, AlertCircle, ShieldAlert } from 'lucide-react';
import api from '../utils/api';

const AuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/audit-logs');
      setLogs(res.data);
    } catch (err) {
      setError('Access Denied. Admins only.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="bg-card p-6 rounded-xl border border-slate-800 min-h-[500px] flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-primary" /> Investigator Audit Log Trail
        </h3>
        <button 
          onClick={fetchLogs}
          className="p-1.5 bg-slate-850 hover:bg-slate-700 text-textLight border border-slate-750 rounded transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {error ? (
        <div className="p-6 text-center text-red-400 bg-danger/10 border border-danger/35 rounded-lg flex flex-col items-center justify-center gap-2 my-auto">
          <ShieldAlert className="w-12 h-12 text-danger animate-bounce" />
          <h4 className="font-bold text-white uppercase mt-2">Security Breach Alert</h4>
          <p className="text-xs max-w-xs">{error}</p>
        </div>
      ) : loading ? (
        <div className="py-12 text-center text-textMuted font-mono">Loading audit trails...</div>
      ) : logs.length === 0 ? (
        <div className="py-12 text-center text-textMuted bg-slate-950/20 rounded-lg border border-dashed border-slate-800 my-auto">
          No audits logged.
        </div>
      ) : (
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-sm text-textMuted">
            <thead className="bg-slate-900/60 text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Target Detail</th>
                <th className="px-6 py-4">Timestamp</th>
                <th className="px-6 py-4">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/10 transition-colors">
                  <td className="px-6 py-4 font-semibold text-white">{log.user?.username || 'System'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold font-mono border ${
                      log.action.includes('DELETE') ? 'bg-red-950/40 text-red-400 border-red-900/40' :
                      log.action.includes('CREATE') || log.action.includes('ADD') ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/40' :
                      'bg-slate-850 text-textLight border-slate-750'
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-300 font-mono truncate max-w-xs">{log.target}</td>
                  <td className="px-6 py-4 text-xs font-mono">{new Date(log.timestamp).toLocaleString()}</td>
                  <td className="px-6 py-4 text-xs font-mono text-textMuted">{log.ipAddress || '127.0.0.1'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
