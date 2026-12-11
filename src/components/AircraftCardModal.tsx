import React, { useEffect, useState } from 'react';
import { X, Compass, Award, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { AircraftMilestone } from '../data/taiData';
import { CardMedia } from './BlueprintArtwork';

interface AircraftCardModalProps {
  card: AircraftMilestone | null;
  onClose: () => void;
  onSelectCard: (card: AircraftMilestone) => void;
  allCards: AircraftMilestone[];
}

export const AircraftCardModal: React.FC<AircraftCardModalProps> = ({
  card,
  onClose,
  onSelectCard,
  allCards,
}) => {
  const [renderedCard, setRenderedCard] = useState<AircraftMilestone | null>(card);
  const [isVisible, setIsVisible] = useState(false);
  const [blueprintMode, setBlueprintMode] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setBlueprintMode(false);
    setActiveImageIndex(0);
  }, [card?.id]);

  // Smooth spring mount + reverse exit animation before unmounting
  useEffect(() => {
    if (card) {
      setRenderedCard(card);
      const raf1 = requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsVisible(true));
      });
      return () => cancelAnimationFrame(raf1);
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => {
        setRenderedCard(null);
      }, 280);
      return () => clearTimeout(timer);
    }
  }, [card]);

  useEffect(() => {
    if (!card) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      const galleryImages = card.galleryImages?.length ? card.galleryImages : [card.image];
      if (galleryImages.length > 1 && e.key === 'ArrowRight') {
        setActiveImageIndex((index) => (index + 1) % galleryImages.length);
        return;
      }
      if (galleryImages.length > 1 && e.key === 'ArrowLeft') {
        setActiveImageIndex((index) => (index - 1 + galleryImages.length) % galleryImages.length);
        return;
      }
      if (e.key === 'ArrowRight') {
        const idx = allCards.findIndex((c) => c.id === card.id);
        onSelectCard(allCards[(idx + 1) % allCards.length]);
      }
      if (e.key === 'ArrowLeft') {
        const idx = allCards.findIndex((c) => c.id === card.id);
        onSelectCard(allCards[(idx - 1 + allCards.length) % allCards.length]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [card, allCards, onClose, onSelectCard]);

  if (!renderedCard) return null;

  const currentIdx = allCards.findIndex((c) => c.id === renderedCard.id);
  const prevCard = allCards[(currentIdx - 1 + allCards.length) % allCards.length];
  const nextCard = allCards[(currentIdx + 1) % allCards.length];
  const galleryImages = renderedCard.galleryImages?.length
    ? renderedCard.galleryImages
    : [renderedCard.image];
  const displayedImageIndex = activeImageIndex % galleryImages.length;
  const displayedImage = galleryImages[displayedImageIndex];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6"
      style={{
        backgroundColor: isVisible ? 'rgba(0, 0, 0, 0.78)' : 'rgba(0, 0, 0, 0)',
        backdropFilter: isVisible ? 'blur(12px)' : 'blur(0px)',
        WebkitBackdropFilter: isVisible ? 'blur(12px)' : 'blur(0px)',
        opacity: isVisible ? 1 : 0,
        transition: 'opacity 280ms ease-out, background-color 280ms ease-out, backdrop-filter 280ms ease-out',
      }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${renderedCard.title} technical dossier`}
    >
      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#131620] text-[#F5F5F7] shadow-[0_30px_70px_rgba(0,0,0,0.85)] flex flex-col max-h-modal"
        style={{
          transform: isVisible ? 'scale(1) translateY(0)' : 'scale(0.94) translateY(16px)',
          opacity: isVisible ? 1 : 0,
          transition:
            'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-out',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Landscape Media Banner */}
        <div className="relative w-full h-[195px] sm:h-[290px] md:h-[320px] shrink-0 p-2.5 sm:p-3 pb-0 bg-[#131620]">
          <div className="relative w-full h-full overflow-hidden rounded-2xl shadow-[inset_4px_4px_12px_#080a0e,inset_-3px_-3px_10px_rgba(36,41,60,0.35)] border border-white/[0.06] bg-[#0B0D12]">
            <CardMedia
              key={displayedImage}
              card={{ ...renderedCard, image: displayedImage }}
              className="w-full h-full"
              forceBlueprint={blueprintMode}
              fitMode="contain"
            />
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveImageIndex((displayedImageIndex - 1 + galleryImages.length) % galleryImages.length)}
                  className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-xl border border-white/15 bg-[#151822]/90 p-2.5 text-white shadow-lg backdrop-blur transition hover:bg-[#1b202e]"
                  aria-label="Previous competition photo"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImageIndex((displayedImageIndex + 1) % galleryImages.length)}
                  className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-xl border border-white/15 bg-[#151822]/90 p-2.5 text-white shadow-lg backdrop-blur transition hover:bg-[#1b202e]"
                  aria-label="Next competition photo"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <span className="absolute bottom-3.5 left-3.5 z-20 rounded-lg border border-white/10 bg-[#151822]/90 px-2.5 py-1 font-telemetry text-[10px] text-white backdrop-blur">
                  {displayedImageIndex + 1} / {galleryImages.length}
                </span>
              </>
            )}
            <div className="absolute top-3.5 left-3.5 z-20">
              <span className="font-sans text-xs font-medium px-3 py-1 rounded-lg bg-[#151822]/90 backdrop-blur-md border border-white/10 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] text-[#F5F5F7]">
                <span className="font-telemetry">{renderedCard.index}</span> · {renderedCard.year}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3.5 right-3.5 z-20 rounded-xl bg-[#151822]/90 p-2 text-[#F5F5F7] border border-white/10 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] hover:bg-[#1b202e] transition"
              aria-label="Close aircraft specification modal"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setBlueprintMode((b) => !b)}
              className="absolute bottom-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 rounded-xl bg-[#151822]/90 hover:bg-[#1b202e] border border-white/15 shadow-[4px_4px_10px_rgba(0,0,0,0.5)] px-3.5 py-2 text-xs font-medium text-white transition"
            >
              <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>{blueprintMode ? 'Show Mission Photo' : 'CAD Blueprint View'}</span>
            </button>
          </div>
        </div>

        {/* Bottom Details & Engineering Spec Sheet */}
        <div className="p-4 sm:p-6 md:p-8 flex flex-col gap-4 sm:gap-5 overflow-y-auto overscroll-contain custom-scrollbar">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
            <div>
              <h3 className="font-display text-2xl md:text-3xl font-semibold tracking-[-0.02em] text-white">
                {renderedCard.title}
              </h3>
              <p className="mt-1 font-sans text-sm text-[#9CA3AF]">{renderedCard.subtitle}</p>
            </div>
            <div className="font-sans text-xs font-medium text-[#38BDF8]">
              {renderedCard.venue}
            </div>
          </div>

          <p className="font-sans text-sm leading-[1.6] text-[#D1D5DB]">
            {renderedCard.summary}
          </p>

          {/* 4-Column Neumorphic Spec Boxes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {renderedCard.specs.map((spec) => (
              <div
                key={spec.label}
                className="rounded-2xl bg-[#161a24] p-3.5 border border-white/[0.04] shadow-[8px_8px_18px_#080a0e,-6px_-6px_14px_rgba(38,44,64,0.48),inset_1px_1px_1px_rgba(255,255,255,0.06)]"
              >
                <div className="font-sans text-[11px] font-medium text-[#8E929B]">
                  {spec.label}
                </div>
                <div className="mt-1 font-sans text-[13px] font-semibold text-[#F5F5F7]">
                  {spec.value}
                </div>
              </div>
            ))}
          </div>

          {/* Engineering Highlights — Raised Neumorphic Cards */}
          <div>
            <div className="flex items-center gap-2 font-sans text-xs font-semibold text-[#9CA3AF] mb-3.5">
              <Award className="w-4 h-4 text-[#F59E0B]" />
              <span>Mission Highlights · {renderedCard.division}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {renderedCard.highlights.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-2.5 rounded-2xl bg-[#161a24] p-4 border border-white/[0.04] shadow-[8px_8px_18px_#080a0e,-6px_-6px_14px_rgba(38,44,64,0.48),inset_1px_1px_1px_rgba(255,255,255,0.06)] font-sans text-xs leading-[1.6] text-[#D1D5DB]"
                >
                  <Compass className="w-3.5 h-3.5 mt-1 shrink-0 text-[#38BDF8]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Modal Card Pagination */}
          <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onSelectCard(prevCard)}
              className="inline-flex max-w-[48%] items-center gap-1.5 rounded-xl bg-[#161a24] px-3 sm:px-3.5 py-2 border border-white/[0.04] shadow-[5px_5px_12px_#080a0e,-4px_-4px_10px_rgba(38,44,64,0.42)] font-sans text-xs font-medium text-[#9CA3AF] hover:text-white transition"
            >
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span className="truncate">{prevCard.title}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectCard(nextCard)}
              className="inline-flex max-w-[48%] items-center gap-1.5 rounded-xl bg-[#161a24] px-3 sm:px-3.5 py-2 border border-white/[0.04] shadow-[5px_5px_12px_#080a0e,-4px_-4px_10px_rgba(38,44,64,0.42)] font-sans text-xs font-medium text-[#9CA3AF] hover:text-white transition"
            >
              <span className="truncate">{nextCard.title}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
