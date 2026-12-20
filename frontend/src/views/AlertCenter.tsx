import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  AlertOctagon, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  UserCheck, 
  FileDown, 
  Copy, 
  Check, 
  Eye, 
  Clock, 
  ExternalLink, 
  ShieldCheck,
  Loader,
  AlertTriangle
} from 'lucide-react';

export const AlertCenter = () => {
  const { user, apiFetch } = useAuth();
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedAlertForModal, setSelectedAlertForModal] = useState<any | null>(null);
  const [modalTab, setModalTab] = useState<'complaint' | 'takedown'>('complaint');

  const fetchAlerts = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const res = await apiFetch('/api/v1/alerts');
      if (res.ok) {
        const data = await res.json();
        setAlerts(data);
      }
    } catch (e) {
      console.error("Failed to fetch alerts", e);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    fetchAlerts(true);
    const interval = setInterval(() => fetchAlerts(false), 5000);
    return () => clearInterval(interval);
  }, [user]);

  const handleResolve = async (id: string) => {
    try {
      const res = await apiFetch(`/api/v1/alerts/${id}/resolve`, { method: 'POST' });
      if (res.ok) {
        setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'REVIEWED' } : a));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePartnerAction = async (id: string, action: 'APPROVED' | 'REJECTED' | 'HUMAN_REVIEW') => {
    try {
      const res = await apiFetch(`/api/v1/alerts/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: action } : a));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownloadPdf = async (scanId: string) => {
    if (!scanId || scanId === 'N/A') return;
    try {
      const res = await apiFetch(`/api/v1/report/download/${scanId}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Guardian_Incident_Report_${scanId.slice(0, 8)}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch (e) {
      console.error("PDF download failed", e);
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const generateComplaintText = (alert: any) => {
    return `FORMAL CYBERCRIME COMPLAINT
Date: ${new Date(alert.detection_time).toLocaleDateString()}
To: Cyber Crime Investigation Division / Law Enforcement Agency

SUBJECT: Report of Unauthorized Facial Identity Theft and AI Deepfake Manipulation

1. COMPLAINANT / VICTIM INFORMATION
- Platform Registered ID: ${user?.id}
- Verification Status: Face Registered and Verified Twin

2. INCIDENT OVERVIEW
The AI Digital Twin Guardian detection system identified a severe security violation involving the complainant's face.
- Detection Source: ${alert.detection_source}
- Threat Classification: Protected Twin Match
- Unified Risk Score: ${alert.overall_risk_score.toFixed(1)}%

3. FORENSIC EVIDENCE AND CRYPTOGRAPHIC PROOF
- Digital Evidence ID: ${alert.evidence_id}
- Face Match similarity: ${alert.face_match_confidence.toFixed(1)}%
- Deepfake Probability: ${alert.deepfake_score.toFixed(1)}%
- Face Swap Probability: ${alert.face_swap_score.toFixed(1)}%
- Morph Probability: ${alert.morph_score.toFixed(1)}%

4. PARTNER CONTEXT (IF APPLICABLE)
- Platform: ${alert.partner_platform || 'N/A (Standalone Scan)'}
- Account Username: ${alert.partner_account_id || 'N/A'}
- Device/Browser: ${alert.partner_device || 'N/A'} / ${alert.partner_browser || 'N/A'}

The complainant requests immediate action to investigate this unauthorized biometric likeness publication.

Signed electronically under seal by AI Digital Twin Guardian Vault.
Reference ID: ${alert.id}`;
  };

  const generateTakedownText = (alert: any) => {
    return `DMCA / DIGITAL RIGHTS COUNTER-MISUSE TAKEDOWN NOTICE
Date: ${new Date().toLocaleDateString()}
To: Copyright / Safety / Abuse Department (${alert.partner_platform || 'Social Media Host'})

SUBJECT: Urgent Takedown Demand: Unauthorized Use of Facial Biometrics & Deepfake

Dear Sir/Madam,

I demand the immediate removal of unauthorized media displaying my facial likeness.
- Platform ID / Incident Hash: ${alert.evidence_id}
- Detection Confidence: ${alert.face_match_confidence.toFixed(1)}% Biometric Match
- Overall AI Risk Score: ${alert.overall_risk_score.toFixed(1)}%

Our digital identity engine detected unauthorized Face-Swap/Deepfake manipulation matching the registered biometric twin. Under the Digital Millennium Copyright Act (DMCA), Right of Publicity laws, and policies regarding Non-Consensual Intimate Images (NCII), any platform distribution of this face swap without explicit consent is illegal.

Kindly remove this media immediately and suspend the offending account to prevent further harm.

Sincerely,
AI Digital Twin Guardian Security Team
Vault Reference: ${alert.id}`;
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* Upper header */}
      <div className="flex justify-between items-center select-none">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-500 animate-pulse" /> Threat Alert Center
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Real-time monitoring of registered twins across manual uploads and integrated partner publications.
          </p>
        </div>
        <div className="px-3.5 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-sky-400 animate-spin" style={{ animationDuration: '4s' }} />
          <span>Real-time stream active</span>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader className="w-8 h-8 text-sky-400 animate-spin" />
        </div>
      ) : alerts.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center">
          <ShieldCheck className="w-12 h-12 text-slate-700 mb-3" />
          <h4 className="font-bold text-white text-sm">All Systems Clear</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm leading-relaxed">
            No unauthorized biometrics swaps, deepfakes, or explicit publication requests have been flagged.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {alerts.map((a) => {
            const isEmergency = a.overall_risk_score > 90.0;
            const isUnresolved = a.status === 'UNRESOLVED';
            const isPartner = !!a.partner_platform;
            
            return (
              <div 
                key={a.id} 
                className={`p-6 rounded-2xl transition-all duration-300 relative border ${
                  isEmergency && isUnresolved
                    ? 'bg-rose-950/20 border-rose-500/50 shadow-lg shadow-rose-950/30' 
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Emergency banner */}
                {isEmergency && isUnresolved && (
                  <div className="absolute top-4 right-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 px-3 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-widest animate-pulse flex items-center gap-1.5 select-none">
                    <AlertTriangle className="w-3 h-3 text-rose-400" /> Emergency Red Alert - Critical Match
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: Metrics & Overall Verdict */}
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${
                          a.status === 'APPROVED' ? 'bg-emerald-500' :
                          a.status === 'REJECTED' ? 'bg-rose-500' :
                          a.status === 'HUMAN_REVIEW' ? 'bg-amber-500' :
                          isEmergency ? 'bg-rose-500 animate-ping' : 'bg-rose-400 animate-pulse'
                        }`} />
                        <h4 className="text-sm font-bold text-white">
                          Status: <span className="uppercase">{a.status}</span>
                        </h4>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">Ref ID: {a.id}</p>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Overall AI Risk Score:</span>
                        <span className={`font-bold ${a.overall_risk_score > 75.0 ? 'text-rose-400' : 'text-amber-400'}`}>
                          {a.overall_risk_score.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${a.overall_risk_score > 75.0 ? 'bg-rose-500' : 'bg-amber-500'}`} 
                          style={{ width: `${a.overall_risk_score}%` }} 
                        />
                      </div>
                    </div>

                    {/* Breakdown grids */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/60">
                      <div className="p-2 bg-slate-950/40 rounded-xl">
                        <p className="text-[9px] text-slate-500 uppercase tracking-wider">Twin similarity</p>
                        <p className="text-xs font-bold text-white mt-0.5">{a.face_match_confidence.toFixed(1)}%</p>
                      </div>
                      <div className="p-2 bg-slate-950/40 rounded-xl">
                        <p className="text-[9px] text-slate-500 uppercase tracking-wider">Deepfake index</p>
                        <p className="text-xs font-bold text-white mt-0.5">{a.deepfake_score.toFixed(1)}%</p>
                      </div>
                      <div className="p-2 bg-slate-950/40 rounded-xl">
                        <p className="text-[9px] text-slate-500 uppercase tracking-wider">Face swap index</p>
                        <p className="text-xs font-bold text-white mt-0.5">{a.face_swap_score.toFixed(1)}%</p>
                      </div>
                      <div className="p-2 bg-slate-950/40 rounded-xl">
                        <p className="text-[9px] text-slate-500 uppercase tracking-wider">Explicit content</p>
                        <p className="text-xs font-bold text-white mt-0.5">{a.explicit_score.toFixed(1)}%</p>
                      </div>
                    </div>
                  </div>

                  {/* Middle Column: Metadata details & Integration checks */}
                  <div className="lg:col-span-2 flex flex-col justify-between space-y-4">
                    
                    <div>
                      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Detection Context</h4>
                      
                      {isPartner ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-slate-950/50 rounded-xl border border-slate-850">
                          <div>
                            <span className="text-[9px] text-slate-500 block uppercase">Platform Name</span>
                            <span className="text-xs font-bold text-sky-400 flex items-center gap-1 mt-0.5">
                              <ExternalLink className="w-3 h-3" /> {a.partner_platform}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 block uppercase">Uploader username</span>
                            <span className="text-xs font-bold text-white mt-0.5 truncate block max-w-[120px]">{a.partner_account_id || 'N/A'}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 block uppercase">Country/Region</span>
                            <span className="text-xs font-bold text-white mt-0.5">{a.partner_country || 'N/A'}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 block uppercase">Device / Browser</span>
                            <span className="text-xs font-bold text-white mt-0.5 truncate block max-w-[120px]">
                              {a.partner_device || 'N/A'} / {a.partner_browser || 'N/A'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 block uppercase">Upload timestamp</span>
                            <span className="text-xs font-bold text-white mt-0.5">
                              {a.partner_upload_time ? new Date(a.partner_upload_time).toLocaleString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 block uppercase">Source Type</span>
                            <span className="text-xs font-bold text-indigo-400 mt-0.5">{a.detection_source}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 bg-slate-950/30 rounded-xl border border-dashed border-slate-800 text-xs text-slate-400 leading-relaxed">
                          ⚠️ Platform information is unavailable because this media was not received through an integrated partner platform.
                        </div>
                      )}
                    </div>

                    {/* Action buttons footer */}
                    <div className="flex flex-wrap justify-between items-center gap-4 pt-4 border-t border-slate-800/40">
                      
                      {/* Verification Loop Decisions */}
                      {isPartner && isUnresolved ? (
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => handlePartnerAction(a.id, 'APPROVED')}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1.5 px-3 rounded-lg text-xs flex items-center gap-1.5 transition-all"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve Upload
                          </button>
                          <button
                            onClick={() => handlePartnerAction(a.id, 'REJECTED')}
                            className="bg-rose-600 hover:bg-rose-500 text-white font-bold py-1.5 px-3 rounded-lg text-xs flex items-center gap-1.5 transition-all"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject & Block
                          </button>
                          <button
                            onClick={() => handlePartnerAction(a.id, 'HUMAN_REVIEW')}
                            className="bg-amber-600 hover:bg-amber-500 text-white font-bold py-1.5 px-3 rounded-lg text-xs flex items-center gap-1.5 transition-all"
                          >
                            <UserCheck className="w-3.5 h-3.5" /> Request Agent Review
                          </button>
                        </div>
                      ) : (
                        <div>
                          {isUnresolved ? (
                            <button
                              onClick={() => handleResolve(a.id)}
                              className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-1.5 px-3.5 rounded-lg text-xs transition-all flex items-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5" /> Mark as Reviewed
                            </button>
                          ) : (
                            <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-full flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5" /> Resolved & Documented
                            </span>
                          )}
                        </div>
                      )}

                      {/* Forensic utilities */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDownloadPdf(a.scan_id)}
                          disabled={!a.scan_id || a.scan_id === 'N/A'}
                          className="p-2 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-750 transition-all disabled:opacity-40"
                          title="Download incident report PDF"
                        >
                          <FileDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setSelectedAlertForModal(a)}
                          className="p-2 bg-slate-850 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-750 transition-all flex items-center gap-1 text-xs"
                          title="Generate legal drafts"
                        >
                          <Eye className="w-4 h-4" /> View Legal Drafts
                        </button>
                      </div>

                    </div>

                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Forensic Report drafts modal pop-up */}
      {selectedAlertForModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
            
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h4 className="font-bold text-white text-md flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-sky-400" /> Digital Twin Legal Assistant
              </h4>
              <button 
                onClick={() => setSelectedAlertForModal(null)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setModalTab('complaint')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  modalTab === 'complaint' ? 'bg-sky-500/20 text-sky-400 border border-sky-500/25' : 'text-slate-400 hover:text-white'
                }`}
              >
                Police Complaint Draft
              </button>
              <button
                onClick={() => setModalTab('takedown')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  modalTab === 'takedown' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/25' : 'text-slate-400 hover:text-white'
                }`}
              >
                DMCA Takedown Notice
              </button>
            </div>

            <div className="relative">
              <textarea
                readOnly
                value={
                  modalTab === 'complaint' 
                    ? generateComplaintText(selectedAlertForModal)
                    : generateTakedownText(selectedAlertForModal)
                }
                className="w-full bg-slate-950 border border-slate-850 rounded-xl p-4 font-mono text-[9px] text-slate-300 h-64 resize-none focus:outline-none"
              />
              <button
                onClick={() => handleCopyText(
                  modalTab === 'complaint' 
                    ? generateComplaintText(selectedAlertForModal)
                    : generateTakedownText(selectedAlertForModal),
                  selectedAlertForModal.id
                )}
                className="absolute top-3 right-3 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white py-1 px-2.5 rounded border border-slate-750 text-[10px] flex items-center gap-1.5 transition-all"
              >
                {copiedId === selectedAlertForModal.id ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copy Text
                  </>
                )}
              </button>
            </div>
            
            <div className="text-[10px] text-slate-500 leading-relaxed">
              * The drafts generated above reference the secure Evidence Vault seal ID. They can be signed and submitted to local authorities or social media abuse desks.
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
export default AlertCenter;
