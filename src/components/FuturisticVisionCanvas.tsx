import React, { useState, useEffect, useRef } from 'react';
import { Eye, ShieldAlert, Sparkles, Layers, Volume2, VolumeX, Cpu, Radio, Zap, Scan } from 'lucide-react';

interface FuturisticVisionCanvasProps {
  imageBase64: string | null;
  ocrText?: string;
  isScanning?: boolean;
  verdict?: 'PHISHING' | 'FRAUD' | 'SPAM' | 'AUTHENTIC' | 'SUSPICIOUS';
  confidence?: number;
}

export const FuturisticVisionCanvas: React.FC<FuturisticVisionCanvasProps> = ({
  imageBase64,
  ocrText,
  isScanning = false,
  verdict,
  confidence = 92,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // States
  const [activeLayer, setActiveLayer] = useState<'rgb' | 'heatmap' | 'edges' | 'matrix'>('heatmap');
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [scanProgress, setScanProgress] = useState(0);

  // Sound synthesis helper using Web Audio API
  const playCyberSound = (type: 'scan' | 'alert' | 'success' | 'click') => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;

      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'scan') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.linearRampToValueAtTime(1200, now + 0.3);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === 'alert') {
        osc.type = 'square';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(440, now + 0.1);
        osc.frequency.setValueAtTime(880, now + 0.2);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      }
    } catch (e) {
      // Audio fallback
    }
  };

  // Play Speech AI Voice Alert
  const playVoiceAlert = (text: string) => {
    if (!soundEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 0.95;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      // Speech fallback
    }
  };

  // 3D Parallax Tilt Effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setRotation({
      x: (-y / rect.height) * 15,
      y: (x / rect.width) * 15,
    });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
  };

  // Canvas Motion Renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let scanY = 0;
    let scanDirection = 1;
    let pulseTime = 0;

    const img = new Image();
    let imgLoaded = false;

    if (imageBase64) {
      img.src = imageBase64;
      img.onload = () => {
        imgLoaded = true;
      };
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pulseTime += 0.04;

      // 1. Draw Base Bright Background
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Draw Futuristic Gridlines
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.8)';
      ctx.lineWidth = 1;
      const gridSize = 25;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // 3. Draw Image if loaded
      if (imgLoaded) {
        const aspect = img.width / img.height;
        let drawWidth = canvas.width - 40;
        let drawHeight = drawWidth / aspect;

        if (drawHeight > canvas.height - 40) {
          drawHeight = canvas.height - 40;
          drawWidth = drawHeight * aspect;
        }

        const offsetX = (canvas.width - drawWidth) / 2;
        const offsetY = (canvas.height - drawHeight) / 2;

        ctx.save();

        if (activeLayer === 'heatmap') {
          // Draw image with slight cyan/red tint
          ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

          // Simulated Optical Manipulation Heatmap Pulses over suspicious zones
          ctx.fillStyle = `rgba(244, 63, 94, ${0.25 + Math.sin(pulseTime * 2) * 0.15})`;
          ctx.beginPath();
          ctx.ellipse(offsetX + drawWidth * 0.6, offsetY + drawHeight * 0.4, 45, 25, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(245, 158, 11, ${0.3 + Math.cos(pulseTime * 2) * 0.15})`;
          ctx.beginPath();
          ctx.ellipse(offsetX + drawWidth * 0.35, offsetY + drawHeight * 0.7, 35, 20, 0, 0, Math.PI * 2);
          ctx.fill();

          // Target Bounding Boxes
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 2;
          ctx.strokeRect(offsetX + drawWidth * 0.5, offsetY + drawHeight * 0.32, drawWidth * 0.35, drawHeight * 0.2);

          ctx.fillStyle = '#f43f5e';
          ctx.font = 'bold 10px monospace';
          ctx.fillText('[TAMPERED UTR ZONE]', offsetX + drawWidth * 0.5, offsetY + drawHeight * 0.3);

        } else if (activeLayer === 'edges') {
          // Inverted High Contrast Edge Mode
          ctx.filter = 'contrast(250%) grayscale(100%) invert(90%)';
          ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
          ctx.filter = 'none';

          ctx.strokeStyle = '#06b6d4';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(offsetX + drawWidth * 0.1, offsetY + drawHeight * 0.1, drawWidth * 0.8, drawHeight * 0.8);
        } else if (activeLayer === 'matrix') {
          ctx.filter = 'sepia(100%) hue-rotate(100deg) saturate(300%)';
          ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
          ctx.filter = 'none';

          // Floating cyber text rain
          ctx.fillStyle = '#10b981';
          ctx.font = '9px monospace';
          const safeDrawHeight = drawHeight > 0 ? drawHeight : 100;
          for (let i = 0; i < 8; i++) {
            const rx = offsetX + (i * drawWidth) / 8;
            const ry = (offsetY + (pulseTime * 50 + i * 30)) % safeDrawHeight;
            ctx.fillText(`010${i}89`, rx, offsetY + ry);
          }
        } else {
          // Normal View
          ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
        }

        ctx.restore();
      }

      // 4. Moving Laser Sweep Line
      scanY += 2 * scanDirection;
      const canvasH = canvas.height || 300;
      if (scanY > canvasH || scanY < 0 || !Number.isFinite(scanY)) {
        scanDirection *= -1;
        if (!Number.isFinite(scanY)) scanY = 0;
      }

      // Laser Gradient Glow
      const safeScanY = Number.isFinite(scanY) ? scanY : 0;
      const y1 = safeScanY - 15;
      const y2 = safeScanY + 15;

      if (Number.isFinite(y1) && Number.isFinite(y2)) {
        try {
          const laserGradient = ctx.createLinearGradient(0, y1, 0, y2);
          laserGradient.addColorStop(0, 'rgba(16, 185, 129, 0)');
          laserGradient.addColorStop(0.5, verdict === 'FRAUD' || verdict === 'PHISHING' ? 'rgba(244, 63, 94, 0.8)' : 'rgba(16, 185, 129, 0.8)');
          laserGradient.addColorStop(1, 'rgba(16, 185, 129, 0)');

          ctx.fillStyle = laserGradient;
          ctx.fillRect(0, y1, canvas.width || 400, 30);
        } catch {
          // Guard against non-finite gradient creation errors
        }
      }

      ctx.strokeStyle = verdict === 'FRAUD' || verdict === 'PHISHING' ? '#f43f5e' : '#10b981';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, safeScanY);
      ctx.lineTo(canvas.width || 400, safeScanY);
      ctx.stroke();

      // 5. Corner Targeting Brackets
      const cornerLen = 20;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;

      // Top Left
      ctx.beginPath();
      ctx.moveTo(15, 15 + cornerLen);
      ctx.lineTo(15, 15);
      ctx.lineTo(15 + cornerLen, 15);
      ctx.stroke();

      // Top Right
      ctx.beginPath();
      ctx.moveTo(canvas.width - 15 - cornerLen, 15);
      ctx.lineTo(canvas.width - 15, 15);
      ctx.lineTo(canvas.width - 15, 15 + cornerLen);
      ctx.stroke();

      // Bottom Left
      ctx.beginPath();
      ctx.moveTo(15, canvas.height - 15 - cornerLen);
      ctx.lineTo(15, canvas.height - 15);
      ctx.lineTo(15 + cornerLen, canvas.height - 15);
      ctx.stroke();

      // Bottom Right
      ctx.beginPath();
      ctx.moveTo(canvas.width - 15 - cornerLen, canvas.height - 15);
      ctx.lineTo(canvas.width - 15, canvas.height - 15);
      ctx.lineTo(canvas.width - 15, canvas.height - 15 - cornerLen);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [imageBase64, activeLayer, verdict]);

  // Handle Scanning Simulation
  useEffect(() => {
    if (isScanning) {
      playCyberSound('scan');
      setScanProgress(10);
      const interval = setInterval(() => {
        setScanProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return 95;
          }
          return prev + 15;
        });
      }, 200);
      return () => clearInterval(interval);
    } else if (verdict) {
      setScanProgress(100);
      if (verdict === 'FRAUD' || verdict === 'PHISHING') {
        playCyberSound('alert');
        playVoiceAlert(`Alert! Fraud detected with high confidence in payment receipt.`);
      } else if (verdict === 'AUTHENTIC') {
        playCyberSound('success');
        playVoiceAlert(`Payment receipt verified safe and authentic.`);
      }
    }
  }, [isScanning, verdict]);

  return (
    <div className="space-y-4">
      {/* HUD Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-100 border border-slate-300 p-3 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-600 animate-ping"></div>
          <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-emerald-600" />
            <span>AI Holographic Vision Engine</span>
          </span>
        </div>

        {/* Layer Selectors */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-300 shadow-sm">
          <button
            onClick={() => {
              setActiveLayer('heatmap');
              playCyberSound('click');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              activeLayer === 'heatmap'
                ? 'bg-rose-600 text-white shadow-md font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Heatmap
          </button>
          <button
            onClick={() => {
              setActiveLayer('edges');
              playCyberSound('click');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              activeLayer === 'edges'
                ? 'bg-cyan-600 text-white shadow-md font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
            Edge Matrix
          </button>
          <button
            onClick={() => {
              setActiveLayer('matrix');
              playCyberSound('click');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              activeLayer === 'matrix'
                ? 'bg-emerald-600 text-white shadow-md font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Data Rain
          </button>
          <button
            onClick={() => {
              setActiveLayer('rgb');
              playCyberSound('click');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              activeLayer === 'rgb'
                ? 'bg-slate-800 text-white shadow-md font-black'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Normal
          </button>
        </div>

        {/* Audio Toggle */}
        <button
          onClick={() => {
            setSoundEnabled(!soundEnabled);
            playCyberSound('click');
          }}
          className="p-2 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-800 transition-colors shadow-sm"
          title={soundEnabled ? 'Mute Cyber Audio' : 'Unmute Cyber Audio'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
        </button>
      </div>

      {/* 3D Motion Container */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative w-full h-[340px] sm:h-[380px] rounded-3xl overflow-hidden bg-slate-950 border border-slate-800/90 shadow-2xl transition-transform duration-200 ease-out cursor-crosshair group"
        style={{
          perspective: 1000,
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
        }}
      >
        <canvas
          ref={canvasRef}
          width={700}
          height={380}
          className="w-full h-full object-cover"
        />

        {/* HUD Live Overlay Badges */}
        <div className="absolute top-4 left-4 pointer-events-none space-y-1">
          <div className="bg-slate-950/80 backdrop-blur-md border border-cyan-500/40 px-3 py-1 rounded-full text-[11px] font-mono font-bold text-cyan-300 flex items-center gap-1.5 shadow-lg">
            <Radio className="w-3 h-3 text-cyan-400 animate-spin" />
            <span>OPTICAL SENSOR ACTIVE</span>
          </div>
          {ocrText && (
            <div className="bg-slate-950/80 backdrop-blur-md border border-slate-800 px-3 py-1 rounded-full text-[10px] font-mono text-slate-400">
              OCR Tokens detected: {ocrText.substring(0, 30)}...
            </div>
          )}
        </div>

        {/* Scan Status Ring Overlay */}
        {isScanning && (
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex flex-col items-center justify-center space-y-3 z-20">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20 animate-ping"></div>
              <div className="absolute inset-0 rounded-full border-4 border-t-emerald-400 border-r-cyan-400 border-b-transparent border-l-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center font-extrabold text-xs text-emerald-400">
                {scanProgress}%
              </div>
            </div>
            <div className="text-xs font-bold text-slate-200 tracking-wider uppercase flex items-center gap-2">
              <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>Decomposing Image Pixel Layers...</span>
            </div>
          </div>
        )}

        {/* Verdict Badge in HUD corner */}
        {verdict && !isScanning && (
          <div className="absolute bottom-4 right-4 z-10 pointer-events-none">
            <div
              className={`px-4 py-2 rounded-2xl border font-black text-xs uppercase tracking-wider shadow-2xl flex items-center gap-2 ${
                verdict === 'FRAUD' || verdict === 'PHISHING'
                  ? 'bg-rose-500/20 border-rose-500 text-rose-300 backdrop-blur-md glow-red'
                  : 'bg-emerald-500/20 border-emerald-500 text-emerald-300 backdrop-blur-md glow-green'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{verdict} • {confidence}% CONFIDENCE</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
