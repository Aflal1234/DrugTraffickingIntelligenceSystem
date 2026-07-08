import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  FolderLock, 
  Plus, 
  Trash2, 
  Edit3, 
  UserPlus, 
  FileText, 
  UserX, 
  AlertCircle,
  FileSpreadsheet,
  AlertTriangle
} from 'lucide-react';
import api from '../utils/api';

const CaseManagement: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [cases, setCases] = useState<any[]>([]);
  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [suspects, setSuspects] = useState<any[]>([]);
  const [evidenceList, setEvidenceList] = useState<any[]>([]);
  
  // Form fields for Case Create/Edit
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [status, setStatus] = useState('ACTIVE');
  const [caseIdField, setCaseIdField] = useState('');
  
  // Form fields for Suspect Create
  const [isAddingSuspect, setIsAddingSuspect] = useState(false);
  const [suspectName, setSuspectName] = useState('');
  const [suspectAlias, setSuspectAlias] = useState('');
  const [suspectPhone, setSuspectPhone] = useState('');
  const [suspectEmail, setSuspectEmail] = useState('');
  const [suspectUsername, setSuspectUsername] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCases = async () => {
    try {
      setLoading(true);
      const res = await api.get('/cases');
      setCases(res.data);
      
      // Auto-select case if ID parameter in URL matches
      const urlId = searchParams.get('id');
      if (urlId) {
        const matching = res.data.find((c: any) => c.id === parseInt(urlId));
        if (matching) {
          handleSelectCase(matching);
        }
      }
    } catch (err) {
      setError('Failed to fetch case directories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [searchParams]);

  const handleSelectCase = async (c: any) => {
    setSelectedCase(c);
    setIsEditing(false);
    setIsCreating(false);
    setIsAddingSuspect(false);
    
    // Fetch associated suspects and evidence
    try {
      const [suspectsRes, evidenceRes] = await Promise.all([
        api.get(`/suspects/case/${c.caseId}`),
        api.get(`/evidence/case/${c.caseId}`)
      ]);
      setSuspects(suspectsRes.data);
      setEvidenceList(evidenceRes.data);
    } catch (err) {
      console.error('Error fetching case relations', err);
    }
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        caseId: caseIdField,
        title,
        description,
        priority,
        status
      };
      await api.post('/cases', payload);
      setIsCreating(false);
      resetCaseForm();
      fetchCases();
    } catch (err) {
      setError('Failed to create new case.');
    }
  };

  const handleUpdateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    try {
      const payload = {
        title,
        description,
        priority,
        status
      };
      const res = await api.put(`/cases/${selectedCase.id}`, payload);
      setSelectedCase(res.data);
      setIsEditing(false);
      fetchCases();
    } catch (err) {
      setError('Failed to update case.');
    }
  };

  const handleDeleteCase = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this case? All connected elements will remain in logs.')) return;
    try {
      await api.delete(`/cases/${id}`);
      setSelectedCase(null);
      fetchCases();
    } catch (err) {
      setError('Failed to delete case.');
    }
  };

  const handleAddSuspect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    try {
      const payload = {
        name: suspectName,
        alias: suspectAlias,
        phone: suspectPhone,
        email: suspectEmail,
        username: suspectUsername,
        associatedCase: { id: selectedCase.id }
      };
      await api.post('/suspects', payload);
      setIsAddingSuspect(false);
      resetSuspectForm();
      // Reload suspects
      const res = await api.get(`/suspects/case/${selectedCase.caseId}`);
      setSuspects(res.data);
    } catch (err) {
      setError('Failed to link suspect profile.');
    }
  };

  const handleGenerateReport = async () => {
    if (!selectedCase) return;
    try {
      const res = await api.post(`/reports?caseId=${selectedCase.id}`);
      alert(`Report generated: ${res.data.title}. Saved to server.`);
    } catch (err) {
      alert('Report generation failed.');
    }
  };

  const resetCaseForm = () => {
    setTitle('');
    setDescription('');
    setPriority('MEDIUM');
    setStatus('ACTIVE');
    setCaseIdField('');
  };

  const resetSuspectForm = () => {
    setSuspectName('');
    setSuspectAlias('');
    setSuspectPhone('');
    setSuspectEmail('');
    setSuspectUsername('');
  };

  const startEdit = () => {
    if (!selectedCase) return;
    setTitle(selectedCase.title);
    setDescription(selectedCase.description);
    setPriority(selectedCase.priority);
    setStatus(selectedCase.status);
    setIsEditing(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Case Directory List */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 lg:col-span-1 flex flex-col min-h-[600px]">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <FolderLock className="w-5 h-5 text-primary" /> Case Directory
          </h3>
          <button
            onClick={() => {
              resetCaseForm();
              setIsCreating(true);
              setIsEditing(false);
              setSelectedCase(null);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" /> New Case
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-danger/10 border border-danger/35 rounded-lg flex items-center gap-2 text-xs text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-textMuted font-mono">Loading cases...</div>
        ) : cases.length === 0 ? (
          <div className="py-12 text-center text-textMuted bg-slate-950/20 rounded-lg border border-dashed border-slate-800 flex-1 flex flex-col items-center justify-center gap-2">
            <FolderLock className="w-8 h-8 text-slate-700" />
            <span>No cases cataloged.</span>
          </div>
        ) : (
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px] pr-1">
            {cases.map((c) => (
              <div
                key={c.id}
                onClick={() => handleSelectCase(c)}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                  selectedCase?.id === c.id
                    ? 'bg-slate-800/80 border-primary shadow-md'
                    : 'bg-slate-950/20 border-slate-800 hover:bg-slate-800/20'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-mono text-xs font-bold text-primary">{c.caseId}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    c.priority === 'HIGH' ? 'bg-red-950/40 text-red-400' :
                    c.priority === 'MEDIUM' ? 'bg-amber-950/40 text-amber-400' :
                    'bg-emerald-950/40 text-emerald-400'
                  }`}>
                    {c.priority}
                  </span>
                </div>
                <h4 className="font-semibold text-white truncate text-sm mb-1">{c.title}</h4>
                <p className="text-xs text-textMuted truncate mb-3">{c.description}</p>
                <div className="flex justify-between items-center text-[10px] text-textMuted">
                  <span>Status: <strong className="text-white font-medium">{c.status}</strong></span>
                  <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Case Details / Workspace Panel */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 lg:col-span-2 min-h-[600px] flex flex-col">
        {isCreating ? (
          /* Create Form */
          <form onSubmit={handleCreateCase} className="space-y-6 flex-1">
            <h3 className="text-base font-bold text-white uppercase border-b border-slate-800 pb-3">Open New Investigation</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Case ID (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. INV-00125 (Auto-generated if empty)"
                  value={caseIdField}
                  onChange={(e) => setCaseIdField(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-primary text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Case Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Operation Phoenix"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-primary text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Brief Summary / Target Activity</label>
              <textarea
                rows={4}
                placeholder="Details of suspicion, target accounts, or narcotics sales logs..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-primary text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Priority Level</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-primary text-sm"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Operational Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-primary text-sm"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="CLOSED">CLOSED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg border border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md"
              >
                Register Case
              </button>
            </div>
          </form>
        ) : isEditing && selectedCase ? (
          /* Edit Form */
          <form onSubmit={handleUpdateCase} className="space-y-6 flex-1">
            <h3 className="text-base font-bold text-white uppercase border-b border-slate-800 pb-3">Update Case: {selectedCase.caseId}</h3>
            <div>
              <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Case Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-primary text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Summary / Target Activity</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-primary text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Priority Level</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-primary text-sm"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Operational Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-primary text-sm"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="CLOSED">CLOSED</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg border border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-md"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : selectedCase ? (
          /* Details View */
          <div className="space-y-8 flex-1">
            {/* Header Details */}
            <div className="flex justify-between items-start gap-4 pb-6 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-primary">{selectedCase.caseId}</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
                    selectedCase.priority === 'HIGH' ? 'bg-red-950/40 text-red-400' :
                    selectedCase.priority === 'MEDIUM' ? 'bg-amber-950/40 text-amber-400' :
                    'bg-emerald-950/40 text-emerald-400'
                  }`}>
                    {selectedCase.priority} Priority
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-white mt-2">{selectedCase.title}</h2>
                <p className="text-xs text-textMuted mt-1">Assigned Officer: <span className="text-white font-medium">{selectedCase.assignedOfficer?.username || 'Unassigned'}</span></p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={startEdit}
                  className="p-2 bg-slate-800 hover:bg-slate-700 text-textLight rounded-lg border border-slate-700 transition-colors"
                  title="Edit Case"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteCase(selectedCase.id)}
                  className="p-2 bg-red-950/20 hover:bg-red-900/30 text-danger rounded-lg border border-red-900/30 transition-colors"
                  title="Delete Case"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={handleGenerateReport}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4" /> PDF/HTML Report
                </button>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-xs font-bold text-textMuted uppercase tracking-wider mb-2">Investigation Scope</h4>
              <p className="text-sm text-textLight/90 bg-slate-950/30 p-4 rounded-lg border border-slate-800 leading-relaxed">
                {selectedCase.description || 'No description supplied.'}
              </p>
            </div>

            {/* Suspects Section */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-textMuted uppercase tracking-wider flex items-center gap-1.5">
                  <UserX className="w-4 h-4 text-danger" /> Target Suspect Profiles
                </h4>
                <button
                  onClick={() => setIsAddingSuspect(true)}
                  className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Link Suspect
                </button>
              </div>

              {isAddingSuspect && (
                <form onSubmit={handleAddSuspect} className="p-4 bg-slate-900/50 rounded-lg border border-slate-800 space-y-4">
                  <h5 className="text-xs font-bold text-white uppercase">Profile Suspect</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      placeholder="Suspect Real Name"
                      value={suspectName}
                      onChange={(e) => setSuspectName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-primary text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Known Alias / Street Name"
                      value={suspectAlias}
                      onChange={(e) => setSuspectAlias(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-primary text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Phone Number"
                      value={suspectPhone}
                      onChange={(e) => setSuspectPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-primary text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Email Address"
                      value={suspectEmail}
                      onChange={(e) => setSuspectEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-primary text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Primary Username (e.g. darkwolf007)"
                      value={suspectUsername}
                      onChange={(e) => setSuspectUsername(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-primary text-xs md:col-span-2"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingSuspect(false)}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-lg"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-primary hover:bg-blue-700 text-white text-xs font-semibold rounded-lg"
                    >
                      Save Profile
                    </button>
                  </div>
                </form>
              )}

              {suspects.length === 0 ? (
                <div className="py-6 text-center text-xs text-textMuted bg-slate-950/20 rounded-lg border border-slate-800/50">
                  No suspect profiles linked yet.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {suspects.map((s) => (
                    <div key={s.id} className="p-4 bg-slate-950/30 rounded-lg border border-slate-850 flex justify-between items-center">
                      <div>
                        <h5 className="font-semibold text-white text-sm">{s.name}</h5>
                        <p className="text-xs text-textMuted mt-0.5">Alias: <span className="text-white">{s.alias || 'N/A'}</span></p>
                        <p className="text-[10px] text-textMuted font-mono mt-1">Username: {s.username || 'None'}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          s.riskScore >= 70 ? 'bg-red-950/40 text-red-400 border border-red-900/50' :
                          s.riskScore >= 40 ? 'bg-amber-950/40 text-amber-400 border border-amber-900/50' :
                          'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50'
                        }`}>
                          Risk: {s.riskScore}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Evidence List Section */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-textMuted uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-warning" /> Case Evidence Locker
              </h4>
              {evidenceList.length === 0 ? (
                <div className="py-6 text-center text-xs text-textMuted bg-slate-950/20 rounded-lg border border-slate-800/50">
                  No evidence files uploaded to this case yet. Go to Evidence folder to add screenshots.
                </div>
              ) : (
                <div className="space-y-2">
                  {evidenceList.map((e) => (
                    <div key={e.id} className="p-3.5 bg-slate-950/30 rounded-lg border border-slate-850 flex justify-between items-center text-xs">
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-white">{e.fileName}</span>
                        <span className="bg-slate-800 text-[10px] text-textMuted px-2 py-0.5 rounded font-mono uppercase">{e.fileType}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          e.status === 'ANALYZED' ? 'bg-emerald-950/30 text-emerald-400' :
                          e.status === 'FAILED' ? 'bg-red-950/30 text-red-400' :
                          'bg-slate-800 text-textMuted animate-pulse'
                        }`}>
                          {e.status}
                        </span>
                        <span className="text-[10px] text-textMuted font-mono">{new Date(e.uploadedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        ) : (
          /* Empty State */
          <div className="flex-1 flex flex-col justify-center items-center gap-3 text-textMuted">
            <FolderLock className="w-12 h-12 text-slate-800" />
            <h4 className="text-sm font-bold text-white">No Case Selected</h4>
            <p className="text-xs text-center max-w-xs leading-relaxed">Select an active investigation case from the directory panel, or compile a new investigation folder to start correlation.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseManagement;
