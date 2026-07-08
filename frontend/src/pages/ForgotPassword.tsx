import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Mail, AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';

const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.endsWith('.gov') && !email.includes('@cybercrime')) {
      setError('Credentials can only be reset for verified law-enforcement domains (.gov).');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center px-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl" />

      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-md p-8 rounded-2xl border border-slate-800 shadow-2xl z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-blue-600/20 rounded-2xl border border-blue-500/30 flex items-center justify-center mb-3">
            <ShieldAlert className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white">Reset Investigator Key</h2>
          <p className="text-xs text-textMuted font-mono uppercase mt-1">Phoenix Recovery Core</p>
        </div>

        {submitted ? (
          <div className="space-y-6 text-center">
            <div className="p-4 bg-success/10 border border-success/35 rounded-lg flex flex-col items-center gap-2 text-xs text-emerald-400">
              <CheckCircle2 className="w-8 h-8 text-success animate-bounce" />
              <span className="font-semibold text-white">Recovery Request Dispatched</span>
              <p className="mt-1 text-textMuted text-center leading-relaxed">
                An authorization token has been sent to your supervisor at <strong>{email}</strong>. Please check security channels.
              </p>
            </div>
            <button
              onClick={() => navigate('/login')}
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl transition-all text-xs flex items-center justify-center gap-2 border border-slate-700"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Log In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-danger/10 border border-danger/35 rounded-lg flex items-center gap-2 text-xs text-red-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold tracking-wider text-textMuted uppercase mb-2">Investigator Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-5 h-5 text-textMuted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@cybercrime.gov"
                  required
                  className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-primary transition-colors text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-primary hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95 text-sm"
            >
              Request Reset Token
            </button>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full py-3 bg-slate-800/40 hover:bg-slate-800 text-textMuted hover:text-white font-semibold rounded-xl transition-all text-xs flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Cancel & Return
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
