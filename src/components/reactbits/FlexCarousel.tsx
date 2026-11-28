import { useEffect, useRef, useState } from 'react';
import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from 'ogl';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './FlexCarousel.css';

export interface FlexCarouselItem {
  image: string;
  alt: string;
  title: string;
  subtitle?: string;
}

export interface FlexCarouselProps {
  items: FlexCarouselItem[];
  preset?: 'arch' | 'flat';
  intro?: 'bloom' | 'none';
  fit?: 'natural' | 'cover';
  cardHeight?: number;
  gap?: number;
  radius?: number;
  bend?: number;
  dispersion?: number;
  squeeze?: number;
  focusOnClick?: boolean;
  captions?: boolean;
  captureWheel?: boolean;
  followCursor?: boolean;
  autoplay?: boolean;
  className?: string;
}

const VERT = `
attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform sampler2D tMap;
uniform vec2 uSize;
uniform float uRadius;
uniform float uOpacity;
varying vec2 vUv;

float roundedBoxSDF(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

void main() {
  vec2 px = (vUv - 0.5) * uSize;
  vec2 halfSize = uSize * 0.5;
  float dist = roundedBoxSDF(px, halfSize, uRadius);
  float alpha = 1.0 - smoothstep(-1.5, 1.5, dist);
  if (alpha <= 0.01) discard;

  vec3 tex = texture2D(tMap, vUv).rgb;
  // Subtle clinical warm tint + soft forest vignette
  vec3 graded = mix(tex, vec3(0.067, 0.188, 0.165), 0.08);
  gl_FragColor = vec4(graded, alpha * uOpacity);
}
`;

export function FlexCarousel({
  items,
  preset = 'arch',
  intro = 'bloom',
  fit: _fit = 'natural',
  cardHeight = 0.62,
  gap = 14,
  radius = 14,
  bend = 0.22,
  dispersion = 0.15,
  squeeze = 0.15,
  focusOnClick = true,
  captions = true,
  captureWheel = false,
  followCursor: _followCursor = false,
  autoplay = false,
  className = '',
}: FlexCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollTargetRef = useRef(0);
  const scrollCurrentRef = useRef(0);

  const stepCarousel = (dir: -1 | 1) => {
    const next = (activeIndex + dir + items.length) % items.length;
    setActiveIndex(next);
    scrollTargetRef.current += dir;
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container || items.length === 0) return;

    const renderer = new Renderer({
      alpha: true,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, 1.5),
    });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.canvas.className = 'rb-flex-carousel__canvas';
    container.appendChild(gl.canvas);

    const camera = new Camera(gl, { fov: 40 });
    camera.position.z = 5.4;

    const scene = new Transform();
    const geometry = new Plane(gl, { width: 1, height: 1, widthSegments: 1, heightSegments: 1 });

    interface CardNode {
      mesh: Mesh;
      program: Program;
      aspect: number;
      index: number;
    }

    const nodes: CardNode[] = items.map((item, idx) => {
      const texture = new Texture(gl, { generateMipmaps: false });
      const program = new Program(gl, {
        vertex: VERT,
        fragment: FRAG,
        uniforms: {
          tMap: { value: texture },
          uSize: { value: [240, 300] },
          uRadius: { value: radius },
          uOpacity: { value: 1 },
        },
        transparent: true,
      });

      const node: CardNode = {
        mesh: new Mesh(gl, { geometry, program }),
        program,
        aspect: 0.82,
        index: idx,
      };
      node.mesh.setParent(scene);

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        texture.image = img;
        node.aspect = (img.naturalWidth || 800) / Math.max(1, img.naturalHeight || 1000);
      };
      img.src = item.image;
      return node;
    });

    let viewW = 10;
    let viewH = 5;
    const resize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(300, rect.width);
      const h = Math.max(300, rect.height);
      renderer.setSize(w, h);
      camera.perspective({ aspect: w / h });
      const fovRad = (camera.fov * Math.PI) / 180;
      viewH = 2 * Math.tan(fovRad / 2) * camera.position.z;
      viewW = viewH * (w / h);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const drag = { active: false, startX: 0, startTarget: 0, moved: false };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button')) return;
      drag.active = true;
      drag.startX = e.clientX;
      drag.startTarget = scrollTargetRef.current;
      drag.moved = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!drag.active) return;
      const dx = e.clientX - drag.startX;
      if (Math.abs(dx) > 6) drag.moved = true;
      scrollTargetRef.current = drag.startTarget - dx / 180;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!drag.active) return;
      drag.active = false;
      if (!drag.moved && focusOnClick) {
        const rect = container.getBoundingClientRect();
        const rel = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
        if (Math.abs(rel) > 0.14) {
          scrollTargetRef.current += rel > 0 ? 1 : -1;
        }
      }
      scrollTargetRef.current = Math.round(scrollTargetRef.current);
    };

    const onWheel = (e: WheelEvent) => {
      if (!captureWheel) return;
      e.preventDefault();
      scrollTargetRef.current += e.deltaY * 0.0025;
    };

    container.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    if (captureWheel) {
      container.addEventListener('wheel', onWheel, { passive: false });
    }

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    let rafId = 0;
    const start = performance.now();
    let lastIdx = 0;

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (!isVisible || document.hidden) return;

      const elapsed = (now - start) / 1000;
      if (autoplay && !drag.active) {
        scrollTargetRef.current += 0.003;
      }

      scrollCurrentRef.current += (scrollTargetRef.current - scrollCurrentRef.current) * 0.1;

      const rounded = ((Math.round(scrollCurrentRef.current) % items.length) + items.length) % items.length;
      if (rounded !== lastIdx) {
        lastIdx = rounded;
        setActiveIndex(rounded);
      }

      const introProgress = intro === 'bloom' ? Math.min(1, elapsed / 0.8) : 1;
      const worldHeight = viewH * cardHeight;
      const gapWorld = (gap / 500) * viewW;
      const spacing = worldHeight * 0.86 + gapWorld;
      const totalSpan = items.length * spacing;

      nodes.forEach((node) => {
        let offset = node.index - scrollCurrentRef.current;
        offset = ((((offset % items.length) + items.length) % items.length) + items.length / 2) % items.length - items.length / 2;

        const x = offset * spacing;
        const distNorm = Math.abs(offset);
        const archY = preset === 'arch' ? -Math.pow(distNorm, 1.45) * bend * 0.45 : 0;
        const z = -distNorm * dispersion * 1.1;
        const cardScale = (1 - Math.min(0.45, distNorm * squeeze * 0.35)) * (0.86 + 0.14 * introProgress);

        const w = Math.min(worldHeight * 1.15, worldHeight * Math.max(0.68, node.aspect));
        node.mesh.scale.set(w * cardScale, worldHeight * cardScale, 1);
        node.mesh.position.set(x, archY, z);
        node.mesh.rotation.z = preset === 'arch' ? -offset * bend * 0.14 : 0;

        node.program.uniforms.uSize.value = [w * 120, worldHeight * 120];
        node.program.uniforms.uOpacity.value = Math.max(0.35, 1 - distNorm * 0.22) * introProgress;
      });

      void totalSpan;
      renderer.render({ scene, camera });
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (captureWheel) {
        container.removeEventListener('wheel', onWheel);
      }
      if (gl.canvas.parentNode === container) {
        container.removeChild(gl.canvas);
      }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [items, preset, intro, cardHeight, gap, radius, bend, dispersion, squeeze, focusOnClick, captureWheel, autoplay]);

  const activeItem = items[activeIndex] ?? items[0];

  return (
    <div ref={containerRef} className={`rb-flex-carousel ${className}`.trim()}>
      {captions && activeItem && (
        <div className="rb-flex-carousel__controls">
          <div className="rb-flex-carousel__caption">
            <p className="font-serif-display text-base font-medium text-[#11302A]">
              {activeItem.title}
            </p>
            {activeItem.subtitle && (
              <p className="mt-0.5 text-xs text-[#1B1F1D]/75">{activeItem.subtitle}</p>
            )}
          </div>
          <div className="rb-flex-carousel__nav">
            <button
              type="button"
              onClick={() => stepCarousel(-1)}
              className="rb-flex-carousel__btn"
              aria-label="Previous gallery photo"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepCarousel(1)}
              className="rb-flex-carousel__btn"
              aria-label="Next gallery photo"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default FlexCarousel;
