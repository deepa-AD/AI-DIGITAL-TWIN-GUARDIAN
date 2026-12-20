import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  ShieldAlert, 
  User, 
  Eye, 
  Activity, 
  TrendingUp,
  AlertTriangle,
  GripVertical,
  ActivitySquare
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

// Animated Number Component
const AnimatedNumber = ({ value }: { value: number }) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) {
      setCurrent(end);
      return;
    }

    const duration = 800; // 0.8 seconds
    const steps = 25;
    const stepTime = duration / steps;
    const increment = end / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCurrent(end);
        clearInterval(timer);
      } else {
        setCurrent(Math.floor(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [value]);

  return <>{current}</>;
};

// Shimmer Loader Card Component
const SkeletonCard = () => (
  <div className="p-5 rounded-2xl bg-slate-900/20 border border-slate-900/60 shadow-lg relative overflow-hidden h-28 flex flex-col justify-between animate-pulse">
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-800/10 to-transparent -translate-x-full animate-shimmer" />
    <div className="space-y-2">
      <div className="w-1/3 h-2 bg-slate-800/60 rounded" />
      <div className="w-1/2 h-8 bg-slate-850 rounded mt-1" />
    </div>
    <div className="w-1/4 h-2 bg-slate-900 rounded" />
  </div>
);

// Big Chart Shimmer Loader
const SkeletonChart = () => (
  <div className="bg-slate-900/20 border border-slate-900/65 rounded-2xl p-6 shadow-lg relative overflow-hidden h-80 flex flex-col justify-between">
    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-800/10 to-transparent -translate-x-full animate-shimmer" />
    <div className="space-y-4">
      <div className="w-1/4 h-3 bg-slate-800/60 rounded" />
      <div className="w-full h-44 bg-slate-900/40 rounded-xl" />
    </div>
    <div className="flex gap-2">
      <div className="w-16 h-3 bg-slate-900 rounded" />
      <div className="w-20 h-3 bg-slate-900 rounded" />
    </div>
  </div>
);

export const Dashboard = () => {
  const { apiFetch } = useAuth();
  const [analytics, setAnalytics] = useState<any>(null);
  const [loadingMetrics, setLoadingMetrics] = useState(true);
  const [loadingThreats, setLoadingThreats] = useState(true);
  const [loadingCharts, setLoadingCharts] = useState(true);
  
  const [widgets, setWidgets] = useState<string[]>(['charts', 'threats', 'alerts']);
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await apiFetch('/api/v1/dashboard/analytics');
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
        
        // Progressive widget entry to boost perceived speed
        setTimeout(() => setLoadingMetrics(false), 200);
        setTimeout(() => setLoadingThreats(false), 450);
        setTimeout(() => setLoadingCharts(false), 700);
      }
    } catch (e) {
      console.error('Failed to load dashboard metrics', e);
      setLoadingMetrics(false);
      setLoadingThreats(false);
      setLoadingCharts(false);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIdx(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetIndex: number) => {
    if (draggedIdx === null) return;
    const items = [...widgets];
    const [removed] = items.splice(draggedIdx, 1);
    items.splice(targetIndex, 0, removed);
    setWidgets(items);
    setDraggedIdx(null);
  };

  const COLORS = ['#0ea5e9', '#818cf8', '#fb7185', '#fbbf24', '#14b8a6'];

  return (
    <div className="space-y-8 select-none">
      <ShimmerStyle />
      
      {/* Welcome Banner - Rendered Immediately */}
      <div className="premium-fade-in flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-sky-950/20 via-indigo-950/15 to-transparent p-6 rounded-2xl border border-sky-950/30 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">System Sentinel Dashboard</h2>
          <p className="text-xs text-slate-400 mt-1">Liveness engines active. Standing guard over your biometric registered twin identity profiles.</p>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">
          Last Scan Sweep: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* 4 Stats Cards / Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loadingMetrics || !analytics ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : (
          <>
            {/* Card 1: Score with dynamic Gauge */}
            <div className="p-5 rounded-2xl bg-slate-900/40 backdrop-blur-xl border border-slate-900 flex items-center justify-between shadow-lg premium-fade-in transform hover:scale-[1.01] transition-all duration-300">
              <div className="space-y-2">
                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Telemetry Score</span>
                <h3 className="text-3xl font-extrabold text-white mt-1">
                  <AnimatedNumber value={analytics.security_score} />%
                </h3>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full inline-block ${
                  analytics.security_score >= 80 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                }`}>
                  {analytics.security_score >= 80 ? 'Protected State' : 'Action Pending'}
                </span>
              </div>
              
              <div className="relative flex items-center justify-center w-16 h-16 shrink-0">
                {(() => {
                  const score = analytics.security_score;
                  const radius = 24;
                  const strokeWidth = 4;
                  const circumference = radius * 2 * Math.PI;
                  const strokeDashoffset = circumference - (score / 100) * circumference;
                  return (
                    <svg className="w-16 h-16 transform -rotate-90">
                      <circle
                        stroke="rgba(255,255,255,0.03)"
                        fill="transparent"
                        strokeWidth={strokeWidth}
                        r={radius}
                        cx="32"
                        cy="32"
                      />
                      <circle
                        stroke={score >= 80 ? '#14b8a6' : score >= 50 ? '#fbbf24' : '#fb7185'}
                        fill="transparent"
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference + ' ' + circumference}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                        r={radius}
                        cx="32"
                        cy="32"
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                  );
                })()}
                <div className="absolute text-[10px] font-extrabold text-white">{analytics.security_score}</div>
              </div>
            </div>

            {/* Card 2: Registered Twins */}
            <div className="p-5 rounded-2xl bg-slate-900/40 backdrop-blur-xl border border-slate-900 flex items-center justify-between shadow-lg premium-fade-in transform hover:scale-[1.01] transition-all duration-300">
              <div>
                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Protected Twins</span>
                <h3 className="text-3xl font-extrabold text-white mt-1">
                  <AnimatedNumber value={analytics.registered_twins} />
                </h3>
                <span className="text-[9px] text-sky-400 font-bold bg-sky-500/10 px-2 py-0.5 rounded-full mt-2 inline-block">
                  Enrolled Biometrics
                </span>
              </div>
              <div className="p-3.5 bg-indigo-500/10 rounded-xl border border-indigo-400/20">
                <User className="w-5 h-5 text-indigo-400" />
              </div>
            </div>

            {/* Card 3: Scans Conducted */}
            <div className="p-5 rounded-2xl bg-slate-900/40 backdrop-blur-xl border border-slate-900 flex items-center justify-between shadow-lg premium-fade-in transform hover:scale-[1.01] transition-all duration-300">
              <div>
                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Analysis Logs</span>
                <h3 className="text-3xl font-extrabold text-white mt-1">
                  <AnimatedNumber value={analytics.total_scans} />
                </h3>
                <span className="text-[9px] text-teal-400 font-bold bg-teal-500/10 px-2 py-0.5 rounded-full mt-2 inline-block">
                  Continuous Monitors
                </span>
              </div>
              <div className="p-3.5 bg-teal-500/10 rounded-xl border border-teal-400/20">
                <Eye className="w-5 h-5 text-teal-400" />
              </div>
            </div>

            {/* Card 4: Threats Detected */}
            <div className={`p-5 rounded-2xl bg-slate-900/40 backdrop-blur-xl border flex items-center justify-between shadow-lg premium-fade-in transform hover:scale-[1.01] transition-all duration-300 ${analytics.unresolved_alerts > 0 ? 'border-rose-500/20' : 'border-slate-900'}`}>
              <div>
                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">Active Alerts</span>
                <h3 className={`text-3xl font-extrabold mt-1 ${analytics.unresolved_alerts > 0 ? 'text-rose-400' : 'text-white'}`}>
                  <AnimatedNumber value={analytics.unresolved_alerts} />
                </h3>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full mt-2 inline-block ${
                  analytics.unresolved_alerts > 0 ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-950 text-slate-550'
                }`}>
                  {analytics.unresolved_alerts > 0 ? 'Urgent Action Required' : 'Likeness Secure'}
                </span>
              </div>
              <div className={`p-3.5 rounded-xl border ${
                analytics.unresolved_alerts > 0 ? 'bg-rose-500/10 border-rose-500/20' : 'bg-slate-950 border-slate-900'
              }`}>
                <ShieldAlert className={`w-5 h-5 ${analytics.unresolved_alerts > 0 ? 'text-rose-455 animate-pulse' : 'text-slate-600'}`} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Drag & Drop Widgets container */}
      <div className="grid grid-cols-1 gap-6">
        {widgets.map((widgetName, idx) => {
          if (widgetName === 'charts') {
            return (
              <div key="charts" onDragOver={handleDragOver} onDrop={() => handleDrop(idx)}>
                {loadingCharts || !analytics ? (
                  <SkeletonChart />
                ) : (
                  <div 
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    className="bg-slate-900/35 backdrop-blur-xl border border-slate-900 rounded-2xl p-6 shadow-lg transition-all duration-300 relative group premium-fade-in"
                  >
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
                      <GripVertical className="w-4 h-4 text-slate-650" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      <div className="lg:col-span-2 space-y-4">
                        <h4 className="text-xs font-bold text-slate-450 uppercase tracking-widest flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-sky-400" /> Weekly Scan Logs & Danger Swell
                        </h4>
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={analytics.threat_trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                              <defs>
                                <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.15}/>
                                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorThreats" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#fb7185" stopOpacity={0.15}/>
                                  <stop offset="95%" stopColor="#fb7185" stopOpacity={0}/>
                                </linearGradient>
                              </defs>
                              <XAxis dataKey="name" stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                              <YAxis stroke="#475569" fontSize={9} tickLine={false} axisLine={false} />
                              <Tooltip 
                                contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', borderRadius: '12px' }}
                                labelStyle={{ color: '#fff', fontSize: '11px', fontWeight: 'bold' }}
                                itemStyle={{ fontSize: '10px' }}
                              />
                              <Area type="monotone" dataKey="scans" stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#colorScans)" name="Media Scanned" />
                              <Area type="monotone" dataKey="threats" stroke="#fb7185" strokeWidth={2} fillOpacity={1} fill="url(#colorThreats)" name="Threats Flagged" />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="space-y-4 lg:border-l lg:border-slate-900 lg:pl-6">
                        <h4 className="text-xs font-bold text-slate-455 uppercase tracking-widest flex items-center gap-2">
                          <Activity className="w-4 h-4 text-teal-400" /> Threat Classifications
                        </h4>
                        
                        {analytics.total_scans === 0 ? (
                          <div className="h-44 flex flex-col items-center justify-center text-center text-slate-500">
                            <ActivitySquare className="w-8 h-8 text-slate-800 mb-2" />
                            <span className="text-[10px]">No scan events recorded.</span>
                          </div>
                        ) : (
                          <div className="h-44 w-full relative flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={analytics.category_distribution.filter((c: any) => c.value > 0)}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={45}
                                  outerRadius={60}
                                  paddingAngle={4}
                                  dataKey="value"
                                >
                                  {analytics.category_distribution.map((_entry: any, index: number) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                  ))}
                                </Pie>
                                <Tooltip 
                                  contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', borderRadius: '12px' }}
                                />
                              </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute text-center">
                              <span className="text-[8px] text-slate-500 uppercase tracking-widest block">Scans</span>
                              <span className="text-xl font-black text-white">{analytics.total_scans}</span>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          {analytics.category_distribution.map((cat: any, i: number) => (
                            <div key={cat.name} className="flex items-center gap-1 text-slate-400">
                              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                              <span className="truncate">{cat.name}: {cat.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          }

          if (widgetName === 'threats') {
            return (
              <div key="threats" onDragOver={handleDragOver} onDrop={() => handleDrop(idx)}>
                {loadingThreats || !analytics ? (
                  <SkeletonCard />
                ) : (
                  <div 
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    className="bg-slate-900/35 backdrop-blur-xl border border-slate-900 rounded-2xl p-6 shadow-lg relative group premium-fade-in"
                  >
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
                      <GripVertical className="w-4 h-4 text-slate-650" />
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-slate-455 uppercase tracking-widest flex items-center gap-2">
                        🛡️ Live Shield Verification Feed
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-900">
                          <span className="text-[9px] text-slate-500 uppercase block font-bold">Biometric Vault status</span>
                          <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1 mt-1">
                            <ShieldCheck className="w-3.5 h-3.5" /> SECURED ON sqlite://
                          </span>
                        </div>
                        <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-900">
                          <span className="text-[9px] text-slate-500 uppercase block font-bold">Deepfake Filter</span>
                          <span className="text-xs font-extrabold text-sky-400 mt-1 block">ACTIVE INFERENCE ENGINE</span>
                        </div>
                        <div className="p-4 bg-slate-950/40 rounded-xl border border-slate-900">
                          <span className="text-[9px] text-slate-500 uppercase block font-bold">Secure Audit trail</span>
                          <span className="text-xs font-extrabold text-white mt-1 block">CRYPTOGRAPHICALLY SEALED</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          }

          if (widgetName === 'alerts' && analytics && analytics.unresolved_alerts > 0) {
            return (
              <div key="alerts" onDragOver={handleDragOver} onDrop={() => handleDrop(idx)}>
                {loadingThreats ? (
                  <SkeletonCard />
                ) : (
                  <div 
                    draggable
                    onDragStart={() => handleDragStart(idx)}
                    className="bg-rose-950/10 border border-rose-900/30 p-5 rounded-2xl flex items-start gap-4 shadow-lg relative group premium-fade-in"
                  >
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab">
                      <GripVertical className="w-4 h-4 text-rose-500/40" />
                    </div>
                    <AlertTriangle className="w-5 h-5 text-rose-455 flex-shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h5 className="font-bold text-white text-xs uppercase tracking-wider">Unresolved Identity Misuse Detected</h5>
                      <p className="text-[11px] text-rose-400 leading-relaxed">
                        We identified Critical threats matching your registered digital twin profiles in recent verification sweeps. 
                        Please review the secure evidence vaults, generate counter-complaints, or mark as approved directly.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
};

// Shimmer Animation Stylesheet
const ShimmerStyle = () => (
  <style>{`
    @keyframes shimmer {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
    .animate-shimmer {
      position: relative;
      animation: shimmer 1.5s infinite;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent);
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px) scale(0.995); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .premium-fade-in {
      animation: fadeIn 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      will-change: transform, opacity;
    }
  `}</style>
);

export default Dashboard;
