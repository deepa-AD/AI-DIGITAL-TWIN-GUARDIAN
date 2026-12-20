import { useState } from 'react';
import { 
  Shield, 
  UserCheck, 
  Cpu, 
  AlertTriangle, 
  Lock, 
  Activity, 
  FileText, 
  ShieldCheck, 
  ChevronRight, 
  ChevronLeft,
  X,
  Fingerprint,
  Eye,
  Clock,
  ShieldAlert,
  Server
} from 'lucide-react';
import { DigitalTwinVisual } from '../components/DigitalTwinVisual';

interface OnboardingProps {
  onComplete: () => void;
}

export const Onboarding = ({ onComplete }: OnboardingProps) => {
  const [step, setStep] = useState(0);
  const [animate, setAnimate] = useState(true);

  // Transition helper
  const handleNext = () => {
    setAnimate(false);
    setTimeout(() => {
      setStep(prev => prev + 1);
      setAnimate(true);
    }, 250);
  };

  const handleBack = () => {
    setAnimate(false);
    setTimeout(() => {
      setStep(prev => prev - 1);
      setAnimate(true);
    }, 250);
  };

  // Skip trigger
  const handleSkip = () => {
    onComplete();
  };

  // Section 2: Cards details
  const cards = [
    { title: "Face Registration", desc: "Encrypt and secure facial biometrics matching unique local profiles.", icon: UserCheck, color: "text-sky-500 bg-sky-50 border-sky-100" },
    { title: "AI Face Recognition", desc: "Compare similarity scores against threat vaults securely.", icon: Cpu, color: "text-indigo-500 bg-indigo-50 border-indigo-100" },
    { title: "Deepfake Detection", desc: "Spot generative adversarial network anomalies and high-frequency noise.", icon: Eye, color: "text-teal-500 bg-teal-50 border-teal-100" },
    { title: "Morph Detection", desc: "Identify facial blend artifacts and landmarks edge irregularities.", icon: Activity, color: "text-purple-500 bg-purple-55 border-purple-100" },
    { title: "Face Swap Detection", desc: "Analyze blending discrepancies and boundary sharpness variance.", icon: ShieldAlert, color: "text-amber-500 bg-amber-50 border-amber-100" },
    { title: "Explicit Content Detection", desc: "Flag non-consensual intimate image exposures immediately.", icon: AlertTriangle, color: "text-rose-500 bg-rose-50 border-rose-100" },
    { title: "Risk Analysis", desc: "Calculate overall risk index dynamically based on multi-model voting.", icon: Clock, color: "text-indigo-55 bg-indigo-50 border-indigo-100" },
    { title: "Digital Evidence Collection", desc: "Seal cryptographic hashes inside local database vaults.", icon: Lock, color: "text-teal-500 bg-teal-50 border-teal-100" },
    { title: "Cybercrime Assistant", desc: "Compile official takedown demands and police complaints.", icon: FileText, color: "text-sky-500 bg-sky-50 border-sky-100" }
  ];

  // Section 4: Timeline roadmap
  const timeline = [
    { title: "Image Detected", desc: "Scanned content or partner upload verify triggered." },
    { title: "AI Analysis", desc: "Deepfake, swap, morph, and explicit networks run in parallel." },
    { title: "Risk Score", desc: "Overall threat severity index compiled mathematically." },
    { title: "Evidence Collection", desc: "Cryptographic SHA-256 sealed in secure history logs." },
    { title: "Immediate Alert", desc: "Real-time warning dispatched to the twin owner." },
    { title: "Cybercrime Report", desc: "Official intelligence documentation generated." },
    { title: "Takedown Request", desc: "DMCA demands sent to partner platforms automatically." }
  ];

  // Section 5: Trust factors
  const trusts = [
    { label: "AI Powered Protection", desc: "Actual model inference scores replacing mocks." },
    { label: "Privacy by Design", desc: "No biometric sharing without user verification." },
    { label: "Secure Encryption", desc: "AES-256 cryptographic keys protecting digital twins." },
    { label: "Explainable AI Results", desc: "Detailed anomaly logging and ELA heatmap grids." },
    { label: "Digital Evidence Generation", desc: "Seal audit logs ready for law enforcement." },
    { label: "Future Platform Integration", desc: "API ready for social networks and cloud verified uploads." }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#fafbfc] text-slate-800 flex flex-col justify-between p-6 md:p-12 overflow-hidden font-sans select-none">
      
      {/* Background radial overlays */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-sky-100/30 blur-[120px] animate-light-glow pointer-events-none" />
      <div className="absolute bottom-[-25%] right-[-25%] w-[65%] h-[65%] rounded-full bg-cyan-100/20 blur-[130px] animate-light-glow pointer-events-none" style={{ animationDelay: '-4s' }} />
      
      {/* Header bar */}
      <header className="flex justify-between items-center relative z-10 w-full">
        <div className="flex items-center gap-3">
          <Shield className="w-6 h-6 text-sky-500 glowing-shield" />
          <span className="font-extrabold text-sm tracking-widest text-slate-900">GUARDIAN</span>
        </div>
        {step < 6 && (
          <button 
            onClick={handleSkip}
            className="text-xs text-slate-500 hover:text-slate-800 transition-all flex items-center gap-1 bg-white border border-slate-200 px-3 py-1.5 rounded-xl hover:border-slate-350 shadow-sm cursor-pointer"
          >
            Skip Introduction <X className="w-3.5 h-3.5" />
          </button>
        )}
      </header>

      {/* Slide body with fade-in switch transitions */}
      <main className={`flex-1 flex items-center justify-center relative z-10 max-w-5xl mx-auto w-full my-8 transition-all duration-300 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        
        {/* Screen 0: Welcome */}
        {step === 0 && (
          <div className="text-center space-y-6 max-w-xl">
            <div className="w-20 h-20 bg-sky-50 border border-sky-100 rounded-3xl flex items-center justify-center mx-auto glowing-shield text-sky-500">
              <Shield className="w-10 h-10" />
            </div>
            <div className="space-y-3">
              <h1 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight">
                Welcome to Guardian
              </h1>
              <p className="text-sm md:text-md text-sky-600 font-bold uppercase tracking-widest">
                Your Digital Identity Protection Platform
              </p>
            </div>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              We secure your biometrics across monitored databases, analyze uploaded media for face-swaps, deepfakes, and morphing, and compile official response drafts if likeness theft occurs.
            </p>
          </div>
        )}

        {/* Screen 1: Why Guardian? */}
        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
            <div className="lg:col-span-6 space-y-6 text-left">
              <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 leading-snug">Why AI Digital Twin Guardian?</h2>
              <div className="space-y-4 text-xs md:text-sm text-slate-500 leading-relaxed">
                <p>
                  Your face is your digital identity. With the rapid rise of AI-generated deepfakes, face swaps, morphing, fake profiles, and non-consensual intimate images, protecting your likeness has never been more critical.
                </p>
                <p className="text-slate-400">
                  AI Digital Twin Guardian acts as a voluntary firewall. We match incoming files against encrypted biometrics to detect and block potential misuse while keeping you informed and in control.
                </p>
              </div>
            </div>
            <div className="lg:col-span-6 relative flex justify-center h-[350px] w-full">
              <div className="w-full max-w-[340px] h-[340px]">
                <DigitalTwinVisual />
              </div>
            </div>
          </div>
        )}

        {/* Screen 2: How we protect you */}
        {step === 2 && (
          <div className="space-y-6 w-full">
            <div className="text-center max-w-md mx-auto">
              <h2 className="text-xl md:text-2xl font-bold text-slate-900 uppercase tracking-wider">How We Protect You</h2>
              <p className="text-[10px] text-slate-450 mt-1 uppercase tracking-widest">Multi-layered digital twin threat defense mechanism</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[350px] overflow-y-auto pr-1">
              {cards.map((c, i) => {
                const Icon = c.icon;
                return (
                  <div key={i} className="p-4 bg-white/80 border border-slate-200/60 rounded-xl hover:border-sky-200 transition-colors flex items-start gap-3 shadow-sm text-left">
                    <div className={`p-2 rounded-lg shrink-0 border ${c.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{c.title}</h4>
                      <p className="text-[10px] text-slate-550 mt-1 leading-relaxed">{c.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Screen 3: Privacy commitment */}
        {step === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
            <div className="lg:col-span-5 flex justify-center">
              <div className="p-8 bg-sky-50 border border-sky-100 rounded-3xl relative glowing-shield text-sky-500">
                <Lock className="w-16 h-16" />
                <Fingerprint className="w-8 h-8 text-cyan-500 absolute bottom-6 right-6 animate-pulse" />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-6 text-left">
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 leading-snug">Privacy-First Core Values</h2>
              <ul className="space-y-3.5 text-xs text-slate-500">
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span><b>Biometric Template Encryption:</b> Face twin embeddings are cryptographically sealed locally using AES-256 and never sent to cloud networks.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span><b>Secure Execution Sandbox:</b> All visual processing checks occur inside isolated memory blocks.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span><b>User Control Protocols:</b> Forensic evidence downloads and reports are initiated exclusively by you.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  <span><b>Zero Data Sharing:</b> We never forward your scanned media to third parties.</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Screen 4: Timeline response */}
        {step === 4 && (
          <div className="space-y-6 w-full">
            <div className="text-center max-w-md mx-auto">
              <h2 className="text-xl md:text-2xl font-bold text-slate-900 uppercase tracking-wider">Threat Mitigation Timeline</h2>
              <p className="text-[10px] text-slate-450 mt-1 uppercase tracking-widest">Step-by-step digital evidence collection</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4 relative">
              {timeline.map((t, i) => (
                <div key={i} className="bg-white border border-slate-200/50 p-4 rounded-xl flex flex-col justify-between space-y-2 relative group hover:border-sky-300 transition-colors shadow-sm text-left">
                  <span className="w-5 h-5 bg-sky-50 text-sky-600 border border-sky-100 text-[10px] font-black rounded-full flex items-center justify-center select-none shrink-0">
                    {i + 1}
                  </span>
                  <div>
                    <h5 className="text-[11px] font-extrabold text-slate-900">{t.title}</h5>
                    <p className="text-[9px] text-slate-500 leading-snug mt-1">{t.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Screen 5: Trust Metrics */}
        {step === 5 && (
          <div className="space-y-6 w-full">
            <div className="text-center max-w-md mx-auto">
              <h2 className="text-xl md:text-2xl font-bold text-slate-900 uppercase tracking-wider font-extrabold">Why Users Trust Guardian</h2>
              <p className="text-[10px] text-slate-450 mt-1 uppercase tracking-widest">Enterprise-grade security trust vectors</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
              {trusts.map((t, i) => (
                <div key={i} className="p-4 bg-white/80 border border-slate-200/60 rounded-xl space-y-1 shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-sky-500 rounded-full" />
                    <h5 className="text-xs font-bold text-slate-900">{t.label}</h5>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed pl-3">{t.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Screen 6: Get Started CTA */}
        {step === 6 && (
          <div className="text-center space-y-8 max-w-xl">
            <div className="w-16 h-16 bg-sky-55 border border-sky-100 rounded-2xl flex items-center justify-center mx-auto glowing-shield text-sky-500">
              <Server className="w-8 h-8" />
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl font-black text-slate-900 leading-tight">Ready to Deploy Protection?</h2>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Step inside the Command Center. Scan files, register biometric twins, verify partner platform flags, and lock down your digital identity.
              </p>
            </div>
            <button
              onClick={onComplete}
              className="bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-bold py-3 px-8 rounded-xl flex items-center justify-center gap-2 transition-all mx-auto text-xs cursor-pointer shadow-md shadow-sky-500/20"
            >
              <span>Start Protecting My Digital Identity</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </main>

      {/* Navigation Footer */}
      <footer className="flex justify-between items-center relative z-10 w-full select-none">
        <div>
          {step > 0 && (
            <button 
              onClick={handleBack}
              className="text-xs text-slate-500 hover:text-slate-800 transition-all flex items-center gap-1.5 py-1.5 px-3 bg-white border border-slate-200 rounded-xl cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
          )}
        </div>

        {/* Dots indicators */}
        <div className="flex gap-1.5">
          {[...Array(7)].map((_, i) => (
            <span 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-300 ${
                step === i ? 'w-5 bg-sky-500' : 'w-1.5 bg-slate-200'
              }`} 
            />
          ))}
        </div>

        <div>
          {step < 6 ? (
            <button 
              onClick={handleNext}
              className="text-xs text-white font-bold bg-sky-500 hover:bg-sky-600 transition-all flex items-center gap-1.5 py-1.5 px-4 rounded-xl cursor-pointer shadow-sm shadow-sky-500/10"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="w-16 h-8"></div>
          )}
        </div>
      </footer>

    </div>
  );
};
export default Onboarding;
