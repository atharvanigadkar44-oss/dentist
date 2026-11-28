import { useEffect, useRef } from 'react';
import {
  createShaderProgram,
  FULLSCREEN_VERTEX_SHADER,
  hexToRgbNormalized,
} from './webglUtils';
import './Silk.css';

export interface SilkProps {
  color?: string;
  sheenColor?: string;
  speed?: number;
  scale?: number;
  rotation?: number;
  depth?: number;
  sheen?: number;
  glow?: number;
  noiseIntensity?: number;
  ripple?: number;
  wave?: number;
  interactionStrength?: number;
  mouseInteraction?: boolean;
  clickRipple?: boolean;
  intro?: boolean;
  className?: string;
}

const SILK_FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform vec3 uBaseColor;
uniform vec3 uSheenColor;
uniform float uScale;
uniform float uRotation;
uniform float uDepth;
uniform float uSheen;
uniform float uGlow;
uniform float uNoiseIntensity;
uniform float uRipple;
uniform float uWave;
uniform vec2 uMouse;
uniform float uInteractionStrength;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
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
  mat2 rot = mat2(cos(uRotation), -sin(uRotation), sin(uRotation), cos(uRotation));
  vec2 uv = rot * ((vUv - 0.5) * uScale) + 0.5;

  float dist = distance(vUv, uMouse);
  float mouseRipple = sin(dist * 12.0 - uTime * 2.0) * exp(-dist * 3.0) * uInteractionStrength * 0.06;

  float n = noise(uv * 3.5 + vec2(uTime * 0.12, -uTime * 0.08)) * uNoiseIntensity;
  float fold = sin(uv.x * 5.0 * uWave + uv.y * 2.4 + uTime * 0.55 + n * 2.2 + mouseRipple * 4.0);
  float fold2 = cos(uv.y * 4.0 * uRipple - uv.x * 1.8 + uTime * 0.38);

  float relief = clamp(0.5 + 0.32 * fold * uDepth + 0.18 * fold2, 0.0, 1.0);
  float highlight = pow(relief, 3.2) * uSheen + uGlow * 0.08;

  vec3 col = mix(uBaseColor * (0.72 + 0.35 * relief), uSheenColor, clamp(highlight, 0.0, 0.45));
  fragColor = vec4(col, 1.0);
}
`;

export function Silk({
  color = '#173C35',
  sheenColor = '#D8C5A0',
  speed = 2.5,
  scale = 1,
  rotation = 0.4,
  depth = 0.6,
  sheen = 0.35,
  glow = 0.2,
  noiseIntensity = 0.8,
  ripple = 0.6,
  wave = 0.8,
  interactionStrength = 0.6,
  mouseInteraction = true,
  clickRipple = false,
  intro = true,
  className = '',
}: SilkProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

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

    const compiled = createShaderProgram(gl, FULLSCREEN_VERTEX_SHADER, SILK_FRAGMENT);
    if (!compiled) return;

    const { program, vertexShader, fragmentShader, vao, buffer } = compiled;
    gl.useProgram(program);

    const uTime = gl.getUniformLocation(program, 'uTime');
    const uBaseColor = gl.getUniformLocation(program, 'uBaseColor');
    const uSheenColor = gl.getUniformLocation(program, 'uSheenColor');
    const uScale = gl.getUniformLocation(program, 'uScale');
    const uRotation = gl.getUniformLocation(program, 'uRotation');
    const uDepth = gl.getUniformLocation(program, 'uDepth');
    const uSheen = gl.getUniformLocation(program, 'uSheen');
    const uGlow = gl.getUniformLocation(program, 'uGlow');
    const uNoiseIntensity = gl.getUniformLocation(program, 'uNoiseIntensity');
    const uRipple = gl.getUniformLocation(program, 'uRipple');
    const uWave = gl.getUniformLocation(program, 'uWave');
    const uMouse = gl.getUniformLocation(program, 'uMouse');
    const uInteractionStrength = gl.getUniformLocation(program, 'uInteractionStrength');

    const baseRgb = hexToRgbNormalized(color);
    const sheenRgb = hexToRgbNormalized(sheenColor);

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
      if (!mouseInteraction) return;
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

      const t = ((now - start) / 1000) * (speed * 0.25);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform1f(uTime, t);
      gl.uniform3fv(uBaseColor, baseRgb);
      gl.uniform3fv(uSheenColor, sheenRgb);
      gl.uniform1f(uScale, scale);
      gl.uniform1f(uRotation, rotation);
      gl.uniform1f(uDepth, depth);
      gl.uniform1f(uSheen, sheen);
      gl.uniform1f(uGlow, glow);
      gl.uniform1f(uNoiseIntensity, noiseIntensity);
      gl.uniform1f(uRipple, ripple);
      gl.uniform1f(uWave, wave);
      gl.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);
      gl.uniform1f(uInteractionStrength, mouseInteraction ? interactionStrength : 0);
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
    color,
    sheenColor,
    speed,
    scale,
    rotation,
    depth,
    sheen,
    glow,
    noiseIntensity,
    ripple,
    wave,
    interactionStrength,
    mouseInteraction,
    clickRipple,
    intro,
  ]);

  return (
    <div ref={containerRef} className={`rb-silk ${className}`.trim()} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}

export default Silk;
