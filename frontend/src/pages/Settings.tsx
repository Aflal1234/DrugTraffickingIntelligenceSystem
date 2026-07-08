import React, { useEffect, useState } from 'react';
import { Settings as SettingsIcon, ShieldCheck, Database, RefreshCw, UserCheck, ToggleLeft, ToggleRight, UserPlus, AlertCircle } from 'lucide-react';
import api from '../utils/api';

const Settings: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [systemSeeded, setSystemSeeded] = useState(true);
  const [loading, setLoading] = useState(false);
  const role = localStorage.getItem('role') || 'ROLE_INVESTIGATOR';

  // Form states for creating a new user
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState('ROLE_INVESTIGATOR');
  const [errorMsg, setErrorMsg] = useState('');

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('/users', {
        username: newUsername,
        password: newPassword,
        email: newEmail,
        roleName: newRole
      });
      setNewUsername('');
      setNewPassword('');
      setNewEmail('');
      setNewRole('ROLE_INVESTIGATOR');
      fetchUsers();
    } catch (err: any) {
      setErrorMsg(err.response?.data || 'Failed to register investigator account.');
    }
  };

  const fetchUsers = async () => {
    if (role !== 'ROLE_ADMIN') return;
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      // Ignore non-admin
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (id: number) => {
    try {
      await api.put(`/users/${id}/toggle-status`);
      setUsers(users.map(u => u.id === id ? { ...u, enabled: !u.enabled } : u));
    } catch (err) {
      alert('Failed to toggle status.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Overview */}
      <div className="bg-card p-6 rounded-xl border border-slate-800">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-primary" /> Intelligence Suite Configurations
        </h3>
        <p className="text-xs text-textMuted">
          System preferences, database connectivity statuses, and cryptographic integrity parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Connection Statuses */}
        <div className="bg-card p-6 rounded-xl border border-slate-800 space-y-6">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-3">
            <Database className="w-4 h-4 text-primary" /> Node Connection Directory
          </h4>
          <div className="space-y-4 text-xs font-mono">
            <div className="flex justify-between items-center p-3 bg-slate-950/20 border border-slate-850 rounded">
              <span className="text-textMuted">Spring Boot API Port:</span>
              <span className="text-emerald-400 font-bold font-mono">8080 (Online)</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-950/20 border border-slate-850 rounded">
              <span className="text-textMuted">PostgreSQL Database:</span>
              <span className="text-emerald-400 font-bold font-mono">5432 / cyber_investigation (Active)</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-slate-950/20 border border-slate-850 rounded">
              <span className="text-textMuted">AI Analysis Port:</span>
              <span className="text-amber-400 font-bold font-mono">8000 (FastAPI Core / Fallback Enabled)</span>
            </div>
          </div>
        </div>

        {/* Security Parameters */}
        <div className="bg-card p-6 rounded-xl border border-slate-800 space-y-6">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-3">
            <ShieldCheck className="w-4 h-4 text-success" /> Compliance & Security Details
          </h4>
          <div className="space-y-4 text-xs text-textMuted leading-relaxed">
            <p>
              This workstation operates under active compliance monitoring. Action records are registered into the PostgreSQL audit log directory.
            </p>
            <p className="p-3.5 bg-slate-950/30 rounded border border-slate-800 text-[10px] leading-relaxed">
              <strong>System Warning:</strong> Modifying parameters can affect case correlation weights or disable OCR pipeline fallbacks. Keep automated risk triggers active.
            </p>
          </div>
        </div>

        {/* Admin User Management */}
        {role === 'ROLE_ADMIN' && (
          <div className="bg-card p-6 rounded-xl border border-slate-800 lg:col-span-2 space-y-6">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-3">
              <UserCheck className="w-4 h-4 text-primary" /> Investigator Credentials Management
            </h4>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Add User Form */}
              <div className="lg:col-span-1 bg-slate-950/20 p-5 rounded-lg border border-slate-850 h-fit space-y-4">
                <h5 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-800 pb-2">
                  <UserPlus className="w-4 h-4 text-primary" /> Add Investigator
                </h5>
                
                {errorMsg && (
                  <div className="p-3 bg-danger/10 border border-danger/35 rounded-lg flex items-center gap-2 text-[10px] text-red-400">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <form onSubmit={handleCreateUser} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block text-[10px] font-semibold tracking-wider text-textMuted uppercase mb-1">Username</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. officer_sam"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded text-white focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-wider text-textMuted uppercase mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="sam@cybercrime.gov"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded text-white focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-wider text-textMuted uppercase mb-1">Temporary Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded text-white focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold tracking-wider text-textMuted uppercase mb-1">Account Role</label>
                    <select
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded text-white focus:outline-none focus:border-primary"
                    >
                      <option value="ROLE_INVESTIGATOR">Investigator (Officer)</option>
                      <option value="ROLE_ADMIN">System Administrator</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-primary hover:bg-blue-700 text-white font-semibold rounded text-xs transition-colors"
                  >
                    Provision Account
                  </button>
                </form>
              </div>

              {/* Users List Table */}
              <div className="lg:col-span-2 space-y-4">
                <h5 className="text-xs font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">
                  Active Directory Accounts
                </h5>
                {users.length === 0 ? (
                  <p className="text-xs text-textMuted italic">No other user accounts found.</p>
                ) : (
                  <div className="overflow-x-auto border border-slate-850 rounded-lg">
                    <table className="w-full text-left text-xs text-textMuted">
                      <thead className="bg-slate-900/60 text-xs font-bold text-white uppercase tracking-wider border-b border-slate-850">
                        <tr>
                          <th className="px-5 py-3">Username</th>
                          <th className="px-5 py-3">Email Address</th>
                          <th className="px-5 py-3">Role</th>
                          <th className="px-5 py-3">Access Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-850">
                        {users.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-800/10 transition-colors">
                            <td className="px-5 py-3 font-semibold text-white">{u.username}</td>
                            <td className="px-5 py-3 truncate max-w-[120px]">{u.email}</td>
                            <td className="px-5 py-3 font-mono text-[10px] text-primary">{u.role.name.replace('ROLE_', '')}</td>
                            <td className="px-5 py-3">
                              <button
                                onClick={() => handleToggleStatus(u.id)}
                                className="p-1 rounded text-textMuted hover:text-white"
                              >
                                {u.enabled ? (
                                  <span className="flex items-center gap-1 text-emerald-400 font-medium">
                                    <ToggleRight className="w-5 h-5 text-success" /> Enabled
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 text-red-400 font-medium">
                                    <ToggleLeft className="w-5 h-5 text-danger" /> Suspended
                                  </span>
                                )}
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

          </div>
        )}

      </div>
    </div>
  );
};

export default Settings;
