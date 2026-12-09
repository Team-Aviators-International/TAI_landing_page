import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Award, ArrowUp, Sparkles } from 'lucide-react';
import {
  ACHIEVEMENT_BADGES,
  ALUMNI_LAUNCHPAD,
  SPONSORS,
} from '../data/taiData';
import { TaiLogoMark } from './TaiLogoSvg';
import { DotGrid } from './DotGrid';
import { useViewportSize } from '../utils/useViewportSize';

interface ActFourManifestoProps {
  scrollProgress: number;
  onNavigate: (targetProgress: number) => void;
  onOpenJoin: () => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

interface ManifestoToken {
  text: string;
  highlight?: 'bright' | 'gold';
  numeric?: boolean;
}

const MANIFESTO_WORDS: ManifestoToken[] = [
  { text: 'Since' },
  { text: '2017,', highlight: 'gold', numeric: true },
  { text: 'inside' },
  { text: 'VIT' },
  { text: 'Chennai’s' },
  { text: 'workshops,' },
  { text: 'we' },
  { text: 'stopped' },
  { text: 'talking' },
  { text: 'in' },
  { text: 'RPMs—' },
  { text: 'and' },
  { text: 'started' },
  { text: 'Talking', highlight: 'bright' },
  { text: 'in', highlight: 'bright' },
  { text: 'Machs.', highlight: 'gold' },
  { text: '64', highlight: 'gold', numeric: true },
  { text: 'national' },
  { text: 'rivals.' },
  { text: '20 kg', highlight: 'bright', numeric: true },
  { text: 'autonomous' },
  { text: 'lift.' },
  { text: '01', highlight: 'gold', numeric: true },
  { text: 'creed:' },
  { text: 'Design.', highlight: 'bright' },
  { text: 'Fabricate.', highlight: 'bright' },
  { text: 'Fly.', highlight: 'gold' },
];

// Tactile Dark Obsidian Neumorphic Surface Tokens
const NEU_RAISED =
  'bg-[#151822] shadow-[12px_12px_26px_#090b10,-9px_-9px_22px_rgba(39,45,66,0.52),inset_1px_1px_1px_rgba(255,255,255,0.06)] border border-white/[0.04]';
const NEU_WELL =
  'bg-[#11131b] shadow-[inset_5px_5px_12px_#080a0e,inset_-4px_-4px_10px_rgba(36,41,60,0.38)] border border-white/[0.03]';

export const ActFourManifesto: React.FC<ActFourManifestoProps> = ({
  scrollProgress,
  onNavigate,
  onOpenJoin,
}) => {
  const { width: viewportWidth, height: viewportHeight } = useViewportSize();
  const isMobile = viewportWidth < 768;
  const isActive = scrollProgress >= 0.752;

  const sectionRef = useRef<HTMLElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const [mobileMaxTranslateY, setMobileMaxTranslateY] = useState(0);

  useEffect(() => {
    if (!isActive || !isMobile) {
      setMobileMaxTranslateY(0);
      return;
    }

    const measure = () => {
      const track = mobileTrackRef.current;
      const container = sectionRef.current;
      if (!track || !container) return;
      const overflow = Math.max(0, track.scrollHeight - container.clientHeight);
      setMobileMaxTranslateY(overflow);
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (mobileTrackRef.current) ro.observe(mobileTrackRef.current);
    if (sectionRef.current) ro.observe(sectionRef.current);
    return () => ro.disconnect();
  }, [isActive, isMobile, viewportWidth, viewportHeight]);

  if (!isActive) return null;

  const entryOpacity = smoothstep(0.755, 0.77, scrollProgress);
  const wordSweep = clamp01((scrollProgress - 0.765) / 0.055);
  const horizT = clamp01((scrollProgress - 0.825) / 0.175);

  const trackWidth = Math.max(viewportWidth * 3.2, 3450);
  const maxTranslate = Math.max(0, trackWidth - viewportWidth);
  const translateX = -horizT * maxTranslate;
  const translateY = -horizT * mobileMaxTranslateY;

  return (
    <section
      ref={sectionRef}
      aria-label="Act IV: Horizontal Manifesto & Legacy Finale"
      className="fixed inset-0 z-20 overflow-hidden bg-[#12141B] text-[#F8FAFC]"
      style={{
        opacity: entryOpacity,
        pointerEvents: scrollProgress >= 0.765 ? 'auto' : 'none',
        touchAction: 'pan-y',
      }}
    >
      {/* Layer 0: Calm, Low-Sensitivity WebGL2 DotGrid */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <DotGrid
          baseColor="#524A68"
          activeColor="#FFFFFF"
          shape="circle"
          dotSize={4.5}
          gap={20}
          proximity={105}
          strength={0.32}
          bounce={0.45}
          tension={0.28}
          returnDuration={0.95}
          shockRadius={210}
          shockStrength={1.9}
          swell={0.35}
          stretch={0.2}
          glow={0.28}
          fade={0.14}
          opacity={0.56}
          intro={true}
        />
      </div>

      {/* Horizontal Scrolling Track (Desktop/Tablet) / Vertical Scrolling Track (Mobile) */}
      <div
        ref={mobileTrackRef}
        className={
          isMobile
            ? 'relative z-10 flex w-full flex-col gap-10 px-4 pt-20 pb-20'
            : 'relative z-10 flex h-full items-center pt-20 pb-10'
        }
        style={
          isMobile
            ? {
                background: 'transparent',
                transform: `translate3d(0, ${translateY}px, 0)`,
                willChange: 'transform',
              }
            : {
                width: `${trackWidth}px`,
                background: 'transparent',
                transform: `translate3d(${translateX}px, 0, 0)`,
                willChange: 'transform',
              }
        }
      >
        {/* PANEL 1: NEUMORPHIC MANIFESTO STATEMENT BOX */}
        <div
          className={
            isMobile
              ? 'flex min-h-manifesto-mobile w-full flex-col justify-center'
              : 'flex h-full w-[92vw] sm:w-[86vw] shrink-0 flex-col justify-center px-6 sm:px-14 lg:px-20'
          }
          style={{ background: 'transparent' }}
        >
          <div className={`max-w-5xl rounded-3xl p-6 sm:p-12 ${NEU_RAISED}`}>
            <p className="font-display text-[26px] leading-[1.28] sm:text-5xl lg:text-[52px] font-medium sm:leading-[1.2] tracking-[-0.02em]">
              {MANIFESTO_WORDS.map((tok, idx) => {
                const threshold = idx / MANIFESTO_WORDS.length;
                const lit = wordSweep >= threshold - 0.08;
                let colorClass = 'text-[#6E7180]';
                if (lit) {
                  if (tok.highlight === 'gold') colorClass = 'text-[#F59E0B] font-semibold';
                  else if (tok.highlight === 'bright') colorClass = 'text-[#F8FAFC] font-semibold';
                  else colorClass = 'text-[#D3D7E3]';
                }
                return (
                  <span
                    key={idx}
                    className={`inline-block mr-[0.26em] transition-colors duration-500 ${
                      tok.numeric ? 'font-telemetry' : ''
                    } ${colorClass}`}
                  >
                    {tok.text}
                  </span>
                );
              })}
            </p>
          </div>
        </div>

        {/* PANEL 2: POPPING NEUMORPHIC ACHIEVEMENT BOXES */}
        <div
          className={
            isMobile
              ? 'flex w-full flex-col justify-center'
              : 'flex h-full w-[94vw] sm:w-[900px] shrink-0 flex-col justify-center px-6 sm:px-14'
          }
        >
          <h3 className="font-display text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#F8FAFC]">
            National Podiums &amp; Design Honors
          </h3>

          <div className="mt-5 sm:mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
            {ACHIEVEMENT_BADGES.map((badge, idx) => {
              const popThreshold = isMobile ? 0.02 + idx * 0.025 : 0.06 + idx * 0.042;
              const popped = horizT >= popThreshold;
              const accentText =
                badge.accent === 'gold'
                  ? 'text-[#F59E0B]'
                  : badge.accent === 'cyan'
                  ? 'text-[#38BDF8]'
                  : 'text-[#E2E8F0]';

              return (
                <div
                  key={badge.id}
                  style={{
                    transform: popped
                      ? 'perspective(900px) translateY(0px) scale(1) rotateX(0deg)'
                      : 'perspective(900px) translateY(28px) scale(0.88) rotateX(10deg)',
                    opacity: popped ? 1 : 0.2,
                    transition:
                      'transform 650ms cubic-bezier(0.22, 1.35, 0.36, 1), opacity 450ms ease, box-shadow 250ms ease',
                  }}
                  className={`group rounded-2xl p-5 hover:-translate-y-1 ${NEU_RAISED}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-sans text-xs font-semibold ${accentText}`}>
                      {badge.rank}
                    </span>
                    <Award className={`w-4 h-4 ${accentText}`} />
                  </div>
                  <div className="mt-3 font-display text-base font-semibold text-[#F8FAFC] leading-snug">
                    {badge.event}
                  </div>
                  <div className="mt-1.5 font-sans text-xs leading-relaxed text-[#9CA3AF]">
                    {badge.detail}
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-white/[0.06] font-sans text-xs font-medium text-[#7B8090]">
                    {badge.year}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* PANEL 3: NEUMORPHIC SPONSORS & TECHNICAL PARTNERS */}
        <div
          className={
            isMobile
              ? 'flex w-full flex-col justify-center'
              : 'flex h-full w-[90vw] sm:w-[780px] shrink-0 flex-col justify-center px-6 sm:px-14'
          }
        >
          <h3 className="font-display text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#F8FAFC]">
            Backed by Aerospace &amp; Engineering Leaders
          </h3>
          <p className="mt-2 max-w-xl font-sans text-[13px] sm:text-sm leading-[1.6] text-[#9CA3AF]">
            Every competition airframe from OREL to SAEDDC&apos;26 was engineered with CAD, CFD,
            laser-cutting, and propulsion partners across India and worldwide.
          </p>

          <div className={`mt-5 sm:mt-7 rounded-2xl p-3.5 sm:p-5 ${NEU_RAISED}`}>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
              {SPONSORS.map((sp) => (
                <div
                  key={sp.name}
                  className={`rounded-xl p-3 sm:p-4 transition-all duration-300 hover:brightness-110 ${NEU_WELL}`}
                >
                  <div className="font-display text-[13px] sm:text-sm font-semibold text-[#F8FAFC]">
                    {sp.name}
                  </div>
                  <div className="mt-1 font-sans text-[11px] sm:text-xs font-medium text-[#38BDF8]">
                    {sp.tier}
                  </div>
                  <div className="mt-0.5 font-sans text-[11px] sm:text-xs text-[#7B8090]">{sp.domain}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* PANEL 4: NEUMORPHIC ALUMNI LAUNCHPAD & FINALE CTA */}
        <div
          className={
            isMobile
              ? 'flex w-full flex-col justify-center'
              : 'flex h-full w-[96vw] sm:w-[960px] shrink-0 flex-col justify-center px-6 sm:px-14'
          }
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            {/* Alumni Placement Neumorphic Grid */}
            <div className="lg:col-span-7">
              <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                From Hangar Bench to Global Engineering
              </h3>

              <div className={`mt-4 sm:mt-5 rounded-2xl p-3.5 sm:p-4 ${NEU_RAISED}`}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  {ALUMNI_LAUNCHPAD.map((al) => (
                    <div
                      key={al.name}
                      className={`rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 ${NEU_WELL}`}
                    >
                      <div className="min-w-0">
                        <div className="font-sans text-[13px] font-semibold text-[#F8FAFC] truncate">
                          {al.name}
                        </div>
                        <div className="font-sans text-[11px] text-[#7B8090] truncate">
                          {al.role}
                        </div>
                      </div>
                      <span className="max-w-[46%] truncate sm:max-w-none shrink-0 font-sans text-[11px] font-semibold text-[#F59E0B] text-right">
                        {al.company}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Finale Neumorphic Launchpad Card */}
            <div className={`lg:col-span-5 rounded-3xl p-6 sm:p-8 ${NEU_RAISED}`}>
              <div className="flex items-center justify-between">
                <TaiLogoMark className="h-7 w-auto" isDark />
              </div>
              <h4 className="mt-5 font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-[#F8FAFC]">
                Ready to Talk in Machs?
              </h4>
              <p className="mt-2 font-sans text-xs sm:text-sm leading-[1.6] text-[#9CA3AF]">
                Aerodynamics, Avionics, or Management—step into VIT Chennai’s legacy of
                autonomous UAVs, competition wings, and national podiums.
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={onOpenJoin}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-3 text-[13px] font-semibold text-[#101114] shadow-[6px_6px_14px_#090a0e,-4px_-4px_12px_rgba(39,45,66,0.45)] transition hover:bg-[#FBBF24]"
                >
                  <span>Join Crew</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(0.49)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-medium text-[#F5F5F7] transition hover:brightness-125 ${NEU_WELL}`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>3D Drone Lab</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate(0)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-medium text-[#F5F5F7] transition hover:brightness-125 ${NEU_WELL}`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                    <span>Back to Top</span>
                  </button>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-2 font-sans text-xs text-[#7B8090]">
                <span>VIT Chennai · Est. 2017</span>
                <a
                  href="https://www.instagram.com/teamaviatorsinternational/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[#38BDF8] hover:underline"
                >
                  @teamaviatorsinternational
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Horizontal Progress Indicator */}
      <div className="pointer-events-none fixed z-20 flex items-center justify-between max-sm:bottom-0 max-sm:inset-x-0 max-sm:px-4 max-sm:pt-6 max-sm:pb-[max(0.85rem,env(safe-area-inset-bottom))] max-sm:bg-gradient-to-t max-sm:from-[#12141B] max-sm:via-[#12141B]/90 max-sm:to-transparent sm:bottom-4 sm:inset-x-8 font-sans text-xs text-[#7B8090]">
        <span>VIT Chennai · 2017–2026</span>
        <div className="hidden sm:block h-[2px] w-48 rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#38BDF8] to-[#F59E0B]"
            style={{ width: `${Math.round(horizT * 100)}%` }}
          />
        </div>
        <span className="font-telemetry">{Math.round(horizT * 100)}%</span>
      </div>
    </section>
  );
};
