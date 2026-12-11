import React, { Suspense, lazy } from 'react';
import type { PortalScrollState } from './TaiLogo3DScene';
import { SceneErrorBoundary, SceneFallback } from './SceneFallback';

const TaiLogo3DScene = lazy(() => import('./TaiLogo3DScene').then((module) => ({ default: module.TaiLogo3DScene })));

interface ActTwoPortalProps {
  scrollProgress: number;
  portalScrollRef: React.MutableRefObject<PortalScrollState>;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

function mixHex(hexA: string, hexB: string, t: number): string {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(lerp(ar, br, t));
  const g = Math.round(lerp(ag, bg, t));
  const bl = Math.round(lerp(ab, bb, t));
  return `rgb(${r}, ${g}, ${bl})`;
}

export const ActTwoPortal: React.FC<ActTwoPortalProps> = ({
  scrollProgress,
  portalScrollRef,
}) => {
  if (scrollProgress < 0.295 || scrollProgress > 0.478) return null;

  // Iris expansion: 30% -> 35.5%
  const irisT = smoothstep(0.30, 0.355, scrollProgress);
  const entryOpacity = smoothstep(0.295, 0.312, scrollProgress);
  const logoFadeIn = smoothstep(0.31, 0.34, scrollProgress);

  // Atmospheric Climb Stage Blending:
  // 30% - 36%: Troposphere (#5B8FD9 -> #F3C6A5)
  // 36% - 41%: Upper Stratosphere (#1E3A8A -> #090D16)
  // 41% - 46%: Outer Space Blackout (#101114 -> #101114)
  const stratoT = smoothstep(0.355, 0.405, scrollProgress);
  const spaceT = smoothstep(0.405, 0.445, scrollProgress);

  const topDayToStrato = mixHex('#5B8FD9', '#1E3A8A', stratoT);
  const topColor = mixHex(topDayToStrato, '#101114', spaceT);

  const midDayToStrato = mixHex('#8CB6E8', '#0F1C3F', stratoT);
  const midColor = mixHex(midDayToStrato, '#101114', spaceT);

  const botDayToStrato = mixHex('#F3C6A5', '#090D16', stratoT);
  const botColor = mixHex(botDayToStrato, '#101114', spaceT);

  // Curved electric-cyan atmospheric horizon glow (#38BDF8) peaking in stratosphere (36% - 42%)
  const cyanLimbOpacity =
    smoothstep(0.35, 0.385, scrollProgress) * (1 - smoothstep(0.415, 0.445, scrollProgress));

  // Final blackout fade over logo zoom into Act III (#101114)
  const blackoutT = smoothstep(0.435, 0.46, scrollProgress);
  const exitFade = 1 - smoothstep(0.46, 0.478, scrollProgress);

  const insetV = (1 - irisT) * 36;
  const insetH = (1 - irisT) * 40;
  const radiusPx = Math.round((1 - irisT) * 24);
  const skyScale = 1.1 - irisT * 0.1;

  return (
    <section
      aria-label="Act II: Atmosphere-to-Space Ascent & 3D TAI Logo"
      className="fixed inset-0 z-20 pointer-events-none"
      style={{ opacity: entryOpacity * exitFade }}
    >
      <div
        className="relative h-full w-full overflow-hidden"
        style={{
          clipPath: `inset(${insetV.toFixed(2)}% ${insetH.toFixed(2)}% ${insetV.toFixed(2)}% ${insetH.toFixed(2)}% round ${radiusPx}px)`,
          WebkitClipPath: `inset(${insetV.toFixed(2)}% ${insetH.toFixed(2)}% ${insetV.toFixed(2)}% ${insetH.toFixed(2)}% round ${radiusPx}px)`,
          willChange: 'clip-path',
        }}
      >
        {/* Multi-stage sky backdrop with subtle parallax scale */}
        <div
          className="absolute inset-0"
          style={{
            transform: `scale(${skyScale.toFixed(4)})`,
            background: `linear-gradient(180deg, ${topColor} 0%, ${midColor} 55%, ${botColor} 100%)`,
            willChange: 'transform',
          }}
        >
          {/* Warm troposphere sun haze fading out into stratosphere */}
          <div
            className="absolute inset-0"
            style={{
              opacity: 1 - stratoT,
              background:
                'radial-gradient(circle at 50% 82%, rgba(243,198,165,0.9) 0%, rgba(91,143,217,0.2) 45%, transparent 75%)',
            }}
          />

          {/* Curved electric-cyan atmospheric horizon glow (#38BDF8) */}
          <div
            className="absolute inset-0"
            style={{
              opacity: cyanLimbOpacity,
              background:
                'radial-gradient(130% 42% at 50% 105%, rgba(56,189,248,0.52) 0%, rgba(30,58,138,0.28) 46%, transparent 76%)',
            }}
          />
          <div
            className="absolute -bottom-[28vh] left-[-15vw] right-[-15vw] h-[36vh] rounded-[100%] blur-xl"
            style={{
              opacity: cyanLimbOpacity * 0.85,
              borderTop: '2px solid rgba(56,189,248,0.65)',
              boxShadow: '0 -12px 48px rgba(56,189,248,0.45)',
            }}
          />
        </div>

        {/* Always-100vwx100vh 3D Volumetric Clouds + Starlight + TAI Winged-A Logo */}
        <div className="relative z-10 h-full w-full" style={{ opacity: logoFadeIn }}>
          <SceneErrorBoundary fallback={<SceneFallback image="images/tai-logo.png" label="TAI logo" />}>
            <Suspense fallback={<SceneFallback image="images/tai-logo.png" label="Loading TAI logo" />}>
              <TaiLogo3DScene scrollRef={portalScrollRef} />
            </Suspense>
          </SceneErrorBoundary>
        </div>

        {/* Pitch-black #101114 handoff into Act III 3D Drone Lab */}
        <div
          className="absolute inset-0 z-30 bg-[#101114]"
          style={{ opacity: blackoutT }}
        />
      </div>
    </section>
  );
};
