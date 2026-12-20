import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { GlassCard } from '../components/GlassCard';
import { 
  Globe, 
  Activity, 
  AlertTriangle, 
  Database,
  Loader,
  ServerCrash
} from 'lucide-react';

export const ThreatIntel = () => {
  const { apiFetch } = useAuth();
  const [intel, setIntel] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIntel();
  }, []);

  const fetchIntel = async () => {
    try {
      const res = await apiFetch('/api/v1/threat/alerts');
      if (res.ok) {
        const data = await res.json();
        setIntel(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !intel) {
    return (
      <div className="flex justify-center items-center h-[50vh]">
        <Loader className="w-8 h-8 text-sky-400 animate-spin" />
      </div>
    );
  }

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'CRITICAL': return 'bg-rose-500/10 border-rose-500/30 text-rose-400';
      case 'HIGH': return 'bg-orange-500/10 border-orange-500/30 text-orange-400';
      case 'MEDIUM': return 'bg-amber-500/10 border-amber-500/30 text-amber-400';
      default: return 'bg-slate-800 border-slate-700 text-slate-400';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Overview indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Global Threat Level</span>
            <h3 className="text-3xl font-extrabold text-amber-400 mt-1">{intel.global_status}</h3>
            <span className="text-[10px] text-slate-400 block mt-1">Biometric threat vectors elevated</span>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-400/25">
            <AlertTriangle className="w-6 h-6 text-amber-400" />
          </div>
        </GlassCard>

        <GlassCard className="flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Monitored Abuse Domains</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{intel.monitored_domains_count}</h3>
            <span className="text-[10px] text-sky-400 block mt-1">Deepfake hosts index active</span>
          </div>
          <div className="p-3 bg-sky-500/10 rounded-2xl border border-sky-400/25">
            <Globe className="w-6 h-6 text-sky-400" />
          </div>
        </GlassCard>

        <GlassCard className="flex items-center justify-between">
          <div>
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Identified Facial Leaks</span>
            <h3 className="text-3xl font-extrabold text-white mt-1">{intel.recent_leaks_count.toLocaleString()}</h3>
            <span className="text-[10px] text-rose-400 block mt-1">Romance scams catalog entries</span>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-2xl border border-rose-400/25">
            <Database className="w-6 h-6 text-rose-400" />
          </div>
        </GlassCard>
      </div>

      {/* Feed list */}
      <div className="space-y-6">
        <h4 className="text-md font-bold text-white flex items-center gap-2">
          <Activity className="w-4.5 h-4.5 text-sky-400" /> Platform Intelligence Alerts
        </h4>

        <div className="space-y-4">
          {intel.feed.map((item: any) => (
            <GlassCard key={item.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider ${getSeverityColor(item.severity)}`}>
                    {item.severity}
                  </span>
                  <span className="text-xs text-slate-500 font-mono font-bold">{item.id}</span>
                </div>
                <h5 className="text-sm font-bold text-white mt-1">{item.title}</h5>
                <p className="text-xs text-slate-400 leading-relaxed">{item.description}</p>
              </div>

              <div className="text-right text-[10px] text-slate-500 flex-shrink-0 flex items-center gap-1.5 md:block">
                <span>Updated on:</span>
                <p className="font-bold text-slate-400 md:mt-0.5">{new Date(item.timestamp).toLocaleDateString()}</p>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* System Warning notice */}
      <GlassCard glow className="bg-sky-500/5 border border-sky-400/20 p-5 flex items-start gap-4">
        <ServerCrash className="w-6 h-6 text-sky-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h5 className="font-bold text-white text-sm">Real-time Biometric Abuse Crawler online</h5>
          <p className="text-xs text-slate-400 leading-relaxed">
            Our background threat crawlers scan unindexed safety repositories, underground image exchanges, and domain registries 24/7. 
            If any uploaded face matches your protected biometric signature, the system will instantly dispatch a high-risk security alert to your profile.
          </p>
        </div>
      </GlassCard>
    </div>
  );
};
export default ThreatIntel;
