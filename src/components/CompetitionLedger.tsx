import React, { useState } from 'react';
import { ChevronDown, Trophy, Users } from 'lucide-react';
import { COMPETITION_RECORD } from '../data/competitionRecord';

export const CompetitionLedger: React.FC = () => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  return (
    <section aria-labelledby="competition-ledger-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-telemetry text-[10px] tracking-[0.18em] text-[#38BDF8]">ARCHIVE / 2018—2026</p>
          <h3 id="competition-ledger-title" className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-[#F8FAFC] sm:text-3xl">Awards &amp; Competitive Record</h3>
        </div>
        <span className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 font-telemetry text-[11px] text-[#9CA3AF]">{COMPETITION_RECORD.length} events</span>
      </div>

      <div className="custom-scrollbar grid max-h-[calc(100dvh_-_230px)] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
        {COMPETITION_RECORD.map((record) => {
          const expanded = expandedId === record.id;
          return (
            <article key={record.id} className="rounded-2xl border border-white/[0.07] bg-[#151822]/95 p-4 shadow-[5px_5px_14px_#090b10,-4px_-4px_10px_rgba(39,45,66,0.3)]">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="font-display text-sm font-semibold leading-snug text-[#F8FAFC]">{record.event}</h4>
                  <p className="mt-1 font-telemetry text-[10px] text-[#7B8090]">{record.date}</p>
                </div>
                <span className="shrink-0 rounded-2xl border border-[#F59E0B]/20 bg-[#F59E0B]/10 px-2.5 py-1 text-right font-sans text-[10px] font-semibold leading-snug text-[#FBBF24]">{record.result}</span>
              </div>
              <dl className="mt-3 grid gap-2 border-t border-white/[0.06] pt-3 text-xs sm:grid-cols-2">
                <div><dt className="text-[10px] uppercase tracking-wide text-[#707687]">Venue</dt><dd className="mt-0.5 text-[#C4C9D4]">{record.venue}</dd></div>
                <div><dt className="text-[10px] uppercase tracking-wide text-[#707687]">Category</dt><dd className="mt-0.5 text-[#C4C9D4]">{record.category}</dd></div>
              </dl>
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : record.id)}
                aria-expanded={expanded}
                className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.035] px-3 py-2 text-xs font-medium text-[#BFC5D2] transition hover:border-[#38BDF8]/35 hover:text-white"
              >
                <Users className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>{expanded ? 'Hide Flying Crew' : 'View Flying Crew'}</span>
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
              </button>
              {expanded && (
                <div className="mt-3 rounded-2xl border border-white/[0.05] bg-black/15 p-3" aria-label={`${record.event} flying crew`}>
                  {record.crew.length ? (
                    <ul className="grid grid-cols-1 gap-x-3 gap-y-1 text-xs text-[#AEB4C2] sm:grid-cols-2">
                      {record.crew.map((name) => <li key={name} className="flex items-start gap-2"><Trophy className="mt-0.5 h-3 w-3 shrink-0 text-[#F59E0B]/70" />{name}</li>)}
                    </ul>
                  ) : (
                    <p className="text-xs leading-relaxed text-[#7B8090]">The crew roster for this historical event has not been added to the archive yet.</p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
