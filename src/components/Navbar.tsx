import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TaiLogoMark } from './TaiLogoSvg';

interface NavbarProps {
  scrollProgress: number;
  onNavigate: (targetProgress: number) => void;
  onOpenJoin: () => void;
}

const NAV_ITEMS = [
  { label: 'Overview', target: 0.0, range: [0, 0.09] as [number, number] },
  { label: 'Fleet & Wins', target: 0.215, range: [0.09, 0.45] as [number, number] },
  { label: '3D Drone Lab', target: 0.49, range: [0.45, 0.76] as [number, number] },
  { label: 'Manifesto', target: 0.785, range: [0.76, 1.01] as [number, number] },
];

export const Navbar: React.FC<NavbarProps> = ({
  scrollProgress,
  onNavigate,
  onOpenJoin,
}) => {
  const isDark = scrollProgress >= 0.358;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-16 sm:h-20 transition-colors duration-500 border-b ${
        isDark
          ? 'bg-[#101114]/[0.82] text-[#F8FAFC] border-white/10'
          : 'bg-[#F1ECEA]/[0.86] text-[#1F2430] border-[#1F2430]/10'
      }`}
      style={{ backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' }}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 px-3.5 sm:px-8">
        {/* Left: TAI Winged-A Logo + Team Name */}
        <button
          type="button"
          onClick={() => onNavigate(0)}
          className="flex min-w-0 items-center gap-2 sm:gap-3 text-left rounded-xl focus:outline-none"
        >
          <TaiLogoMark className="h-6 sm:h-7 w-auto shrink-0" isDark={isDark} />
          <span className="truncate font-display text-[13px] sm:text-base font-semibold tracking-[-0.02em]">
            Team Aviators International
          </span>
        </button>

        {/* Center Navigation Links — Soft Rounded Tabs */}
        <nav aria-label="Primary sections" className="hidden lg:flex items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const active =
              scrollProgress >= item.range[0] && scrollProgress < item.range[1];
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigate(item.target)}
                className={`rounded-xl px-4 py-2 text-[13px] font-medium transition-all duration-300 ${
                  active
                    ? isDark
                      ? 'text-white bg-white/[0.12]'
                      : 'text-[#1F2430] bg-[#1F2430]/[0.08]'
                    : isDark
                    ? 'text-[#9CA3AF] hover:text-white hover:bg-white/[0.05]'
                    : 'text-[#5C5860] hover:text-[#1F2430] hover:bg-[#1F2430]/[0.04]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Rounded CTA */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onOpenJoin}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-[13px] font-semibold transition-all duration-300 border ${
              isDark
                ? 'bg-white/10 hover:bg-[#38BDF8] text-white hover:text-[#101114] border-white/15 hover:border-[#38BDF8]'
                : 'bg-[#1F2430] hover:bg-[#11151E] text-[#F1ECEA] border-[#1F2430]/20'
            }`}
            style={{ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
          >
            <span>Join Crew</span>
            <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
