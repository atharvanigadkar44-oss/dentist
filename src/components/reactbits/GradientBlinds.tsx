import { useEffect, useRef } from 'react';
import {
  createShaderProgram,
  FULLSCREEN_VERTEX_SHADER,
  hexToRgbNormalized,
} from './webglUtils';
import './GradientBlinds.css';

export interface GradientBlindsProps {
  lightMode?: boolean;
  gradientColors?: string[];
  blindCount?: number;
  blindMinWidth?: number;
  angle?: number;
  spotlightRadius?: number;
  shine?: number;
  relief?: number;
  glow?: number;
  sway?: number;
  hoverTilt?: number;
  clickEffect?: 'none' | 'ripple';
  noise?: number;
  gradientSpeed?: number;
  idle?: 'drift' | 'none';
  className?: string;
}

const BLINDS_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uColor0;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform float uBlindCount;
uniform float uAngle;
uniform float uSpotlightRadius;
uniform float uShine;
uniform float uRelief;
uniform float uGlow;
uniform float uSway;
uniform float uNoise;
uniform vec2 uMouse;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  float rad = radians(uAngle);
  mat2 rot = mat2(cos(rad), -sin(rad), sin(rad), cos(rad));
  vec2 ruv = rot * (uv - 0.5) + 0.5;

  float swayOffset = sin(uTime * 0.7 + ruv.y * 2.5) * 0.03 * uSway;
  float blindPos = (ruv.x + swayOffset) * uBlindCount;
  float blindIdx = floor(blindPos);
  float blindF = fract(blindPos);

  float shading = smoothstep(0.0, 0.35, blindF) * (1.0 - smoothstep(0.75, 1.0, blindF) * uRelief);
  float t = clamp(uv.y * 0.75 + 0.12 * sin(uTime * 0.6 + blindIdx * 0.35), 0.0, 1.0);

  vec3 base = mix(uColor0, uColor1, smoothstep(0.0, 0.6, t));
  base = mix(base, uColor2, smoothstep(0.45, 1.0, t));

  float dist = distance(uv, uMouse);
  float spot = exp(-dist * dist / max(0.05, uSpotlightRadius * uSpotlightRadius));

  vec3 lit = base * (0.86 + 0.14 * shading) + vec3(uShine * 0.14 * spot + uGlow * 0.05);
  float n = (hash(uv * uResolution) - 0.5) * uNoise * 0.15;

  fragColor = vec4(clamp(lit + n, 0.0, 1.0), 1.0);
}
`;

export function GradientBlinds({
  lightMode = true,
  gradientColors = ['#D8C5A0', '#E9E4DA', '#CBD8CB'],
  blindCount = 12,
  blindMinWidth = 50,
  angle = 12,
  spotlightRadius = 0.45,
  shine = 0.25,
  relief = 0.3,
  glow = 0.2,
  sway = 0.2,
  hoverTilt = 0.3,
  clickEffect = 'none',
  noise = 0.1,
  gradientSpeed = 0.2,
  idle = 'drift',
  className = '',
}: GradientBlindsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.45 });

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

    const compiled = createShaderProgram(gl, FULLSCREEN_VERTEX_SHADER, BLINDS_FRAGMENT);
    if (!compiled) return;

    const { program, vertexShader, fragmentShader, vao, buffer } = compiled;
    gl.useProgram(program);

    const uTime = gl.getUniformLocation(program, 'uTime');
    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uColor0 = gl.getUniformLocation(program, 'uColor0');
    const uColor1 = gl.getUniformLocation(program, 'uColor1');
    const uColor2 = gl.getUniformLocation(program, 'uColor2');
    const uBlindCount = gl.getUniformLocation(program, 'uBlindCount');
    const uAngle = gl.getUniformLocation(program, 'uAngle');
    const uSpotlightRadius = gl.getUniformLocation(program, 'uSpotlightRadius');
    const uShine = gl.getUniformLocation(program, 'uShine');
    const uRelief = gl.getUniformLocation(program, 'uRelief');
    const uGlow = gl.getUniformLocation(program, 'uGlow');
    const uSway = gl.getUniformLocation(program, 'uSway');
    const uNoise = gl.getUniformLocation(program, 'uNoise');
    const uMouse = gl.getUniformLocation(program, 'uMouse');

    const c0 = hexToRgbNormalized(gradientColors[0] ?? '#D8C5A0');
    const c1 = hexToRgbNormalized(gradientColors[1] ?? '#E9E4DA');
    const c2 = hexToRgbNormalized(gradientColors[2] ?? '#CBD8CB');

    let effectiveBlinds = blindCount;
    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      effectiveBlinds = Math.max(4, Math.min(blindCount, Math.floor(rect.width / Math.max(24, blindMinWidth))));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      if (hoverTilt <= 0) return;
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

      const t = idle === 'drift' ? ((now - start) / 1000) * gradientSpeed : 0;
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform3fv(uColor0, c0);
      gl.uniform3fv(uColor1, c1);
      gl.uniform3fv(uColor2, c2);
      gl.uniform1f(uBlindCount, effectiveBlinds);
      gl.uniform1f(uAngle, angle);
      gl.uniform1f(uSpotlightRadius, spotlightRadius);
      gl.uniform1f(uShine, shine);
      gl.uniform1f(uRelief, relief);
      gl.uniform1f(uGlow, glow);
      gl.uniform1f(uSway, sway);
      gl.uniform1f(uNoise, noise);
      gl.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);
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
    lightMode,
    gradientColors,
    blindCount,
    blindMinWidth,
    angle,
    spotlightRadius,
    shine,
    relief,
    glow,
    sway,
    hoverTilt,
    clickEffect,
    noise,
    gradientSpeed,
    idle,
  ]);

  return (
    <div ref={containerRef} className={`rb-gradient-blinds ${className}`.trim()} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

export default GradientBlinds;
