import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, Eye, FileDown, RefreshCw, AlertCircle, Calendar } from 'lucide-react';
import api from '../utils/api';

const Reports: React.FC = () => {
  const [cases, setCases] = useState<any[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/cases')
      .then(res => {
        setCases(res.data);
        if (res.data.length > 0) {
          setSelectedCaseId(res.data[0].caseId);
        }
      })
      .catch(() => setError('Failed to retrieve case directories.'));
  }, []);

  const fetchReports = async () => {
    if (!selectedCaseId) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/reports/case/${selectedCaseId}`);
      setReports(res.data);
    } catch (err) {
      setError('Failed to fetch reports for this case.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [selectedCaseId]);

  return (
    <div className="bg-card p-6 rounded-xl border border-slate-800 min-h-[500px] flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-slate-800 pb-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-primary" /> Mapped Intelligence Reports
        </h3>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={selectedCaseId}
            onChange={(e) => setSelectedCaseId(e.target.value)}
            className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-primary w-full sm:w-48"
          >
            <option value="">Select Case</option>
            {cases.map((c) => (
              <option key={c.id} value={c.caseId}>{c.caseId} - {c.title}</option>
            ))}
          </select>
          <button 
            onClick={fetchReports} 
            className="p-1.5 bg-slate-850 hover:bg-slate-700 text-textLight border border-slate-755 rounded transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-danger/10 border border-danger/35 rounded-lg flex items-center gap-2 text-xs text-red-400">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-textMuted font-mono">Retrieving report logs...</div>
      ) : reports.length === 0 ? (
        <div className="py-12 text-center text-textMuted bg-slate-950/20 rounded-lg border border-dashed border-slate-800 flex flex-col items-center justify-center gap-2 my-auto">
          <Calendar className="w-8 h-8 text-slate-700" />
          <span>No reports compiled for this case.</span>
          <p className="text-[11px] text-textMuted max-w-xs mt-1">Go to the Case Directory page, select this case, and click &quot;PDF/HTML Report&quot; to generate an intelligence file.</p>
        </div>
      ) : (
        <div className="space-y-4 flex-1">
          {reports.map((report) => (
            <div 
              key={report.id} 
              className="p-4 bg-slate-950/20 border border-slate-850 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-slate-700 transition-colors"
            >
              <div>
                <h4 className="font-semibold text-white text-sm">{report.title}</h4>
                <div className="flex items-center gap-3 text-xs text-textMuted mt-1">
                  <span>Author: <strong className="text-white font-medium">{report.generatedBy?.username}</strong></span>
                  <span>•</span>
                  <span>Date: <strong className="text-white font-medium">{new Date(report.generatedAt).toLocaleDateString()}</strong></span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <a 
                  href={`http://localhost:8080${report.filePath}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs border border-slate-700 transition-colors w-full sm:w-auto"
                >
                  <Eye className="w-4 h-4" /> View HTML
                </a>
                <a 
                  href={`http://localhost:8080${report.filePath}`}
                  download
                  className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-blue-700 text-white rounded text-xs transition-colors w-full sm:w-auto"
                >
                  <FileDown className="w-4 h-4" /> Download
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Reports;
