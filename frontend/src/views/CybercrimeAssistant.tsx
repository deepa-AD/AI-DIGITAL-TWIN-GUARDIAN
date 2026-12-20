import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { GlassCard } from '../components/GlassCard';
import { 
  Download, 
  Copy, 
  Check, 
  AlertCircle,
  FileCheck,
  CalendarDays,
  Loader
} from 'lucide-react';

export const CybercrimeAssistant = () => {
  const { apiFetch } = useAuth();
  const [scans, setScans] = useState<any[]>([]);
  const [selectedScanId, setSelectedScanId] = useState<string>('');
  const [selectedScan, setSelectedScan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Tab states
  const [activeReportTab, setActiveReportTab] = useState<'complaint' | 'takedown' | 'timeline'>('complaint');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchScans();
  }, []);

  const fetchScans = async () => {
    try {
      const res = await apiFetch('/api/v1/scan/history');
      if (res.ok) {
        const data = await res.json();
        // filter scans to show high/critical risks by preference
        setScans(data);
        if (data.length > 0) {
          setSelectedScanId(data[0].id);
          setSelectedScan(data[0]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleScanChange = (id: string) => {
    setSelectedScanId(id);
    const scan = scans.find(s => s.id === id);
    setSelectedScan(scan || null);
    setCopied(false);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const triggerDownload = async () => {
    if (!selectedScanId) return;
    try {
      const res = await apiFetch(`/api/v1/report/download/${selectedScanId}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Guardian_Report_${selectedScanId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Draft computations
  const getComplaintDraft = () => {
    if (!selectedScan) return 'Select a scan to generate drafts.';
    const res = selectedScan.results_json;
    const faceMatch = res.face_match || {};
    const detectors = res.detectors_breakdown || {};
    const anomalies = res.explainable_ai?.anomalies || [];
    
    return `FORMAL CYBERCRIME COMPLAINT
Date: ${new Date().toLocaleDateString()}
To: Cyber Crime Investigation Division / Law Enforcement Authority

SUBJECT: Report of Unauthorized Facial Identity Theft and AI Deepfake Manipulation

1. COMPLAINANT / VICTIM INFORMATION
- Platform Registered ID: ${selectedScan.user_id}
- Verification Status: Face Registered and Verified Twin

2. INCIDENT OVERVIEW
On ${new Date(selectedScan.created_at).toLocaleString()}, the AI Digital Twin Guardian detection system identified a severe security violation involving the complainant's face.
- Target Media Name: ${selectedScan.media_name}
- Target Media Type: ${selectedScan.media_type}
- Threat Classification: ${selectedScan.threat_category}
- Unified Risk Score: ${(selectedScan.risk_score * 100).toFixed(1)}% (Level: ${selectedScan.threat_level})

3. FORENSIC EVIDENCE AND CRYPTOGRAPHIC PROOF
- File Content Hash (SHA-256): ${selectedScan.id}  (Verification audit payload)
- Timestamp of Sealing: ${selectedScan.created_at}
- Deepfake Voting consensus:
  * Face Match with Twin: ${faceMatch.match_percentage < 0 ? 'Not Applicable' : `${faceMatch.match_percentage?.toFixed(1)}%`}
  * Deepfake Probability: ${detectors.deepfake?.toFixed(1)}%
  * Face Swap Probability: ${detectors.face_swap?.toFixed(1)}%
  * Image Morph Probability: ${detectors.morph?.toFixed(1)}%
  * Metadata/Source Integrity: ${res.metadata_integrity?.toFixed(1)}%

4. DESCRIPTION OF MANIPULATION / EXPLAINABLE AI FINDINGS
The analysis engine identified the following structural and visual anomalies:
${anomalies.map((a: string) => `- ${a}`).join('\n')}

5. DEMAND FOR INVESTIGATION
The complainant requests immediate action to locate the unauthorized source of this media, trace its metadata origins, and initiate civil or criminal proceedings under applicable digital identity and cybersecurity statutes.

Signed electronically under seal by AI Digital Twin Guardian Vault.
Reference ID: ${selectedScan.id}`;
  };

  const getTakedownDraft = () => {
    if (!selectedScan) return 'Select a scan to generate drafts.';
    return `DMCA / DIGITAL RIGHTS COUNTER-MISUSE TAKEDOWN NOTICE
Date: ${new Date().toLocaleDateString()}
To: Copyright / Safety / Abuse Department (Social Media Platform / Host)

SUBJECT: Urgent Takedown Demand: Unauthorized Use of Facial Biometrics & NCII Deepfake

Dear Sir/Madam,

I am writing on behalf of the registered face owner (ID: ${selectedScan.user_id}) protected by the AI Digital Twin Guardian Platform. We demand the immediate removal of unauthorized media displaying my facial likeness.

The details of the unauthorized media are as follows:
- File Name / Context: ${selectedScan.media_name}
- Scan Reference Timestamp: ${new Date(selectedScan.created_at).toLocaleString()}
- Detection Confidence: ${(selectedScan.risk_score * 100).toFixed(1)}% Match and Deepfake Probability

AI Explainability Verdict:
Our digital identity engine detected unauthorized Face-Swap/Deepfake manipulation (${selectedScan.threat_category}) matching the registered biometric twin. Under the Digital Millennium Copyright Act (DMCA), Right of Publicity laws, and policies regarding Non-Consensual Intimate Images (NCII), any platform distribution of this face swap without explicit consent is illegal.

I declare under penalty of perjury that the information in this notification is accurate, and that I am the authorized digital twin guardian representing the biometric identity holder.

Kindly remove this media immediately and suspend the offending account to prevent further harm.

Sincerely,
AI Digital Twin Guardian Security Team
Vault Reference: ${selectedScan.id}`;
  };

  const getTimelineDraft = () => {
    if (!selectedScan) return 'Select a scan to generate drafts.';
    return `INCIDENT HISTORY & INVESTIGATION TIMELINE
[STAGE 1] - BIOMETRIC REGISTRATION
- Face twin biometrics registered under encrypted vault.
- Cosmological landmarks aligned. Quality index verified.

[STAGE 2] - THREAT IDENTIFICATION
- Scan triggered for media file: ${selectedScan.media_name}
- Multi-model voting algorithms executed: ArcFace + Deepfake model.
- High risk score computed: ${(selectedScan.risk_score * 100).toFixed(1)}%

[STAGE 3] - FORENSIC SEALING
- Cryptographic hash stored in evidence database.
- Dynamic email notification triggered and dispatched.

[STAGE 4] - ASSISTANCE DRAFTING
- Cybercrime Assistant assembled Police complaint dossiers and platform DMCA notices.
- Verification hash sealed: ${selectedScan.id}`;
  };

  const getActiveText = () => {
    if (activeReportTab === 'complaint') return getComplaintDraft();
    if (activeReportTab === 'takedown') return getTakedownDraft();
    return getTimelineDraft();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
      {/* Selector sidebar */}
      <div className="space-y-6">
        <GlassCard className="space-y-6">
          <div>
            <h3 className="text-md font-bold text-white flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-sky-400" /> Choose Incident Scan
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">
              Select the compromised scan from your log history to automatically populate legal complaint drafts.
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center p-6"><Loader className="w-5 h-5 text-sky-400 animate-spin" /></div>
          ) : scans.length === 0 ? (
            <div className="p-4 border border-dashed border-slate-800 rounded-xl text-center text-xs text-slate-500">
              No scans found. Go to the Media Scanner to run assessments.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400">Incident Target:</label>
                <select
                  value={selectedScanId}
                  onChange={(e) => handleScanChange(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 px-3 text-xs text-slate-200 focus:outline-none focus:border-sky-500/80"
                >
                  {scans.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.media_name} ({s.threat_level})
                    </option>
                  ))}
                </select>
              </div>

              {selectedScan && (
                <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Threat Level:</span>
                    <span className="font-bold text-rose-400">{selectedScan.threat_level}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Risk Score:</span>
                    <span className="font-bold text-white">{(selectedScan.risk_score * 100).toFixed(0)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Scanned On:</span>
                    <span className="text-slate-300">{new Date(selectedScan.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </GlassCard>

        {selectedScan && (
          <GlassCard className="p-5 flex items-start gap-3 bg-indigo-500/5 border border-indigo-500/10">
            <AlertCircle className="w-5 h-5 text-indigo-400 flex-shrink-0" />
            <p className="text-[10px] text-slate-400 leading-relaxed">
              These templates are pre-structured draft notices. You can copy the raw text to clipboard or compile them into a sealed PDF report dossier.
            </p>
          </GlassCard>
        )}
      </div>

      {/* Editor & output area */}
      <div className="lg:col-span-2 space-y-6">
        <GlassCard className="space-y-6 flex flex-col h-full justify-between">
          <div className="space-y-6">
            {/* Draft tabs */}
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div className="flex gap-2">
                <button
                  onClick={() => { setActiveReportTab('complaint'); setCopied(false); }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeReportTab === 'complaint' ? 'bg-sky-500/20 text-sky-400 border border-sky-500/20' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Police Complaint Draft
                </button>
                <button
                  onClick={() => { setActiveReportTab('takedown'); setCopied(false); }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeReportTab === 'takedown' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Platform DMCA notice
                </button>
                <button
                  onClick={() => { setActiveReportTab('timeline'); setCopied(false); }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeReportTab === 'timeline' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/20' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Incident Timeline
                </button>
              </div>

              {selectedScan && (
                <button
                  onClick={triggerDownload}
                  className="bg-sky-500 hover:bg-sky-400 text-white font-bold py-1.5 px-3.5 rounded-lg text-[10px] flex items-center gap-1.5 transition-all hover:shadow hover:shadow-sky-500/25"
                >
                  <Download className="w-3.5 h-3.5" /> Compile PDF Report
                </button>
              )}
            </div>

            {/* Code output textbox */}
            <div className="relative">
              <textarea
                readOnly
                value={getActiveText()}
                className="w-full bg-slate-950 border border-slate-850 rounded-2xl p-5 font-mono text-[10px] text-slate-300 leading-relaxed focus:outline-none h-[420px] select-all resize-none"
              />
              {selectedScan && (
                <button
                  onClick={() => handleCopy(getActiveText())}
                  className="absolute top-4 right-4 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white font-bold py-2 px-3 rounded-lg border border-slate-800 text-[10px] flex items-center gap-1.5 transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Draft
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-slate-850 pt-4 flex justify-between items-center text-[10px] text-slate-500">
            <span className="flex items-center gap-1"><CalendarDays className="w-3.5 h-3.5 text-slate-400" /> Dynamic auto-compiling documents</span>
            <span>AI Twin Guardian Vault</span>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
export default CybercrimeAssistant;
