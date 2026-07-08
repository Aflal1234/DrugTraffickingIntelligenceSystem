import React, { useEffect, useState } from 'react';
import { UserX, Plus, AlertCircle, Phone, Mail, MapPin, ShieldAlert, Award, Globe, Link } from 'lucide-react';
import api from '../utils/api';

const SuspectProfile: React.FC = () => {
  const [suspects, setSuspects] = useState<any[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [selectedSuspect, setSelectedSuspect] = useState<any | null>(null);
  const [socials, setSocials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form for linking social profile
  const [isLinkingSocial, setIsLinkingSocial] = useState(false);
  const [platform, setPlatform] = useState('TELEGRAM');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [riskLevel, setRiskLevel] = useState('LOW');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [susRes, casesRes] = await Promise.all([
        api.get('/suspects'),
        api.get('/cases')
      ]);
      setSuspects(susRes.data);
      setCases(casesRes.data);
      
      if (susRes.data.length > 0) {
        handleSelectSuspect(susRes.data[0]);
      }
    } catch (err) {
      setError('Failed to fetch suspect databases.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSelectSuspect = async (s: any) => {
    setSelectedSuspect(s);
    setIsLinkingSocial(false);
    try {
      const res = await api.get(`/suspects/${s.id}/social`);
      setSocials(res.data);
    } catch (err) {
      console.error('Error fetching social relations', err);
    }
  };

  const handleLinkSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSuspect) return;
    try {
      const payload = {
        platform,
        username,
        bio,
        riskLevel
      };
      const res = await api.post(`/suspects/${selectedSuspect.id}/social`, payload);
      setSocials([...socials, res.data]);
      setIsLinkingSocial(false);
      setUsername('');
      setBio('');
      setRiskLevel('LOW');
    } catch (err) {
      setError('Failed to link social profile.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Suspect Sidebar Directory */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 lg:col-span-1 flex flex-col min-h-[600px]">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
          <UserX className="w-5 h-5 text-danger" /> Suspect Database
        </h3>

        {error && (
          <div className="mb-4 p-3 bg-danger/10 border border-danger/35 rounded-lg flex items-center gap-2 text-xs text-red-400">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-textMuted font-mono">Loading suspect profiles...</div>
        ) : suspects.length === 0 ? (
          <div className="py-12 text-center text-textMuted bg-slate-950/20 rounded-lg border border-dashed border-slate-800 flex-1 flex flex-col items-center justify-center gap-2">
            <UserX className="w-8 h-8 text-slate-700" />
            <span>No suspects cataloged yet. Link suspects from the Case Directory.</span>
          </div>
        ) : (
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px] pr-1">
            {suspects.map((s) => (
              <div
                key={s.id}
                onClick={() => handleSelectSuspect(s)}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                  selectedSuspect?.id === s.id
                    ? 'bg-slate-800/80 border-danger shadow-md'
                    : 'bg-slate-950/20 border-slate-800 hover:bg-slate-800/20'
                }`}
              >
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-semibold text-white text-sm">{s.name}</h4>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    s.riskScore >= 70 ? 'bg-red-950/40 text-red-400 border border-red-900/50' :
                    s.riskScore >= 40 ? 'bg-amber-950/40 text-amber-400 border border-amber-900/50' :
                    'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50'
                  }`}>
                    Risk: {s.riskScore}%
                  </span>
                </div>
                <div className="text-xs text-textMuted flex flex-col gap-1">
                  <span>Alias: <strong className="text-white font-medium">{s.alias || 'N/A'}</strong></span>
                  <span className="truncate">Case: {s.associatedCase.caseId} - {s.associatedCase.title}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Suspect Dossier Display */}
      <div className="bg-card p-6 rounded-xl border border-slate-800 lg:col-span-2 min-h-[600px] flex flex-col">
        {selectedSuspect ? (
          <div className="space-y-8 flex-1">
            
            {/* Header / Avatar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 pb-6 border-b border-slate-800">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-2xl text-danger relative">
                  {selectedSuspect.name.substring(0, 2).toUpperCase()}
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-red-600 rounded-full border-2 border-slate-900 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-2xl font-bold text-white leading-none">{selectedSuspect.name}</h2>
                    {selectedSuspect.alias && (
                      <span className="bg-slate-950 border border-slate-800 text-[11px] font-mono text-red-400 px-2 py-0.5 rounded">
                        &quot;{selectedSuspect.alias}&quot;
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-textMuted mt-1">Investigation Profile Reference: <span className="text-white font-mono">{selectedSuspect.associatedCase.caseId}</span></p>
                </div>
              </div>
              
              <div className="flex flex-col items-end gap-1.5">
                <div className="flex items-center gap-1.5 text-xs text-textMuted uppercase font-bold tracking-wider">
                  <ShieldAlert className="w-4 h-4 text-danger" /> Threat Indicator
                </div>
                <div className="text-3xl font-extrabold text-white flex items-baseline gap-1">
                  {selectedSuspect.riskScore}%
                  <span className="text-xs text-textMuted font-mono">risk rating</span>
                </div>
              </div>
            </div>

            {/* Suspect Intel Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Core Details */}
              <div className="space-y-4 bg-slate-950/20 p-5 rounded-lg border border-slate-850">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5 border-b border-slate-800 pb-2">
                  <Award className="w-4 h-4 text-primary" /> Intelligence Information
                </h4>
                <div className="space-y-3.5 text-sm text-textMuted">
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 shrink-0 text-textMuted" />
                    <span>Phone: <strong className="text-white font-medium">{selectedSuspect.phone || 'Unknown'}</strong></span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 shrink-0 text-textMuted" />
                    <span>Email: <strong className="text-white font-medium">{selectedSuspect.email || 'Unknown'}</strong></span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 shrink-0 text-textMuted" />
                    <span className="truncate">Last Location: <strong className="text-white font-medium">{selectedSuspect.knownLocations || 'Unknown'}</strong></span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Globe className="w-4 h-4 shrink-0 text-textMuted" />
                    <span>Primary Username: <strong className="text-white font-mono">{selectedSuspect.username || 'Unspecified'}</strong></span>
                  </div>
                </div>
              </div>

              {/* Linked Accounts */}
              <div className="space-y-4 bg-slate-950/20 p-5 rounded-lg border border-slate-850">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-success" /> Reused Profiles
                  </h4>
                  <button
                    onClick={() => setIsLinkingSocial(true)}
                    className="flex items-center gap-1 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Profile
                  </button>
                </div>

                {isLinkingSocial && (
                  <form onSubmit={handleLinkSocial} className="p-3 bg-slate-900/80 rounded-lg border border-slate-800 space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-textMuted uppercase font-bold">Platform</label>
                        <select
                          value={platform}
                          onChange={(e) => setPlatform(e.target.value)}
                          className="w-full p-1.5 bg-slate-950 border border-slate-800 rounded text-white text-xs"
                        >
                          <option value="TELEGRAM">TELEGRAM</option>
                          <option value="INSTAGRAM">INSTAGRAM</option>
                          <option value="WHATSAPP">WHATSAPP</option>
                          <option value="DISCORD">DISCORD</option>
                          <option value="REDDIT">REDDIT</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-textMuted uppercase font-bold">Risk Level</label>
                        <select
                          value={riskLevel}
                          onChange={(e) => setRiskLevel(e.target.value)}
                          className="w-full p-1.5 bg-slate-950 border border-slate-800 rounded text-white text-xs"
                        >
                          <option value="LOW">LOW</option>
                          <option value="MEDIUM">MEDIUM</option>
                          <option value="HIGH">HIGH</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] text-textMuted uppercase font-bold">Username / ID</label>
                      <input
                        type="text"
                        required
                        placeholder="@darkwolf or phone..."
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full p-1.5 bg-slate-950 border border-slate-800 rounded text-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-textMuted uppercase font-bold">Public Bio / Scraping notes</label>
                      <textarea
                        rows={2}
                        placeholder="Reused bio text, profile details, public count..."
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className="w-full p-1.5 bg-slate-950 border border-slate-800 rounded text-white text-xs"
                      />
                    </div>
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setIsLinkingSocial(false)}
                        className="px-2 py-1 bg-slate-800 text-white rounded text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-2.5 py-1 bg-primary text-white rounded text-xs"
                      >
                        Link
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2 overflow-y-auto max-h-[160px] pr-1">
                  {socials.length === 0 ? (
                    <div className="py-6 text-center text-xs text-textMuted bg-slate-950/20 rounded border border-slate-850">
                      No connected social platforms mapped.
                    </div>
                  ) : (
                    socials.map((social) => (
                      <div key={social.id} className="p-3 bg-slate-950/40 rounded border border-slate-850 flex justify-between items-start text-xs">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-white font-semibold">{social.platform}</span>
                            <span className="text-textMuted">/</span>
                            <span className="font-mono text-primary font-medium">{social.username}</span>
                          </div>
                          {social.bio && <p className="text-[10px] text-textMuted mt-1 italic">{social.bio}</p>}
                        </div>
                        <span className={`text-[9px] font-bold px-1 rounded ${
                          social.riskLevel === 'HIGH' ? 'bg-danger text-white' :
                          social.riskLevel === 'MEDIUM' ? 'bg-warning text-black' :
                          'bg-emerald-950 text-emerald-400'
                        }`}>
                          {social.riskLevel}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Warning Legal Notice */}
            <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-lg flex gap-3 text-xs text-textMuted">
              <Link className="w-5 h-5 shrink-0 text-primary mt-0.5" />
              <div>
                <p className="font-semibold text-white">Ethical OSINT Alignment Notice</p>
                <p className="mt-1 leading-relaxed">Connections mapped here are generated based on public usernames reused across services, matching phone hashes, or text OCR evidence. This system does not breach individual privacy or compromise network security protocols.</p>
              </div>
            </div>

          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center gap-3 text-textMuted">
            <UserX className="w-12 h-12 text-slate-800" />
            <h4 className="text-sm font-bold text-white">No Suspect Selected</h4>
            <p className="text-xs">Compile case files or select a suspect in the directory to review profiling intelligence.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SuspectProfile;
