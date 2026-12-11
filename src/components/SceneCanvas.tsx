import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, RootState } from '@react-three/fiber';
import * as THREE from 'three';
import { Scene3DErrorBoundary } from './Scene3DErrorBoundary';
import { assetUrl } from '../utils/assetUrl';

/** Keeps WebGL work dormant until visible, and stops its frame loop when hidden. */
export const SceneCanvas: React.FC<{
  children: React.ReactNode;
  compact: boolean;
  camera: { fov: number; near: number; far: number; position: [number, number, number] };
  exposure: number;
  fallbackImage: string;
}> = ({ children, compact, camera, exposure, fallbackImage }) => {
  const container = useRef<HTMLDivElement>(null);
  const cleanupContext = useRef<(() => void) | undefined>();
  const [intersecting, setIntersecting] = useState(false);
  const [started, setStarted] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => document.visibilityState === 'visible');
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const onVisibility = () => setPageVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIntersecting(true);
      setStarted(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setIntersecting(entry.isIntersecting);
      if (entry.isIntersecting) setStarted(true);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => cleanupContext.current?.(), []);
  const onCreated = useCallback(({ gl }: RootState) => {
    cleanupContext.current?.();
    const canvas = gl.domElement;
    const onLost = () => setContextLost(true);
    canvas.addEventListener('webglcontextlost', onLost);
    cleanupContext.current = () => canvas.removeEventListener('webglcontextlost', onLost);
  }, []);

  const fallback = <img src={assetUrl(fallbackImage)} alt="" aria-hidden="true" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />;
  return (
    <div ref={container} style={{ width: '100%', height: '100%' }}>
      {started && !contextLost ? (
        <Scene3DErrorBoundary fallback={fallback}>
          <Canvas
            frameloop={intersecting && pageVisible ? 'always' : 'never'}
            dpr={compact ? [1, 1.5] : [1, 2]}
            camera={camera}
            gl={{ alpha: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: exposure }}
            onCreated={onCreated}
            fallback={fallback}
            style={{ width: '100%', height: '100%', background: 'transparent' }}
          >
            {children}
          </Canvas>
        </Scene3DErrorBoundary>
      ) : fallback}
    </div>
  );
};
