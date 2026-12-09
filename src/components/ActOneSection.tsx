import React, { useEffect, useRef, useState } from 'react';
import { animate, stagger, spring } from 'animejs';
import { ArrowDown, ArrowUpRight, Sparkles } from 'lucide-react';
import { AircraftMilestone, MILESTONE_CARDS } from '../data/taiData';
import { BalsaGliderSvg } from './PixelAeroIcons';
import { CardMedia } from './BlueprintArtwork';
import { useViewportSize } from '../utils/useViewportSize';

interface ActOneSectionProps {
  scrollProgress: number;
  onSelectCard: (card: AircraftMilestone) => void;
  onNavigate: (targetProgress: number) => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export const ActOneSection: React.FC<ActOneSectionProps> = ({
  scrollProgress,
  onSelectCard,
  onNavigate,
}) => {
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const { width: viewportWidth, height: viewportHeight } = useViewportSize();

  // Anime.js v4 staggered spring entrance for headline letters, subcopy, and balsa glider
  useEffect(() => {
    const root = heroContainerRef.current;
    if (!root) return;

    const letterTargets = root.querySelectorAll('.tai-hero-char');
    const gliderEl = root.querySelector('.tai-balsa-glider');
    const subTargets = root.querySelectorAll('.tai-hero-sub');

    const charAnim = animate(letterTargets, {
      opacity: [0, 1],
      translateY: [48, 0],
      scale: [0.9, 1],
      delay: stagger(32, { start: 120 }),
      ease: spring({ bounce: 0.32, duration: 680 }),
    });

    const subAnim = animate(subTargets, {
      opacity: [0, 1],
      translateY: [18, 0],
      delay: stagger(90, { start: 520 }),
      duration: 620,
      ease: 'outQuad',
    });

    let gliderAnim: ReturnType<typeof animate> | null = null;
    if (gliderEl) {
      gliderAnim = animate(gliderEl, {
        translateX: ['-18vw', '108vw'],
        translateY: ['14vh', '-26vh'],
        rotate: [-8, -16],
        opacity: [0, 1, 1, 0],
        duration: 3200,
        delay: 180,
        ease: 'inOutSine',
      });
    }

    return () => {
      charAnim.revert();
      subAnim.revert();
      gliderAnim?.revert();
    };
  }, []);

  if (scrollProgress >= 0.315) return null;

  const heroFadeOut = smoothstep(0.06, 0.105, scrollProgress);
  const heroOpacity = 1 - heroFadeOut;
  const heroTranslateY = -heroFadeOut * 64;

  const wheelFadeIn = smoothstep(0.085, 0.12, scrollProgress);
  const exitT = smoothstep(0.26, 0.308, scrollProgress);
  const exitOpacity = 1 - smoothstep(0.268, 0.308, scrollProgress);

  const gatherT = smoothstep(0.13, 0.165, scrollProgress);
  const wheelT = smoothstep(0.175, 0.21, scrollProgress);
  const wheelSpinT = clamp01((Math.min(scrollProgress, 0.26) - 0.19) / 0.07);

  const headlineText = 'We Talk in Machs.';
  const isCompact = viewportWidth < 768;
  const fanSpreadX = isCompact
    ? Math.min(viewportWidth * 0.115, 48)
    : Math.min(viewportWidth * 0.105, 148);
  const wheelRadiusX = isCompact
    ? Math.max(96, Math.min(viewportWidth * 0.3, 145))
    : Math.min(viewportWidth * 0.33, 440);
  const wheelRadiusZ = isCompact ? 85 : 210;

  return (
    <section
      aria-label="Act I: Kinetic Hero & Fleet Wheel"
      className="fixed inset-0 z-10 overflow-hidden bg-[#F1ECEA] text-[#1F2430]"
      style={{ touchAction: 'pan-y' }}
    >
      {/* Subtle architectural grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.38]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(31,36,48,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(31,36,48,0.045) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* PART 1: KINETIC HERO */}
      <div
        ref={heroContainerRef}
        className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 pt-20 text-center"
        style={{
          opacity: heroOpacity,
          transform: `translate3d(0, ${heroTranslateY}px, 0)`,
          pointerEvents: heroOpacity > 0.15 ? 'auto' : 'none',
        }}
      >
        <div
          className="tai-balsa-glider pointer-events-none fixed left-0 top-1/2 z-30 opacity-0"
          style={{ willChange: 'transform, opacity' }}
        >
          <BalsaGliderSvg className="w-28 md:w-36 h-auto drop-shadow-md" />
        </div>

        {/* Welcoming Display Headline */}
        <h1 className="max-w-5xl font-display text-[42px] sm:text-7xl lg:text-[90px] font-semibold leading-[1.04] sm:leading-[1.02] tracking-[-0.02em] text-[#1F2430]">
          {headlineText.split('').map((ch, idx) => (
            <span
              key={idx}
              className="tai-hero-char inline-block"
              style={{ whiteSpace: ch === ' ' ? 'pre' : 'normal' }}
            >
              {ch}
            </span>
          ))}
        </h1>

        {/* Humanist Body Subcopy */}
        <p className="tai-hero-sub mt-5 sm:mt-6 max-w-2xl font-sans text-[15px] sm:text-lg font-normal leading-[1.6] text-[#55515A]">
          VIT Chennai’s first aeromodelling &amp; aerial-robotics team. Designing,
          fabricating, and flying autonomous UAVs and competition aircraft since 2017.
        </p>

        {/* Soft Rounded Action Buttons */}
        <div className="tai-hero-sub mt-7 sm:mt-9 flex max-sm:w-full max-sm:max-w-xs flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate(0.22)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F2430] px-5 py-3 sm:px-6 sm:py-3.5 text-sm font-semibold text-[#F1ECEA] shadow-lg shadow-[#1F2430]/15 transition hover:bg-[#11151E]"
          >
            <span>Explore Fleet &amp; Podiums</span>
            <ArrowDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate(0.485)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#1F2430]/[0.18] bg-white/80 px-5 py-3 sm:px-6 sm:py-3.5 text-sm font-semibold text-[#1F2430] backdrop-blur-sm transition hover:bg-white"
          >
            <Sparkles className="h-4 w-4 text-[#0284C7]" />
            <span>Enter 3D Drone Lab</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        {/* Bottom Scroll Cue */}
        <div className="tai-hero-sub absolute max-sm:bottom-[max(1.75rem,calc(env(safe-area-inset-bottom)+1.25rem))] sm:bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-xs font-medium text-[#7C757A]">
          <span>Scroll to launch</span>
          <div className="h-5 w-[1.5px] rounded-full bg-gradient-to-b from-[#1F2430]/35 to-transparent" />
        </div>
      </div>

      {/* PART 2: PINNED 8-CARD WHEEL + HANGAR DOOR CLEARANCE */}
      <div
        className="absolute inset-0 z-20 flex flex-col items-center justify-between pt-20 sm:pt-24 pb-8 sm:pb-10 px-4 sm:px-8"
        style={{
          opacity: wheelFadeIn,
          pointerEvents: wheelFadeIn > 0.25 && exitT < 0.7 ? 'auto' : 'none',
        }}
      >
        <div
          className="relative z-30 flex flex-col items-center text-center max-w-3xl"
          style={{
            opacity: exitOpacity,
            transform: `translate3d(0, ${-exitT * 48}px, 0)`,
            willChange: 'transform, opacity',
          }}
        >
          <h2 className="mt-1 sm:mt-2 font-display text-[26px] leading-tight sm:text-5xl font-semibold tracking-[-0.02em] text-[#1F2430]">
            From campus workshop to national podiums.
          </h2>
        </div>

        {/* 3D Perspective Stage for 8 Interactive 3:4 Cards */}
        <div
          className="relative flex-1 w-full flex items-center justify-center"
          style={{ perspective: '1400px' }}
        >
          {MILESTONE_CARDS.map((card, i) => {
            const N = MILESTONE_CARDS.length;
            const centerOffset = i - (N - 1) / 2;

            const fanX = centerOffset * fanSpreadX;
            const fanY = Math.abs(centerOffset) * (isCompact ? 8 : 14);
            const fanRotZ = centerOffset * 4.5;

            const stackX = (i - 3.5) * 4;
            const stackY = (3.5 - i) * 3;
            const stackRotZ =
              (i % 2 === 0 ? 1 : -1) * (3.5 - Math.abs(centerOffset)) * 2.2;

            const wheelAngle =
              (i / N) * Math.PI * 2 - wheelSpinT * Math.PI * 1.45 - Math.PI / 2;
            const wx = Math.cos(wheelAngle) * wheelRadiusX;
            const wz = Math.sin(wheelAngle) * wheelRadiusZ;
            const wy = Math.sin(wheelAngle) * (isCompact ? 34 : 26) * -0.45 + (isCompact ? 10 : 16);
            const wRotY = -Math.cos(wheelAngle) * (isCompact ? 22 : 28);
            const wRotZ = Math.cos(wheelAngle) * (isCompact ? 5 : 6);

            const x12 = lerp(fanX, stackX, gatherT);
            const y12 = lerp(fanY, stackY, gatherT);
            const r12 = lerp(fanRotZ, stackRotZ, gatherT);

            const baseWheelX = lerp(x12, wx, wheelT);
            const baseWheelY = lerp(y12, wy, wheelT);
            const z = lerp(-Math.abs(centerOffset) * 14, wz, wheelT);
            const rotY = lerp(0, wRotY, wheelT);
            const baseRotZ = lerp(r12, wRotZ, wheelT);

            const sideSign = baseWheelX < 0 ? -1 : 1;
            const exitOffsetX = sideSign * exitT * viewportWidth * 0.38;
            const exitOffsetY = exitT * viewportHeight * 0.22;
            const exitRotZ = sideSign * exitT * 16;

            const x = baseWheelX + exitOffsetX;
            const y = baseWheelY + exitOffsetY;
            const rotZ = baseRotZ + exitRotZ;

            const depthNorm =
              wheelT > 0.1 ? clamp01((wz + wheelRadiusZ) / (2 * wheelRadiusZ)) : 1;
            const baseScale = isCompact ? 0.72 : 0.94;
            const cardScale = isCompact
              ? lerp(baseScale, 0.62 + depthNorm * 0.36, wheelT)
              : lerp(baseScale, 0.76 + depthNorm * 0.34, wheelT);
            const cardOpacity = (wheelT > 0.2 ? 0.48 + depthNorm * 0.52 : 1) * exitOpacity;
            const isHovered = hoveredCardId === card.id;
            const zIndex = isHovered ? 240 : Math.round(50 + z);

            return (
              <div
                key={card.id}
                onMouseEnter={() => setHoveredCardId(card.id)}
                onMouseLeave={() => setHoveredCardId((prev) => (prev === card.id ? null : prev))}
                style={{
                  transform: `translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${cardScale})`,
                  zIndex,
                  opacity: cardOpacity,
                  willChange: 'transform, opacity',
                }}
                className="absolute w-[172px] sm:w-[235px] aspect-[3/4]"
              >
                <button
                  type="button"
                  onClick={() => onSelectCard(card)}
                  className="group relative w-full h-full rounded-2xl overflow-hidden border border-[#1F2430]/15 bg-[#121620] text-left shadow-[0_22px_50px_-14px_rgba(31,36,48,0.34)] ring-1 ring-inset ring-white/15 transition-all duration-300 ease-out active:scale-[0.98] sm:hover:scale-[1.09] sm:hover:-translate-y-2 hover:border-[#38BDF8] hover:shadow-[0_32px_70px_-10px_rgba(56,189,248,0.38)] focus:outline-none"
                >
                  <CardMedia card={card} className="w-full h-full" fitMode="cover-top" />

                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 pt-10 sm:pt-14 bg-gradient-to-t from-[#12141B]/95 via-[#12141B]/65 to-transparent text-white">
                    <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-medium text-[#38BDF8]">
                      <span>{card.year}</span>
                      <span className="font-telemetry">{card.metric}</span>
                    </div>
                    <div className="mt-0.5 sm:mt-1 font-display text-sm sm:text-base font-semibold leading-snug tracking-[-0.01em]">
                      {card.title}
                    </div>
                    <div className="mt-0.5 font-sans text-[11px] sm:text-xs text-white/80 line-clamp-2 leading-relaxed">
                      {card.subtitle}
                    </div>
                    <div className="mt-1.5 sm:mt-2 inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-white/75 group-hover:text-[#38BDF8] transition-colors">
                      <span>Inspect specs</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
