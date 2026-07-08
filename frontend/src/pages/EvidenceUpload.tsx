import React, { useEffect, useState } from 'react';
import { FileText, Upload, AlertCircle, Eye, RefreshCw, FileImage, FileDown, CheckCircle2 } from 'lucide-react';
import api from '../utils/api';

const EvidenceUpload: React.FC = () => {
  const [cases, setCases] = useState<any[]>([]);
  const [suspects, setSuspects] = useState<any[]>([]);
  const [evidenceList, setEvidenceList] = useState<any[]>([]);
  
  // Selection fields
  const [selectedCaseId, setSelectedCaseId] = useState<number | ''>('');
  const [selectedSuspectId, setSelectedSuspectId] = useState<number | ''>('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);

  // Modal / Detail state
  const [activeAnalysis, setActiveAnalysis] = useState<any | null>(null);
  const [analyzingFileId, setAnalyzingFileId] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchInitialData = async () => {
    try {
      const [casesRes, evidenceRes] = await Promise.all([
        api.get('/cases'),
        api.get('/evidence')
      ]);
      setCases(casesRes.data);
      setEvidenceList(evidenceRes.data);
    } catch (err) {
      setError('Failed to fetch cases or evidence logs.');
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  // Fetch suspects when a case is selected
  useEffect(() => {
    if (selectedCaseId) {
      api.get(`/suspects/case/${cases.find(c => c.id === selectedCaseId)?.caseId}`)
        .then(res => setSuspects(res.data))
        .catch(() => setSuspects([]));
    } else {
      setSuspects([]);
    }
    setSelectedSuspectId('');
  }, [selectedCaseId, cases]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!file) {
      setError('Please select an evidence file to upload.');
      return;
    }
    if (!selectedCaseId) {
      setError('Please assign the evidence to a specific investigation case.');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('caseId', String(selectedCaseId));
    if (selectedSuspectId) {
      formData.append('suspectId', String(selectedSuspectId));
    }
    if (description) {
      formData.append('description', description);
    }

    try {
      const res = await api.post('/evidence/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setSuccessMsg(`File ${file.name} uploaded successfully. AI processing triggered.`);
      setFile(null);
      setDescription('');
      
      // Add immediately to local list as PENDING
      setEvidenceList([res.data, ...evidenceList]);
      
      // Reset file input
      const fileInput = document.getElementById('evidence-file-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      // Reload lists in 3 seconds to see if analysis finished
      setTimeout(() => {
        api.get('/evidence').then(res => setEvidenceList(res.data));
      }, 3000);

    } catch (err: any) {
      setError(err.response?.data || 'Failed to upload evidence file.');
    } finally {
      setLoading(false);
    }
  };

  const viewAnalysis = async (e: any) => {
    setAnalyzingFileId(e.id);
    setActiveAnalysis(null);
    try {
      const res = await api.get(`/evidence/${e.id}/analysis`);
      // Parse JSON fields
      const parsed = {
        ...res.data,
        extractedEntities: JSON.parse(res.data.extractedEntities || '{}'),
        detectedKeywords: JSON.parse(res.data.detectedKeywords || '[]')
      };
      setActiveAnalysis(parsed);
    } catch (err) {
      alert('Analysis result could not be retrieved. The file might still be processing or failed.');
    } finally {
      setAnalyzingFileId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Upload Panel */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 lg:col-span-1">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
          <Upload className="w-5 h-5 text-primary" /> Upload Evidence
        </h3>

        {error && (
          <div className="mb-4 p-3 bg-danger/10 border border-danger/35 rounded-lg flex items-center gap-2 text-xs text-red-400">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-success/10 border border-success/35 rounded-lg flex items-center gap-2 text-xs text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleUpload} className="space-y-5">
          {/* Case Selector */}
          <div>
            <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Investigation Case</label>
            <select
              required
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value ? Number(e.target.value) : '')}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:border-primary"
            >
              <option value="">Select Case Directory</option>
              {cases.map((c) => (
                <option key={c.id} value={c.id}>{c.caseId} - {c.title}</option>
              ))}
            </select>
          </div>

          {/* Suspect Selector (conditional) */}
          <div>
            <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Associate Suspect (Optional)</label>
            <select
              value={selectedSuspectId}
              onChange={(e) => setSelectedSuspectId(e.target.value ? Number(e.target.value) : '')}
              disabled={!selectedCaseId}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-sm focus:outline-none focus:border-primary disabled:opacity-50"
            >
              <option value="">Select Suspect (Case specific)</option>
              {suspects.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.alias || 'No alias'})</option>
              ))}
            </select>
          </div>

          {/* File input */}
          <div>
            <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Evidence File</label>
            <div className="border-2 border-dashed border-slate-800 hover:border-primary/50 transition-colors rounded-lg p-6 bg-slate-950/20 text-center cursor-pointer relative">
              <input
                id="evidence-file-input"
                type="file"
                onChange={handleFileChange}
                required
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <FileImage className="w-8 h-8 text-textMuted mx-auto mb-2" />
              <span className="text-xs text-textMuted block">
                {file ? <strong className="text-white font-medium">{file.name}</strong> : 'Drag & drop image, PDF, or chat export here'}
              </span>
              <span className="text-[10px] text-textMuted/60 block mt-1">Accepts PNG, JPG, PDF, TXT (up to 50MB)</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Description / Officer Notes</label>
            <textarea
              rows={3}
              placeholder="Detail regarding how this evidence was collected..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-primary text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm shadow-md"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Uploading & Analyzing...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" /> Upload and Analyze
              </>
            )}
          </button>
        </form>
      </div>

      {/* Evidence Directory / Logs List */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 lg:col-span-2 flex flex-col min-h-[600px]">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <FileText className="w-5 h-5 text-warning" /> Evidence Locker
          </h3>
          <button 
            onClick={fetchInitialData}
            className="p-1.5 bg-slate-800 text-textMuted hover:text-white rounded border border-slate-700 transition-colors"
            title="Reload Evidence"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 items-start">
          {/* Locker List */}
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {evidenceList.length === 0 ? (
              <div className="py-12 text-center text-textMuted bg-slate-950/20 rounded-lg border border-dashed border-slate-850 text-xs">
                Locker is currently empty. Upload files to populate.
              </div>
            ) : (
              evidenceList.map((e) => (
                <div
                  key={e.id}
                  onClick={() => viewAnalysis(e)}
                  className={`p-4 bg-slate-950/20 border border-slate-850 rounded-xl cursor-pointer hover:bg-slate-800/10 transition-colors flex justify-between items-center text-xs ${
                    analyzingFileId === e.id ? 'border-primary' : ''
                  }`}
                >
                  <div>
                    <h5 className="font-semibold text-white truncate max-w-[150px]">{e.fileName}</h5>
                    <p className="text-[10px] text-textMuted font-mono mt-0.5">Case: {e.associatedCase.caseId}</p>
                    <p className="text-[10px] text-textMuted mt-1">Uploaded by: {e.uploadedBy?.username}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      e.status === 'ANALYZED' ? 'bg-emerald-950/40 text-emerald-400' :
                      e.status === 'FAILED' ? 'bg-red-950/40 text-red-400' :
                      'bg-slate-800 text-textMuted animate-pulse'
                    }`}>
                      {e.status}
                    </span>
                    <button className="text-[10px] text-primary hover:underline flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> Inspect
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* AI Analysis Panel */}
          <div className="bg-slate-950/30 p-5 rounded-lg border border-slate-800 h-full flex flex-col max-h-[500px] overflow-y-auto">
            {activeAnalysis ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> AI Findings Dossier
                  </h4>
                  <div className="text-right">
                    <span className="text-[10px] text-textMuted uppercase font-bold block">Risk Rating</span>
                    <span className="text-lg font-black text-danger leading-none">{activeAnalysis.riskScore}%</span>
                  </div>
                </div>

                {/* OCR text */}
                <div>
                  <h5 className="text-[10px] text-textMuted uppercase font-bold tracking-wider mb-1.5">OCR Extracted Text</h5>
                  <div className="bg-slate-950 p-3 rounded border border-slate-850 font-mono text-[11px] max-h-[140px] overflow-y-auto leading-relaxed text-slate-300">
                    {activeAnalysis.ocrText || 'No text extracted.'}
                  </div>
                </div>

                {/* Detected Keywords */}
                <div>
                  <h5 className="text-[10px] text-textMuted uppercase font-bold tracking-wider mb-1.5">Flagged Narcotic / Drop Slang</h5>
                  <div className="flex flex-wrap gap-1.5">
                    {activeAnalysis.detectedKeywords && activeAnalysis.detectedKeywords.length > 0 ? (
                      activeAnalysis.detectedKeywords.map((kw: string) => (
                        <span key={kw} className="bg-red-950/40 text-red-400 border border-red-900/50 px-2 py-0.5 rounded text-[10px] font-mono font-medium">
                          {kw}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-textMuted">None detected.</span>
                    )}
                  </div>
                </div>

                {/* Extracted Entities */}
                <div className="space-y-2 bg-slate-950/50 p-3 rounded border border-slate-850 text-[11px]">
                  <h5 className="text-[10px] text-white uppercase font-bold mb-2">Identified OSINT Handles & Wallets</h5>
                  <div className="space-y-1.5">
                    <div>
                      <span className="text-textMuted">Crypto Wallets:</span>{' '}
                      {activeAnalysis.extractedEntities?.wallets?.length > 0 ? (
                        <span className="font-mono text-white break-all">{activeAnalysis.extractedEntities.wallets.join(', ')}</span>
                      ) : (
                        <span className="text-textMuted font-mono">None</span>
                      )}
                    </div>
                    <div>
                      <span className="text-textMuted">Usernames Found:</span>{' '}
                      {activeAnalysis.extractedEntities?.usernames?.length > 0 ? (
                        <span className="font-mono text-primary">{activeAnalysis.extractedEntities.usernames.join(', ')}</span>
                      ) : (
                        <span className="text-textMuted font-mono">None</span>
                      )}
                    </div>
                    <div>
                      <span className="text-textMuted">Phone numbers:</span>{' '}
                      {activeAnalysis.extractedEntities?.phones?.length > 0 ? (
                        <span className="font-mono text-white">{activeAnalysis.extractedEntities.phones.join(', ')}</span>
                      ) : (
                        <span className="text-textMuted font-mono">None</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-between items-center text-[10px] text-textMuted">
                  <span>Method: {activeAnalysis.remarks}</span>
                  <a 
                    href={`http://localhost:8080${activeAnalysis.evidence.filePath}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="flex items-center gap-1 text-primary hover:underline font-semibold"
                  >
                    <FileDown className="w-3.5 h-3.5" /> Source File
                  </a>
                </div>

              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-center items-center gap-2 text-textMuted text-center py-12">
                <FileText className="w-10 h-10 text-slate-800" />
                <h5 className="text-xs font-bold text-white">No Analysis Loaded</h5>
                <p className="text-[10px]">Select an analyzed evidence log file from the list to display OCR and NLP entities.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default EvidenceUpload;
