import { useEffect, useRef } from 'react';
import {
  createShaderProgram,
  FULLSCREEN_VERTEX_SHADER,
  hexToRgbNormalized,
} from './webglUtils';
import './LightRays.css';

export interface LightRaysProps {
  raysOrigin?: 'top-center' | 'top-left' | 'top-right';
  raysColor?: string;
  raysSpeed?: number;
  lightSpread?: number;
  rayLength?: number;
  rayDensity?: number;
  raySharpness?: number;
  glow?: number;
  haze?: number;
  atmosphere?: number;
  saturation?: number;
  intensity?: number;
  fadeDistance?: number;
  followMouse?: boolean;
  mouseInfluence?: number;
  cursorShadow?: boolean;
  clickPulse?: boolean;
  opacity?: number;
  className?: string;
}

const LIGHT_RAYS_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform vec2 uOrigin;
uniform vec3 uRayColor;
uniform float uSpread;
uniform float uLength;
uniform float uDensity;
uniform float uSharpness;
uniform float uGlow;
uniform float uHaze;
uniform float uIntensity;
uniform float uFadeDistance;
uniform vec2 uMouse;
uniform float uMouseInfluence;
uniform float uOpacity;

void main() {
  vec2 origin = uOrigin + (uMouse - 0.5) * uMouseInfluence;
  vec2 delta = vUv - origin;
  float dist = length(delta);
  float angle = atan(delta.y, delta.x);

  float rayPattern = sin(angle * (14.0 * uDensity) + uTime * 0.75) * 0.5 + 0.5;
  float rayPattern2 = sin(angle * (23.0 * uDensity) - uTime * 0.45) * 0.5 + 0.5;
  float combined = mix(rayPattern, rayPattern2, 0.45);
  combined = pow(combined, mix(1.4, 4.0, uSharpness));

  float spreadMask = smoothstep(uSpread, 0.0, abs(delta.x) / (abs(delta.y) + 0.35));
  float lengthMask = smoothstep(uLength, 0.0, dist) * smoothstep(uFadeDistance + 0.25, 0.0, dist);

  float beam = (combined * spreadMask * uIntensity + uHaze * 0.14 + uGlow * 0.16 * exp(-dist * 2.2)) * lengthMask;
  float alpha = clamp(beam * uOpacity, 0.0, 0.9);

  fragColor = vec4(uRayColor * alpha, alpha);
}
`;

export function LightRays({
  raysOrigin = 'top-center',
  raysColor = '#D8C5A0',
  raysSpeed = 0.6,
  lightSpread = 0.7,
  rayLength = 2.2,
  rayDensity = 0.8,
  raySharpness = 0.2,
  glow = 0.35,
  haze = 0.45,
  atmosphere = 0,
  saturation = 0.7,
  intensity = 0.55,
  fadeDistance = 0.9,
  followMouse = true,
  mouseInfluence = 0.06,
  cursorShadow = false,
  clickPulse = false,
  opacity = 0.7,
  className = '',
}: LightRaysProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const compiled = createShaderProgram(gl, FULLSCREEN_VERTEX_SHADER, LIGHT_RAYS_FRAGMENT);
    if (!compiled) return;

    const { program, vertexShader, fragmentShader, vao, buffer } = compiled;
    gl.useProgram(program);

    const uTime = gl.getUniformLocation(program, 'uTime');
    const uOrigin = gl.getUniformLocation(program, 'uOrigin');
    const uRayColor = gl.getUniformLocation(program, 'uRayColor');
    const uSpread = gl.getUniformLocation(program, 'uSpread');
    const uLength = gl.getUniformLocation(program, 'uLength');
    const uDensity = gl.getUniformLocation(program, 'uDensity');
    const uSharpness = gl.getUniformLocation(program, 'uSharpness');
    const uGlow = gl.getUniformLocation(program, 'uGlow');
    const uHaze = gl.getUniformLocation(program, 'uHaze');
    const uIntensity = gl.getUniformLocation(program, 'uIntensity');
    const uFadeDistance = gl.getUniformLocation(program, 'uFadeDistance');
    const uMouse = gl.getUniformLocation(program, 'uMouse');
    const uMouseInfluence = gl.getUniformLocation(program, 'uMouseInfluence');
    const uOpacity = gl.getUniformLocation(program, 'uOpacity');

    const rawRgb = hexToRgbNormalized(raysColor);
    const lum = rawRgb[0] * 0.299 + rawRgb[1] * 0.587 + rawRgb[2] * 0.114;
    const colorRgb: [number, number, number] = [
      lum + (rawRgb[0] - lum) * saturation,
      lum + (rawRgb[1] - lum) * saturation,
      lum + (rawRgb[2] - lum) * saturation + atmosphere * 0.05,
    ];

    const originVec: [number, number] =
      raysOrigin === 'top-left'
        ? [0.15, 1.05]
        : raysOrigin === 'top-right'
          ? [0.85, 1.05]
          : [0.5, 1.05];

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

    const onPointerMove = (e: PointerEvent) => {
      if (!followMouse) return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouseRef.current.x = (e.clientX - rect.left) / rect.width;
      mouseRef.current.y = 1 - (e.clientY - rect.top) / rect.height;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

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
      if (!isVisible || document.hidden) return;

      const t = ((now - start) / 1000) * raysSpeed;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform1f(uTime, t);
      gl.uniform2fv(uOrigin, originVec);
      gl.uniform3fv(uRayColor, colorRgb);
      gl.uniform1f(uSpread, lightSpread);
      gl.uniform1f(uLength, rayLength);
      gl.uniform1f(uDensity, rayDensity);
      gl.uniform1f(uSharpness, raySharpness);
      gl.uniform1f(uGlow, glow);
      gl.uniform1f(uHaze, haze);
      gl.uniform1f(uIntensity, intensity);
      gl.uniform1f(uFadeDistance, fadeDistance);
      gl.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);
      gl.uniform1f(uMouseInfluence, followMouse ? mouseInfluence : 0);
      gl.uniform1f(uOpacity, opacity);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [
    raysOrigin,
    raysColor,
    raysSpeed,
    lightSpread,
    rayLength,
    rayDensity,
    raySharpness,
    glow,
    haze,
    atmosphere,
    saturation,
    intensity,
    fadeDistance,
    followMouse,
    mouseInfluence,
    cursorShadow,
    clickPulse,
    opacity,
  ]);

  return (
    <div ref={containerRef} className={`rb-light-rays ${className}`.trim()} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

export default LightRays;
