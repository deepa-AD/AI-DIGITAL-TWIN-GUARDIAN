import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './views/Login';
import { Register } from './views/Register';
import { Dashboard } from './views/Dashboard';
import { FaceRegistration } from './views/FaceRegistration';
import { MediaScanner } from './views/MediaScanner';
import { EvidenceVault } from './views/EvidenceVault';
import { CybercrimeAssistant } from './views/CybercrimeAssistant';
import { ThreatIntel } from './views/ThreatIntel';
import { AlertCenter } from './views/AlertCenter';
import { Onboarding } from './views/Onboarding';
import { DigitalTwinVisual } from './components/DigitalTwinVisual';
import { 
  Shield, 
  Cpu, 
  Lock, 
  FileText, 
  Globe, 
  Activity, 
  PlusCircle, 
  Camera, 
  TrendingUp, 
  ArrowRight,
  UserCheck,
  CheckCircle,
  XCircle
} from 'lucide-react';

const LandingPage = ({ onStartRegister, onStartLogin }: { onStartRegister: () => void, onStartLogin: () => void }) => {
  return (
    <div className="min-h-screen bg-[#fafbfc] text-slate-800 overflow-y-auto select-none font-sans relative">
      {/* Background soft glowing vector graphics */}
      <div className="absolute top-[10%] right-[10%] w-[500px] h-[500px] bg-sky-100/35 rounded-full blur-[120px] animate-light-glow pointer-events-none" />
      <div className="absolute bottom-[20%] left-[5%] w-[450px] h-[450px] bg-cyan-100/25 rounded-full blur-[100px] animate-light-glow pointer-events-none" style={{ animationDelay: '-5s' }} />

      {/* Top Navbar */}
      <header className="max-w-7xl mx-auto px-8 py-6 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-sky-50 rounded-xl border border-sky-150 shadow-sm text-sky-500">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-md leading-tight tracking-wider text-slate-900">GUARDIAN</h1>
            <p className="text-[9px] text-sky-500 font-bold tracking-widest uppercase">AI Digital Twin</p>
          </div>
        </div>
        <button
          onClick={onStartLogin}
          className="bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-6 rounded-xl text-xs transition-all shadow-sm shadow-slate-900/10 cursor-pointer"
        >
          Sign In
        </button>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-8 pt-10 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        <div className="lg:col-span-7 space-y-8 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-sky-50 border border-sky-100 rounded-full text-sky-600 text-xs font-bold uppercase tracking-wider animate-pulse">
            <Cpu className="w-3.5 h-3.5" /> Next-Gen AI Identity Defense
          </div>
          
          <h2 className="text-4xl lg:text-5xl font-extrabold text-slate-900 leading-[1.15] tracking-tight">
            Protect Your Digital Identity <br />
            <span className="text-gradient-light">Before It's Too Late</span>
          </h2>
          
          <p className="text-slate-500 text-sm leading-relaxed max-w-xl">
            Establish a secure biometric Digital Twin firewall. Audits live images and files against deepfakes, face swaps, morphing anomalies, and identity catfishing in real-time.
          </p>

          {/* Core Values grid to convey corporate intent */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-lg pt-2">
            {[
              { val: 'Artificial Intelligence', desc: 'Weighted consensus neural check' },
              { val: 'Digital Identity', desc: 'Secure high-entropy face models' },
              { val: 'Cybersecurity', desc: 'Military-grade threat response' },
              { val: 'Trust', desc: 'Forensic evidence vault logs' },
              { val: 'Privacy', desc: 'AES-256 local encrypted hashes' },
              { val: 'Innovation', desc: 'XAI anomalies pixel density map' }
            ].map((item, index) => (
              <div key={index} className="p-3 bg-white/70 border border-slate-200/50 rounded-xl flex flex-col gap-0.5 shadow-sm hover:border-sky-200 transition-colors">
                <span className="text-[11px] font-bold text-slate-900 leading-tight">{item.val}</span>
                <span className="text-[9px] text-slate-400 font-medium leading-none">{item.desc}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={onStartRegister}
              className="bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-bold py-3.5 px-8 rounded-xl text-xs transition-all shadow-md shadow-sky-500/10 cursor-pointer"
            >
              Create Digital Twin
            </button>
            <a
              href="#how-it-works"
              className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-950 font-bold py-3.5 px-8 rounded-xl text-xs transition-all flex items-center gap-2 shadow-sm"
            >
              Explore Features <ArrowRight className="w-4 h-4 text-slate-400" />
            </a>
          </div>
        </div>

        {/* Interactive Holographic Digital Twin sentinel Visual */}
        <div className="lg:col-span-5 relative w-full h-[500px]">
          <DigitalTwinVisual />
        </div>
      </section>

      {/* Feature cards highlights */}
      <section className="max-w-7xl mx-auto px-8 py-20 border-t border-slate-100 relative z-10">
        <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
          <h3 className="text-2xl font-bold text-slate-900">Vetted AI Protection Framework</h3>
          <p className="text-xs text-slate-500 leading-relaxed">Multi-model voting models run concurrently across separate biometric layers to protect your likeness.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: Cpu,
              title: 'AI Digital Twin',
              desc: 'Encrypts secure facial landmark vectors into an AES-256 digital blueprint, blocking identity catfishing attempts.',
              color: 'text-sky-500 bg-sky-50 border-sky-100'
            },
            {
              icon: Shield,
              title: 'Deepfake Detection',
              desc: 'Flags high-frequency spectral FFT abnormalities and artificial pixel blends across all media types.',
              color: 'text-teal-500 bg-teal-50 border-teal-100'
            },
            {
              icon: Lock,
              title: 'Identity Protection',
              desc: 'Secures biometric datasets to block morph creation, profile duplication, and visual spoofing campaigns.',
              color: 'text-indigo-500 bg-indigo-50 border-indigo-100'
            },
            {
              icon: FileText,
              title: 'Evidence Vault',
              desc: 'Preserves diagnostic threat logs and SHA-256 hashes inside cryptographically signed PDF reports.',
              color: 'text-amber-500 bg-amber-50 border-amber-100'
            },
            {
              icon: Globe,
              title: 'Threat Intelligence',
              desc: 'Queries public databases and registries constantly to alert you if digital twin matches are registered.',
              color: 'text-emerald-500 bg-emerald-50 border-emerald-100'
            },
            {
              icon: FileText,
              title: 'Cybercrime Reporting',
              desc: 'Drafts detailed DMCA takedown templates and official federal cybercrime complaints instantly.',
              color: 'text-rose-500 bg-rose-50 border-rose-100'
            }
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="p-7 bg-white/70 border border-slate-200/50 hover:border-sky-300/40 rounded-2xl transition-all shadow-sm hover:shadow-md flex flex-col justify-between group h-full">
                <div>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-5 group-hover:scale-105 transition-transform border ${feat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{feat.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed mt-2.5">
                    {feat.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Traditional vs Guardian AI comparison */}
      <section className="max-w-7xl mx-auto px-8 py-20 border-t border-slate-100 relative z-10">
        <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
          <h3 className="text-2xl font-bold text-slate-900">The Guardian AI Advantage</h3>
          <p className="text-xs text-slate-500">Why legacy algorithms fail to defend against generative AI identity scams.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="p-8 bg-slate-50/70 border border-slate-200/60 rounded-3xl space-y-6 relative overflow-hidden">
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-500" /> Legacy Solutions
            </h4>
            <ul className="space-y-4 text-xs text-slate-500 font-medium">
              <li className="flex items-start gap-2.5">
                <span className="text-rose-500 mt-0.5 font-bold">✗</span> Static pixel match lists easily beaten by filters and scales.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-rose-500 mt-0.5 font-bold">✗</span> Unencrypted biometric templates vulnerable to database compromise.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-rose-500 mt-0.5 font-bold">✗</span> Generates generic risk alerts without explainable details.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-rose-500 mt-0.5 font-bold">✗</span> Slow, manual remediation processes leaving threats active for weeks.
              </li>
            </ul>
          </div>

          <div className="p-8 bg-white border border-sky-100 shadow-md shadow-sky-100/10 rounded-3xl space-y-6 relative overflow-hidden">
            <h4 className="text-xs font-extrabold text-sky-500 uppercase tracking-widest flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-sky-500 animate-pulse" /> Guardian Shield AI
            </h4>
            <ul className="space-y-4 text-xs text-slate-650 font-medium">
              <li className="flex items-start gap-2.5">
                <span className="text-sky-500 mt-0.5 font-bold">✓</span> Multi-model voting architecture running 7 filters concurrently.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-sky-500 mt-0.5 font-bold">✓</span> Safe templates encrypted local with AES-256 before upload.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-sky-500 mt-0.5 font-bold">✓</span> Complete Explainable AI breakdown with landmark mismatch grids.
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-sky-500 mt-0.5 font-bold">✓</span> Instant police-grade evidence reports and automated DMCA logs.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* How it works interactive timeline */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-8 py-20 border-t border-slate-100 relative z-10">
        <div className="text-center max-w-xl mx-auto mb-16 space-y-3">
          <h3 className="text-2xl font-bold text-slate-900">How Guardian Protects You</h3>
          <p className="text-xs text-slate-500">Continuous protection from enrollment through incident reporting.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { step: '1', title: 'Register Face', desc: 'Securely map biometric points in high-entropy local frames.' },
            { step: '2', title: 'AI Analysis', desc: 'Encrypt profile vectors into locked credentials.' },
            { step: '3', title: 'Threat Monitor', desc: 'Compare incoming uploads against 7 detection algorithms.' },
            { step: '4', title: 'Remediation', desc: 'Instantly download police dossiers and take-down drafts.' }
          ].map((item, index) => (
            <div key={index} className="p-6 bg-white/60 border border-slate-200/50 rounded-2xl shadow-sm space-y-4">
              <div className="w-8 h-8 rounded-full bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center font-bold text-xs mx-auto">
                {item.step}
              </div>
              <h5 className="text-xs font-bold text-slate-900">{item.title}</h5>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-150 py-10 text-center text-[10px] text-slate-400">
        AI Digital Twin Guardian Protection System. Secure biometric identity solutions.
      </footer>
    </div>
  );
};

const MainAppContent = () => {
  const { accessToken, loading, user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [authView, setAuthView] = useState<'landing' | 'login' | 'register'>('landing');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [splashLoadingText, setSplashLoadingText] = useState('Initializing AI...');
  const [splashFade, setSplashFade] = useState(false);
  const [showIntro, setShowIntro] = useState(true);

  // Splash Screen Lifecycle
  useEffect(() => {
    const text1 = setTimeout(() => setSplashLoadingText('Loading Security Engine...'), 800);
    const text2 = setTimeout(() => setSplashLoadingText('Preparing Digital Twin...'), 1600);
    const fadeOut = setTimeout(() => setSplashFade(true), 2400);
    const done = setTimeout(() => setShowSplash(false), 2800);
    
    return () => {
      clearTimeout(text1);
      clearTimeout(text2);
      clearTimeout(fadeOut);
      clearTimeout(done);
    };
  }, []);

  useEffect(() => {
    if (user) {
      const seen = localStorage.getItem(`guardian_onboarding_seen_${user.id}`);
      if (!seen) {
        setShowOnboarding(true);
      }
    }
  }, [user]);

  useEffect(() => {
    if (activeTab === 'onboarding') {
      setShowOnboarding(true);
    }
  }, [activeTab]);

  // Loading animation
  if (showSplash) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center bg-white transition-opacity duration-500 z-50 ${splashFade ? 'opacity-0' : 'opacity-100'}`}>
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-sky-100 rounded-full blur-xl animate-pulse" />
          <div className="relative w-20 h-20 bg-sky-50 border border-sky-200 rounded-2xl flex items-center justify-center text-sky-500 shadow-md">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10 animate-bounce">
              <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z"/>
            </svg>
          </div>
        </div>
        
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-wider">AI Digital Twin Guardian</h1>
        <p className="text-xs text-slate-505 mt-2 font-medium tracking-wide">Protecting Digital Identity with Artificial Intelligence</p>
        
        <div className="mt-8 flex flex-col items-center space-y-2">
          <div className="w-48 h-1 bg-slate-100 rounded-full overflow-hidden relative">
            <div className="h-full bg-gradient-to-r from-sky-400 to-indigo-500 animate-infinite-loading absolute" style={{ width: '40%' }} />
          </div>
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest animate-pulse mt-1">
            {splashLoadingText}
          </span>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-sky-400"></div>
      </div>
    );
  }

  // Authentication & Welcome landing page logic
  if (!accessToken) {
    if (authView === 'landing') {
      return (
        <LandingPage 
          onStartRegister={() => setAuthView('register')} 
          onStartLogin={() => setAuthView('login')} 
        />
      );
    }
    if (authView === 'register') {
      return <Register onNavigateToLogin={() => setAuthView('login')} />;
    }
    return <Login onNavigateToRegister={() => setAuthView('register')} />;
  }

  const handleOnboardingComplete = () => {
    if (user) {
      localStorage.setItem(`guardian_onboarding_seen_${user.id}`, 'true');
    }
    setShowOnboarding(false);
    setActiveTab('dashboard');
  };

  if (showOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  // Greeting Welcome Dashboard (Rule: DO NOT OPEN DASHBOARD directly after login)
  if (showIntro) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 relative">
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <GlassCard className="max-w-xl p-8 text-center space-y-6 border-sky-500/10 animate-fade-in relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-sky-500/5 to-transparent pointer-events-none" />
          
          <div className="w-16 h-16 rounded-full bg-sky-500/10 border border-sky-500/25 flex items-center justify-center mx-auto text-sky-400">
            <UserCheck className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-white">Welcome Back</h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
              Your biometric digital twin protects your facial likeness across the internet. Choose an action below to start auditing.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <button
              onClick={() => { setShowIntro(false); setActiveTab('twin'); }}
              className="p-4 bg-slate-900 border border-slate-800 hover:border-sky-500/30 rounded-2xl hover:bg-slate-900/60 transition-all flex flex-col items-center gap-2 group text-left"
            >
              <PlusCircle className="w-5 h-5 text-sky-400" />
              <span className="text-xs font-bold text-white mt-1">Register Twin</span>
              <span className="text-[9px] text-slate-500">Lock biometric templates</span>
            </button>

            <button
              onClick={() => { setShowIntro(false); setActiveTab('scanner'); }}
              className="p-4 bg-slate-900 border border-slate-800 hover:border-sky-500/30 rounded-2xl hover:bg-slate-900/60 transition-all flex flex-col items-center gap-2 group text-left"
            >
              <Camera className="w-5 h-5 text-indigo-400" />
              <span className="text-xs font-bold text-white mt-1">Scan Image</span>
              <span className="text-[9px] text-slate-500">Identify swaps & fakes</span>
            </button>

            <button
              onClick={() => { setShowIntro(false); setActiveTab('alerts'); }}
              className="p-4 bg-slate-900 border border-slate-800 hover:border-sky-500/30 rounded-2xl hover:bg-slate-900/60 transition-all flex flex-col items-center gap-2 group text-left"
            >
              <Activity className="w-5 h-5 text-amber-400" />
              <span className="text-xs font-bold text-white mt-1">Threat Center</span>
              <span className="text-[9px] text-slate-500">Monitor active leaks</span>
            </button>

            <button
              onClick={() => { setShowIntro(false); setActiveTab('dashboard'); }}
              className="p-4 bg-slate-900 border border-slate-800 hover:border-sky-500/30 rounded-2xl hover:bg-slate-900/60 transition-all flex flex-col items-center gap-2 group text-left"
            >
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <span className="text-xs font-bold text-white mt-1">Dashboard</span>
              <span className="text-[9px] text-slate-500">Full telemetry control</span>
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  // Render Page Content based on Active Tab
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'twin':
        return <FaceRegistration />;
      case 'scanner':
        return <MediaScanner />;
      case 'alerts':
        return <AlertCenter />;
      case 'vault':
        return <EvidenceVault />;
      case 'reports':
        return <CybercrimeAssistant />;
      case 'threat':
        return <ThreatIntel />;
      default:
        return <Dashboard />;
    }
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Command Center';
      case 'twin': return 'Biometric Twin Protection';
      case 'scanner': return 'Media Analysis Engine';
      case 'alerts': return 'Incident Threat Alerts';
      case 'vault': return 'Sealed Evidence Vault';
      case 'reports': return 'Cybercrime Response Desk';
      case 'threat': return 'Global Threat Feed';
      default: return 'Guardian';
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} title={getPageTitle()}>
      {renderContent()}
    </Layout>
  );
};

// Glass Card wrapper
const GlassCard = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => {
  return (
    <div className={`bg-slate-950/60 backdrop-blur-xl border border-slate-900 rounded-3xl shadow-2xl ${className}`}>
      {children}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}

export default App;
