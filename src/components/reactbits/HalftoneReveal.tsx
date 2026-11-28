import { useEffect, useId, useRef, useState } from 'react';
import { useFxProfile } from '../../hooks/useFxProfile';
import { webglSlotManager } from '../../utils/webglRegistry';
import {
  createShaderProgram,
  FULLSCREEN_VERTEX_SHADER,
  hexToRgbNormalized,
} from './webglUtils';
import './HalftoneReveal.css';

export interface HalftoneRevealProps {
  src: string;
  alt: string;
  fit?: 'cover' | 'contain';
  mode?: 'mono' | 'duotone';
  shape?: 'dot' | 'square';
  cellSize?: number;
  angle?: number;
  inkColor?: string;
  paperColor?: string;
  accentColor?: string;
  contrast?: number;
  revealRadius?: number;
  softness?: number;
  linger?: number;
  wander?: boolean;
  clickBurst?: boolean;
  intro?: boolean;
  reverse?: boolean;
  misregistration?: number;
  className?: string;
  width?: number;
  height?: number;
}

const HALFTONE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uImageResolution;
uniform float uFitContain;
uniform float uCellSize;
uniform float uAngle;
uniform vec3 uInkColor;
uniform vec3 uPaperColor;
uniform vec3 uAccentColor;
uniform float uDuotone;
uniform float uShapeSquare;
uniform float uContrast;
uniform vec2 uPointer;
uniform float uRevealRadius;
uniform float uSoftness;
uniform float uRevealStrength;
uniform float uReverse;
uniform float uMisreg;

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
  vec2 texUv = computeFitUv(vec2(vUv.x, 1.0 - vUv.y), uResolution, uImageResolution, uFitContain);
  vec4 photo = texture(uTexture, clamp(texUv, 0.0, 1.0));

  float lum = dot(photo.rgb, vec3(0.299, 0.587, 0.114));
  lum = clamp((lum - 0.5) * uContrast + 0.5, 0.0, 1.0);

  vec2 px = vUv * uResolution;
  float rad = radians(uAngle);
  mat2 rot = mat2(cos(rad), -sin(rad), sin(rad), cos(rad));
  vec2 rpx = rot * px;

  vec2 cell = floor(rpx / uCellSize) * uCellSize + uCellSize * 0.5;
  vec2 local = (rpx - cell) / (uCellSize * 0.5);
  float dotRadius = sqrt(clamp(1.0 - lum, 0.0, 1.0)) * 0.92;

  float shapeDist = uShapeSquare > 0.5
    ? max(abs(local.x), abs(local.y))
    : length(local);
  float dotMask = 1.0 - smoothstep(dotRadius - 0.12, dotRadius + 0.12, shapeDist);

  vec3 halftoneCol = mix(uPaperColor, uInkColor, dotMask);

  if (uDuotone > 0.5) {
    vec2 rpx2 = rot * (px + vec2(uMisreg * uCellSize, -uMisreg * uCellSize));
    vec2 cell2 = floor(rpx2 / uCellSize) * uCellSize + uCellSize * 0.5;
    vec2 local2 = (rpx2 - cell2) / (uCellSize * 0.5);
    float d2 = 1.0 - smoothstep(dotRadius * 0.72 - 0.12, dotRadius * 0.72 + 0.12, length(local2));
    halftoneCol = mix(halftoneCol, uAccentColor, d2 * 0.55);
  }

  vec2 pointerPx = uPointer * uResolution;
  float dist = distance(px, pointerPx);
  float inner = uRevealRadius * (1.0 - clamp(uSoftness, 0.1, 0.95));
  float mask = (1.0 - smoothstep(inner, uRevealRadius, dist)) * uRevealStrength;

  float photoMix = uReverse > 0.5 ? (1.0 - mask) : mask;
  vec3 finalCol = mix(halftoneCol, photo.rgb, clamp(photoMix, 0.0, 1.0));
  fragColor = vec4(finalCol, 1.0);
}
`;

export function HalftoneReveal({
  src,
  alt,
  fit = 'cover',
  mode = 'mono',
  shape = 'dot',
  cellSize = 5,
  angle = 45,
  inkColor = '#173C35',
  paperColor = '#F7F4EE',
  accentColor = '#D8C5A0',
  contrast = 1.05,
  revealRadius = 150,
  softness = 0.7,
  linger = 1.4,
  wander = true,
  clickBurst = false,
  intro = true,
  reverse = false,
  misregistration = 0.08,
  className = '',
  width,
  height,
}: HalftoneRevealProps) {
  const { webgl2, lowPower, reducedMotion } = useFxProfile();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const slotId = useId();
  const [nearViewport, setNearViewport] = useState(false);
  const [slotGranted, setSlotGranted] = useState(false);
  const [glReady, setGlReady] = useState(false);

  const canUseWebgl = webgl2 && !lowPower && !reducedMotion;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !canUseWebgl) {
      setNearViewport(false);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        setNearViewport(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: '200px 0px', threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [canUseWebgl]);

  useEffect(() => {
    if (nearViewport && canUseWebgl) {
      const ok = webglSlotManager.requestSlot(slotId, () => {
        setSlotGranted(false);
      });
      setSlotGranted(ok);
      return () => {
        webglSlotManager.releaseSlot(slotId);
      };
    } else {
      setSlotGranted(false);
      webglSlotManager.releaseSlot(slotId);
    }
  }, [nearViewport, canUseWebgl, slotId]);

  useEffect(() => {
    if (!canUseWebgl || !nearViewport || !slotGranted) {
      setGlReady(false);
      return;
    }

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

    const compiled = createShaderProgram(gl, FULLSCREEN_VERTEX_SHADER, HALFTONE_FRAGMENT);
    if (!compiled) return;

    const { program, vertexShader, fragmentShader, vao, buffer } = compiled;
    const texture = gl.createTexture();
    if (!texture) return;

    let disposed = false;
    let imageLoaded = false;
    let imgWidth = 1000;
    let imgHeight = 1000;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      imgWidth = img.naturalWidth || 1000;
      imgHeight = img.naturalHeight || 1000;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      imageLoaded = true;
      setGlReady(true);
    };
    img.src = src;

    const uTexture = gl.getUniformLocation(program, 'uTexture');
    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uImageResolution = gl.getUniformLocation(program, 'uImageResolution');
    const uFitContain = gl.getUniformLocation(program, 'uFitContain');
    const uCellSize = gl.getUniformLocation(program, 'uCellSize');
    const uAngle = gl.getUniformLocation(program, 'uAngle');
    const uInkColor = gl.getUniformLocation(program, 'uInkColor');
    const uPaperColor = gl.getUniformLocation(program, 'uPaperColor');
    const uAccentColor = gl.getUniformLocation(program, 'uAccentColor');
    const uDuotone = gl.getUniformLocation(program, 'uDuotone');
    const uShapeSquare = gl.getUniformLocation(program, 'uShapeSquare');
    const uContrast = gl.getUniformLocation(program, 'uContrast');
    const uPointer = gl.getUniformLocation(program, 'uPointer');
    const uRevealRadius = gl.getUniformLocation(program, 'uRevealRadius');
    const uSoftness = gl.getUniformLocation(program, 'uSoftness');
    const uRevealStrength = gl.getUniformLocation(program, 'uRevealStrength');
    const uReverse = gl.getUniformLocation(program, 'uReverse');
    const uMisreg = gl.getUniformLocation(program, 'uMisreg');

    const inkRgb = hexToRgbNormalized(inkColor);
    const paperRgb = hexToRgbNormalized(paperColor);
    const accentRgb = hexToRgbNormalized(accentColor);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const pointer = { x: 0.5, y: 0.55, targetStrength: reverse ? 0 : 0.75, strength: reverse ? 0 : 0.75, lastActive: 0 };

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
        pointer.targetStrength = wander ? 0.65 : 0;
      }
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let isVisible = true;
    const visIo = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0 }
    );
    visIo.observe(container);

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (!imageLoaded || !isVisible || document.hidden) return;

      const elapsed = (now - start) / 1000;
      const idleSec = (now - pointer.lastActive) / 1000;

      if (wander && idleSec > linger && !reverse) {
        pointer.x = 0.5 + Math.sin(elapsed * 0.55) * 0.22;
        pointer.y = 0.58 + Math.cos(elapsed * 0.42) * 0.16;
        pointer.targetStrength = 0.78;
      } else if (reverse && idleSec > linger) {
        pointer.targetStrength = 0;
      }

      pointer.strength += (pointer.targetStrength - pointer.strength) * 0.08;

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const introFactor = intro ? Math.min(1, elapsed / 0.85) : 1;

      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uTexture, 0);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uImageResolution, imgWidth, imgHeight);
      gl.uniform1f(uFitContain, fit === 'contain' ? 1 : 0);
      gl.uniform1f(uCellSize, cellSize * dpr);
      gl.uniform1f(uAngle, angle);
      gl.uniform3fv(uInkColor, inkRgb);
      gl.uniform3fv(uPaperColor, paperRgb);
      gl.uniform3fv(uAccentColor, accentRgb);
      gl.uniform1f(uDuotone, mode === 'duotone' ? 1 : 0);
      gl.uniform1f(uShapeSquare, shape === 'square' ? 1 : 0);
      gl.uniform1f(uContrast, contrast);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uRevealRadius, revealRadius * dpr);
      gl.uniform1f(uSoftness, softness);
      gl.uniform1f(uRevealStrength, pointer.strength * introFactor);
      gl.uniform1f(uReverse, reverse ? 1 : 0);
      gl.uniform1f(uMisreg, misregistration);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      visIo.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [
    canUseWebgl,
    nearViewport,
    slotGranted,
    src,
    fit,
    mode,
    shape,
    cellSize,
    angle,
    inkColor,
    paperColor,
    accentColor,
    contrast,
    revealRadius,
    softness,
    linger,
    wander,
    clickBurst,
    intro,
    reverse,
    misregistration,
  ]);

  return (
    <div
      ref={containerRef}
      className={`rb-halftone-reveal ${className}`.trim()}
      data-testid="halftone-reveal"
    >
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="rb-halftone-reveal__img"
        style={{ objectFit: fit }}
      />
      {canUseWebgl && nearViewport && slotGranted && (
        <canvas
          ref={canvasRef}
          className="rb-halftone-reveal__canvas"
          style={{ opacity: glReady ? 1 : 0, transition: 'opacity 320ms ease' }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export default HalftoneReveal;
