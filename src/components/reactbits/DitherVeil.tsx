import { useEffect, useRef, useState } from 'react';
import {
  createShaderProgram,
  FULLSCREEN_VERTEX_SHADER,
  hexToRgbNormalized,
} from './webglUtils';
import './DitherVeil.css';

export interface DitherVeilProps {
  src: string;
  alt: string;
  fit?: 'cover' | 'contain';
  pattern?: 'floyd' | 'bayer';
  palette?: 'duotone' | 'mono';
  pixelSize?: number;
  inkColor?: string;
  paperColor?: string;
  contrast?: number;
  revealRadius?: number;
  softness?: number;
  linger?: number;
  rimColor?: string;
  rim?: number;
  wander?: boolean;
  clickBurst?: boolean;
  reverse?: boolean;
  className?: string;
}

const DITHER_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPhotoTex;
uniform sampler2D uDitherTex;
uniform vec2 uResolution;
uniform vec2 uImageResolution;
uniform float uFitContain;
uniform vec2 uPointer;
uniform float uRevealRadius;
uniform float uSoftness;
uniform float uStrength;
uniform float uReverse;
uniform vec3 uRimColor;
uniform float uRim;

vec2 computeFitUv(vec2 uv, vec2 res, vec2 imgRes, float contain) {
  float canvasAspect = res.x / max(1.0, res.y);
  float imgAspect = imgRes.x / max(1.0, imgRes.y);
  vec2 scale = vec2(1.0);
  if (contain > 0.5) {
    if (imgAspect > canvasAspect) scale.y = canvasAspect / imgAspect;
    else scale.x = imgAspect / canvasAspect;
  } else {
    if (imgAspect > canvasAspect) scale.x = imgAspect / canvasAspect;
    else scale.y = canvasAspect / imgAspect;
  }
  return (uv - 0.5) / scale + 0.5;
}

void main() {
  vec2 texUv = clamp(computeFitUv(vec2(vUv.x, 1.0 - vUv.y), uResolution, uImageResolution, uFitContain), 0.0, 1.0);
  vec3 photo = texture(uPhotoTex, texUv).rgb;
  vec3 dither = texture(uDitherTex, texUv).rgb;

  vec2 px = vUv * uResolution;
  vec2 pointerPx = uPointer * uResolution;
  float dist = distance(px, pointerPx);

  float inner = uRevealRadius * (1.0 - clamp(uSoftness, 0.1, 0.95));
  float mask = (1.0 - smoothstep(inner, uRevealRadius, dist)) * uStrength;

  float rimBand = smoothstep(inner, uRevealRadius * 0.92, dist) * (1.0 - smoothstep(uRevealRadius * 0.92, uRevealRadius * 1.08, dist)) * uStrength;

  float photoMix = uReverse > 0.5 ? (1.0 - mask) : mask;
  vec3 col = mix(dither, photo, clamp(photoMix, 0.0, 1.0));
  col = mix(col, uRimColor, clamp(rimBand * uRim, 0.0, 0.6));
  fragColor = vec4(col, 1.0);
}
`;

function hexToRgbBytes(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [11, 31, 27];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function buildDitherCanvas(
  img: HTMLImageElement,
  pattern: 'floyd' | 'bayer',
  pixelSize: number,
  inkColor: string,
  paperColor: string,
  contrast: number
): HTMLCanvasElement {
  const maxW = 480;
  const maxH = 640;
  const aspect = (img.naturalWidth || 800) / Math.max(1, img.naturalHeight || 1000);
  let targetW = Math.min(maxW, Math.max(160, Math.round((img.naturalWidth || maxW) / Math.max(1, pixelSize))));
  let targetH = Math.round(targetW / aspect);
  if (targetH > maxH) {
    targetH = maxH;
    targetW = Math.round(targetH * aspect);
  }

  const off = document.createElement('canvas');
  off.width = targetW;
  off.height = targetH;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  ctx.drawImage(img, 0, 0, targetW, targetH);
  const imgData = ctx.getImageData(0, 0, targetW, targetH);
  const data = imgData.data;

  const ink = hexToRgbBytes(inkColor);
  const paper = hexToRgbBytes(paperColor);

  const lumBuf = new Float32Array(targetW * targetH);
  for (let i = 0; i < targetW * targetH; i += 1) {
    const idx = i * 4;
    const raw = (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255;
    lumBuf[i] = Math.min(1, Math.max(0, (raw - 0.5) * contrast + 0.5));
  }

  for (let y = 0; y < targetH; y += 1) {
    for (let x = 0; x < targetW; x += 1) {
      const i = y * targetW + x;
      const oldVal = lumBuf[i];
      let bit = 0;

      if (pattern === 'bayer') {
        const threshold = (BAYER_4X4[y & 3][x & 3] + 0.5) / 16;
        bit = oldVal >= threshold ? 1 : 0;
      } else {
        bit = oldVal >= 0.5 ? 1 : 0;
        const err = oldVal - bit;
        if (x + 1 < targetW) lumBuf[i + 1] += err * (7 / 16);
        if (y + 1 < targetH) {
          if (x > 0) lumBuf[i + targetW - 1] += err * (3 / 16);
          lumBuf[i + targetW] += err * (5 / 16);
          if (x + 1 < targetW) lumBuf[i + targetW + 1] += err * (1 / 16);
        }
      }

      const rgb = bit === 1 ? paper : ink;
      const pIdx = i * 4;
      data[pIdx] = rgb[0];
      data[pIdx + 1] = rgb[1];
      data[pIdx + 2] = rgb[2];
      data[pIdx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return off;
}

export function DitherVeil({
  src,
  alt,
  fit = 'cover',
  pattern = 'floyd',
  palette: _palette = 'duotone',
  pixelSize = 2,
  inkColor = '#0B1F1B',
  paperColor = '#E3DBCB',
  contrast = 1.1,
  revealRadius = 190,
  softness = 0.6,
  linger = 1.2,
  rimColor = '#CDB88A',
  rim = 0.3,
  wander = true,
  clickBurst: _clickBurst = false,
  reverse = false,
  className = '',
}: DitherVeilProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [glReady, setGlReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const compiled = createShaderProgram(gl, FULLSCREEN_VERTEX_SHADER, DITHER_FRAGMENT);
    if (!compiled) return;

    const { program, vertexShader, fragmentShader, vao, buffer } = compiled;
    const photoTex = gl.createTexture();
    const ditherTex = gl.createTexture();
    if (!photoTex || !ditherTex) return;

    let disposed = false;
    let imageLoaded = false;
    let imgWidth = 800;
    let imgHeight = 1000;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      imgWidth = img.naturalWidth || 800;
      imgHeight = img.naturalHeight || 1000;

      const ditherCanvas = buildDitherCanvas(
        img,
        pattern,
        pixelSize,
        inkColor,
        paperColor,
        contrast
      );

      gl.bindTexture(gl.TEXTURE_2D, photoTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);

      gl.bindTexture(gl.TEXTURE_2D, ditherTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ditherCanvas);

      imageLoaded = true;
      setGlReady(true);
    };
    img.src = src;

    const uPhotoTex = gl.getUniformLocation(program, 'uPhotoTex');
    const uDitherTex = gl.getUniformLocation(program, 'uDitherTex');
    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uImageResolution = gl.getUniformLocation(program, 'uImageResolution');
    const uFitContain = gl.getUniformLocation(program, 'uFitContain');
    const uPointer = gl.getUniformLocation(program, 'uPointer');
    const uRevealRadius = gl.getUniformLocation(program, 'uRevealRadius');
    const uSoftness = gl.getUniformLocation(program, 'uSoftness');
    const uStrength = gl.getUniformLocation(program, 'uStrength');
    const uReverse = gl.getUniformLocation(program, 'uReverse');
    const uRimColor = gl.getUniformLocation(program, 'uRimColor');
    const uRim = gl.getUniformLocation(program, 'uRim');

    const rimRgb = hexToRgbNormalized(rimColor);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(Math.min(640, rect.height) * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const pointer = {
      x: 0.5,
      y: 0.5,
      strength: reverse ? 0 : 0.72,
      targetStrength: reverse ? 0 : 0.72,
      lastActive: 0,
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointer.y = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
      pointer.targetStrength = 1;
      pointer.lastActive = performance.now();
    };

    const onPointerLeave = () => {
      if (reverse) {
        pointer.targetStrength = 0;
      } else {
        pointer.targetStrength = wander ? 0.72 : 0;
      }
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerdown', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0 }
    );
    io.observe(container);

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (!imageLoaded || !isVisible || document.hidden) return;

      const elapsed = (now - start) / 1000;
      const idleSec = (now - pointer.lastActive) / 1000;

      if (wander && idleSec > linger && !reverse) {
        pointer.x = 0.5 + Math.sin(elapsed * 0.45) * 0.2;
        pointer.y = 0.54 + Math.cos(elapsed * 0.36) * 0.16;
        pointer.targetStrength = 0.78;
      } else if (reverse && idleSec > linger) {
        pointer.targetStrength = 0;
      }

      pointer.strength += (pointer.targetStrength - pointer.strength) * 0.08;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, photoTex);
      gl.uniform1i(uPhotoTex, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, ditherTex);
      gl.uniform1i(uDitherTex, 1);

      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uImageResolution, imgWidth, imgHeight);
      gl.uniform1f(uFitContain, fit === 'contain' ? 1 : 0);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uRevealRadius, revealRadius * dpr);
      gl.uniform1f(uSoftness, softness);
      gl.uniform1f(uStrength, pointer.strength);
      gl.uniform1f(uReverse, reverse ? 1 : 0);
      gl.uniform3fv(uRimColor, rimRgb);
      gl.uniform1f(uRim, rim);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      gl.deleteTexture(photoTex);
      gl.deleteTexture(ditherTex);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [
    src,
    fit,
    pattern,
    pixelSize,
    inkColor,
    paperColor,
    contrast,
    revealRadius,
    softness,
    linger,
    rimColor,
    rim,
    wander,
    reverse,
  ]);

  return (
    <div
      ref={containerRef}
      className={`rb-dither-veil clinical-photo-grade ${className}`.trim()}
      style={{ maxHeight: '640px' }}
      aria-label={alt}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="rb-dither-veil__img clinical-photo"
        style={{ objectFit: fit }}
      />
      <canvas
        ref={canvasRef}
        className="rb-dither-veil__canvas"
        style={{ opacity: glReady ? 1 : 0, transition: 'opacity 320ms ease' }}
        aria-hidden="true"
      />
    </div>
  );
}

export default DitherVeil;
