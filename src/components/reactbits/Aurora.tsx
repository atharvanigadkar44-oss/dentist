import { useEffect, useRef } from 'react';
import {
  createShaderProgram,
  FULLSCREEN_VERTEX_SHADER,
  hexToRgbNormalized,
} from './webglUtils';
import './Aurora.css';

export interface AuroraProps {
  lightMode?: boolean;
  colorStops?: string[];
  opacity?: number;
  amplitude?: number;
  blend?: number;
  height?: number;
  speed?: number;
  glow?: number;
  layers?: number;
  direction?: 'top' | 'bottom';
  mouseInteraction?: boolean;
  dpr?: number;
  className?: string;
}

const AURORA_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uColor0;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform float uAmplitude;
uniform float uBlend;
uniform float uHeight;
uniform float uGlow;
uniform float uLayers;
uniform float uDirection;
uniform float uLightMode;
uniform vec2 uMouse;
uniform float uOpacity;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 uv = vUv;
  float y = uDirection > 0.5 ? (1.0 - uv.y) : uv.y;
  float mx = (uMouse.x - 0.5) * 0.25;

  float field = 0.0;
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uLayers) break;
    float fi = float(i) + 1.0;
    float n = noise(vec2(uv.x * (1.8 + fi * 0.65) + uTime * 0.14 * fi + mx, uTime * 0.09 + fi * 2.1));
    float wave = sin(uv.x * (3.2 + fi) + uTime * 0.28 + n * 2.4) * 0.12 * uAmplitude;
    float band = smoothstep(uHeight + wave + uBlend * 0.35, max(0.0, uHeight + wave - uBlend * 0.45), y);
    field += band * (0.65 / fi);
  }

  field = clamp(field + uGlow * 0.12 * (1.0 - y), 0.0, 1.0);
  vec3 col = mix(uColor0, uColor1, smoothstep(0.15, 0.7, uv.x + 0.15 * sin(uTime * 0.2)));
  col = mix(col, uColor2, smoothstep(0.3, 0.9, y));

  float alpha = field * uOpacity * (uLightMode > 0.5 ? 0.85 : 1.0);
  fragColor = vec4(col * alpha, alpha);
}
`;

export function Aurora({
  lightMode = true,
  colorStops = ['#D8C5A0', '#DDE5D8', '#EFE8D8'],
  opacity = 0.5,
  amplitude = 0.8,
  blend = 0.7,
  height = 0.6,
  speed = 0.5,
  glow = 0.4,
  layers = 2,
  direction = 'top',
  mouseInteraction = true,
  dpr = 1.5,
  className = '',
}: AuroraProps) {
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
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const compiled = createShaderProgram(gl, FULLSCREEN_VERTEX_SHADER, AURORA_FRAGMENT);
    if (!compiled) return;

    const { program, vertexShader, fragmentShader, vao, buffer } = compiled;
    gl.useProgram(program);

    const uTime = gl.getUniformLocation(program, 'uTime');
    const uResolution = gl.getUniformLocation(program, 'uResolution');
    const uColor0 = gl.getUniformLocation(program, 'uColor0');
    const uColor1 = gl.getUniformLocation(program, 'uColor1');
    const uColor2 = gl.getUniformLocation(program, 'uColor2');
    const uAmplitude = gl.getUniformLocation(program, 'uAmplitude');
    const uBlend = gl.getUniformLocation(program, 'uBlend');
    const uHeight = gl.getUniformLocation(program, 'uHeight');
    const uGlow = gl.getUniformLocation(program, 'uGlow');
    const uLayers = gl.getUniformLocation(program, 'uLayers');
    const uDirection = gl.getUniformLocation(program, 'uDirection');
    const uLightMode = gl.getUniformLocation(program, 'uLightMode');
    const uMouse = gl.getUniformLocation(program, 'uMouse');
    const uOpacity = gl.getUniformLocation(program, 'uOpacity');

    const c0 = hexToRgbNormalized(colorStops[0] ?? '#D8C5A0');
    const c1 = hexToRgbNormalized(colorStops[1] ?? '#DDE5D8');
    const c2 = hexToRgbNormalized(colorStops[2] ?? '#EFE8D8');

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const targetDpr = Math.min(window.devicePixelRatio || 1, dpr);
      canvas.width = Math.max(1, Math.floor(rect.width * targetDpr));
      canvas.height = Math.max(1, Math.floor(rect.height * targetDpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      if (!mouseInteraction) return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouseRef.current.x = (e.clientX - rect.left) / rect.width;
      mouseRef.current.y = (e.clientY - rect.top) / rect.height;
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
    let startTime = performance.now();

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (!isVisible || document.hidden) return;

      const elapsed = ((now - startTime) / 1000) * speed;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);

      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform3fv(uColor0, c0);
      gl.uniform3fv(uColor1, c1);
      gl.uniform3fv(uColor2, c2);
      gl.uniform1f(uAmplitude, amplitude);
      gl.uniform1f(uBlend, blend);
      gl.uniform1f(uHeight, height);
      gl.uniform1f(uGlow, glow);
      gl.uniform1f(uLayers, layers);
      gl.uniform1f(uDirection, direction === 'top' ? 1 : 0);
      gl.uniform1f(uLightMode, lightMode ? 1 : 0);
      gl.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);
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
    lightMode,
    colorStops,
    opacity,
    amplitude,
    blend,
    height,
    speed,
    glow,
    layers,
    direction,
    mouseInteraction,
    dpr,
  ]);

  return (
    <div ref={containerRef} className={`rb-aurora ${className}`.trim()} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

export default Aurora;
