import React, { useRef, useEffect, useState } from 'react';
import { Shield, Lock, Eye, Key, Activity } from 'lucide-react';


interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

export const DigitalTwinVisual = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const [scanStatus, setScanStatus] = useState('CALIBRATING SENSORS');
  const [isLocked, setIsLocked] = useState(true);

  // 3D vertices for a stylized, gender-neutral face landmark mesh
  const vertices = [
    // Forehead
    { x: -0.5, y: -0.8, z: 0.2, label: 'LOBE_FRONTAL' },
    { x: 0, y: -0.9, z: 0.35, label: 'SAGITTAL_SUT' },
    { x: 0.5, y: -0.8, z: 0.2 },
    // Eyebrows
    { x: -0.4, y: -0.5, z: 0.4 },
    { x: -0.15, y: -0.5, z: 0.45 },
    { x: 0.15, y: -0.5, z: 0.45 },
    { x: 0.4, y: -0.5, z: 0.4 },
    // Eyes
    { x: -0.3, y: -0.3, z: 0.45, marker: 'OCULAR_L' },
    { x: 0.3, y: -0.3, z: 0.45, marker: 'OCULAR_R' },
    // Nose
    { x: 0, y: -0.3, z: 0.6 },
    { x: 0, y: 0.15, z: 0.85, marker: 'NASAL_APEX' },
    { x: -0.15, y: 0.2, z: 0.65 },
    { x: 0.15, y: 0.2, z: 0.65 },
    // Cheeks
    { x: -0.6, y: 0.0, z: 0.2 },
    { x: 0.6, y: 0.0, z: 0.2 },
    { x: -0.55, y: 0.3, z: 0.25 },
    { x: 0.55, y: 0.3, z: 0.25 },
    // Mouth
    { x: -0.2, y: 0.5, z: 0.55 },
    { x: 0, y: 0.45, z: 0.65, marker: 'ORAL_COMM' },
    { x: 0.2, y: 0.5, z: 0.55 },
    { x: 0, y: 0.58, z: 0.6 },
    // Jawline
    { x: -0.45, y: 0.8, z: 0.2 },
    { x: 0, y: 0.95, z: 0.35, label: 'MENTON_BASE' },
    { x: 0.45, y: 0.8, z: 0.2 },
    { x: -0.22, y: 0.9, z: 0.3 },
    { x: 0.22, y: 0.9, z: 0.3 },
  ];

  const edges = [
    [0, 1], [1, 2],
    [0, 3], [1, 4], [1, 5], [2, 6],
    [3, 4], [5, 6],
    [3, 7], [4, 7], [5, 8], [6, 8],
    [7, 9], [8, 9],
    [9, 10], [10, 11], [10, 12],
    [7, 13], [8, 14],
    [13, 15], [14, 16],
    [11, 15], [12, 16],
    [11, 17], [12, 19],
    [17, 18], [18, 19], [17, 20], [19, 20],
    [15, 21], [16, 23],
    [21, 24], [24, 22], [22, 25], [25, 23],
    [20, 22],
  ];

  // Rotate lock status
  useEffect(() => {
    const lockTimer = setInterval(() => {
      setIsLocked(prev => !prev);
    }, 4500);
    return () => clearInterval(lockTimer);
  }, []);

  // Update status messages
  useEffect(() => {
    const statuses = [
      'SCANNING BIOMETRIC NODES...',
      'VERIFYING CRYPTO EMBEDDING...',
      'RUNNING LIVENESS EIGEN-TESTS...',
      'VOTING CONSENSUS: SECURE',
      'MONITORING HIGH-FREQUENCY FFT...',
      'DIGITAL TWIN ANCHOR ACTIVE',
    ];
    let idx = 0;
    const interval = setInterval(() => {
      idx = (idx + 1) % statuses.length;
      setScanStatus(statuses[idx]);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Canvas render logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    const handleResize = () => {
      if (!canvas || !containerRef.current) return;
      width = canvas.width = containerRef.current.clientWidth;
      height = canvas.height = containerRef.current.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    // Initialize neural particles
    const particles: Particle[] = Array.from({ length: 45 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2 + 1,
      alpha: Math.random() * 0.5 + 0.2,
    }));

    let angleY = 0;
    let angleX = 0;
    let scanY = 0;
    let scanDirection = 1;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse interpolation
      setMouse(prev => {
        const dx = prev.targetX - prev.x;
        const dy = prev.targetY - prev.y;
        return {
          ...prev,
          x: prev.x + dx * 0.08,
          y: prev.y + dy * 0.08,
        };
      });

      // Background Grid
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.03)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw and update background particles
      particles.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;

        // Boundaries check
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Mouse attraction/repulsion
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          p.x += (dx / dist) * 0.3;
          p.y += (dy / dist) * 0.3;
        }

        ctx.fillStyle = `rgba(14, 165, 233, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        // Connect nearby particles
        for (let j = index + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const distx = p.x - p2.x;
          const disty = p.y - p2.y;
          const distVal = Math.sqrt(distx * distx + disty * disty);
          if (distVal < 70) {
            ctx.strokeStyle = `rgba(14, 165, 233, ${(1 - distVal / 70) * 0.12})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });

      // Face mesh projection center
      const centerX = width / 2;
      const centerY = height / 2 - 10;
      const scaleFactor = Math.min(width, height) * 0.42;

      // Base Y-rotation + mouse Y-rotation
      angleY = (Date.now() * 0.0006) + (mouse.x - width / 2) * 0.002;
      angleX = (mouse.y - height / 2) * 0.0015;

      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);

      // Project vertices to 2D
      const projected = vertices.map(v => {
        // Rotate around Y
        const x1 = v.x * cosY - v.z * sinY;
        const z1 = v.x * sinY + v.z * cosY;

        // Rotate around X
        const y1 = v.y * cosX - z1 * sinX;
        const z2 = v.y * sinX + z1 * cosX;

        // Perspective scaling
        const dist = 2.0;
        const perspective = dist / (dist + z2);
        const screenX = centerX + x1 * perspective * scaleFactor;
        const screenY = centerY + y1 * perspective * scaleFactor;

        return {
          x: screenX,
          y: screenY,
          z: z2,
          marker: v.marker,
          label: (v as any).label,
        };
      });

      // Draw edges of face mesh
      ctx.strokeStyle = 'rgba(14, 165, 233, 0.22)';
      ctx.lineWidth = 1;
      edges.forEach(([u, v]) => {
        const p1 = projected[u];
        const p2 = projected[v];
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      });

      // Draw vertices (nodes)
      projected.forEach(p => {
        const isBack = p.z < 0;
        ctx.fillStyle = isBack ? 'rgba(20, 184, 166, 0.4)' : 'rgba(14, 165, 233, 0.85)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, isBack ? 1.5 : 3, 0, Math.PI * 2);
        ctx.fill();

        // Glow ring around nodes
        if (!isBack) {
          ctx.strokeStyle = 'rgba(14, 165, 233, 0.25)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw node markers with metadata text lines
        if (p.marker && p.z > 0.1) {
          ctx.strokeStyle = 'rgba(14, 165, 233, 0.4)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + 40, p.y - 30);
          ctx.lineTo(p.x + 90, p.y - 30);
          ctx.stroke();

          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(p.x + 40, p.y - 45, 65, 13);
          ctx.strokeStyle = 'rgba(14, 165, 233, 0.3)';
          ctx.strokeRect(p.x + 40, p.y - 45, 65, 13);

          ctx.font = '8px monospace';
          ctx.fillStyle = '#0ea5e9';
          ctx.fillText(p.marker, p.x + 44, p.y - 36);
        }
      });

      // Holographic concentric rings
      const ringCount = 3;
      for (let i = 1; i <= ringCount; i++) {
        const radiusX = scaleFactor * 0.95 * (i / ringCount);
        const radiusY = scaleFactor * 0.35 * (i / ringCount);
        const rotationAngle = (Date.now() * 0.0003 * (i % 2 === 0 ? 1 : -1));

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(rotationAngle + 0.2);
        ctx.strokeStyle = `rgba(14, 165, 233, ${0.1 / i})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Biometric scan laser line
      scanY += 1.8 * scanDirection;
      if (scanY > scaleFactor || scanY < -scaleFactor) {
        scanDirection *= -1;
      }
      const laserY = centerY + scanY;
      
      const grad = ctx.createLinearGradient(centerX - scaleFactor, laserY, centerX + scaleFactor, laserY);
      grad.addColorStop(0, 'rgba(6, 182, 212, 0)');
      grad.addColorStop(0.3, 'rgba(6, 182, 212, 0.05)');
      grad.addColorStop(0.5, 'rgba(14, 165, 233, 0.7)');
      grad.addColorStop(0.7, 'rgba(6, 182, 212, 0.05)');
      grad.addColorStop(1, 'rgba(6, 182, 212, 0)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(centerX - scaleFactor * 0.8, laserY);
      ctx.lineTo(centerX + scaleFactor * 0.8, laserY);
      ctx.stroke();

      // Laser sweep area overlay
      const gradientArea = ctx.createLinearGradient(centerX, laserY - 20 * scanDirection, centerX, laserY);
      gradientArea.addColorStop(0, 'rgba(14, 165, 233, 0)');
      gradientArea.addColorStop(1, 'rgba(14, 165, 233, 0.04)');
      ctx.fillStyle = gradientArea;
      ctx.fillRect(centerX - scaleFactor * 0.7, Math.min(laserY, laserY - 25 * scanDirection), scaleFactor * 1.4, 25);

      // Identity Verification Target ring box
      ctx.strokeStyle = 'rgba(20, 184, 166, 0.15)';
      ctx.lineWidth = 1;
      ctx.strokeRect(centerX - scaleFactor * 0.85, centerY - scaleFactor * 1.1, scaleFactor * 1.7, scaleFactor * 2.2);

      // Target bracket marks
      const bl = scaleFactor * 0.15;
      const bx = centerX - scaleFactor * 0.85;
      const by = centerY - scaleFactor * 1.1;
      const bw = scaleFactor * 1.7;
      const bh = scaleFactor * 2.2;

      ctx.strokeStyle = '#0ea5e9';
      ctx.lineWidth = 2;

      // Top-Left
      ctx.beginPath(); ctx.moveTo(bx + bl, by); ctx.lineTo(bx, by); ctx.lineTo(bx, by + bl); ctx.stroke();
      // Top-Right
      ctx.beginPath(); ctx.moveTo(bx + bw - bl, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + bl); ctx.stroke();
      // Bottom-Left
      ctx.beginPath(); ctx.moveTo(bx + bl, by + bh); ctx.lineTo(bx, by + bh); ctx.lineTo(bx, by + bh - bl); ctx.stroke();
      // Bottom-Right
      ctx.beginPath(); ctx.moveTo(bx + bw - bl, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - bl); ctx.stroke();

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [mouse]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMouse(prev => ({
      ...prev,
      targetX: e.clientX - rect.left,
      targetY: e.clientY - rect.top,
    }));
  };

  const handleMouseLeave = () => {
    if (!canvasRef.current) return;
    setMouse(prev => ({
      ...prev,
      targetX: canvasRef.current!.width / 2,
      targetY: canvasRef.current!.height / 2,
    }));
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-full aspect-square md:aspect-auto md:h-[500px] rounded-3xl border border-slate-200/60 bg-white/50 light-glass p-2 overflow-hidden flex items-center justify-center select-none"
    >
      {/* Background Soft Glow Radial Gradients */}
      <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-cyan-100/10 blur-[60px] animate-pulse pointer-events-none animate-light-glow" />
      <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-sky-100/10 blur-[60px] animate-pulse pointer-events-none animate-light-glow" style={{ animationDelay: '-3s' }} />

      {/* Main Interactive Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-10" />

      {/* Floating security icons with glass panels */}
      <div className="absolute top-6 left-6 z-25 flex items-center gap-3 p-3 bg-white/75 border border-slate-200/50 rounded-2xl shadow-sm text-slate-800 backdrop-blur-md">
        <div className="p-2 bg-sky-50 rounded-xl text-sky-500 border border-sky-100">
          <Shield className="w-4 h-4 animate-pulse" />
        </div>
        <div className="flex flex-col text-left">
          <span className="text-[10px] font-bold text-slate-950 tracking-wide uppercase">Identity Guard</span>
          <span className="text-[9px] font-medium text-slate-400 font-mono tracking-widest">{scanStatus}</span>
        </div>
      </div>

      <div className="absolute bottom-6 right-6 z-25 flex items-center gap-3 p-3 bg-white/75 border border-slate-200/50 rounded-2xl shadow-sm text-slate-800 backdrop-blur-md">
        <div className={`p-2 rounded-xl border transition-all duration-500 ${isLocked ? 'bg-indigo-50 border-indigo-100 text-indigo-500' : 'bg-teal-50 border-teal-100 text-teal-500'}`}>
          {isLocked ? <Lock className="w-4 h-4" /> : <Key className="w-4 h-4 animate-bounce" />}
        </div>
        <div className="flex flex-col text-left">
          <span className="text-[10px] font-bold text-slate-950 tracking-wide uppercase">Biometric Encryption</span>
          <span className="text-[9px] font-bold text-indigo-500 font-mono tracking-wider">AES-256 TEMPLATE SEALED</span>
        </div>
      </div>

      {/* Mini XAI Analytics panel */}
      <div className="absolute bottom-6 left-6 z-25 p-3.5 bg-white/75 border border-slate-200/50 rounded-2xl shadow-sm text-slate-800 w-[140px] flex flex-col gap-2 backdrop-blur-md">
        <div className="flex items-center gap-1.5 border-b border-slate-100 pb-1.5">
          <Activity className="w-3.5 h-3.5 text-cyan-500" />
          <span className="text-[9px] font-bold text-slate-950 uppercase tracking-wide">XAI Diagnoses</span>
        </div>
        <div className="space-y-1.5 text-left">
          <div className="flex justify-between items-center text-[8px] font-mono">
            <span className="text-slate-400">Deepfake check</span>
            <span className="text-emerald-500 font-bold">0.00%</span>
          </div>
          <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-400" style={{ width: '4%' }} />
          </div>
          <div className="flex justify-between items-center text-[8px] font-mono">
            <span className="text-slate-400">Morphing checks</span>
            <span className="text-emerald-500 font-bold">0.00%</span>
          </div>
          <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-400" style={{ width: '3%' }} />
          </div>
          <div className="flex justify-between items-center text-[8px] font-mono">
            <span className="text-slate-400">Consensus Trust</span>
            <span className="text-sky-500 font-bold">99.98%</span>
          </div>
          <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-sky-400" style={{ width: '99.98%' }} />
          </div>
        </div>
      </div>

      {/* Floating Center Overlay for digital shield & lock simulation */}
      <div className="absolute top-1/4 right-6 z-25 flex flex-col items-center gap-3 p-3 bg-white/75 border border-slate-200/50 rounded-2xl shadow-sm text-slate-800 backdrop-blur-md">
        <div className="p-2 bg-cyan-50 border border-cyan-100 rounded-xl text-cyan-500">
          <Eye className="w-4 h-4 animate-pulse" />
        </div>
        <div className="flex flex-col text-left">
          <span className="text-[10px] font-bold text-slate-950 tracking-wide uppercase">Liveness Engine</span>
          <span className="text-[8px] font-mono text-emerald-500 font-bold">ACTIVE: 100% REAL</span>
        </div>
      </div>
    </div>
  );
};
