import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AircraftMilestone, MILESTONE_CARDS } from './data/taiData';
import { Navbar } from './components/Navbar';
import { ActOneSection } from './components/ActOneSection';
import { SceneErrorBoundary, SceneFallback } from './components/SceneFallback';
import { PortalScrollState } from './components/TaiLogo3DScene';
import { DroneScrollState } from './components/TaiDrone3DScene';

const ActFourManifesto = lazy(() => import('./components/ActFourManifesto').then(m => ({ default: m.ActFourManifesto })));
const ActTwoPortal = lazy(() => import('./components/ActTwoPortal').then(m => ({ default: m.ActTwoPortal })));
const ActThreeDroneLab = lazy(() => import('./components/ActThreeDroneLab').then(m => ({ default: m.ActThreeDroneLab })));
const AircraftCardModal = lazy(() => import('./components/AircraftCardModal').then(m => ({ default: m.AircraftCardModal })));
const JoinCrewModal = lazy(() => import('./components/JoinCrewModal').then(m => ({ default: m.JoinCrewModal })));

function LoadingDialog({ onClose, failed = false }: { onClose: () => void; failed?: boolean }) {
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4" role="dialog" aria-modal="true" aria-label={failed ? 'Unable to load' : 'Loading'}>
      <div className="rounded-2xl bg-[#161a24] p-6 text-center text-white" role="status">
        <p>{failed ? 'Unable to load this content. Please reload the page and try again.' : 'Loading…'}</p>
        <button type="button" className="mt-4 underline" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}

const TOTAL_SCROLL_VH = 2800;

export function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedCard, setSelectedCard] = useState<AircraftMilestone | null>(null);
  const [joinOpen, setJoinOpen] = useState(false);
  const [openedJoin, setOpenedJoin] = useState(false);
  const [openedCard, setOpenedCard] = useState(false);
  const openJoin = () => { setOpenedJoin(true); setJoinOpen(true); };
  const selectCard = (card: AircraftMilestone) => { setOpenedCard(true); setSelectedCard(card); };

  // Shared 60fps mutable refs for Three.js canvases (avoids React render overhead inside useFrame)
  const portalScrollRef = useRef<PortalScrollState>({ scroll: 0, mouseX: 0, mouseY: 0 });
  const droneScrollRef = useRef<DroneScrollState>({ scroll: 0, mouseX: 0, mouseY: 0 });

  const targetScrollRef = useRef(0);
  const smoothScrollRef = useRef(0);
  const autoSweepRef = useRef<number | null>(null);

  useEffect(() => {
    const computeProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      return Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    let rafId = 0;
    const schedule = () => {
      if (!rafId && !document.hidden) rafId = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      targetScrollRef.current = computeProgress();
      schedule();
    };

    const onMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      portalScrollRef.current.mouseX = nx;
      portalScrollRef.current.mouseY = ny;
      droneScrollRef.current.mouseX = nx;
      droneScrollRef.current.mouseY = ny;
    };

    targetScrollRef.current = computeProgress();
    smoothScrollRef.current = targetScrollRef.current;

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.visualViewport?.addEventListener('resize', onScroll);
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const tick = () => {
      rafId = 0;
      const diff = targetScrollRef.current - smoothScrollRef.current;
      // Smooth damped interpolation for silky scroll choreography
      if (Math.abs(diff) > 0.00008) {
        smoothScrollRef.current += diff * 0.16;
      } else {
        smoothScrollRef.current = targetScrollRef.current;
      }

      const p = smoothScrollRef.current;
      portalScrollRef.current.scroll = p;
      droneScrollRef.current.scroll = p;

      setScrollProgress((prev) => (Math.abs(prev - p) > 0.0002 ? p : prev));
      if (p !== targetScrollRef.current) schedule();
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        onScroll();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    schedule();
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.visualViewport?.removeEventListener('resize', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      if (autoSweepRef.current) cancelAnimationFrame(autoSweepRef.current);
    };
  }, []);

  const scrollToProgress = useCallback((target: number, smooth = true) => {
    if (autoSweepRef.current) {
      cancelAnimationFrame(autoSweepRef.current);
      autoSweepRef.current = null;
    }
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    window.scrollTo({
      top: Math.max(0, Math.min(1, target)) * maxScroll,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }, []);

  /**
   * Replays the Stage 3D exploded disassembly -> Stage 3E lock-back reassembly sequence.
   */
  const handleReplayAssembly = useCallback(() => {
    if (autoSweepRef.current) cancelAnimationFrame(autoSweepRef.current);
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const startP = 0.655;
    const endP = 0.738;
    window.scrollTo({ top: startP * maxScroll, behavior: 'auto' });

    const durationMs = 3400;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const p = startP + (endP - startP) * eased;
      window.scrollTo({ top: p * maxScroll, behavior: 'auto' });
      if (t < 1) {
        autoSweepRef.current = requestAnimationFrame(step);
      } else {
        autoSweepRef.current = null;
      }
    };
    autoSweepRef.current = requestAnimationFrame(step);
  }, []);

  return (
    <div className="relative w-full">
      {/* Virtual Scroll Runway (1200vh) driving all 4 Acts smoothly */}
      <div style={{ height: `${TOTAL_SCROLL_VH}vh` }} aria-hidden="true" />

      {/* Fixed Glass Header */}
      <Navbar
        scrollProgress={scrollProgress}
        onNavigate={(p) => scrollToProgress(p, true)}
        onOpenJoin={openJoin}
      />

      {/* Act I: Kinetic Hero & Pinned 9-Card Wheel (0% - 30%) */}
      <ActOneSection
        scrollProgress={scrollProgress}
        onSelectCard={selectCard}
      />

      {/* Act II: Center-Expanding Sky Portal & 3D Winged-A Zoom (30% - 45%) */}
      {scrollProgress >= 0.27 && scrollProgress <= 0.478 && (
        <SceneErrorBoundary fallback={<div className="fixed inset-0 z-20 bg-[#101114]"><SceneFallback image="images/tai-logo.png" label="TAI logo" /></div>}>
          <Suspense fallback={scrollProgress >= 0.295 ? <div className="fixed inset-0 z-20 bg-[#101114]"><SceneFallback image="images/tai-logo.png" label="Loading TAI logo" /></div> : null}>
            <ActTwoPortal scrollProgress={scrollProgress} portalScrollRef={portalScrollRef} />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {/* Act III: Drone-Matic 3D Engineering Showcase (45% - 85%) */}
      {scrollProgress >= 0.41 && scrollProgress <= 0.762 && (
        <SceneErrorBoundary fallback={<div className="fixed inset-0 z-10 bg-[#101114]"><SceneFallback image="images/builds/drone-1.jpeg" label="Drone" /></div>}>
          <Suspense fallback={scrollProgress >= 0.435 ? <div className="fixed inset-0 z-10 bg-[#101114]"><SceneFallback image="images/builds/drone-1.jpeg" label="Loading drone" /></div> : null}>
            <ActThreeDroneLab scrollProgress={scrollProgress} droneScrollRef={droneScrollRef} onNavigate={(p) => scrollToProgress(p, true)} onReplayAssembly={handleReplayAssembly} />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {/* Act IV: Dark Horizontal Manifesto & Legacy Finale (85% - 100%) */}
      {scrollProgress >= 0.735 && (
        <SceneErrorBoundary fallback={<div className="fixed inset-0 z-20 bg-[#101114] p-8 text-white" role="alert">Unable to load this section. Please reload the page.</div>}>
          <Suspense fallback={scrollProgress >= 0.752 ? <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#101114] text-white" role="status">Loading…</div> : null}>
            <ActFourManifesto scrollProgress={scrollProgress} onNavigate={(p) => scrollToProgress(p, true)} onOpenJoin={openJoin} />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {/* Aircraft & Competition Dossier Modal */}
      {openedCard && (
        <SceneErrorBoundary fallback={selectedCard ? <LoadingDialog failed onClose={() => setSelectedCard(null)} /> : null}>
          <Suspense fallback={selectedCard ? <LoadingDialog onClose={() => setSelectedCard(null)} /> : null}>
            <AircraftCardModal card={selectedCard} allCards={MILESTONE_CARDS} onClose={() => setSelectedCard(null)} onSelectCard={selectCard} />
          </Suspense>
        </SceneErrorBoundary>
      )}

      {/* Join Crew / Recruitment Modal */}
      {openedJoin && (
        <SceneErrorBoundary fallback={joinOpen ? <LoadingDialog failed onClose={() => setJoinOpen(false)} /> : null}>
          <Suspense fallback={joinOpen ? <LoadingDialog onClose={() => setJoinOpen(false)} /> : null}>
            <JoinCrewModal open={joinOpen} onClose={() => setJoinOpen(false)} />
          </Suspense>
        </SceneErrorBoundary>
      )}
    </div>
  );
}

export default App;
