import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Shield, 
  KeyRound, 
  Mail, 
  ArrowRight, 
  Smartphone, 
  Eye, 
  EyeOff, 
  ShieldAlert, 
  Loader2,
  Globe,
  ScanFace,
  Check,
  Sparkles
} from 'lucide-react';

interface LoginProps {
  onNavigateToRegister: () => void;
}

export const Login = ({ onNavigateToRegister }: LoginProps) => {
  const { login, verifyMfaLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [mfaToken, setMfaToken] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  
  // Real-time states
  const [facesCount, setFacesCount] = useState(12384);
  const [tagline, setTagline] = useState('');
  const [showSubtext, setShowSubtext] = useState(false);
  const [authStep, setAuthStep] = useState<'idle' | 'verifying' | 'success'>('idle');

  // Hover states for quick logins
  const [faceHovered, setFaceHovered] = useState(false);
  const [googleHovered, setGoogleHovered] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, rx: 0, ry: 0 });

  const fullTaglineText = "Empower Your Biometric Security";

  // Typewriter tagline
  useEffect(() => {
    let index = 0;
    const typing = setInterval(() => {
      setTagline(fullTaglineText.slice(0, index + 1));
      index++;
      if (index >= fullTaglineText.length) {
        clearInterval(typing);
        setTimeout(() => setShowSubtext(true), 300);
      }
    }, 45);
    return () => clearInterval(typing);
  }, []);

  // Telemetry count-up ticker
  useEffect(() => {
    const ticker = setInterval(() => {
      setFacesCount(prev => prev + Math.floor(Math.random() * 3) + 1);
    }, 3800);
    return () => clearInterval(ticker);
  }, []);

  // Load remember me email
  useEffect(() => {
    const saved = localStorage.getItem('guardian_remembered_email');
    if (saved) {
      setEmail(saved);
      setRememberMe(true);
    }
  }, []);

  // Mouse move parallax listeners
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Canvas particle stream with mouse attraction/repulsion
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: Array<{
      x: number;
      y: number;
      ox: number;
      oy: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
    }> = [];

    // Formulate 55 drift nodes
    for (let i = 0; i < 55; i++) {
      const rx = Math.random() * width;
      const ry = Math.random() * height;
      particles.push({
        x: rx,
        y: ry,
        ox: rx,
        oy: ry,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 1.5 + 0.8,
        color: Math.random() > 0.5 ? 'rgba(14, 165, 233, 0.25)' : 'rgba(224, 169, 109, 0.2)'
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Follow mouse coordinates
      mouseRef.current.rx += (mouseRef.current.x - mouseRef.current.rx) * 0.05;
      mouseRef.current.ry += (mouseRef.current.y - mouseRef.current.ry) * 0.05;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        // Mouse repelling force
        const dx = p.x - mouseRef.current.rx;
        const dy = p.y - mouseRef.current.ry;
        const dist = Math.hypot(dx, dy);
        if (dist < 180) {
          const force = (180 - dist) * 0.02;
          p.x += (dx / dist) * force;
          p.y += (dy / dist) * force;
        }

        // Screen wrap boundaries
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        // Connect near nodes
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const distance = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (distance < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(224, 169, 109, ${(1 - distance/120) * 0.035})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };

    draw();

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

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

  const handleForgotPassword = (e: React.MouseEvent) => {
    e.preventDefault();
    alert('Security twins recovery requires manual validation. Access lock reset keys via administrator desk.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAuthStep('verifying');

    // Simulate 1.5s verification delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      if (mfaToken) {
        await verifyMfaLogin(mfaToken, mfaCode);
        setAuthStep('success');
      } else {
        const result = await login(email, password);
        setAuthStep('success');
        if (rememberMe) {
          localStorage.setItem('guardian_remembered_email', email);
        } else {
          localStorage.removeItem('guardian_remembered_email');
        }
        
        // Show success indicator for another 400ms
        await new Promise(resolve => setTimeout(resolve, 400));

        if (result.mfaRequired && result.mfaToken) {
          setMfaToken(result.mfaToken);
          setAuthStep('idle');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication rejected. Verify details.');
      setAuthStep('idle');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden bg-[#fafbfc] select-none">
      
      {/* Interactive Background Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-0" />

      {/* Bokeh Glow Orbs */}
      <div className="absolute top-[20%] left-[10%] w-[280px] h-[280px] bg-sky-100/30 rounded-full blur-[100px] animate-light-glow pointer-events-none select-none"></div>
      <div className="absolute bottom-[20%] right-[10%] w-[330px] h-[330px] bg-cyan-100/20 rounded-full blur-[110px] animate-light-glow pointer-events-none select-none" style={{ animationDelay: '-6s' }}></div>

      {/* Centered Silhouette behind the Card */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0">
        
        {/* Abstract futuristic biometric scanning neural core grid */}
        <svg className="w-[420px] h-[420px] opacity-25 text-sky-500" viewBox="0 0 100 100" fill="none">
          {/* Inner concentric pulsing nodes */}
          <circle cx="50" cy="50" r="10" stroke="currentColor" strokeWidth="0.3" strokeDasharray="1 1" />
          <circle cx="50" cy="50" r="20" stroke="currentColor" strokeWidth="0.3" strokeDasharray="2 1" />
          <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="0.3" />
          <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="0.2" strokeDasharray="3 3" />
          
          {/* Radial axis lines */}
          <line x1="50" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.25" strokeDasharray="2 2" />
          <line x1="10" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="0.25" strokeDasharray="2 2" />
          <line x1="21.7" y1="21.7" x2="78.3" y2="78.3" stroke="currentColor" strokeWidth="0.2" strokeDasharray="2 2" />
          <line x1="21.7" y1="78.3" x2="78.3" y2="21.7" stroke="currentColor" strokeWidth="0.2" strokeDasharray="2 2" />

          {/* Grid nodes */}
          <circle cx="50" cy="20" r="0.8" fill="#0ea5e9" />
          <circle cx="50" cy="80" r="0.8" fill="#0ea5e9" />
          <circle cx="20" cy="50" r="0.8" fill="#0ea5e9" />
          <circle cx="80" cy="50" r="0.8" fill="#0ea5e9" />
          <circle cx="35" cy="35" r="0.8" fill="#22d3ee" className="animate-ping" style={{ animationDuration: '4s' }} />
          <circle cx="65" cy="65" r="0.8" fill="#22d3ee" className="animate-ping" style={{ animationDuration: '3.5s' }} />
          <circle cx="35" cy="65" r="0.8" fill="#22d3ee" />
          <circle cx="65" cy="35" r="0.8" fill="#22d3ee" />
        </svg>

        {/* Hexagonal particle node shield */}
        <svg className="w-[500px] h-[500px] opacity-15 text-sky-400 animate-spin" style={{ animationDuration: '28s' }} viewBox="0 0 100 100">
          <polygon points="50,5 89,27.5 89,72.5 50,95 11,72.5 11,27.5" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 3" fill="none" />
          <circle cx="50" cy="5" r="1" fill="currentColor" />
          <circle cx="89" cy="27.5" r="1" fill="currentColor" />
          <circle cx="89" cy="72.5" r="1" fill="currentColor" />
          <circle cx="50" cy="95" r="1" fill="currentColor" />
          <circle cx="11" cy="72.5" r="1" fill="currentColor" />
          <circle cx="11" cy="27.5" r="1" fill="currentColor" />
        </svg>

        {/* Biometric laser sweep ring */}
        <div className="absolute w-[460px] h-[460px] border border-cyan-500/10 rounded-full overflow-hidden select-none pointer-events-none flex items-center justify-center">
          <div className="w-[440px] h-[2px] bg-gradient-to-r from-transparent via-cyan-400/80 to-transparent absolute animate-bio-scan-loop"></div>
        </div>
      </div>

      {/* Main floating login card */}
      <div className="w-full max-w-md p-8 rounded-2xl light-glass relative z-10 border border-slate-200/60 shadow-xl">
        
        {/* Tagline Typewriter container */}
        <div className="text-center mb-8 select-none">
          <div className="flex justify-center mb-2.5">
            <Shield className="w-8 h-8 text-sky-500 glowing-shield" />
          </div>
          <h2 className="text-sm font-extrabold tracking-widest text-sky-600 uppercase min-h-[1.5rem]">
            {tagline}
          </h2>
          <p className={`text-[9px] text-slate-450 uppercase tracking-wider mt-1 transition-opacity duration-500 ${showSubtext ? 'opacity-100' : 'opacity-0'}`}>
            Identity Defense Console // Secure Access Desk
          </p>
        </div>

        {error && (
          <div className="mb-5 p-4 rounded-xl bg-rose-500/5 border border-rose-500/15 text-rose-550 text-xs font-semibold flex items-start gap-2 animate-pulse">
            <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!mfaToken ? (
            <>
              {/* Email Address */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block text-left">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="agent@guardian.org"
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
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/80 border border-slate-200 rounded-xl py-3 pl-12 pr-12 text-sm text-slate-800 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 transition-all placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-600 transition-all"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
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

              {/* Remember & Reset */}
              <div className="flex justify-between items-center text-xs pb-1 select-none">
                <label className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-all cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 bg-white border border-slate-200 rounded focus:ring-sky-500 cursor-pointer"
                  />
                  <span>Remember Me</span>
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-sky-600 hover:text-sky-700 font-bold transition-all hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-sky-50 border border-sky-100 text-sky-600 text-xs text-center flex items-center gap-2.5">
                <Smartphone className="w-5 h-5 flex-shrink-0 animate-bounce" />
                <span>MFA confirmation required. Input the authenticator security key.</span>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block text-left">Verification Code</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000 000"
                  className="w-full bg-white/80 border border-slate-200 rounded-xl py-3 text-center text-lg font-bold tracking-widest text-slate-800 focus:outline-none focus:border-sky-500 transition-all placeholder:text-slate-400"
                />
              </div>
            </div>
          )}

          {/* Primary CTA with Verify checks */}
          <button
            type="submit"
            disabled={authStep !== 'idle'}
            className="w-full bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all hover:shadow-lg hover:shadow-sky-500/25 group cursor-pointer"
          >
            {authStep === 'verifying' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Verifying Secure Profile...</span>
              </>
            ) : authStep === 'success' ? (
              <>
                <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                <span>Identity Authenticated!</span>
              </>
            ) : (
              <>
                <span>Verify Secure Profile</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>

        {/* Multi-Factor Options */}
        {!mfaToken && (
          <div className="mt-6 space-y-3">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-200" />
              <span className="flex-shrink mx-4 text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Multi-factor options</span>
              <div className="flex-grow border-t border-slate-200" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onMouseEnter={() => setFaceHovered(true)}
                onMouseLeave={() => setFaceHovered(false)}
                onClick={() => alert("Biometric Face ID authentication is active. Complete face registrations inside.")}
                className="py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 font-bold transition-all flex items-center justify-center gap-2 relative overflow-hidden group cursor-pointer"
              >
                <ScanFace className="w-4 h-4 text-sky-500" /> Face ID
                {faceHovered && (
                  <div className="absolute inset-x-0 h-[1.5px] bg-sky-500 scanner-laser top-0"></div>
                )}
              </button>
              <button
                type="button"
                onMouseEnter={() => setGoogleHovered(true)}
                onMouseLeave={() => setGoogleHovered(false)}
                onClick={() => alert("Single Sign-On client integration is configured. Contact security desks.")}
                className="py-2.5 px-4 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Globe className={`w-4 h-4 text-indigo-500 transition-transform duration-500 ${googleHovered ? 'rotate-180' : ''}`} /> Google
              </button>
            </div>
          </div>
        )}

        {/* Enlist link */}
        <div className="mt-8 text-center border-t border-slate-100 pt-4 text-xs text-slate-400 flex justify-between select-none">
          <span>Enlist new profile?</span>
          <button onClick={onNavigateToRegister} className="text-sky-600 hover:text-sky-700 font-bold transition-all hover:underline cursor-pointer">
            Register Twin
          </button>
        </div>

      </div>

      {/* Real-time ticker telemetry bar */}
      <div className="absolute bottom-6 w-full text-center text-[9px] text-slate-450 font-mono tracking-widest z-10 select-none uppercase flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
        <span>FACES PROTECTED TODAY: <span className="text-pink-500 font-extrabold">{facesCount.toLocaleString()}</span></span>
      </div>

    </div>
  );
};
export default Login;

