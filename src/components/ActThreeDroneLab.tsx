import React, { Suspense, lazy } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { DRONE_STAGES, DroneStageSpec } from '../data/taiData';
import type { DroneScrollState } from './TaiDrone3DScene';
import { DotGrid } from './DotGrid';
import { SceneErrorBoundary, SceneFallback } from './SceneFallback';

const TaiDrone3DScene = lazy(() => import('./TaiDrone3DScene').then((module) => ({ default: module.TaiDrone3DScene })));

interface ActThreeDroneLabProps {
  scrollProgress: number;
  droneScrollRef: React.MutableRefObject<DroneScrollState>;
  onNavigate: (targetProgress: number) => void;
  onReplayAssembly: () => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

const STAGE_WINDOWS: {
  id: DroneStageSpec['id'];
  label: string;
  start: number;
  end: number;
  target: number;
}[] = [
  { id: '3A', label: 'Airframe', start: 0.46, end: 0.52, target: 0.49 },
  { id: '3B', label: 'Optics', start: 0.52, end: 0.58, target: 0.55 },
  { id: '3C', label: 'Terrain', start: 0.58, end: 0.64, target: 0.61 },
  { id: '3D', label: 'Exploded', start: 0.64, end: 0.71, target: 0.685 },
  { id: '3E', label: 'Takeoff', start: 0.71, end: 0.76, target: 0.735 },
];

function stageOpacity(scroll: number, start: number, end: number, isFirst = false) {
  const fadeIn = isFirst
    ? smoothstep(0.455, 0.478, scroll)
    : smoothstep(start, start + 0.018, scroll);
  const fadeOut = 1 - smoothstep(end - 0.018, end, scroll);
  return clamp01(fadeIn * fadeOut);
}

/**
 * Formats telemetry values so numbers/units use monospace subtly while words stay humanist.
 */
const TelemetryValue: React.FC<{ value: string }> = ({ value }) => {
  const hasNumericTelemetry = /\d|±/.test(value);
  return (
    <span className={hasNumericTelemetry ? 'font-telemetry text-[13px]' : 'font-sans text-[13px] font-medium'}>
      {value}
    </span>
  );
};

export const ActThreeDroneLab: React.FC<ActThreeDroneLabProps> = ({
  scrollProgress,
  droneScrollRef,
  onNavigate,
  onReplayAssembly,
}) => {
  if (scrollProgress < 0.435 || scrollProgress > 0.762) return null;

  const containerFadeIn = smoothstep(0.435, 0.46, scrollProgress);
  const containerFadeOut = 1 - smoothstep(0.742, 0.76, scrollProgress);
  const containerOpacity = containerFadeIn * containerFadeOut;

  const op3A = stageOpacity(scrollProgress, 0.46, 0.52, true);
  const op3B = stageOpacity(scrollProgress, 0.52, 0.58);
  const op3C = stageOpacity(scrollProgress, 0.58, 0.64);
  const op3D = stageOpacity(scrollProgress, 0.64, 0.71);
  const op3E = stageOpacity(scrollProgress, 0.71, 0.758);

  const stageOpacities: Record<DroneStageSpec['id'], number> = {
    '3A': op3A,
    '3B': op3B,
    '3C': op3C,
    '3D': op3D,
    '3E': op3E,
  };

  return (
    <section
      aria-label="Act III: Drone-Matic 3D Engineering Showcase"
      className="fixed inset-0 z-10 overflow-hidden bg-[#101114] text-[#F5F5F7]"
      style={{
        opacity: containerOpacity,
        pointerEvents: scrollProgress >= 0.455 && scrollProgress <= 0.755 ? 'auto' : 'none',
        touchAction: 'pan-y',
      }}
    >
      {/* Layer 0: Calm, Low-Sensitivity WebGL2 DotGrid */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <DotGrid
          baseColor="#3A4256"
          activeColor="#38BDF8"
          shape="circle"
          dotSize={4}
          gap={22}
          proximity={105}
          strength={0.35}
          bounce={0.45}
          tension={0.28}
          returnDuration={0.95}
          shockRadius={220}
          shockStrength={2.0}
          swell={0.38}
          stretch={0.22}
          glow={0.28}
          fade={0.14}
          opacity={0.58}
          intro={true}
        />
      </div>

      {/* Layer 1: Transparent Full-Screen 3D Studio Canvas */}
      <div className="pointer-events-none absolute inset-0 z-[1]" style={{ background: 'transparent' }}>
        <SceneErrorBoundary fallback={<SceneFallback image="images/builds/drone-1.jpeg" label="Drone" />}>
          <Suspense fallback={<SceneFallback image="images/builds/drone-1.jpeg" label="Loading drone" />}>
            <TaiDrone3DScene scrollRef={droneScrollRef} />
          </Suspense>
        </SceneErrorBoundary>
      </div>

      {/* Subtle vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            'radial-gradient(circle at 65% 45%, transparent 35%, rgba(16,17,20,0.42) 100%)',
        }}
      />

      {/* Stage 3A — Overview */}
      {(() => {
        const spec = DRONE_STAGES[0];
        return (
          <div
            className="pointer-events-none absolute max-sm:bottom-[max(1.75rem,calc(env(safe-area-inset-bottom)+1.25rem))] max-sm:left-4 max-sm:right-4 sm:bottom-12 sm:left-12 sm:right-6 z-10 max-w-md transition-transform duration-300"
            style={{
              opacity: op3A,
              transform: `translate3d(0, ${(1 - op3A) * 24}px, 0)`,
            }}
          >
            <h2 className="font-display text-[26px] sm:text-4xl lg:text-[44px] font-semibold leading-[1.12] sm:leading-[1.1] tracking-[-0.02em] text-[#F5F5F7]">
              {spec.title}
            </h2>
            {spec.subtitle && (
              <p className="mt-2 sm:mt-3 font-sans text-[13px] sm:text-[15px] leading-[1.55] sm:leading-[1.6] text-[#9CA3AF]">
                {spec.subtitle}
              </p>
            )}
          </div>
        );
      })()}

      {/* Stages 3B, 3C, 3D — Left-Pinned Rounded Cards + 2x3 Spec Grid */}
      {DRONE_STAGES.slice(1, 4).map((spec) => {
        const op = stageOpacities[spec.id];
        if (op <= 0.01) return null;
        return (
          <div
            key={spec.id}
            className="pointer-events-none absolute max-md:inset-x-4 max-md:bottom-[max(1.25rem,calc(env(safe-area-inset-bottom)+0.75rem))] md:inset-y-0 md:left-12 z-10 flex items-end md:items-center md:max-w-md md:pr-4"
            style={{
              opacity: op,
              transform: `translate3d(0, ${(1 - op) * 20}px, 0)`,
            }}
          >
            <div className="w-full rounded-2xl border border-white/[0.12] bg-[#101114]/[0.78] md:bg-[#101114]/[0.68] p-4 md:p-6 backdrop-blur-md shadow-2xl">
              <h2 className="font-display text-xl sm:text-2xl md:text-4xl font-semibold leading-[1.15] md:leading-[1.12] tracking-[-0.02em] text-[#F5F5F7]">
                {spec.title}
              </h2>

              {/* 2x3 Spec Grid with Soft Rounded Inner Cells */}
              <div className="mt-3 md:mt-5 grid grid-cols-2 gap-2 md:gap-2.5">
                {spec.grid?.map((cell) => (
                  <div
                    key={cell.label}
                    className="rounded-xl border border-white/[0.1] bg-white/[0.025] p-2.5 md:p-3"
                  >
                    <div className="font-sans text-[10px] md:text-[11px] font-medium text-[#8E929B]">
                      {cell.label}
                    </div>
                    <div className="mt-0.5 md:mt-1 text-[#F5F5F7]">
                      <TelemetryValue value={cell.value} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}

      {/* Stage 3E — Reassembly & Takeoff Finale */}
      {(() => {
        const spec = DRONE_STAGES[4];
        return (
          <div
            className="absolute inset-x-0 max-sm:bottom-[max(1.5rem,calc(env(safe-area-inset-bottom)+1rem))] sm:bottom-12 z-10 flex flex-col items-center justify-center px-4 sm:px-6 text-center"
            style={{
              opacity: op3E,
              transform: `translate3d(0, ${(1 - op3E) * 24}px, 0)`,
              pointerEvents: op3E > 0.35 ? 'auto' : 'none',
            }}
          >
            <h2 className="font-display text-[26px] leading-tight sm:text-5xl font-semibold tracking-[-0.02em] text-[#F5F5F7]">
              {spec.title}
            </h2>
            <p className="mt-1.5 sm:mt-2 max-w-lg font-sans text-[13px] sm:text-[15px] leading-[1.55] sm:leading-[1.6] text-[#9CA3AF]">
              {spec.subtitle}
            </p>
            <div className="mt-4 sm:mt-5 flex max-sm:w-full max-sm:max-w-xs flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onReplayAssembly}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F5F5F7] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-[13px] font-semibold text-[#101114] transition hover:bg-[#38BDF8]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Assembly</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(0.215)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-[13px] font-semibold text-[#F5F5F7] backdrop-blur-md transition hover:border-white/35 hover:bg-white/10"
              >
                <Trophy className="w-4 h-4 text-[#F59E0B]" />
                <span>View Competition Record</span>
              </button>
            </div>
          </div>
        );
      })()}

      {/* Right-Side Humanist Stage Stepper */}
      <aside
        aria-label="Drone engineering stages"
        className="hidden md:flex fixed right-7 top-1/2 -translate-y-1/2 z-10 flex-col items-end gap-2.5"
      >
        {STAGE_WINDOWS.map((st) => {
          const active = scrollProgress >= st.start && scrollProgress < st.end;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => onNavigate(st.target)}
              className={`group flex items-center gap-3 font-sans text-xs font-medium transition-colors ${
                active ? 'text-[#F5F5F7]' : 'text-[#8E929B] hover:text-[#F5F5F7]'
              }`}
            >
              <span>{st.label}</span>
              <span
                className={`h-[2px] rounded-full transition-all duration-300 ${
                  active ? 'w-6 bg-[#38BDF8]' : 'w-3 bg-white/20 group-hover:w-5 group-hover:bg-white/50'
                }`}
              />
            </button>
          );
        })}
      </aside>
    </section>
  );
};
