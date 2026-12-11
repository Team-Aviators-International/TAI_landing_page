import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, ImageOff, X } from 'lucide-react';
import { AircraftBuild, BUILDS_CATALOG, BuildPhoto } from '../data/buildsCatalog';

const PhotoView: React.FC<{
  photo: BuildPhoto;
  title: string;
  className?: string;
}> = ({ photo, title, className = '' }) => {
  const [failed, setFailed] = useState(false);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [photo.src]);
  if (failed) {
    return (
      <div className={`flex flex-col items-center justify-center gap-2 bg-[#151822] text-[#7B8090] ${className}`}>
        <ImageOff className="h-7 w-7" aria-hidden="true" />
        <span className="font-telemetry text-xs">Photo {photo.code} coming soon</span>
      </div>
    );
  }
  return (
    <div className="relative h-full w-full">
      {loadedSrc !== photo.src && <div className="absolute inset-0 flex items-center justify-center bg-[#151822] text-xs text-[#9CA3AF]" role="status">Loading photo…</div>}
      <img
        src={photo.src}
        alt={photo.caption || title}
        onLoad={() => setLoadedSrc(photo.src)}
        onError={() => setFailed(true)}
        className={`relative h-full w-full object-cover ${className}`}
        style={{ opacity: visible ? 1 : 0, transition: 'opacity 260ms ease' }}
      />
    </div>
  );
};

const BuildDetailModal: React.FC<{ build: AircraftBuild; onClose: () => void }> = ({
  build,
  onClose,
}) => {
  const [activePhoto, setActivePhoto] = useState(0);
  const [visible, setVisible] = useState(false);
  const photoCount = build.photos.length;
  const photo = build.photos[activePhoto];

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true));
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') setActivePhoto((index) => (index + 1) % photoCount);
      if (event.key === 'ArrowLeft') setActivePhoto((index) => (index - 1 + photoCount) % photoCount);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, photoCount]);

  return createPortal((
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md transition-opacity duration-300"
      style={{ opacity: visible ? 1 : 0 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="build-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-[#131620] text-[#F5F5F7] shadow-2xl transition-[transform,opacity] duration-300"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? 'scale(1) translateY(0)' : 'scale(.94) translateY(16px)',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div className="flex items-start justify-between gap-4 p-5 sm:p-7">
          <div>
            <div className="font-telemetry text-xs text-[#38BDF8]">HANGAR / BUILD #{build.buildNumber.padStart(2, '0')}</div>
            <h2 id="build-modal-title" className="mt-1 font-display text-xl font-semibold sm:text-2xl">{build.name}</h2>
            <p className="mt-1 text-sm text-[#9CA3AF]">{build.category} <span aria-hidden="true">·</span> {build.year}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close build details" className="rounded-2xl border border-white/10 bg-white/5 p-2 text-[#CBD5E1] transition hover:bg-white/10 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 sm:px-7">
          <div className="relative h-56 overflow-hidden rounded-2xl bg-[#0B0D12] sm:h-80">
            <PhotoView key={photo.code} photo={photo} title={build.name} />
            {photoCount > 1 && (
              <>
                <button type="button" onClick={() => setActivePhoto((activePhoto - 1 + photoCount) % photoCount)} aria-label="Previous build photo" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-2xl border border-white/15 bg-black/60 p-2 text-white backdrop-blur transition hover:bg-black/80"><ChevronLeft /></button>
                <button type="button" onClick={() => setActivePhoto((activePhoto + 1) % photoCount)} aria-label="Next build photo" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-2xl border border-white/15 bg-black/60 p-2 text-white backdrop-blur transition hover:bg-black/80"><ChevronRight /></button>
              </>
            )}
          </div>

          {photoCount > 1 && (
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Choose a build photo">
              {build.photos.map((item, index) => (
                <button key={item.code} type="button" onClick={() => setActivePhoto(index)} aria-pressed={activePhoto === index} className={`rounded-2xl border px-3 py-2 font-telemetry text-xs transition ${activePhoto === index ? 'border-[#38BDF8] bg-[#38BDF8]/10 text-[#7DD3FC]' : 'border-white/10 bg-white/[0.03] text-[#9CA3AF] hover:border-white/25'}`}>
                  {item.code}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
          <section className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
            <h3 className="font-display text-sm font-semibold">About This Build</h3>
            {build.description ? <p className="mt-2 text-sm leading-relaxed text-[#AEB4C2]">{build.description}</p> : <p className="mt-2 rounded-2xl border border-white/[0.05] bg-black/10 p-3 text-sm text-[#7B8090]">Engineering overview &amp; flight notes coming soon.</p>}
          </section>
          <section className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4">
            <h3 className="font-display text-sm font-semibold">Awards &amp; Recognition</h3>
            {build.awards.length ? <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-[#AEB4C2]">{build.awards.map((award) => <li key={award}>{award}</li>)}</ul> : <p className="mt-2 rounded-2xl border border-white/[0.05] bg-black/10 p-3 text-sm text-[#7B8090]">Competition honors &amp; podium records will be updated here.</p>}
          </section>
        </div>
      </div>
    </div>
  ), document.body);
};

export const BuildsCatalog: React.FC = () => {
  const [selectedBuild, setSelectedBuild] = useState<AircraftBuild | null>(null);
  return (
    <section aria-labelledby="builds-catalog-title" className="w-full">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 id="builds-catalog-title" className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-[#F8FAFC] sm:text-3xl">Builds &amp; Hangar Catalog</h3>
        </div>
        <p className="text-xs text-[#7B8090]">Select an aircraft to inspect its photos and dossier.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BUILDS_CATALOG.map((build) => (
          <button
            key={build.buildNumber}
            type="button"
            onClick={() => setSelectedBuild(build)}
            onPointerMove={(event) => {
              const bounds = event.currentTarget.getBoundingClientRect();
              const x = (event.clientX - bounds.left) / bounds.width;
              const y = (event.clientY - bounds.top) / bounds.height;
              event.currentTarget.style.setProperty('--spot-x', `${x * 100}%`);
              event.currentTarget.style.setProperty('--spot-y', `${y * 100}%`);
              event.currentTarget.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 7}deg) translateY(-3px)`;
            }}
            onPointerLeave={(event) => { event.currentTarget.style.transform = ''; }}
            className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151822] text-left shadow-[8px_8px_18px_#080a0e,-6px_-6px_14px_rgba(38,44,64,0.35)] transition-[transform,border-color,box-shadow] duration-200 hover:border-[#38BDF8]/50 hover:shadow-[0_14px_36px_rgba(56,189,248,0.12)]"
            style={{ transformStyle: 'preserve-3d', backgroundImage: 'radial-gradient(300px circle at var(--spot-x, 50%) var(--spot-y, 0%), rgba(56,189,248,.14), transparent 70%)' }}
          >
            <div className="relative h-36 overflow-hidden rounded-t-2xl bg-[#0B0D12] sm:h-40">
              <PhotoView photo={build.photos[0]} title={build.name} className="transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute left-3 top-3 rounded-2xl border border-white/15 bg-[#101114]/85 px-2.5 py-1 font-telemetry text-[11px] text-white backdrop-blur">#{build.buildNumber.padStart(2, '0')}</span>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-2xl bg-[#38BDF8]/10 px-2.5 py-1 text-[10px] font-semibold text-[#7DD3FC]">{build.category}</span>
                <span className="rounded-2xl border border-white/[0.07] px-2.5 py-1 text-[10px] text-[#9CA3AF]">{build.photos.length} {build.photos.length === 1 ? 'Photo' : 'Photos'}</span>
              </div>
              <h4 className="mt-3 font-display text-sm font-semibold leading-snug text-[#F8FAFC]">{build.name}</h4>
              <p className="mt-1 text-xs text-[#7B8090]">{build.year}</p>
            </div>
          </button>
        ))}
      </div>
      {selectedBuild && <BuildDetailModal build={selectedBuild} onClose={() => setSelectedBuild(null)} />}
    </section>
  );
};
