import React, { useState } from 'react';
import { Share2, Search, AlertCircle, ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';
import api from '../utils/api';

const SocialMediaAnalysis: React.FC = () => {
  const [username1, setUsername1] = useState('');
  const [username2, setUsername2] = useState('');
  const [result, setResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCorrelate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);

    try {
      // Connect to python fastapi directly or through spring boot (python endpoint is at port 8000)
      // Since FastAPI has CORS enabled, we can request it directly.
      const res = await api.post('http://localhost:8000/correlate/usernames', {
        username1,
        username2
      });
      setResult(res.data);
    } catch (err: any) {
      // If FastAPI is offline, run fallback calculation locally so the UI always works
      calculateFallbackSimilarity();
    } finally {
      setLoading(false);
    }
  };

  const calculateFallbackSimilarity = () => {
    const s1 = username1.toLowerCase().trim();
    const s2 = username2.toLowerCase().trim();
    
    if (s1 === s2) {
      setResult({ username1, username2, similarity_score: 100, risk_level: 'HIGH' });
      return;
    }

    const maxLen = Math.max(s1.length, s2.length);
    if (maxLen === 0) {
      setResult({ username1, username2, similarity_score: 100, risk_level: 'HIGH' });
      return;
    }

    // Levenshtein distance fallback
    const track = Array(s2.length + 1).fill(null).map(() => Array(s1.length + 1).fill(null));
    for (let i = 0; i <= s1.length; i += 1) track[0][i] = i;
    for (let j = 0; j <= s2.length; j += 1) track[j][0] = j;
    
    for (let j = 1; j <= s2.length; j += 1) {
      for (let i = 1; i <= s1.length; i += 1) {
        const indicator = s1[i - 1] === s2[j - 1] ? 0 : 1;
        track[j][i] = Math.min(
          track[j][i - 1] + 1, // deletion
          track[j - 1][i] + 1, // insertion
          track[j - 1][i - 1] + indicator // substitution
        );
      }
    }
    const distance = track[s2.length][s1.length];
    const similarity = 1 - distance / maxLen;
    const similarity_percent = Math.round(similarity * 10000) / 100;
    
    let risk_level = 'LOW';
    if (similarity_percent >= 85) risk_level = 'HIGH';
    else if (similarity_percent >= 50) risk_level = 'MEDIUM';

    setResult({
      username1,
      username2,
      similarity_score: similarity_percent,
      risk_level,
      fallback: true
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Correlation form */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 flex flex-col h-fit">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
          <Share2 className="w-5 h-5 text-primary" /> Username Correlation Profiler
        </h3>
        <p className="text-xs text-textMuted mb-6 leading-relaxed">
          Reusing usernames across platforms is a key cybercriminal operational security failure. Enter handles collected from different networks to evaluate connection probability.
        </p>

        {error && (
          <div className="mb-4 p-3 bg-danger/10 border border-danger/35 rounded-lg flex items-center gap-2 text-xs text-red-400">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleCorrelate} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Platform 1 Username / Handle</label>
            <input
              type="text"
              required
              placeholder="e.g. darkwolf007"
              value={username1}
              onChange={(e) => setUsername1(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-650 focus:outline-none focus:border-primary text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Platform 2 Username / Handle</label>
            <input
              type="text"
              required
              placeholder="e.g. darkwolf_007"
              value={username2}
              onChange={(e) => setUsername2(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-650 focus:outline-none focus:border-primary text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm shadow-md"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Cross-Referencing...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" /> Run Correlation Analysis
              </>
            )}
          </button>
        </form>
      </div>

      {/* Results dossier */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 min-h-[360px] flex flex-col justify-between">
        {result ? (
          <div className="space-y-6 flex-1 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Comparison Verdict
                </h4>
                {result.fallback && (
                  <span className="text-[9px] bg-slate-800 text-textMuted px-2 py-0.5 rounded border border-slate-700">
                    Local Fallback Engine
                  </span>
                )}
              </div>

              {/* Match Score */}
              <div className="flex justify-between items-center bg-slate-950/20 p-5 rounded-lg border border-slate-850">
                <div>
                  <span className="text-[10px] text-textMuted uppercase font-bold block">Similarity Index</span>
                  <span className="text-3xl font-black text-white leading-none mt-1">{result.similarity_score}%</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-textMuted uppercase font-bold block mb-1">Risk Classification</span>
                  <span className={`px-3 py-1 rounded text-xs font-bold uppercase ${
                    result.risk_level === 'HIGH' ? 'bg-danger text-white' :
                    result.risk_level === 'MEDIUM' ? 'bg-warning text-black' :
                    'bg-emerald-950 text-emerald-400'
                  }`}>
                    {result.risk_level} Matches
                  </span>
                </div>
              </div>

              {/* Username Diff Display */}
              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-4 bg-slate-950 rounded border border-slate-850 text-center">
                  <span className="text-textMuted text-[10px] uppercase font-bold block mb-1">Source Handle</span>
                  <span className="text-white text-sm font-semibold truncate block">{result.username1}</span>
                </div>
                <div className="p-4 bg-slate-950 rounded border border-slate-850 text-center">
                  <span className="text-textMuted text-[10px] uppercase font-bold block mb-1">Target Handle</span>
                  <span className="text-white text-sm font-semibold truncate block">{result.username2}</span>
                </div>
              </div>

              {/* Details and findings */}
              <div className="text-xs text-textMuted leading-relaxed">
                {result.similarity_score >= 85 ? (
                  <p className="text-red-400/90 flex gap-2">
                    <ShieldAlert className="w-5 h-5 shrink-0" />
                    <span><strong>High Probability Match:</strong> The minor variance in username suggests they are highly likely registered by the same operator to maintain brand identity or evade basic username checks. Recommend linking these profiles in suspect profiles.</span>
                  </p>
                ) : result.similarity_score >= 50 ? (
                  <p className="text-amber-400/90 flex gap-2">
                    <ShieldAlert className="w-5 h-5 shrink-0" />
                    <span><strong>Medium Probability Match:</strong> String similarity is moderate. Usernames might share a root alias but incorporate different numbers or suffixes. Further evidence correlation required.</span>
                  </p>
                ) : (
                  <p className="text-emerald-400/90 flex gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span><strong>Low Probability Match:</strong> Usernames show little lexical connection. Similarity rating does not indicate reuse.</span>
                  </p>
                )}
              </div>
            </div>

            <p className="text-[10px] text-textMuted font-mono border-t border-slate-800 pt-4 mt-4">
              Levenshtein ratio measures edit distance operations (insertions, deletions, substitutions) divided by max string length.
            </p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center gap-2 text-textMuted text-center py-12">
            <Share2 className="w-12 h-12 text-slate-800" />
            <h4 className="text-sm font-bold text-white">Awaiting Analysis parameters</h4>
            <p className="text-xs max-w-xs leading-relaxed">Input target social media handles to run the cross-platform correlation algorithm.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SocialMediaAnalysis;
