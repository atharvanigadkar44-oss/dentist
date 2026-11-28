import { useEffect, useRef } from 'react';
import './Noise.css';

export interface NoiseProps {
  opacity?: number;
  size?: number;
  fps?: number;
  blendMode?: GlobalCompositeOperation | 'soft-light' | 'overlay' | 'multiply';
  contrast?: number;
  colored?: boolean;
  dust?: number;
  scratches?: number;
  scanlines?: number;
  flicker?: number;
  className?: string;
}

export function Noise({
  opacity = 0.06,
  size = 1,
  fps = 0,
  blendMode = 'soft-light',
  contrast = 0.4,
  colored = false,
  dust = 0,
  scratches = 0,
  scanlines = 0,
  flicker = 0,
  className = '',
}: NoiseProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tileSize = Math.max(96, Math.min(256, Math.round(160 / Math.max(0.5, size))));
    canvas.width = tileSize;
    canvas.height = tileSize;

    const drawNoise = () => {
      const imageData = ctx.createImageData(tileSize, tileSize);
      const data = imageData.data;
      const alphaByte = Math.round(255 * Math.min(1, Math.max(0, opacity * 3.5)));

      for (let i = 0; i < data.length; i += 4) {
        const base = Math.random();
        const shifted = (base - 0.5) * (1 + contrast) + 0.5;
        const v = Math.max(0, Math.min(255, Math.round(shifted * 255)));

        if (colored) {
          data[i] = v;
          data[i + 1] = Math.max(0, Math.min(255, Math.round((Math.random() - 0.5) * 40 + v)));
          data[i + 2] = Math.max(0, Math.min(255, Math.round((Math.random() - 0.5) * 40 + v)));
        } else {
          data[i] = v;
          data[i + 1] = v;
          data[i + 2] = v;
        }
        data[i + 3] = alphaByte;
      }

      ctx.putImageData(imageData, 0, 0);

      if (dust > 0) {
        ctx.fillStyle = `rgba(255,255,255,${Math.min(0.2, dust * 0.2)})`;
        for (let d = 0; d < Math.round(dust * 10); d += 1) {
          ctx.fillRect(Math.random() * tileSize, Math.random() * tileSize, 1, 1);
        }
      }

      if (scratches > 0 || scanlines > 0 || flicker > 0) {
        // Optional subtle artifacts kept off by default (0)
      }
    };

    drawNoise();

    if (fps <= 0) return;

    const intervalMs = Math.max(33, Math.round(1000 / fps));
    const timer = window.setInterval(() => {
      if (!document.hidden) drawNoise();
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [opacity, size, fps, contrast, colored, dust, scratches, scanlines, flicker]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`rb-noise ${className}`.trim()}
      style={{
        opacity,
        mixBlendMode: blendMode as React.CSSProperties['mixBlendMode'],
        imageRendering: 'pixelated',
      }}
    />
  );
}

export default Noise;
