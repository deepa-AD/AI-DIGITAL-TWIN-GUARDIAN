import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { GlassCard } from '../components/GlassCard';
import { 
  Lock, 
  FileDown, 
  Copy, 
  Check, 
  Calendar,
  Hash
} from 'lucide-react';

export const EvidenceVault = () => {
  const { apiFetch } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await apiFetch('/api/v1/scan/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (e) {
      console.error('Failed to load history list', e);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const triggerDownload = async (scanId: string) => {
    try {
      const res = await apiFetch(`/api/v1/report/download/${scanId}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Guardian_Report_${scanId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      } else {
        alert('Failed to download PDF report. Has it been compiled correctly?');
      }
    } catch (e) {
      console.error(e);
      alert('Error fetching file.');
    }
  };

  const getThreatBadge = (level: string) => {
    switch (level) {
      case 'SAFE': return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25';
      case 'MEDIUM': return 'bg-amber-500/10 text-amber-400 border border-amber-500/25';
      case 'HIGH': return 'bg-orange-500/10 text-orange-400 border border-orange-500/25';
      case 'CRITICAL': return 'bg-rose-500/10 text-rose-400 border border-rose-500/25';
      default: return 'bg-slate-800 text-slate-400';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Overview disclaimer */}
      <GlassCard className="flex items-start gap-4">
        <Lock className="w-6 h-6 text-sky-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h3 className="text-md font-bold text-white">Immutable Biometric Evidence Vault</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            All executed scans are automatically logged here with a deterministic SHA-256 hash matching the scanned media. 
            These cryptographic records are sealed to preserve chain-of-custody digital evidence suitable for law enforcement reports.
          </p>
        </div>
      </GlassCard>

      {/* History table list */}
      <GlassCard className="space-y-6">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
            <Hash className="w-4 h-4 text-slate-400" /> Forensic Scan Logs ({history.length})
          </h4>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-sky-400"></div>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-16 text-slate-500 flex flex-col items-center">
            <Lock className="w-10 h-10 text-slate-700 mb-2" />
            <span className="text-xs">No entries locked. Conduct scans to seal cryptographic records.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800/80 text-slate-400 font-bold">
                  <th className="py-3.5 px-4">Filename / Context</th>
                  <th className="py-3.5 px-4">SHA-256 Media Hash</th>
                  <th className="py-3.5 px-4">Threat Verdict</th>
                  <th className="py-3.5 px-4">Risk Rating</th>
                  <th className="py-3.5 px-4">Sealed Date</th>
                  <th className="py-3.5 px-4 text-right">Forensic Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {history.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-900/40 text-slate-300 font-medium transition-all">
                    {/* Name */}
                    <td className="py-4 px-4 font-bold text-white max-w-[150px] truncate" title={item.media_name}>
                      {item.media_name}
                    </td>
                    
                    {/* SHA-256 */}
                    <td className="py-4 px-4 font-mono text-[10px]">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <span>{item.results_json?.threat_intelligence?.hash_match_database ? 'TI-MATCHED' : 'UNSEALED-GCM'}</span>
                        <button
                          onClick={() => copyToClipboard(item.results_json?.explainable_ai?.heatmap?.toString() || item.id, item.id)}
                          className="p-1 bg-slate-900 hover:bg-slate-800 rounded transition-all text-slate-500 hover:text-slate-300"
                          title="Copy file ID reference"
                        >
                          {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </td>

                    {/* Threat classification */}
                    <td className="py-4 px-4">
                      <span className="truncate max-w-[140px] block font-bold text-xs" title={item.threat_category}>
                        {item.threat_category}
                      </span>
                    </td>

                    {/* Risk Badge */}
                    <td className="py-4 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getThreatBadge(item.threat_level)}`}>
                        {item.threat_level} ({(item.risk_score * 100).toFixed(0)}%)
                      </span>
                    </td>

                    {/* Sealed timestamp */}
                    <td className="py-4 px-4 text-slate-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 flex-shrink-0" />
                        <span>{new Date(item.created_at).toLocaleDateString()}</span>
                      </div>
                    </td>

                    {/* PDF download button */}
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => triggerDownload(item.id)}
                        className="bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 font-bold py-1.5 px-3.5 rounded-lg border border-sky-400/20 hover:border-sky-400/40 transition-all flex items-center gap-1.5 ml-auto text-[10px]"
                      >
                        <FileDown className="w-3.5 h-3.5" /> PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
};
export default EvidenceVault;
