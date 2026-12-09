import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { Scene3DErrorBoundary } from './Scene3DErrorBoundary';
import { assetUrl } from '../utils/assetUrl';
import { useViewportSize } from '../utils/useViewportSize';

const LOGO_MODEL_URL = assetUrl('models/tai-logo.glb');

export interface PortalScrollState {
  scroll: number;
  mouseX: number;
  mouseY: number;
}

const OBSIDIAN_COLOR = new THREE.Color('#0B0D12');
const LUMINOUS_WHITE = new THREE.Color('#F8FAFC');
const SKY_ENV_DAY = new THREE.Color('#9BBCE0');
const SKY_ENV_SPACE = new THREE.Color('#1A263D');

const smoothRange = (v: number, a: number, b: number) => {
  const t = THREE.MathUtils.clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

const CLOUD_VERTEX = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const CLOUD_FRAGMENT = `
varying vec2 vUv;
uniform float uTime;
uniform float uSeed;
uniform float uOpacity;
uniform vec3 uCloudBright;
uniform vec3 uCloudShadow;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.04 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 centered = (vUv - 0.5) * 2.0;
  float radial = length(centered * vec2(0.85, 1.35));
  float mask = 1.0 - smoothstep(0.22, 1.0, radial);

  vec2 uv = vUv * vec2(3.4, 2.2) + vec2(uSeed * 4.1 + uTime * 0.04, uSeed * 2.3);
  float n = fbm(uv);
  float detail = fbm(uv * 2.1 - vec2(uTime * 0.03, 0.0));
  float density = smoothstep(0.36, 0.78, n * 0.72 + detail * 0.28) * mask;

  if (density < 0.01) discard;

  float lit = smoothstep(0.25, 0.85, vUv.y * 0.7 + detail * 0.35);
  vec3 col = mix(uCloudShadow, uCloudBright, lit);
  gl_FragColor = vec4(col, density * uOpacity);
}
`;

interface CloudLayerConfig {
  x: number;
  baseY: number;
  z: number;
  w: number;
  h: number;
  seed: number;
  parallax: number;
  baseOpacity: number;
}

const CLOUD_LAYERS: CloudLayerConfig[] = [
  { x: -3.2, baseY: 1.6, z: -9.5, w: 18, h: 7.5, seed: 1.1, parallax: 6.5, baseOpacity: 0.62 },
  { x: 2.8, baseY: -0.4, z: -6.5, w: 16, h: 6.8, seed: 2.4, parallax: 9.0, baseOpacity: 0.7 },
  { x: -1.4, baseY: -1.9, z: -3.5, w: 14, h: 5.8, seed: 3.7, parallax: 12.5, baseOpacity: 0.68 },
  { x: 3.4, baseY: 0.8, z: -1.2, w: 12, h: 4.8, seed: 4.9, parallax: 16.0, baseOpacity: 0.52 },
  { x: -2.6, baseY: -0.9, z: 2.2, w: 10.5, h: 4.2, seed: 6.2, parallax: 20.5, baseOpacity: 0.42 },
  { x: 1.2, baseY: -2.2, z: 3.4, w: 9.5, h: 3.8, seed: 7.8, parallax: 23.0, baseOpacity: 0.35 },
];

/**
 * Multi-layered procedural WebGL FBM volumetric cloud planes rushing downward as camera climbs.
 */
const VolumetricCloudDeck: React.FC<{
  scrollRef: React.MutableRefObject<PortalScrollState>;
}> = ({ scrollRef }) => {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);

  const materials = useMemo(
    () =>
      CLOUD_LAYERS.map(
        (cfg) =>
          new THREE.ShaderMaterial({
            vertexShader: CLOUD_VERTEX,
            fragmentShader: CLOUD_FRAGMENT,
            transparent: true,
            depthWrite: false,
            uniforms: {
              uTime: { value: 0 },
              uSeed: { value: cfg.seed },
              uOpacity: { value: cfg.baseOpacity },
              uCloudBright: { value: new THREE.Color('#FFF6EE') },
              uCloudShadow: { value: new THREE.Color('#9BB5D8') },
            },
          })
      ),
    []
  );

  useFrame((state) => {
    const scroll = scrollRef.current.scroll;
    // Climb through clouds across 30% -> 40.5%
    const climbT = smoothRange(scroll, 0.30, 0.405);
    const cloudFadeOut = 1 - smoothRange(scroll, 0.365, 0.415);

    CLOUD_LAYERS.forEach((cfg, i) => {
      const m = meshRefs.current[i];
      const mat = materials[i];
      if (!m || !mat) return;

      mat.uniforms.uTime.value = state.clock.elapsedTime;
      mat.uniforms.uOpacity.value = cfg.baseOpacity * cloudFadeOut;
      m.visible = cloudFadeOut > 0.01;
      // Clouds rush downward at distinct parallax speeds during ascent
      m.position.y = cfg.baseY - climbT * cfg.parallax;
      m.position.x = cfg.x + Math.sin(state.clock.elapsedTime * 0.25 + cfg.seed) * 0.45;
    });
  });

  return (
    <group>
      {CLOUD_LAYERS.map((cfg, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          position={[cfg.x, cfg.baseY, cfg.z]}
          material={materials[i]}
        >
          <planeGeometry args={[cfg.w, cfg.h]} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Crisp high-altitude starlight particles visible across upper stratosphere -> outer space.
 */
const StratosphereStarfield: React.FC<{
  scrollRef: React.MutableRefObject<PortalScrollState>;
}> = ({ scrollRef }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const matRef = useRef<THREE.PointsMaterial>(null);

  const geometry = useMemo(() => {
    const count = 340;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random scatter
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 43758.5453;
      const s3 = Math.sin(i * 39.425) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      positions[i * 3] = (r1 - 0.5) * 28;
      positions[i * 3 + 1] = (r2 - 0.5) * 20;
      positions[i * 3 + 2] = -14 + r3 * 13;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((state) => {
    const scroll = scrollRef.current.scroll;
    const starIn = smoothRange(scroll, 0.38, 0.425);
    const starOut = 1 - smoothRange(scroll, 0.448, 0.468);
    const alpha = starIn * starOut * 0.85;
    if (matRef.current) {
      matRef.current.opacity = alpha;
    }
    if (pointsRef.current) {
      pointsRef.current.visible = alpha > 0.01;
      // Subtle downward drift as we ascend
      pointsRef.current.position.y =
        -(scroll - 0.38) * 18 + Math.sin(state.clock.elapsedTime * 0.4) * 0.04;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        ref={matRef}
        color="#E2EEFF"
        size={0.075}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
      />
    </points>
  );
};

/**
 * Loads /models/tai-logo.glb with shared dynamic material for obsidian -> white shift.
 */
const TaiLogoGLB: React.FC<{ material: THREE.MeshStandardMaterial }> = ({ material }) => {
  const gltf = useGLTF(LOGO_MODEL_URL);

  const cloned = useMemo(() => {
    const root = gltf.scene.clone(true);
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = material;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    const box = new THREE.Box3().setFromObject(root);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);
    const normScale = 4.4 / Math.max(size.x, 1);
    const wrapper = new THREE.Group();
    root.position.set(-center.x * normScale, -center.y * normScale, -center.z * normScale);
    root.scale.setScalar(normScale);
    wrapper.add(root);
    return wrapper;
  }, [gltf.scene, material]);

  return <primitive object={cloned} />;
};

/**
 * Procedural 3D Winged-A fallback sharing the same dynamic material.
 */
const ProceduralTaiLogo3D: React.FC<{ material: THREE.MeshStandardMaterial }> = ({
  material,
}) => {
  const geometries = useMemo(() => {
    const extrudeOpts: THREE.ExtrudeGeometryOptions = {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 4,
      curveSegments: 24,
    };

    const aShape = new THREE.Shape();
    aShape.moveTo(-2.3, -1.0);
    aShape.lineTo(-0.35, 1.05);
    aShape.lineTo(-0.08, 1.05);
    aShape.lineTo(-0.08, -1.0);
    aShape.lineTo(-0.36, -1.0);
    aShape.lineTo(-0.36, -0.2);
    aShape.lineTo(-1.38, -0.2);
    aShape.lineTo(-1.95, -1.0);
    aShape.closePath();

    const aHole = new THREE.Path();
    aHole.moveTo(-1.12, 0.05);
    aHole.lineTo(-0.36, 0.05);
    aHole.lineTo(-0.36, 0.72);
    aHole.closePath();
    aShape.holes.push(aHole);

    const iShape = new THREE.Shape();
    iShape.moveTo(0.12, -1.0);
    iShape.lineTo(0.42, -1.0);
    iShape.lineTo(0.42, 1.05);
    iShape.lineTo(0.12, 1.05);
    iShape.closePath();

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0.58, 1.08);
    wingShape.bezierCurveTo(1.2, 0.72, 1.65, -0.18, 2.35, -0.38);
    wingShape.lineTo(1.85, -0.58);
    wingShape.bezierCurveTo(1.42, -0.78, 1.05, -0.95, 0.65, -1.12);
    wingShape.bezierCurveTo(0.95, -0.72, 1.18, -0.45, 1.32, -0.35);
    wingShape.bezierCurveTo(1.02, 0.15, 0.85, 0.65, 0.58, 1.08);
    wingShape.closePath();

    const g1 = new THREE.ExtrudeGeometry(aShape, extrudeOpts);
    const g2 = new THREE.ExtrudeGeometry(iShape, extrudeOpts);
    const g3 = new THREE.ExtrudeGeometry(wingShape, extrudeOpts);
    [g1, g2, g3].forEach((g) => g.translate(0, 0, -0.13));
    return [g1, g2, g3];
  }, []);

  return (
    <group>
      {geometries.map((geo, idx) => (
        <mesh key={idx} geometry={geo} material={material} />
      ))}
    </group>
  );
};

const PortalRig: React.FC<{ scrollRef: React.MutableRefObject<PortalScrollState> }> = ({
  scrollRef,
}) => {
  const logoGroupRef = useRef<THREE.Group>(null);
  const envSphereMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const { camera, size } = useThree();
  const targetLook = useRef(new THREE.Vector3(0, 0, 0));

  const dynamicLogoMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0B0D12',
        metalness: 0.85,
        roughness: 0.2,
        envMapIntensity: 1.4,
        emissive: new THREE.Color('#000000'),
        emissiveIntensity: 0,
      }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { scroll, mouseX, mouseY } = scrollRef.current;

    // 32% -> 37.5%: Logo glides forward from recessed z = -5 (scale 0.65) to z = 0 (scale 1.0)
    const emergeT = smoothRange(scroll, 0.32, 0.375);

    // 34% -> 42%: Material color shifts from anodized obsidian black (#0B0D12) to luminous white (#F8FAFC)
    const colorShiftT = smoothRange(scroll, 0.34, 0.42);
    dynamicLogoMaterial.color.lerpColors(OBSIDIAN_COLOR, LUMINOUS_WHITE, colorShiftT);
    dynamicLogoMaterial.emissive.lerpColors(
      new THREE.Color('#000000'),
      new THREE.Color('#CBE6FF'),
      colorShiftT
    );
    dynamicLogoMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.02, 0.22, colorShiftT);

    if (envSphereMatRef.current) {
      envSphereMatRef.current.color.lerpColors(SKY_ENV_DAY, SKY_ENV_SPACE, colorShiftT);
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = THREE.MathUtils.lerp(1.2, 3.2, colorShiftT);
    }

    // 41.5% -> 46%: Final zoom-through through the logo's geometric negative space
    const zoomT = smoothRange(scroll, 0.415, 0.46);

    const maxTiltRad = (8 * Math.PI) / 180;
    const floatY = Math.sin(state.clock.elapsedTime * 1.4) * 0.05 * (1 - zoomT);
    const targetRotX = -mouseY * maxTiltRad * (1 - zoomT * 0.9) + zoomT * 0.14;
    const targetRotY = mouseX * maxTiltRad * (1 - zoomT * 0.9);

    if (logoGroupRef.current) {
      logoGroupRef.current.position.x = 0;
      logoGroupRef.current.position.y = THREE.MathUtils.damp(
        logoGroupRef.current.position.y,
        floatY,
        7,
        dt
      );
      logoGroupRef.current.position.z = THREE.MathUtils.damp(
        logoGroupRef.current.position.z,
        THREE.MathUtils.lerp(-5.0, 0.0, emergeT),
        7,
        dt
      );

      logoGroupRef.current.rotation.x = THREE.MathUtils.damp(
        logoGroupRef.current.rotation.x,
        targetRotX,
        6,
        dt
      );
      logoGroupRef.current.rotation.y = THREE.MathUtils.damp(
        logoGroupRef.current.rotation.y,
        targetRotY,
        6,
        dt
      );

      const targetScale = THREE.MathUtils.lerp(0.65, 1.0, emergeT) + zoomT * 2.9;
      const s = THREE.MathUtils.damp(logoGroupRef.current.scale.x, targetScale, 7, dt);
      logoGroupRef.current.scale.setScalar(s);
    }

    const aspect = size.width / Math.max(1, size.height);
    const portraitDistScale =
      aspect < 1 ? 1 / THREE.MathUtils.clamp(aspect * 1.04, 0.4, 1) : 1;
    const baseCamZ = 7.2 * portraitDistScale;

    const camX = THREE.MathUtils.lerp(0, -0.18, zoomT);
    const camY = THREE.MathUtils.lerp(0, 0.04, zoomT);
    const camZ = THREE.MathUtils.lerp(baseCamZ, -2.7, zoomT);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, camX, 8, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, camY, 8, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, camZ, 8, dt);

    targetLook.current.set(camX, camY, -8);
    camera.lookAt(targetLook.current);
  });

  return (
    <>
      <Environment resolution={256}>
        <mesh scale={40}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial ref={envSphereMatRef} color="#9BBCE0" side={THREE.BackSide} />
        </mesh>
        <Lightformer
          form="rect"
          intensity={3.0}
          position={[0, 6, 4]}
          scale={[14, 6, 1]}
          color="#FFFFFF"
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          position={[-6, 1, 3]}
          scale={[6, 8, 1]}
          color="#D6E6FA"
        />
        <Lightformer
          form="rect"
          intensity={2.1}
          position={[5, -3, 3]}
          scale={[8, 5, 1]}
          color="#F3C6A5"
        />
        <Lightformer
          form="ring"
          intensity={2.5}
          position={[0, 0, -6]}
          scale={[8, 8, 1]}
          color="#38BDF8"
        />
      </Environment>

      <ambientLight intensity={0.65} color="#DCE6F2" />
      <directionalLight position={[3, 6, 6]} intensity={2.4} color="#FFFFFF" />
      <directionalLight position={[-4, -3, 5]} intensity={1.4} color="#F3C6A5" />
      <pointLight ref={rimLightRef} position={[0, 0.3, -2.5]} intensity={1.2} color="#38BDF8" />

      {/* Volumetric Cloud Deck & High-Altitude Starlight */}
      <VolumetricCloudDeck scrollRef={scrollRef} />
      <StratosphereStarfield scrollRef={scrollRef} />

      <group ref={logoGroupRef} position={[0, 0, -5]} scale={[0.65, 0.65, 0.65]}>
        <Scene3DErrorBoundary fallback={<ProceduralTaiLogo3D material={dynamicLogoMaterial} />}>
          <Suspense fallback={<ProceduralTaiLogo3D material={dynamicLogoMaterial} />}>
            <TaiLogoGLB material={dynamicLogoMaterial} />
          </Suspense>
        </Scene3DErrorBoundary>
      </group>
    </>
  );
};

export const TaiLogo3DScene: React.FC<{
  scrollRef: React.MutableRefObject<PortalScrollState>;
}> = ({ scrollRef }) => {
  const { width } = useViewportSize();
  const isCompact = width < 768;

  return (
    <Canvas
      dpr={isCompact ? [1, 1.5] : [1, 2]}
      camera={{ fov: 38, near: 0.05, far: 80, position: [0, 0, 7.2] }}
      gl={{
        alpha: true,
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.2,
      }}
      style={{ width: '100%', height: '100%', background: 'transparent' }}
    >
      <PortalRig scrollRef={scrollRef} />
    </Canvas>
  );
};

useGLTF.preload(LOGO_MODEL_URL);
