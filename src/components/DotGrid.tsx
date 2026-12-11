import React, { useEffect, useRef } from 'react';
import './DotGrid.css';

export interface DotGridProps {
  baseColor?: string;
  activeColor?: string;
  shape?: 'circle' | 'square' | 'diamond';
  dotSize?: number;
  gap?: number;
  proximity?: number;
  strength?: number;
  bounce?: number;
  tension?: number;
  returnDuration?: number;
  shockRadius?: number;
  shockStrength?: number;
  swell?: number;
  stretch?: number;
  glow?: number;
  fade?: number;
  opacity?: number;
  intro?: boolean;
  className?: string;
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return [r, g, b];
  }
  const num = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(num)) return [0.3, 0.3, 0.35];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

const VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec4 aMotion; // x, y, vx, vy
layout(location = 2) in vec2 aState;  // energy, scale

uniform vec2 uResolution;
uniform float uDotSize;
uniform float uSwell;
uniform float uStretch;

out vec2 vLocal;
out float vEnergy;
out vec2 vScreenNorm;

void main() {
  float energy = clamp(aState.x, 0.0, 1.5);
  float popScale = max(aState.y, 0.0);

  vec2 vel = aMotion.zw;
  float speed = length(vel);
  vec2 dir = speed > 0.001 ? vel / speed : vec2(1.0, 0.0);
  vec2 perp = vec2(-dir.y, dir.x);

  float swellFactor = 1.0 + uSwell * clamp(energy, 0.0, 1.25);
  float stretchFactor = 1.0 + uStretch * clamp(speed * 0.055, 0.0, 2.4);

  // Pad quad by 1.5x so glow halo fades out smoothly before quad edge without clipping
  vec2 scaledCorner = vec2(aCorner.x * stretchFactor, aCorner.y) * (uDotSize * 1.5) * swellFactor * popScale;
  vec2 worldOffset = dir * scaledCorner.x + perp * scaledCorner.y;

  vec2 pos = aMotion.xy + worldOffset;
  vec2 ndc = (pos / uResolution) * 2.0 - 1.0;
  ndc.y = -ndc.y;

  gl_Position = vec4(ndc, 0.0, 1.0);
  vLocal = aCorner * 3.0; // -1.5 .. +1.5 (core circle sits at radius 1.0)
  vEnergy = energy;
  vScreenNorm = pos / uResolution;
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vLocal;
in float vEnergy;
in vec2 vScreenNorm;

uniform vec3 uBaseColor;
uniform vec3 uActiveColor;
uniform int uShape;
uniform float uGlow;
uniform float uFade;
uniform float uOpacity;

out vec4 outColor;

void main() {
  float dist = 0.0;
  if (uShape == 0) {
    dist = length(vLocal);
  } else if (uShape == 1) {
    dist = max(abs(vLocal.x), abs(vLocal.y));
  } else {
    dist = abs(vLocal.x) + abs(vLocal.y);
  }

  // Anti-aliased SDF + unclipped soft energy halo
  float coreAlpha = 1.0 - smoothstep(0.82, 1.02, dist);
  float halo = (1.0 - smoothstep(0.55, 1.48, dist)) * uGlow * clamp(vEnergy, 0.0, 1.0) * 0.6;
  float shapeAlpha = clamp(coreAlpha + halo, 0.0, 1.0);

  if (shapeAlpha <= 0.004) discard;

  float t = clamp(vEnergy, 0.0, 1.0);
  vec3 col = mix(uBaseColor, uActiveColor, t);
  col += uActiveColor * (uGlow * t * 0.35);

  // Optional edge vignette fade
  float edgeDist = length((vScreenNorm - 0.5) * 2.0);
  float edgeMask = 1.0 - smoothstep(0.75, 1.45, edgeDist) * clamp(uFade * 2.2, 0.0, 0.85);

  outColor = vec4(col, shapeAlpha * uOpacity * edgeMask);
}
`;

function compileShader(gl: WebGL2RenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

interface ShockWave {
  x: number;
  y: number;
  age: number;
  maxAge: number;
}

export const DotGrid: React.FC<DotGridProps> = ({
  baseColor = '#262933',
  activeColor = '#38BDF8',
  shape = 'circle',
  dotSize = 4,
  gap = 20,
  proximity = 150,
  strength = 1,
  bounce = 0.6,
  tension = 0.4,
  returnDuration = 0.8,
  shockRadius = 320,
  shockStrength = 5,
  swell = 0.8,
  stretch = 0.5,
  glow = 0.5,
  fade = 0.15,
  opacity = 0.85,
  intro = true,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const refreshRef = useRef<(() => void) | null>(null);

  const propsRef = useRef({
    baseColor,
    activeColor,
    shape,
    dotSize,
    gap,
    proximity,
    strength,
    bounce,
    tension,
    returnDuration,
    shockRadius,
    shockStrength,
    swell,
    stretch,
    glow,
    fade,
    opacity,
    intro,
  });

  propsRef.current = {
    baseColor,
    activeColor,
    shape,
    dotSize,
    gap,
    proximity,
    strength,
    bounce,
    tension,
    returnDuration,
    shockRadius,
    shockStrength,
    swell,
    stretch,
    glow,
    fade,
    opacity,
    intro,
  };

  useEffect(() => {
    refreshRef.current?.();
  }, [baseColor, activeColor, shape, dotSize, gap, proximity, strength, bounce, tension,
    returnDuration, shockRadius, shockStrength, swell, stretch, glow, fade, opacity, intro]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    });

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    };
    const shocks: ShockWave[] = [];

    let width = Math.max(1, container.clientWidth);
    let height = Math.max(1, container.clientHeight);
    let cols = 0;
    let rows = 0;
    let count = 0;

    // Physics buffers
    let homeX = new Float32Array(0);
    let homeY = new Float32Array(0);
    let introDist = new Float32Array(0);
    let motionBuf = new Float32Array(0); // [x, y, vx, vy]
    let stateBuf = new Float32Array(0); // [energy, scale]

    // WebGL2 objects
    let program: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let quadVbo: WebGLBuffer | null = null;
    let motionVbo: WebGLBuffer | null = null;
    let stateVbo: WebGLBuffer | null = null;
    let uResLoc: WebGLUniformLocation | null = null;
    let uDotSizeLoc: WebGLUniformLocation | null = null;
    let uSwellLoc: WebGLUniformLocation | null = null;
    let uStretchLoc: WebGLUniformLocation | null = null;
    let uBaseColLoc: WebGLUniformLocation | null = null;
    let uActiveColLoc: WebGLUniformLocation | null = null;
    let uShapeLoc: WebGLUniformLocation | null = null;
    let uGlowLoc: WebGLUniformLocation | null = null;
    let uFadeLoc: WebGLUniformLocation | null = null;
    let uOpacityLoc: WebGLUniformLocation | null = null;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (vs && fs) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.deleteProgram(program);
            program = null;
          }
        }
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }

      if (program) {
        vao = gl.createVertexArray();
        gl.bindVertexArray(vao);

        quadVbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
        const quadVerts = new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]);
        gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.vertexAttribDivisor(0, 0);

        motionVbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, motionVbo);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
        gl.vertexAttribDivisor(1, 1);

        stateVbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, stateVbo);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);
        gl.vertexAttribDivisor(2, 1);

        gl.bindVertexArray(null);

        uResLoc = gl.getUniformLocation(program, 'uResolution');
        uDotSizeLoc = gl.getUniformLocation(program, 'uDotSize');
        uSwellLoc = gl.getUniformLocation(program, 'uSwell');
        uStretchLoc = gl.getUniformLocation(program, 'uStretch');
        uBaseColLoc = gl.getUniformLocation(program, 'uBaseColor');
        uActiveColLoc = gl.getUniformLocation(program, 'uActiveColor');
        uShapeLoc = gl.getUniformLocation(program, 'uShape');
        uGlowLoc = gl.getUniformLocation(program, 'uGlow');
        uFadeLoc = gl.getUniformLocation(program, 'uFade');
        uOpacityLoc = gl.getUniformLocation(program, 'uOpacity');
      }
    }

    let rafId = 0;
    let lastTime = 0;
    let elapsed = 0;
    let visible = true;
    let gridDotSize = dotSize;
    let gridGap = gap;

    const schedule = () => {
      if (!rafId && visible && !document.hidden) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };
    const rebuildGrid = () => {
      const p = propsRef.current;
      gridDotSize = p.dotSize;
      gridGap = p.gap;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, container.clientWidth || window.innerWidth);
      height = Math.max(1, container.clientHeight || window.innerHeight);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const step = Math.max(6, p.dotSize + p.gap);
      cols = Math.ceil(width / step) + 1;
      rows = Math.ceil(height / step) + 1;
      count = cols * rows;

      const offsetX = (width - (cols - 1) * step) * 0.5;
      const offsetY = (height - (rows - 1) * step) * 0.5;
      const centerX = width * 0.5;
      const centerY = height * 0.5;
      const maxDist = Math.max(1, Math.hypot(centerX, centerY));

      homeX = new Float32Array(count);
      homeY = new Float32Array(count);
      introDist = new Float32Array(count);
      motionBuf = new Float32Array(count * 4);
      stateBuf = new Float32Array(count * 2);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const x = offsetX + c * step;
          const y = offsetY + r * step;
          homeX[i] = x;
          homeY[i] = y;
          introDist[i] = Math.hypot(x - centerX, y - centerY) / maxDist;

          const m4 = i * 4;
          motionBuf[m4] = x;
          motionBuf[m4 + 1] = y;
          motionBuf[m4 + 2] = 0;
          motionBuf[m4 + 3] = 0;

          const s2 = i * 2;
          stateBuf[s2] = 0;
          stateBuf[s2 + 1] = p.intro ? 0 : 1;
        }
      }

      if (gl && motionVbo && stateVbo) {
        gl.bindBuffer(gl.ARRAY_BUFFER, motionVbo);
        gl.bufferData(gl.ARRAY_BUFFER, motionBuf, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, stateVbo);
        gl.bufferData(gl.ARRAY_BUFFER, stateBuf, gl.DYNAMIC_DRAW);
      }
    };

    rebuildGrid();

    const ro = new ResizeObserver(() => { rebuildGrid(); schedule(); });
    ro.observe(container);

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointer.active) {
        pointer.vx = Math.max(-28, Math.min(28, (nx - pointer.x) * 0.32));
        pointer.vy = Math.max(-28, Math.min(28, (ny - pointer.y) * 0.32));
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = nx >= -200 && nx <= rect.width + 200 && ny >= -200 && ny <= rect.height + 200;
      schedule();
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      if (cx >= 0 && cx <= rect.width && cy >= 0 && cy <= rect.height) {
        shocks.push({ x: cx, y: cy, age: 0, maxAge: 0.65 });
        schedule();
      }
    };

    const onWindowBlur = () => {
      pointer.active = false;
      schedule();
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('click', onClick, { passive: true });
    window.addEventListener('blur', onWindowBlur);

    // Fallback 2D context if WebGL2 fails
    const ctx2d = !gl || !program ? canvas.getContext('2d') : null;

    const tick = (now: number) => {
      rafId = 0;
      const dt = lastTime ? Math.min(0.033, Math.max(0.004, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;
      elapsed += dt;

      const p = propsRef.current;
      const proxSq = p.proximity * p.proximity;
      const kSpring = (1 / Math.max(0.15, p.returnDuration)) * 18.0;
      const damping = Math.max(0.72, Math.min(0.96, 0.94 - (1 - p.bounce) * 0.14));
      const neighborK = p.tension * 7.5;

      // Update active shockwaves
      for (let s = shocks.length - 1; s >= 0; s--) {
        shocks[s].age += dt;
        if (shocks[s].age >= shocks[s].maxAge) {
          shocks.splice(s, 1);
        }
      }

      // Decay pointer velocity
      pointer.vx *= 0.84;
      pointer.vy *= 0.84;

      let moving = false;
      // Step physics
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const m4 = i * 4;
          const s2 = i * 2;

          let x = motionBuf[m4];
          let y = motionBuf[m4 + 1];
          let vx = motionBuf[m4 + 2];
          let vy = motionBuf[m4 + 3];
          let energy = stateBuf[s2];

          // Intro radial pop-in wave
          if (p.intro) {
            const targetScale = elapsed > introDist[i] * 0.55 ? 1.0 : 0.0;
            const curScale = stateBuf[s2 + 1];
            stateBuf[s2 + 1] = curScale + (targetScale - curScale) * Math.min(1, dt * 9.5);
          } else {
            stateBuf[s2 + 1] = 1.0;
          }

          // Cursor proximity repulsion + directional wake
          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < proxSq && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const falloff = 1.0 - dist / p.proximity;
              const push = falloff * falloff * p.strength * 14.0;
              vx += (dx / dist) * push + pointer.vx * falloff * 0.06;
              vy += (dy / dist) * push + pointer.vy * falloff * 0.06;
              energy = Math.max(energy, Math.min(0.85, falloff * 0.72));
            }
          }

          // Click shockwaves
          for (let s = 0; s < shocks.length; s++) {
            const sw = shocks[s];
            const progress = sw.age / sw.maxAge;
            const waveR = progress * p.shockRadius;
            const band = 56;
            const dx = x - sw.x;
            const dy = y - sw.y;
            const dist = Math.hypot(dx, dy);
            const deltaBand = Math.abs(dist - waveR);
            if (deltaBand < band && dist > 0.001) {
              const waveMask = (1.0 - deltaBand / band) * (1.0 - progress);
              const impulse = waveMask * p.shockStrength * 22.0;
              vx += (dx / dist) * impulse;
              vy += (dy / dist) * impulse;
              energy = Math.max(energy, Math.min(1.4, waveMask * 1.4));
            }
          }

          // Home return spring
          vx += (homeX[i] - x) * kSpring * dt;
          vy += (homeY[i] - y) * kSpring * dt;

          // Neighbor tension coupling
          if (neighborK > 0.01) {
            let avgDx = 0;
            let avgDy = 0;
            let nCount = 0;
            if (c > 0) {
              const ni = (i - 1) * 4;
              avgDx += motionBuf[ni] - homeX[i - 1];
              avgDy += motionBuf[ni + 1] - homeY[i - 1];
              nCount++;
            }
            if (c < cols - 1) {
              const ni = (i + 1) * 4;
              avgDx += motionBuf[ni] - homeX[i + 1];
              avgDy += motionBuf[ni + 1] - homeY[i + 1];
              nCount++;
            }
            if (r > 0) {
              const ni = (i - cols) * 4;
              avgDx += motionBuf[ni] - homeX[i - cols];
              avgDy += motionBuf[ni + 1] - homeY[i - cols];
              nCount++;
            }
            if (r < rows - 1) {
              const ni = (i + cols) * 4;
              avgDx += motionBuf[ni] - homeX[i + cols];
              avgDy += motionBuf[ni + 1] - homeY[i + cols];
              nCount++;
            }
            if (nCount > 0) {
              const curDx = x - homeX[i];
              const curDy = y - homeY[i];
              vx += (avgDx / nCount - curDx) * neighborK * dt;
              vy += (avgDy / nCount - curDy) * neighborK * dt;
            }
          }

          vx *= damping;
          vy *= damping;
          x += vx * dt * 16.0;
          y += vy * dt * 16.0;

          const speedEnergy = Math.min(1.0, Math.hypot(vx, vy) * 0.035);
          energy = Math.max(speedEnergy, energy * Math.pow(0.06, dt));

          if (Math.abs(x - homeX[i]) > 0.001 || Math.abs(y - homeY[i]) > 0.001 ||
              Math.abs(vx) > 0.001 || Math.abs(vy) > 0.001 || energy > 0.00001 ||
              (p.intro && stateBuf[s2 + 1] < 0.99999)) moving = true;
          motionBuf[m4] = x;
          motionBuf[m4 + 1] = y;
          motionBuf[m4 + 2] = vx;
          motionBuf[m4 + 3] = vy;
          stateBuf[s2] = energy;
        }
      }

      if (gl && program && vao && motionVbo && stateVbo) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        gl.useProgram(program);
        gl.bindVertexArray(vao);

        gl.bindBuffer(gl.ARRAY_BUFFER, motionVbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, motionBuf);
        gl.bindBuffer(gl.ARRAY_BUFFER, stateVbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, stateBuf);

        const baseRgb = hexToRgbNorm(p.baseColor);
        const activeRgb = hexToRgbNorm(p.activeColor);
        const shapeId = p.shape === 'square' ? 1 : p.shape === 'diamond' ? 2 : 0;

        gl.uniform2f(uResLoc, width, height);
        gl.uniform1f(uDotSizeLoc, p.dotSize);
        gl.uniform1f(uSwellLoc, p.swell);
        gl.uniform1f(uStretchLoc, p.stretch);
        gl.uniform3f(uBaseColLoc, baseRgb[0], baseRgb[1], baseRgb[2]);
        gl.uniform3f(uActiveColLoc, activeRgb[0], activeRgb[1], activeRgb[2]);
        gl.uniform1i(uShapeLoc, shapeId);
        gl.uniform1f(uGlowLoc, p.glow);
        gl.uniform1f(uFadeLoc, p.fade);
        gl.uniform1f(uOpacityLoc, p.opacity);

        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
        gl.bindVertexArray(null);
      } else if (ctx2d) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.clearRect(0, 0, width, height);
        ctx2d.globalAlpha = p.opacity;
        for (let i = 0; i < count; i++) {
          const x = motionBuf[i * 4];
          const y = motionBuf[i * 4 + 1];
          const e = Math.min(1, stateBuf[i * 2]);
          const sc = stateBuf[i * 2 + 1];
          const r = p.dotSize * 0.5 * (1 + p.swell * e) * sc;
          ctx2d.fillStyle = e > 0.2 ? p.activeColor : p.baseColor;
          ctx2d.beginPath();
          ctx2d.arc(x, y, r, 0, Math.PI * 2);
          ctx2d.fill();
        }
      }

      if (pointer.active || moving || shocks.length > 0) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      if (document.hidden || !visible) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        schedule();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      onVisibility();
    });
    observer.observe(container);
    document.addEventListener('visibilitychange', onVisibility);
    refreshRef.current = () => {
      if (gridDotSize !== propsRef.current.dotSize || gridGap !== propsRef.current.gap) rebuildGrid();
      schedule();
    };
    schedule();

    return () => {
      cancelAnimationFrame(rafId);
      refreshRef.current = null;
      ro.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('blur', onWindowBlur);
      if (gl) {
        if (quadVbo) gl.deleteBuffer(quadVbo);
        if (motionVbo) gl.deleteBuffer(motionVbo);
        if (stateVbo) gl.deleteBuffer(stateVbo);
        if (vao) gl.deleteVertexArray(vao);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  return (
    <div ref={containerRef} className={`dot-grid-container ${className}`}>
      <canvas ref={canvasRef} />
    </div>
  );
};

export default DotGrid;
