import React, { useState } from 'react';
import { Shield, Mail, KeyRound, ArrowRight, Loader2, Check } from 'lucide-react';

interface RegisterProps {
  onNavigateToLogin: () => void;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const Register = ({ onNavigateToLogin }: RegisterProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getPasswordStrength = () => {
    if (!password) return { text: 'No password', color: 'bg-slate-800' };
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    switch (score) {
      case 1: return { text: 'Weak', color: 'bg-rose-500 w-1/4' };
      case 2: return { text: 'Medium', color: 'bg-amber-500 w-2/4' };
      case 3: return { text: 'Strong', color: 'bg-indigo-500 w-3/4' };
      case 4: return { text: 'Secured', color: 'bg-emerald-500 w-full' };
      default: return { text: 'Weak', color: 'bg-rose-500 w-1/4' };
    }
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || 'Registration failed');
      }

      setSuccess("Profile Twin Registered! Redirecting to login desk...");
      setTimeout(() => {
        onNavigateToLogin();
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to register account');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-[#fafbfc] font-sans">
      
      {/* Background blurs */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-sky-100/30 blur-[130px] animate-light-glow"></div>
      <div className="absolute bottom-[-25%] right-[-25%] w-[65%] h-[65%] rounded-full bg-cyan-100/20 blur-[140px] animate-light-glow" style={{ animationDelay: '-4s' }}></div>

      <div className="w-full max-w-md p-8 rounded-2xl light-glass relative z-10 border border-slate-200/60 shadow-xl">
        
        <div className="text-center mb-8 select-none">
          <div className="w-14 h-14 bg-sky-50 border border-sky-100 rounded-2xl flex items-center justify-center mx-auto mb-4 glowing-shield text-sky-500">
            <Shield className="w-7 h-7" />
          </div>
          <h2 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900">
            Register Guardian
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Establish your biometric digital twin protection protocol
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/5 border border-rose-500/15 text-rose-550 text-xs font-semibold animate-pulse">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15 text-emerald-600 text-xs font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-500 animate-bounce" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block text-left">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full bg-white/80 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-sm text-slate-800 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block text-left">Password</label>
            <div className="relative">
              <KeyRound className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full bg-white/80 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-sm text-slate-800 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 transition-all placeholder:text-slate-400"
              />
            </div>
            
            {password && (
              <div className="pt-2 space-y-1 transition-all duration-300">
                <div className="flex justify-between text-[9px] text-slate-400">
                  <span>Shield Index:</span>
                  <span className="font-extrabold text-slate-500">{strength.text}</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className={`h-full transition-all duration-500 ${strength.color}`} />
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block text-left">Confirm Password</label>
            <div className="relative">
              <KeyRound className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full bg-white/80 border border-slate-200 rounded-xl py-3 pl-12 pr-4 text-sm text-slate-800 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer shadow-md shadow-sky-500/20"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Building Digital Twin...</span>
              </>
            ) : (
              <>
                <span>Build Digital Twin</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-slate-100 pt-4 text-xs text-slate-400 flex justify-between select-none">
          <span>Already registered?</span>
          <button onClick={onNavigateToLogin} className="text-sky-600 hover:text-sky-700 font-bold transition-all cursor-pointer">
            Access Account
          </button>
        </div>
      </div>

    </div>
  );
};
export default Register;
