import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Warehouse, KeyRound, Mail, AlertTriangle, ArrowRight } from 'lucide-react';

const Login: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState<string>('admin@delivery.com');
  const [password, setPassword] = useState<string>('admin123');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all credentials.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-900 font-sans relative overflow-hidden select-none">
      {/* Background radial gradient circles */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[60%] rounded-full bg-brand-500/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[60%] rounded-full bg-brand-500/15 blur-[150px] pointer-events-none"></div>

      <div className="w-full max-w-md p-8 bg-slate-800/60 border border-slate-700/60 rounded-3xl backdrop-blur-xl shadow-2xl relative z-10 mx-4">
        {/* Brand Logo */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="bg-brand-500 p-3.5 rounded-2xl shadow-xl shadow-brand-500/35 flex items-center justify-center">
            <Warehouse className="h-7 w-7 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">SmartRoute Platform</h1>
            <p className="text-slate-400 text-sm mt-1 font-medium">Logistics AI Route Optimizer</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email field */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 tracking-wide uppercase">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@delivery.com"
                className="w-full pl-12 pr-4 py-3.5 bg-slate-950/40 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all font-medium"
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-300 tracking-wide uppercase">Password</label>
            </div>
            <div className="relative">
              <KeyRound className="absolute left-4 top-3.5 h-5 w-5 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-3.5 bg-slate-950/40 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all font-medium"
              />
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white rounded-xl font-bold text-sm shadow-lg shadow-brand-600/30 transition-all duration-200 hover:-translate-y-[1px] active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none mt-2 group"
          >
            <span>{isSubmitting ? 'Authenticating...' : 'Sign In'}</span>
            {!isSubmitting && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />}
          </button>
        </form>

        {/* Credentials Tip */}
        <div className="mt-8 text-center text-xs text-slate-500 border-t border-slate-700/40 pt-5">
          <span>Sign in with seeded account: <b className="text-slate-400">admin@delivery.com</b> / password: <b className="text-slate-400">admin123</b></span>
        </div>
      </div>
    </div>
  );
};

export default Login;
