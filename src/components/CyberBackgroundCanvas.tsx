import React, { useEffect, useRef } from 'react';

export const CyberBackgroundCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Particles array
    const particleCount = 45;
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
    }> = [];

    const colors = ['#059669', '#0891b2', '#e11d48', '#2563eb'];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        radius: Math.random() * 2.5 + 1.2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    let waveY = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Particle animation rendered without square grid overlay

      // Animated energy wave passing top to bottom
      if (height > 0) {
        waveY = (waveY + 0.8) % height;
      } else {
        waveY = 0;
      }

      const safeWaveY = Number.isFinite(waveY) ? waveY : 0;
      const y1 = safeWaveY - 40;
      const y2 = safeWaveY + 40;

      if (Number.isFinite(y1) && Number.isFinite(y2) && width > 0) {
        try {
          const waveGradient = ctx.createLinearGradient(0, y1, 0, y2);
          waveGradient.addColorStop(0, 'rgba(16, 185, 129, 0)');
          waveGradient.addColorStop(0.5, 'rgba(16, 185, 129, 0.08)');
          waveGradient.addColorStop(1, 'rgba(16, 185, 129, 0)');
          ctx.fillStyle = waveGradient;
          ctx.fillRect(0, y1, width, 80);
        } catch {
          // Guard against canvas rendering errors
        }
      }

      // Render & update particles
      particles.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Draw connections between close particles
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(100, 116, 139, ${0.25 - dist / 700})`;
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-80"
    />
  );
};
