import React, { useEffect, useRef } from 'react';
import { useGame } from '../../app/providers/GameProvider';

interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  hue: string;
  twinkleOffset: number;
}

export const StarfieldCanvas: React.FC<{ alarmMode?: boolean }> = ({ alarmMode = false }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const { reducedMotion } = useGame();

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointerRef.current.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const starCount = Math.min(180, Math.floor((width * height) / 9500));
    const hues = ['#e0f2fe', '#67e8f9', '#a5b4fc', '#c4b5fd', '#fda4af'];
    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.2 + Math.random() * 0.9,
      size: 0.7 + Math.random() * 1.9,
      hue: hues[Math.floor(Math.random() * hues.length)],
      twinkleOffset: Math.random() * Math.PI * 2,
    }));

    let time = 0;

    const render = () => {
      time += 0.015;
      pointerRef.current.x += (pointerRef.current.tx - pointerRef.current.x) * 0.05;
      pointerRef.current.y += (pointerRef.current.ty - pointerRef.current.y) * 0.05;

      ctx.clearRect(0, 0, width, height);

      // Subtle nebula glow washes
      const grad1 = ctx.createRadialGradient(
        width * 0.22 - pointerRef.current.x * 24,
        height * 0.28 - pointerRef.current.y * 24,
        20,
        width * 0.22,
        height * 0.28,
        width * 0.45
      );
      grad1.addColorStop(0, alarmMode ? 'rgba(244,63,94,0.16)' : 'rgba(34,211,238,0.1)');
      grad1.addColorStop(1, 'rgba(4,7,17,0)');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      const grad2 = ctx.createRadialGradient(
        width * 0.78 + pointerRef.current.x * 18,
        height * 0.72 + pointerRef.current.y * 18,
        20,
        width * 0.78,
        height * 0.72,
        width * 0.42
      );
      grad2.addColorStop(0, alarmMode ? 'rgba(190,18,60,0.14)' : 'rgba(139,92,246,0.11)');
      grad2.addColorStop(1, 'rgba(4,7,17,0)');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);

      for (const s of stars) {
        if (!reducedMotion) {
          s.y -= 0.14 * s.z;
          if (s.y < -4) {
            s.y = height + 4;
            s.x = Math.random() * width;
          }
        }
        const px = s.x - pointerRef.current.x * 28 * s.z;
        const py = s.y - pointerRef.current.y * 28 * s.z;
        const alpha = reducedMotion
          ? 0.7
          : 0.45 + 0.55 * Math.abs(Math.sin(time * 1.4 + s.twinkleOffset));

        ctx.globalAlpha = alpha;
        ctx.fillStyle = alarmMode && s.z > 0.75 ? '#fda4af' : s.hue;
        ctx.beginPath();
        ctx.arc((px + width) % width, (py + height) % height, s.size * s.z, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reducedMotion) {
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [alarmMode, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
