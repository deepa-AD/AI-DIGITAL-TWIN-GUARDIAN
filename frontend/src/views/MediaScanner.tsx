import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { GlassCard } from '../components/GlassCard';
import { 
  Camera, 
  Upload, 
  Cpu, 
  Loader,
  Search,
  Activity,
  Globe,
  RefreshCw
} from 'lucide-react';

export const MediaScanner = () => {
  const { apiFetch } = useAuth();
  
  // Media states
  const [file, setFile] = useState<File | null>(null);
  const [sourceDomain, setSourceDomain] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const [scanStep, setScanStep] = useState(0);
  const stepsList = [
    "Scanning Image...",
    "Detecting Face...",
    "Comparing Registered Identity...",
    "Running Deepfake Detection...",
    "Running Morph Detection...",
    "Running Manipulation Analysis...",
    "Checking Explicit Content...",
    "Calculating Risk...",
    "Preparing Explainable AI...",
    "Generating Report...",
    "Completed."
  ];

  useEffect(() => {
    let timer: any;
    if (scanning) {
      setScanStep(0);
      timer = setInterval(() => {
        setScanStep((prev) => (prev < stepsList.length - 1 ? prev + 1 : prev));
      }, 300);
    }
    return () => clearInterval(timer);
  }, [scanning]);

  // Live Cam Scan state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setIsCameraActive(true);
    setStatusMsg(null);
    setScanResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Failed to access camera stream.' });
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const captureAndScan = async () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        canvas.toBlob(async (blob) => {
          if (blob) {
            const capturedFile = new File([blob], `scan-capture-${Date.now()}.png`, { type: 'image/png' });
            setFile(capturedFile);
            stopCamera();
            await executeScan(capturedFile);
          }
        }, 'image/png');
      }
    }
  };

  const executeScan = async (fileToScan: File) => {
    setScanning(true);
    setScanResult(null);
    setStatusMsg(null);

    const formData = new FormData();
    formData.append('file', fileToScan);
    if (sourceDomain.trim()) {
      formData.append('source_domain', sourceDomain);
    }

    try {
      const res = await apiFetch('/api/v1/scan/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const result = await res.json();
        setScanResult(result);
        setStatusMsg({ type: 'success', text: 'Scan assessment complete. Diagnostics compiled below.' });
      } else {
        const err = await res.json();
        setStatusMsg({ type: 'error', text: err.detail || 'Scan processing failed.' });
      }
    } catch (e) {
      setStatusMsg({ type: 'error', text: 'Scanner connection failed.' });
    } finally {
      setScanning(false);
    }
  };

  const handleFileScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setStatusMsg({ type: 'error', text: 'Please upload a file or record a camera stream.' });
      return;
    }
    await executeScan(file);
  };

  const handleReset = () => {
    setFile(null);
    setScanResult(null);
    setStatusMsg(null);
    setSourceDomain('');
  };

  // Threat level colors
  const getThreatColor = (level: string) => {
    switch (level) {
      case 'SAFE': return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10';
      case 'LOW': return 'text-teal-400 border-teal-500/20 bg-teal-500/10';
      case 'MEDIUM': return 'text-amber-400 border-amber-500/20 bg-amber-500/10';
      case 'HIGH': return 'text-orange-400 border-orange-500/20 bg-orange-500/10';
      case 'CRITICAL': return 'text-rose-400 border-rose-500/20 bg-rose-500/10';
      default: return 'text-slate-400 border-slate-700 bg-slate-800';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Search and upload settings card */}
      {!scanResult && !scanning && (
        <GlassCard className="max-w-2xl mx-auto space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Search className="w-5 h-5 text-sky-400" /> Digital Likeness & Deepfake Analyzer
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Select files (JPG, PNG, MP4) or fire up your live camera to analyze media against registered profiles and look for AI generation traces.
            </p>
          </div>

          {statusMsg && (
            <div className={`p-4 rounded-xl text-xs font-semibold border ${
              statusMsg.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
            }`}>
              {statusMsg.text}
            </div>
          )}

          <form onSubmit={handleFileScan} className="space-y-6">
            {/* Input Context domain */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-slate-400" /> Media Source Domain (Optional)
              </label>
              <input
                type="text"
                value={sourceDomain}
                onChange={(e) => setSourceDomain(e.target.value)}
                placeholder="e.g. twitter.com or facebook.com"
                className="w-full bg-slate-900/60 border border-slate-800 rounded-xl py-3 px-4 text-sm text-slate-200 focus:outline-none focus:border-sky-500/80 transition-all placeholder:text-slate-600"
              />
            </div>

            {/* Input Source select */}
            {isCameraActive ? (
              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-black aspect-video flex items-center justify-center">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  {/* Laser effect overlay */}
                  <div className="absolute left-0 w-full h-[2px] bg-sky-400/80 shadow-md shadow-sky-500 scanner-laser"></div>
                  <div className="absolute top-4 left-4 p-2 bg-sky-500/20 border border-sky-400/40 rounded-lg text-[10px] text-sky-400 font-bold uppercase tracking-wider animate-pulse">
                    Live Stream Scanner Mode
                  </div>
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={captureAndScan}
                    className="flex-1 bg-sky-500 hover:bg-sky-400 text-white font-bold py-2.5 rounded-xl transition-all"
                  >
                    Analyze Snap Frame
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2.5 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={startCamera}
                    className="flex-1 bg-slate-900/60 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2.5 transition-all text-xs"
                  >
                    <Camera className="w-4 h-4 text-sky-400" /> Camera Capture Scan
                  </button>
                  <label className="flex-1 bg-slate-900/60 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2.5 cursor-pointer transition-all text-xs">
                    <Upload className="w-4 h-4 text-indigo-400" /> Select Media File
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setFile(e.target.files[0]);
                          setStatusMsg({ type: 'success', text: `Selected file: ${e.target.files[0].name}` });
                        }
                      }}
                    />
                  </label>
                </div>
                
                {file && (
                  <div className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-bold max-w-[250px] truncate">{file.name}</span>
                    <button type="button" onClick={() => setFile(null)} className="text-rose-400 hover:text-rose-300 font-semibold">Remove</button>
                  </div>
                )}
              </div>
            )}

            {/* Canvas fallback */}
            <canvas ref={canvasRef} className="hidden" />

            <button
              type="submit"
              disabled={scanning || isCameraActive || !file}
              className="w-full bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all hover:shadow-lg hover:shadow-sky-500/20 disabled:opacity-50"
            >
              Start Security Scan Assessment
            </button>
          </form>
        </GlassCard>
      )}

      {/* Scanning loading card */}
      {scanning && (
        <GlassCard className="max-w-md mx-auto p-12 text-center space-y-6 relative overflow-hidden">
          <div className="absolute left-0 w-full h-[3px] bg-sky-500 shadow-lg scanner-laser"></div>
          <div className="relative">
            <Loader className="w-12 h-12 text-sky-400 animate-spin mx-auto" />
            <Cpu className="w-6 h-6 text-indigo-400 absolute top-3 left-[calc(50%-12px)]" />
          </div>
          <div className="space-y-3">
            <h4 className="text-lg font-bold text-white">Running Biometric Scan Check</h4>
            <div className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl">
              <span className="text-xs text-sky-400 font-mono font-bold animate-pulse">{stepsList[scanStep]}</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed max-w-sm mx-auto">
              Decrypting face twin embeddings, checking visual compression rates, measuring boundary artifacts, and matching domain indices...
            </p>
          </div>
        </GlassCard>
      )}

      {/* Result view columns */}
      {scanResult && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Diagnostic Breakdown */}
          <div className="lg:col-span-2 space-y-6">
            <GlassCard className="space-y-6">
              {/* Verdict header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-5">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Scan Verdict</span>
                  <h4 className="text-xl font-extrabold text-white mt-1">{scanResult.threat_category}</h4>
                </div>
                <div className={`px-4 py-2 border rounded-xl font-extrabold text-sm uppercase tracking-wide ${getThreatColor(scanResult.threat_level)}`}>
                  {scanResult.threat_level} VERDICT
                </div>
              </div>

              {/* Progress Slider breakdowns */}
              <div className="space-y-4">
                <h5 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-sky-400" /> Consolidated Biometric Threat Indicators
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium">
                  {/* Face Twin Similarity */}
                  <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex justify-between font-bold text-slate-300">
                      <span>Face Match Similarity</span>
                      <span className="text-sky-400">
                        {scanResult.results_json.face_match.match_percentage < 0 
                          ? "Not Applicable" 
                          : `${scanResult.results_json.face_match.match_percentage.toFixed(1)}%`}
                      </span>
                    </div>
                    <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-sky-400 h-full" 
                        style={{ 
                          width: `${scanResult.results_json.face_match.match_percentage < 0 ? 0 : scanResult.results_json.face_match.match_percentage}%` 
                        }}
                      ></div>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Match percentage against registered twin: <b>{scanResult.results_json.face_match.match_percentage < 0 ? "Not Applicable" : (scanResult.results_json.face_match.matched_twin_label || 'None')}</b>
                    </p>
                  </div>

                  {/* Deepfake Score */}
                  <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex justify-between font-bold text-slate-300">
                      <span>Deepfake Score</span>
                      <span className="text-indigo-400">{scanResult.results_json.detectors_breakdown.deepfake.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-400 h-full" style={{ width: `${scanResult.results_json.detectors_breakdown.deepfake}%` }}></div>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">GAN generator neural boundary matching score.</p>
                  </div>

                  {/* Face Swap Score */}
                  <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex justify-between font-bold text-slate-300">
                      <span>Face Swap Score</span>
                      <span className="text-amber-400">{scanResult.results_json.detectors_breakdown.face_swap.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden">
                      <div className="bg-amber-400 h-full" style={{ width: `${scanResult.results_json.detectors_breakdown.face_swap}%` }}></div>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Visual boundary artifacts and resolution mismatch index.</p>
                  </div>

                  {/* Morph Score */}
                  <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex justify-between font-bold text-slate-300">
                      <span>Morphing Score</span>
                      <span className="text-purple-400">{scanResult.results_json.detectors_breakdown.morph.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden">
                      <div className="bg-purple-400 h-full" style={{ width: `${scanResult.results_json.detectors_breakdown.morph}%` }}></div>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Double edge blending and pixel transitioning anomaly rating.</p>
                  </div>

                  {/* Manipulation ELA Score */}
                  <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex justify-between font-bold text-slate-300">
                      <span>Image Manipulation Score</span>
                      <span className="text-teal-400">{scanResult.results_json.detectors_breakdown.manipulation.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden">
                      <div className="bg-teal-400 h-full" style={{ width: `${scanResult.results_json.detectors_breakdown.manipulation}%` }}></div>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Error Level Analysis compression variance verification.</p>
                  </div>

                  {/* Explicit/NSFW Score */}
                  <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex justify-between font-bold text-slate-300">
                      <span>Explicit Content (NCII)</span>
                      <span className="text-rose-400">{scanResult.results_json.detectors_breakdown.nsfw_explicit.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden">
                      <div className="bg-rose-400 h-full" style={{ width: `${scanResult.results_json.detectors_breakdown.nsfw_explicit}%` }}></div>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Body exposure classification index safety check.</p>
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Explainable AI logs */}
            <GlassCard className="space-y-4">
              <h5 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-indigo-400" /> Explainable AI diagnostics & flags
              </h5>
              <div className="p-4 bg-slate-900/40 rounded-xl border border-slate-800/80 text-xs leading-relaxed text-slate-300 whitespace-pre-wrap">
                <b>Verifying Mitigation:</b> {scanResult.explanation}
              </div>
              <ul className="space-y-2.5">
                {scanResult.results_json.explainable_ai.anomalies.map((anom: string, idx: number) => (
                  <li key={idx} className="text-xs text-slate-400 flex items-start gap-2">
                    <span className="w-1.5 h-1.5 bg-sky-400 rounded-full flex-shrink-0 mt-1.5"></span>
                    <span>{anom}</span>
                  </li>
                ))}
              </ul>
            </GlassCard>
          </div>

          {/* Professional AI Analysis Panel */}
          <div className="space-y-6">
            <GlassCard className="space-y-6 flex flex-col justify-between h-full">
              <div className="space-y-6">
                <div>
                  <h5 className="text-md font-bold text-white flex items-center gap-2">
                    <Cpu className="w-4.5 h-4.5 text-sky-400" /> Professional AI Analysis Panel
                  </h5>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Granular biometric indicators, template comparison distributions, pixel quality metrics, and decision timeline records.
                  </p>
                </div>

                {/* Identity status & match confidence circular gauge */}
                {(() => {
                  const matchPct = scanResult.results_json.face_match.match_percentage !== undefined ? scanResult.results_json.face_match.match_percentage : -1.0;
                  const matchRadius = 30;
                  const matchCircumference = 2 * Math.PI * matchRadius;
                  const matchOffset = matchCircumference - (Math.min(100, Math.max(0, matchPct < 0 ? 0 : matchPct)) / 100) * matchCircumference;
                  return (
                    <div className="flex items-center gap-4 p-4 bg-slate-950/40 rounded-xl border border-slate-850">
                      <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            stroke="rgba(255,255,255,0.03)"
                            fill="transparent"
                            strokeWidth="5"
                            r={matchRadius}
                            cx="40"
                            cy="40"
                          />
                          <circle
                            stroke={matchPct < 0 ? '#fb7185' : matchPct >= 96 ? '#10b981' : matchPct >= 80 ? '#fbbf24' : '#fb7185'}
                            fill="transparent"
                            strokeWidth="5"
                            strokeDasharray={matchCircumference}
                            strokeDashoffset={matchOffset}
                            strokeLinecap="round"
                            r={matchRadius}
                            cx="40"
                            cy="40"
                            className="transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <div className="absolute text-center">
                          <span className="text-[11px] font-extrabold text-white block">
                            {matchPct < 0 ? "N/A" : `${matchPct.toFixed(0)}%`}
                          </span>
                          <span className="text-[7px] text-slate-500 uppercase font-semibold">Match</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block">Identity status</span>
                        <h5 className="font-extrabold text-white text-xs mt-0.5">
                          {matchPct < 0 ? "Not Applicable" : (scanResult.results_json.face_match.decision || 'No Match')}
                        </h5>
                        <p className="text-[9px] text-slate-400">
                          Matched: <b>{matchPct < 0 ? "Not Applicable" : (scanResult.results_json.face_match.matched_twin_label || 'None')}</b>
                        </p>
                        {matchPct >= 0 && scanResult.results_json.face_match.uncertainty !== undefined && (
                          <p className="text-[8px] text-slate-550">
                            Uncertainty: ±{(scanResult.results_json.face_match.uncertainty * 100).toFixed(1)}% | CI: [{(scanResult.results_json.face_match.ci_lower * 100).toFixed(0)}% - {(scanResult.results_json.face_match.ci_upper * 100).toFixed(0)}%]
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {/* Pixel Quality telemetry details */}
                <div className="space-y-3">
                  <h6 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Quality & Camera telemetry</h6>
                  
                  <div className="grid grid-cols-2 gap-3 text-[10px]">
                    <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-500 block">Lighting Quality</span>
                      <span className="font-bold text-slate-200 mt-0.5 block">{scanResult.results_json.face_match.lighting_quality || 'Optimal'}</span>
                    </div>
                    <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-500 block">Pose Quality</span>
                      <span className="font-bold text-slate-200 mt-0.5 block">{scanResult.results_json.face_match.pose_quality || 'Frontal'}</span>
                    </div>
                    <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-500 block">Occlusion Status</span>
                      <span className="font-bold text-slate-200 mt-0.5 block">{scanResult.results_json.face_match.occlusion_status || 'No Occlusion'}</span>
                    </div>
                    <div className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-500 block">System Confidence</span>
                      <span className="font-bold text-slate-200 mt-0.5 block">{(scanResult.confidence * 100).toFixed(1)}%</span>
                    </div>
                  </div>

                  {/* Quality Sliders */}
                  <div className="space-y-2.5 pt-1">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-400">
                        <span>Image Resolution/Sharpness Quality</span>
                        <span>{scanResult.results_json.face_match.image_quality?.toFixed(1) || '0.0'}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-sky-400 h-full" style={{ width: `${scanResult.results_json.face_match.image_quality || 0}%` }}></div>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-400">
                        <span>Biometric Face Scan Quality</span>
                        <span>{scanResult.results_json.face_match.face_quality?.toFixed(1) || '0.0'}%</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-teal-400 h-full" style={{ width: `${scanResult.results_json.face_match.face_quality || 0}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Decision Timeline */}
                <div className="space-y-3 pt-2">
                  <h6 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider">Decision Audit Timeline</h6>
                  <div className="relative border-l border-slate-850 pl-4 space-y-4 text-[10px]">
                    <div className="relative">
                      <span className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-slate-950"></span>
                      <span className="font-bold text-white block">1. File Integrity Verification</span>
                      <span className="text-slate-500">SHA256 signature checked. Secure storage sealed.</span>
                    </div>
                    <div className="relative">
                      <span className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-slate-950"></span>
                      <span className="font-bold text-white block">2. Facial Landmark Alignment</span>
                      <span className="text-slate-500">Eyes, nose, and mouth contours isolated successfully.</span>
                    </div>
                    <div className="relative">
                      <span className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-slate-950"></span>
                      <span className="font-bold text-white block">3. Biometric Cosine Comparison</span>
                      <span className="text-slate-500">Matched against {scanResult.results_json.face_match.matched_twin_label ? 'enrolled viewpoints template' : 'empty profiles list'}.</span>
                    </div>
                    <div className="relative">
                      <span className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-slate-950"></span>
                      <span className="font-bold text-white block">4. Multi-model Liveness Audit</span>
                      <span className="text-slate-500">Frequency boundaries & blending edges checked for fake patterns.</span>
                    </div>
                    <div className="relative">
                      <span className="absolute -left-[21px] top-0.5 w-2 h-2 rounded-full bg-indigo-500 border border-slate-950 animate-pulse"></span>
                      <span className="font-bold text-white block">5. Final Fusion Risk Engine Verdict</span>
                      <span className="text-indigo-400 font-bold uppercase">{scanResult.threat_level}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-900">
                <button
                  onClick={handleReset}
                  className="w-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-white font-bold py-3 rounded-xl transition-all text-xs flex items-center justify-center gap-2"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Analyze Another Media
                </button>
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
};
export default MediaScanner;
