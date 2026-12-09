import { useCallback, useEffect, useRef, useState } from 'react';
import { AircraftMilestone, MILESTONE_CARDS } from './data/taiData';
import { Navbar } from './components/Navbar';
import { ActOneSection } from './components/ActOneSection';
import { ActTwoPortal } from './components/ActTwoPortal';
import { ActThreeDroneLab } from './components/ActThreeDroneLab';
import { ActFourManifesto } from './components/ActFourManifesto';
import { AircraftCardModal } from './components/AircraftCardModal';
import { JoinCrewModal } from './components/JoinCrewModal';
import { PortalScrollState } from './components/TaiLogo3DScene';
import { DroneScrollState } from './components/TaiDrone3DScene';

const TOTAL_SCROLL_VH = 2800;

export function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedCard, setSelectedCard] = useState<AircraftMilestone | null>(null);
  const [joinOpen, setJoinOpen] = useState(false);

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

    const onScroll = () => {
      targetScrollRef.current = computeProgress();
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

    let rafId = 0;
    const tick = () => {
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
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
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
        onOpenJoin={() => setJoinOpen(true)}
      />

      {/* Act I: Kinetic Hero & Pinned 8-Card Wheel (0% - 30%) */}
      <ActOneSection
        scrollProgress={scrollProgress}
        onSelectCard={setSelectedCard}
        onNavigate={(p) => scrollToProgress(p, true)}
      />

      {/* Act II: Center-Expanding Sky Portal & 3D Winged-A Zoom (30% - 45%) */}
      <ActTwoPortal
        scrollProgress={scrollProgress}
        portalScrollRef={portalScrollRef}
      />

      {/* Act III: Drone-Matic 3D Engineering Showcase (45% - 85%) */}
      <ActThreeDroneLab
        scrollProgress={scrollProgress}
        droneScrollRef={droneScrollRef}
        onNavigate={(p) => scrollToProgress(p, true)}
        onReplayAssembly={handleReplayAssembly}
      />

      {/* Act IV: Dark Horizontal Manifesto & Legacy Finale (85% - 100%) */}
      <ActFourManifesto
        scrollProgress={scrollProgress}
        onNavigate={(p) => scrollToProgress(p, true)}
        onOpenJoin={() => setJoinOpen(true)}
      />

      {/* Aircraft & Competition Dossier Modal */}
      <AircraftCardModal
        card={selectedCard}
        allCards={MILESTONE_CARDS}
        onClose={() => setSelectedCard(null)}
        onSelectCard={setSelectedCard}
      />

      {/* Join Crew / Recruitment Modal */}
      <JoinCrewModal open={joinOpen} onClose={() => setJoinOpen(false)} />
    </div>
  );
}

export default App;
