import React, { useEffect, useState } from 'react';
import { X, ArrowUpRight, CheckCircle2, Cpu, Wind, Briefcase } from 'lucide-react';
import { DIVISIONS, DivisionId } from '../data/taiData';

interface JoinCrewModalProps {
  open: boolean;
  onClose: () => void;
}

const NEU_RAISED =
  'bg-[#161a24] border border-white/[0.04] shadow-[8px_8px_18px_#080a0e,-6px_-6px_14px_rgba(38,44,64,0.48),inset_1px_1px_1px_rgba(255,255,255,0.06)]';
const NEU_PRESSED =
  'bg-[#10131c] border border-[#E5A93C]/45 shadow-[inset_5px_5px_12px_#07090d,inset_-4px_-4px_10px_rgba(36,41,60,0.4)]';
const NEU_INPUT =
  'bg-[#0f121a] border border-white/[0.04] shadow-[inset_4px_4px_10px_#07090d,inset_-3px_-3px_8px_rgba(36,41,60,0.35)]';

export const JoinCrewModal: React.FC<JoinCrewModalProps> = ({ open, onClose }) => {
  const [shouldRender, setShouldRender] = useState(open);
  const [isVisible, setIsVisible] = useState(false);

  const [selectedDiv, setSelectedDiv] = useState<DivisionId>('Aerodynamics');
  const [name, setName] = useState('');
  const [regNo, setRegNo] = useState('');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [mailDraft, setMailDraft] = useState('');

  useEffect(() => {
    if (open) {
      setShouldRender(true);
      const raf1 = requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsVisible(true));
      });
      return () => cancelAnimationFrame(raf1);
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 280);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!shouldRender) return null;

  const iconFor = (id: DivisionId, active: boolean) => {
    const color = active ? 'text-[#E5A93C]' : 'text-[#9CA3AF]';
    if (id === 'Aerodynamics') return <Wind className={`w-4 h-4 ${color}`} />;
    if (id === 'Avionics') return <Cpu className={`w-4 h-4 ${color}`} />;
    return <Briefcase className={`w-4 h-4 ${color}`} />;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = [
      'New Team Aviators International crew interest',
      '',
      `Full Name: ${name}`,
      `VIT Chennai Registration Number: ${regNo}`,
      `Interested Division: ${selectedDiv}`,
      `Build or Flight Experience: ${note.trim() || 'Not provided'}`,
    ].join('\n');
    const draft = new URL('https://mail.google.com/mail/');
    draft.searchParams.set('view', 'cm');
    draft.searchParams.set('fs', '1');
    draft.searchParams.set('to', 'teamaviatorsinternational@gmail.com');
    draft.searchParams.set('su', `TAI Crew Interest — ${name}`);
    draft.searchParams.set('body', body);
    const draftUrl = draft.toString();
    setMailDraft(draftUrl);
    setSubmitted(true);
    window.open(draftUrl, '_blank', 'noopener,noreferrer');
  };

  const handleReset = () => {
    setSubmitted(false);
    setMailDraft('');
    setName('');
    setRegNo('');
    setNote('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
      style={{
        backgroundColor: isVisible ? 'rgba(0, 0, 0, 0.78)' : 'rgba(0, 0, 0, 0)',
        backdropFilter: isVisible ? 'blur(12px)' : 'blur(0px)',
        WebkitBackdropFilter: isVisible ? 'blur(12px)' : 'blur(0px)',
        opacity: isVisible ? 1 : 0,
        transition:
          'opacity 280ms ease-out, background-color 280ms ease-out, backdrop-filter 280ms ease-out',
      }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Join Team Aviators International"
    >
      <div
        className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#131620] text-[#F5F5F7] shadow-[0_30px_70px_rgba(0,0,0,0.85)] max-h-modal flex flex-col"
        style={{
          transform: isVisible ? 'scale(1) translateY(0)' : 'scale(0.94) translateY(16px)',
          opacity: isVisible ? 1 : 0,
          transition:
            'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 sm:p-6 md:p-8 overflow-y-auto overscroll-contain custom-scrollbar">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.02em]">
                Join Team Aviators International
              </h3>
              <p className="mt-1.5 font-sans text-sm leading-[1.6] text-[#9CA3AF]">
                Choose your target division at VIT Chennai and log your recruitment interest brief.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className={`rounded-xl p-2 text-[#9CA3AF] hover:text-white transition ${NEU_RAISED}`}
              aria-label="Close join crew modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Division Selector — Neumorphic Cards without 01·Aero pills */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {DIVISIONS.map((div) => {
              const active = selectedDiv === div.id;
              return (
                <button
                  key={div.id}
                  type="button"
                  onClick={() => setSelectedDiv(div.id)}
                  className={`text-left rounded-2xl p-4 transition-all duration-200 ${
                    active ? NEU_PRESSED : `${NEU_RAISED} hover:-translate-y-0.5`
                  }`}
                >
                  <div className="flex items-center">
                    {iconFor(div.id, active)}
                  </div>
                  <div className="mt-3 font-display text-sm font-semibold text-white">
                    {div.id}
                  </div>
                  <div className="mt-1 font-sans text-xs leading-relaxed text-[#9CA3AF] line-clamp-2">
                    {div.tagline}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Division Brief — Raised Neumorphic Card */}
          {(() => {
            const activeDiv = DIVISIONS.find((d) => d.id === selectedDiv)!;
            return (
              <div className={`mt-4 rounded-2xl p-4 ${NEU_RAISED}`}>
                <div className="font-sans text-xs font-semibold text-[#9CA3AF]">
                  Stack &amp; Tooling · {activeDiv.id}
                </div>
                <div className="mt-1 font-sans text-xs font-semibold text-[#F5F5F7]">
                  {activeDiv.tools}
                </div>
                <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#9CA3AF]">
                  {activeDiv.focus}
                </p>
              </div>
            );
          })()}

          {submitted ? (
            <div className={`mt-6 rounded-2xl p-6 text-center ${NEU_RAISED}`}>
              <CheckCircle2 className="w-8 h-8 text-[#E5A93C] mx-auto" />
              <h4 className="mt-3 font-display text-lg font-semibold text-white">
                Email Draft Ready — {selectedDiv}
              </h4>
              <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#D1D5DB] max-w-md mx-auto">
                Gmail compose should open with your details addressed to{' '}
                <span className="font-semibold text-[#E5A93C]">teamaviatorsinternational@gmail.com</span>.
                Send the draft there to complete your submission.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <a
                  href={mailDraft}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#F1ECEA] text-[#131620] px-4 py-2.5 text-xs font-semibold shadow-[6px_6px_14px_#080a0e,-4px_-4px_12px_rgba(38,44,64,0.42)] hover:bg-white transition"
                >
                  <span>Open Gmail Draft</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className={`rounded-xl px-4 py-2.5 text-xs font-semibold text-white hover:brightness-110 transition ${NEU_RAISED}`}
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-sans text-xs font-medium text-[#9CA3AF] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Pilot or Engineer Name"
                    className={`w-full rounded-xl px-3.5 py-2.5 font-sans text-base sm:text-sm text-white placeholder:text-[#6E7180] focus:outline-none focus:border-[#E5A93C]/50 ${NEU_INPUT}`}
                  />
                </div>
                <div>
                  <label className="block font-sans text-xs font-medium text-[#9CA3AF] mb-1.5">
                    VIT Chennai Reg. No.
                  </label>
                  <input
                    type="text"
                    required
                    value={regNo}
                    onChange={(e) => setRegNo(e.target.value)}
                    placeholder="e.g. 25BLC1042"
                    className={`w-full rounded-xl px-3.5 py-2.5 font-sans text-base sm:text-sm text-white placeholder:text-[#6E7180] focus:outline-none focus:border-[#E5A93C]/50 ${NEU_INPUT}`}
                  />
                </div>
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-[#9CA3AF] mb-1.5">
                  Build or Flight Experience (Optional)
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="SolidWorks, PX4/ArduPilot, ROS, RC flight, composite layup, design or sponsorships..."
                  className={`w-full rounded-xl px-3.5 py-2.5 font-sans text-base sm:text-sm text-white placeholder:text-[#6E7180] focus:outline-none focus:border-[#E5A93C]/50 ${NEU_INPUT}`}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <a
                  href="https://www.instagram.com/teamaviatorsinternational/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-sans text-xs font-medium text-[#9CA3AF] hover:text-[#F1ECEA] transition"
                >
                  <span>@teamaviatorsinternational</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#F1ECEA] text-[#131620] px-5 py-2.5 text-xs font-semibold shadow-[6px_6px_14px_#080a0e,-4px_-4px_12px_rgba(38,44,64,0.42)] hover:bg-white transition"
                >
                  <span>Submit</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
