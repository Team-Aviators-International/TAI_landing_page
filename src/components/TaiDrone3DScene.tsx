import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { Scene3DErrorBoundary } from './Scene3DErrorBoundary';
import { assetUrl } from '../utils/assetUrl';
import { useViewportSize } from '../utils/useViewportSize';

const DRONE_MODEL_URL = assetUrl('models/tai-drone.glb');

export interface DroneScrollState {
  scroll: number;
  mouseX: number;
  mouseY: number;
}

interface ExplodePartEntry {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeVec: THREE.Vector3;
  isRotorPivot?: boolean;
  spinSign?: number;
}

const smoothRange = (v: number, a: number, b: number) => {
  const t = THREE.MathUtils.clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Helper to create dashed engineering guide lines connecting exploded subsystems.
 */
const ExplodeGuideLines: React.FC<{ explodeRef: React.MutableRefObject<number> }> = ({
  explodeRef,
}) => {
  const linesRef = useRef<THREE.LineSegments>(null);
  const matRef = useRef<THREE.LineDashedMaterial>(null);

  const geometry = useMemo(() => {
    const pts: number[] = [
      // Vertical center axis guides (canopy -> core -> belly)
      0, -0.95, 0, 0, 1.35, 0,
      -0.28, -0.7, 0.25, -0.28, 0.95, 0.25,
      0.28, -0.7, -0.25, 0.28, 0.95, -0.25,
      // Front tri-lens gimbal drop guide
      0, -0.1, 0.65, 0, -1.05, 1.28,
      0.16, -0.15, 0.72, 0.16, -0.95, 1.18,
      -0.16, -0.15, 0.72, -0.16, -0.95, 1.18,
      // 4 rotor vertical shafts (FL, RL, RR, FR)
      -1.45, -0.75, 1.24, -1.45, 1.15, 1.24,
      -1.45, -0.75, -1.24, -1.45, 1.15, -1.24,
      1.45, -0.75, -1.24, 1.45, 1.15, -1.24,
      1.45, -0.75, 1.24, 1.45, 1.15, 1.24,
      // Radial arm explosion axes
      -0.45, 0.0, 0.35, -1.45, -0.05, 1.24,
      -0.45, 0.0, -0.35, -1.45, -0.05, -1.24,
      0.45, 0.0, -0.35, 1.45, -0.05, -1.24,
      0.45, 0.0, 0.35, 1.45, -0.05, 1.24,
    ];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  useEffect(() => {
    if (linesRef.current) {
      linesRef.current.computeLineDistances();
    }
  }, [geometry]);

  useFrame(() => {
    if (matRef.current && linesRef.current) {
      const e = explodeRef.current;
      linesRef.current.visible = e > 0.03;
      matRef.current.opacity = THREE.MathUtils.clamp(e * 0.72, 0, 0.72);
    }
  });

  return (
    <lineSegments ref={linesRef} geometry={geometry}>
      <lineDashedMaterial
        ref={matRef}
        color="#38BDF8"
        dashSize={0.07}
        gapSize={0.05}
        transparent
        opacity={0}
      />
    </lineSegments>
  );
};

/**
 * Underbelly ToF LiDAR / terrain-sensing visual pulse ring shown during Stage 3C.
 */
const TerrainScanBeacon: React.FC<{ scanRef: React.MutableRefObject<number> }> = ({
  scanRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const coneMatRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state) => {
    const active = scanRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = active > 0.03;
    const t = state.clock.elapsedTime;
    const pulse1 = (t * 0.85) % 1;
    const pulse2 = (t * 0.85 + 0.5) % 1;

    if (ring1Ref.current) {
      const s = 0.25 + pulse1 * 0.85;
      ring1Ref.current.scale.set(s, s, 1);
      ring1Ref.current.position.y = -0.35 - pulse1 * 0.55;
      (ring1Ref.current.material as THREE.MeshBasicMaterial).opacity =
        (1 - pulse1) * 0.65 * active;
    }
    if (ring2Ref.current) {
      const s = 0.25 + pulse2 * 0.85;
      ring2Ref.current.scale.set(s, s, 1);
      ring2Ref.current.position.y = -0.35 - pulse2 * 0.55;
      (ring2Ref.current.material as THREE.MeshBasicMaterial).opacity =
        (1 - pulse2) * 0.65 * active;
    }
    if (coneMatRef.current) {
      coneMatRef.current.opacity = active * 0.14;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.15, 0.1]}>
      <mesh position={[0, -0.45, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.58, 0.85, 32, 1, true]} />
        <meshBasicMaterial
          ref={coneMatRef}
          color="#38BDF8"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={ring1Ref} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.42, 48]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.42, 48]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/**
 * Loads /models/tai-drone.glb, normalizes bounds, groups parts (both semantic names and
 * node_id* geometry coordinates), and drives multi-axis explosion + rotor rotation.
 */
const DroneGLBModel: React.FC<{
  explodeRef: React.MutableRefObject<number>;
  scanRef: React.MutableRefObject<number>;
}> = ({ explodeRef, scanRef }) => {
  const gltf = useGLTF(DRONE_MODEL_URL);

  const { assembledRoot, parts } = useMemo(() => {
    const root = new THREE.Group();
    const entries: ExplodePartEntry[] = [];

    // Clone scene to avoid mutating cached GLTF
    const srcScene = gltf.scene.clone(true);
    srcScene.updateMatrixWorld(true);

    // Collect all meshes and compute full model world bounding box
    const meshes: THREE.Mesh[] = [];
    srcScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        meshes.push(obj as THREE.Mesh);
      }
    });

    const fullBox = new THREE.Box3();
    meshes.forEach((m) => {
      m.geometry.computeBoundingBox();
      if (m.geometry.boundingBox) {
        const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld);
        fullBox.union(b);
      }
    });

    const fullCenter = new THREE.Vector3();
    const fullSize = new THREE.Vector3();
    fullBox.getCenter(fullCenter);
    fullBox.getSize(fullSize);

    const normScale = 3.1 / Math.max(fullSize.x, 0.001);

    // Pre-transform all geometries into unified normalized coordinates centered at (0, 0, 0)
    const preparedMeshes = meshes.map((origMesh) => {
      const geo = origMesh.geometry.clone();
      geo.applyMatrix4(origMesh.matrixWorld);
      geo.translate(-fullCenter.x, -fullCenter.y, -fullCenter.z);
      geo.scale(normScale, normScale, normScale);
      geo.computeBoundingBox();
      const bb = geo.boundingBox!;
      const c = new THREE.Vector3();
      const sz = new THREE.Vector3();
      bb.getCenter(c);
      bb.getSize(sz);
      return { origMesh, geo, c, sz };
    });

    // Dynamically locate the 4 exact motor shaft/spinner axes in normalized coordinates
    const detectedMotors: { rx: number; rz: number; spin: number }[] = [];
    for (const { c, sz } of preparedMeshes) {
      const rad = Math.hypot(c.x, c.z);
      if (rad > 0.78 && sz.x < 0.12 && sz.z < 0.12 && c.y > 0.14) {
        const exists = detectedMotors.some((m) => Math.hypot(m.rx - c.x, m.rz - c.z) < 0.15);
        if (!exists) {
          detectedMotors.push({
            rx: c.x,
            rz: c.z,
            spin: (c.x >= 0 ? 1 : -1) * (c.z >= 0 ? 1 : -1) >= 0 ? 1 : -1,
          });
        }
      }
    }
    const motorAnchors =
      detectedMotors.length === 4
        ? detectedMotors
        : [
            { rx: -1.044, rz: 0.888, spin: -1 },
            { rx: -1.044, rz: -0.888, spin: 1 },
            { rx: 1.044, rz: -0.888, spin: -1 },
            { rx: 1.044, rz: 0.888, spin: 1 },
          ];

    const nearestMotor = (cx: number, cz: number) => {
      let best = motorAnchors[0];
      let bestDist = Infinity;
      for (const a of motorAnchors) {
        const d = Math.hypot(cx - a.rx, cz - a.rz);
        if (d < bestDist) {
          bestDist = d;
          best = a;
        }
      }
      return best;
    };

    // Build normalized container
    const normContainer = new THREE.Group();
    root.add(normContainer);

    preparedMeshes.forEach(({ origMesh, geo, c, sz }) => {
      const nameLower = `${origMesh.name || ''} ${origMesh.parent?.name || ''}`.toLowerCase();

      // Clone material carefully to enhance studio specular response & cyan LED accents
      let mat = origMesh.material;
      if (Array.isArray(mat)) {
        mat = mat.map((m) => {
          const cloned = m.clone();
          if ('envMapIntensity' in cloned) {
            const std = cloned as THREE.MeshStandardMaterial;
            std.envMapIntensity = 1.45;
            if (std.roughness > 0.85 && std.metalness > 0.85) {
              std.roughness = 0.42;
            }
          }
          return cloned;
        });
      } else if (mat) {
        mat = mat.clone();
        if ('envMapIntensity' in mat) {
          const std = mat as THREE.MeshStandardMaterial;
          std.envMapIntensity = 1.45;
          if (std.roughness > 0.85 && std.metalness > 0.85) {
            std.roughness = 0.42;
          }
        }
      }

      // Compute normalized coordinates relative to center (drone spans X [-1.55..1.55], Z [-1.2..1.2], Y [-0.4..0.4])
      const radialDist = Math.hypot(c.x, c.z);
      const signX = c.x >= 0 ? 1 : -1;
      const signZ = c.z >= 0 ? 1 : -1;

      let explodeVec = new THREE.Vector3(0, 0, 0);
      let isRotor = false;
      let spinSign = 1;
      let pivotPos = new THREE.Vector3(0, 0, 0);

      // 1. Semantic name matching (for custom user GLBs with named parts)
      if (/canopy|shell|top|hood/.test(nameLower)) {
        explodeVec.set(0, 1.05, 0);
      } else if (/rotor|prop|blade|spinner/.test(nameLower)) {
        isRotor = true;
        const anchor = nearestMotor(c.x, c.z);
        spinSign = anchor.spin;
        pivotPos.set(anchor.rx, c.y, anchor.rz);
        explodeVec.set(signX * 0.45, 0.92, signZ * 0.36);
      } else if (/arm|boom|leg|motor/.test(nameLower)) {
        explodeVec.set(signX * 0.48, 0.05, signZ * 0.36);
      } else if (/gimbal|camera|lens|optics/.test(nameLower)) {
        explodeVec.set(0, -0.68, 0.72);
      } else if (/belly|sensor|bottom|lidar/.test(nameLower)) {
        explodeVec.set(0, -0.78, 0);
      } else if (/fastener|screw|bolt/.test(nameLower)) {
        explodeVec.set(signX * 0.45, -0.72, signZ * 0.35);
      } else {
        // 2. Deterministic geometric classification for node_id* GLB meshes
        const isOuterMotorZone = radialDist > 0.78 && Math.abs(c.x) > 0.6;
        const isTinyCube = sz.x < 0.06 && sz.y < 0.06 && sz.z < 0.06;

        if (isOuterMotorZone) {
          // Motor quadrant assembly
          const anchor = nearestMotor(c.x, c.z);
          spinSign = anchor.spin;

          if (c.y > 0.23 && sz.x > 0.06) {
            // Propeller blades
            isRotor = true;
            pivotPos.set(anchor.rx, c.y, anchor.rz);
            explodeVec.set(signX * 0.42, 0.88, signZ * 0.34);
          } else if (c.y > 0.24 && sz.x < 0.12 && sz.z < 0.12) {
            // Propeller hub & spinner cone (lift flush with blades)
            isRotor = true;
            pivotPos.set(anchor.rx, c.y, anchor.rz);
            explodeVec.set(signX * 0.42, 0.88, signZ * 0.34);
          } else if (c.y > 0.14 && sz.x < 0.12 && sz.z < 0.12) {
            // Motor rotor shaft
            isRotor = true;
            pivotPos.set(anchor.rx, c.y, anchor.rz);
            explodeVec.set(signX * 0.42, 0.62, signZ * 0.34);
          } else if (isTinyCube && c.y < 0.06) {
            // 16 Motor mount fasteners underneath arms
            explodeVec.set(signX * 0.42, -0.68, signZ * 0.34);
          } else if (sz.y < 0.07 && c.y > 0.05 && c.y < 0.14) {
            // Motor base / Cyan arm LED ring!
            explodeVec.set(signX * 0.42, 0.24, signZ * 0.34);
            if (mat && !Array.isArray(mat) && 'emissive' in mat) {
              const std = mat as THREE.MeshStandardMaterial;
              std.emissive = new THREE.Color('#38BDF8');
              std.emissiveIntensity = c.z > 0 ? 1.5 : 0.45;
            }
          } else if (sz.x < 0.25 && c.y > 0.06) {
            // Brushless motor housing
            explodeVec.set(signX * 0.42, 0.34, signZ * 0.34);
          } else {
            // Carbon arm & landing strut
            explodeVec.set(signX * 0.42, -0.06, signZ * 0.34);
          }
        } else if (c.z > 0.3 && c.y < 0.02) {
          // Front Tri-Lens Gimbal & Mount
          explodeVec.set(0, c.y < -0.1 ? -0.65 : -0.42, c.y < -0.1 ? 0.75 : 0.48);
          if (isTinyCube && mat && !Array.isArray(mat) && 'emissive' in mat) {
            const std = mat as THREE.MeshStandardMaterial;
            std.emissive = new THREE.Color('#38BDF8');
            std.emissiveIntensity = 1.6;
          }
        } else if (c.y > 0.18 && sz.x > 0.45) {
          // Top Canopy Shell
          explodeVec.set(0, 1.02, 0);
        } else if (c.y > 0.09) {
          // Upper Avionics / Flight-Controller Stack Plates & Standoffs
          explodeVec.set(0, 0.56, 0);
        } else if (c.y < -0.01 && sz.x < 0.48 && sz.z < 0.9) {
          // Bottom Belly Sensor Plate
          explodeVec.set(0, -0.76, 0);
        } else if (sz.x > 0.7 && c.y > -0.01 && c.y <= 0.12) {
          // Main Central Chassis Body stays anchored
          explodeVec.set(0, 0, 0);
        } else if (c.y > -0.01 && c.y <= 0.09) {
          // Internal Battery / PDB Stack
          explodeVec.set(0, c.y > 0.04 ? 0.28 : -0.22, 0);
        } else {
          // Fallback core
          explodeVec.set(0, 0, 0);
        }
      }

      const partMesh = new THREE.Mesh(geo, mat);
      partMesh.castShadow = true;
      partMesh.receiveShadow = true;

      if (isRotor) {
        // Wrap rotor mesh around its own motor shaft pivot so it spins true
        const pivot = new THREE.Group();
        pivot.position.copy(pivotPos);
        partMesh.position.set(-pivotPos.x, -pivotPos.y, -pivotPos.z);
        pivot.add(partMesh);
        normContainer.add(pivot);
        entries.push({
          object: pivot,
          basePos: pivotPos.clone(),
          explodeVec,
          isRotorPivot: true,
          spinSign,
        });
      } else {
        normContainer.add(partMesh);
        entries.push({
          object: partMesh,
          basePos: new THREE.Vector3(0, 0, 0),
          explodeVec,
        });
      }
    });

    // Attach glowing cyan navigation LED rings to the front motor mounts (moving with explode)
    const ledMat = new THREE.MeshStandardMaterial({
      color: '#38BDF8',
      emissive: '#38BDF8',
      emissiveIntensity: 2.3,
      toneMapped: false,
    });
    const ledGeo = new THREE.TorusGeometry(0.115, 0.011, 12, 32);
    motorAnchors
      .filter((a) => a.rz > 0)
      .forEach((a) => {
        const ring = new THREE.Mesh(ledGeo, ledMat);
        const base = new THREE.Vector3(a.rx, 0.075, a.rz);
        ring.position.copy(base);
        ring.rotation.x = Math.PI / 2;
        normContainer.add(ring);
        const sx = a.rx >= 0 ? 1 : -1;
        entries.push({
          object: ring,
          basePos: base,
          explodeVec: new THREE.Vector3(sx * 0.42, 0.24, 0.34),
        });
      });

    return { assembledRoot: root, parts: entries };
  }, [gltf.scene]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const e = explodeRef.current;

    for (const p of parts) {
      p.object.position.set(
        p.basePos.x + p.explodeVec.x * e,
        p.basePos.y + p.explodeVec.y * e,
        p.basePos.z + p.explodeVec.z * e
      );
      if (p.isRotorPivot) {
        // Idle hover spin slows gracefully during exploded inspection
        const rpm = THREE.MathUtils.lerp(18, 2.5, e);
        p.object.rotation.y += (p.spinSign || 1) * rpm * dt;
      }
    }
  });

  return (
    <group>
      <primitive object={assembledRoot} />
      <TerrainScanBeacon scanRef={scanRef} />
      <ExplodeGuideLines explodeRef={explodeRef} />
    </group>
  );
};

/**
 * Detailed procedural quadcopter fallback grouped identically by topCanopy, internalStack,
 * armsAndRotors, triLensGimbal, bottomSensorPlate, and fasteners.
 */
const ProceduralDroneModel: React.FC<{
  explodeRef: React.MutableRefObject<number>;
  scanRef: React.MutableRefObject<number>;
}> = ({ explodeRef, scanRef }) => {
  const canopyRef = useRef<THREE.Group>(null);
  const stackRef = useRef<THREE.Group>(null);
  const bellyRef = useRef<THREE.Group>(null);
  const gimbalRef = useRef<THREE.Group>(null);
  const fastenersRef = useRef<THREE.Group>(null);
  const armRefs = useRef<(THREE.Group | null)[]>([]);
  const rotorRefs = useRef<(THREE.Group | null)[]>([]);

  const armCoords: [number, number, number][] = [
    [-1.02, 0.02, 0.86],
    [-1.02, 0.02, -0.86],
    [1.02, 0.02, -0.86],
    [1.02, 0.02, 0.86],
  ];

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const e = explodeRef.current;

    if (canopyRef.current) canopyRef.current.position.y = e * 1.05;
    if (stackRef.current) stackRef.current.position.y = e * 0.42;
    if (bellyRef.current) bellyRef.current.position.y = -e * 0.78;
    if (gimbalRef.current) gimbalRef.current.position.set(0, -e * 0.65, e * 0.72);
    if (fastenersRef.current) fastenersRef.current.position.y = -e * 0.72;

    armCoords.forEach(([x, , z], idx) => {
      const sx = x >= 0 ? 1 : -1;
      const sz = z >= 0 ? 1 : -1;
      const arm = armRefs.current[idx];
      if (arm) arm.position.set(sx * e * 0.42, -e * 0.06, sz * e * 0.34);

      const rotor = rotorRefs.current[idx];
      if (rotor) {
        rotor.position.set(x + sx * e * 0.42, 0.22 + e * 0.88, z + sz * e * 0.34);
        const dir = idx % 2 === 0 ? 1 : -1;
        rotor.rotation.y += dir * THREE.MathUtils.lerp(18, 2.5, e) * dt;
      }
    });
  });

  return (
    <group>
      {/* Top Canopy */}
      <group ref={canopyRef}>
        <mesh position={[0, 0.22, 0.04]} scale={[1.1, 0.45, 1.45]}>
          <sphereGeometry args={[0.42, 32, 24]} />
          <meshStandardMaterial color="#1D222B" metalness={0.65} roughness={0.28} />
        </mesh>
      </group>

      {/* Internal Avionics Stack */}
      <group ref={stackRef}>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.58, 0.14, 0.95]} />
          <meshStandardMaterial color="#272D38" metalness={0.8} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.16, -0.05]}>
          <boxGeometry args={[0.44, 0.05, 0.48]} />
          <meshStandardMaterial color="#0EA5E9" metalness={0.4} roughness={0.4} />
        </mesh>
      </group>

      {/* Main Chassis Frame */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.74, 0.1, 1.25]} />
        <meshStandardMaterial color="#141820" metalness={0.75} roughness={0.32} />
      </mesh>

      {/* Bottom Sensor Plate */}
      <group ref={bellyRef}>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.52, 0.04, 0.86]} />
          <meshStandardMaterial color="#1B212C" metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.13, 0.12]}>
          <cylinderGeometry args={[0.07, 0.07, 0.03, 24]} />
          <meshStandardMaterial
            color="#38BDF8"
            emissive="#38BDF8"
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>

      {/* Tri-Lens Gimbal */}
      <group ref={gimbalRef}>
        <mesh position={[0, -0.14, 0.66]}>
          <sphereGeometry args={[0.16, 24, 24]} />
          <meshStandardMaterial color="#1E242E" metalness={0.7} roughness={0.25} />
        </mesh>
        {[-0.06, 0, 0.06].map((lx, i) => (
          <mesh key={i} position={[lx, -0.14, 0.81]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.03, 20]} />
            <meshStandardMaterial
              color="#0B1220"
              emissive="#38BDF8"
              emissiveIntensity={i === 1 ? 1.2 : 0.7}
              metalness={0.95}
              roughness={0.1}
            />
          </mesh>
        ))}
      </group>

      {/* Arms + Motors + Cyan LED Rings */}
      {armCoords.map(([x, y, z], idx) => (
        <group
          key={idx}
          ref={(el) => {
            armRefs.current[idx] = el;
          }}
        >
          <mesh
            position={[x * 0.55, y, z * 0.55]}
            rotation={[0, -Math.atan2(z, x), 0]}
          >
            <boxGeometry args={[Math.hypot(x, z), 0.055, 0.095]} />
            <meshStandardMaterial color="#191E26" metalness={0.6} roughness={0.35} />
          </mesh>
          <mesh position={[x, y + 0.06, z]}>
            <cylinderGeometry args={[0.11, 0.12, 0.12, 24]} />
            <meshStandardMaterial color="#2C3340" metalness={0.85} roughness={0.24} />
          </mesh>
          <mesh position={[x, y + 0.01, z]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.115, 0.014, 12, 32]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#38BDF8"
              emissiveIntensity={z > 0 ? 2.2 : 0.7}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Spinning Rotors */}
      {armCoords.map(([x, , z], idx) => (
        <group
          key={`r-${idx}`}
          ref={(el) => {
            rotorRefs.current[idx] = el;
          }}
          position={[x, 0.22, z]}
        >
          <mesh>
            <boxGeometry args={[1.05, 0.012, 0.075]} />
            <meshStandardMaterial color="#0D1017" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.025, 0]}>
            <coneGeometry args={[0.045, 0.06, 16]} />
            <meshStandardMaterial color="#D1D5DB" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Fasteners */}
      <group ref={fastenersRef}>
        {armCoords.map(([x, , z], idx) => (
          <mesh key={`f-${idx}`} position={[x, -0.06, z]}>
            <cylinderGeometry args={[0.022, 0.022, 0.06, 12]} />
            <meshStandardMaterial color="#9CA3AF" metalness={0.92} roughness={0.2} />
          </mesh>
        ))}
      </group>

      <TerrainScanBeacon scanRef={scanRef} />
      <ExplodeGuideLines explodeRef={explodeRef} />
    </group>
  );
};

interface StagePose {
  dronePos: [number, number, number];
  droneRot: [number, number, number];
  camPos: [number, number, number];
  lookAt: [number, number, number];
  explode: number;
  scan: number;
}

function getTargetPose(scroll: number): StagePose {
  // Clamp to Act III range (0.46 .. 0.76)
  const s = THREE.MathUtils.clamp(scroll, 0.46, 0.76);

  const pose3A: StagePose = {
    dronePos: [0, 0.35, 0],
    droneRot: [0.16, -0.52, 0.04],
    camPos: [0, 0.36, 5.25],
    lookAt: [0, 0.14, 0],
    explode: 0,
    scan: 0,
  };
  const pose3B: StagePose = {
    dronePos: [0.9, 0.1, 0],
    droneRot: [-0.21, 0.44, 0.03], // -12 deg pitch, +25 deg yaw front-left
    camPos: [0.55, 0.14, 2.45],
    lookAt: [0.92, -0.02, 0.25],
    explode: 0,
    scan: 0,
  };
  const pose3C: StagePose = {
    dronePos: [0.65, -0.1, 0],
    droneRot: [1.13, -0.35, -0.61], // +65 deg pitch, -20 deg yaw, -35 deg roll
    camPos: [0.35, -0.68, 2.68],
    lookAt: [0.66, -0.08, 0.04],
    explode: 0,
    scan: 1,
  };
  const pose3DProfile: StagePose = {
    dronePos: [0.7, 0.02, 0],
    droneRot: [0, -1.57, 0], // crisp side-profile (-90 deg yaw, 0 pitch)
    camPos: [0.35, 0.16, 4.9],
    lookAt: [0.6, 0.02, 0],
    explode: 0.12,
    scan: 0,
  };
  const pose3DExploded: StagePose = {
    dronePos: [0.82, 0, 0],
    droneRot: [0.22, -0.54, 0.02],
    camPos: [0.46, 0.6, 5.35],
    lookAt: [0.62, 0.04, 0],
    explode: 1,
    scan: 0,
  };
  const pose3E: StagePose = {
    dronePos: [0, 0.45, 0],
    droneRot: [0.16, -0.45, 0],
    camPos: [0, 0.26, 4.95],
    lookAt: [0, 0.18, 0],
    explode: 0,
    scan: 0,
  };

  const lerpPose = (a: StagePose, b: StagePose, t: number): StagePose => ({
    dronePos: [
      THREE.MathUtils.lerp(a.dronePos[0], b.dronePos[0], t),
      THREE.MathUtils.lerp(a.dronePos[1], b.dronePos[1], t),
      THREE.MathUtils.lerp(a.dronePos[2], b.dronePos[2], t),
    ],
    droneRot: [
      THREE.MathUtils.lerp(a.droneRot[0], b.droneRot[0], t),
      THREE.MathUtils.lerp(a.droneRot[1], b.droneRot[1], t),
      THREE.MathUtils.lerp(a.droneRot[2], b.droneRot[2], t),
    ],
    camPos: [
      THREE.MathUtils.lerp(a.camPos[0], b.camPos[0], t),
      THREE.MathUtils.lerp(a.camPos[1], b.camPos[1], t),
      THREE.MathUtils.lerp(a.camPos[2], b.camPos[2], t),
    ],
    lookAt: [
      THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], t),
      THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], t),
      THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], t),
    ],
    explode: THREE.MathUtils.lerp(a.explode, b.explode, t),
    scan: THREE.MathUtils.lerp(a.scan, b.scan, t),
  });

  if (s < 0.52) {
    return pose3A;
  }
  if (s < 0.58) {
    return lerpPose(pose3A, pose3B, smoothRange(s, 0.515, 0.555));
  }
  if (s < 0.64) {
    return lerpPose(pose3B, pose3C, smoothRange(s, 0.575, 0.615));
  }
  if (s < 0.66) {
    return lerpPose(pose3C, pose3DProfile, smoothRange(s, 0.638, 0.658));
  }
  if (s < 0.71) {
    return lerpPose(pose3DProfile, pose3DExploded, smoothRange(s, 0.66, 0.69));
  }
  return lerpPose(pose3DExploded, pose3E, smoothRange(s, 0.71, 0.742));
}

/**
 * Adapts desktop stage poses for portrait phone viewports (aspect < 1) so the drone
 * never clips off horizontal edges or collides with bottom-pinned mobile cards/buttons.
 */
function applyPortraitFraming(pose: StagePose, aspect: number): StagePose {
  if (aspect >= 1) return pose;

  const zDist = Math.max(0.5, pose.camPos[2] - pose.lookAt[2]);
  const wideFactor = THREE.MathUtils.clamp(1.05 / Math.max(aspect, 0.4), 1.0, 2.28);
  const closeupBlend = THREE.MathUtils.clamp((zDist - 2.2) / 2.0, 0, 1);
  const scaleZ = THREE.MathUtils.lerp(1.52, wideFactor, closeupBlend);
  const newZDist = zDist * scaleZ;

  // Keep relative camera angle subtle while centering drone X and lifting into upper half
  const relCamX = (pose.camPos[0] - pose.lookAt[0]) * 0.25;
  const relCamY = pose.camPos[1] - pose.lookAt[1];

  const lookY = pose.lookAt[1] - newZDist * 0.145;
  const camY = lookY + relCamY - newZDist * 0.03;

  return {
    ...pose,
    dronePos: [0, pose.dronePos[1], pose.dronePos[2]],
    lookAt: [0, lookY, pose.lookAt[2]],
    camPos: [relCamX, camY, pose.lookAt[2] + newZDist],
  };
}

const DroneRig: React.FC<{ scrollRef: React.MutableRefObject<DroneScrollState> }> = ({
  scrollRef,
}) => {
  const droneRootRef = useRef<THREE.Group>(null);
  const explodeRef = useRef(0);
  const scanRef = useRef(0);
  const lookTargetRef = useRef(new THREE.Vector3(0, 0.14, 0));
  const { camera, size } = useThree();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { scroll, mouseX, mouseY } = scrollRef.current;
    const aspect = size.width / Math.max(1, size.height);
    const target = applyPortraitFraming(getTargetPose(scroll), aspect);

    // Damped explode and terrain-scan channels
    explodeRef.current = THREE.MathUtils.damp(explodeRef.current, target.explode, 6.5, dt);
    scanRef.current = THREE.MathUtils.damp(scanRef.current, target.scan, 6.5, dt);

    const hoverBob = Math.sin(state.clock.elapsedTime * 1.7) * 0.032;

    if (droneRootRef.current) {
      droneRootRef.current.position.x = THREE.MathUtils.damp(
        droneRootRef.current.position.x,
        target.dronePos[0],
        6,
        dt
      );
      droneRootRef.current.position.y = THREE.MathUtils.damp(
        droneRootRef.current.position.y,
        target.dronePos[1] + hoverBob,
        6,
        dt
      );
      droneRootRef.current.position.z = THREE.MathUtils.damp(
        droneRootRef.current.position.z,
        target.dronePos[2],
        6,
        dt
      );

      droneRootRef.current.rotation.x = THREE.MathUtils.damp(
        droneRootRef.current.rotation.x,
        target.droneRot[0] + mouseY * 0.05,
        5.5,
        dt
      );
      droneRootRef.current.rotation.y = THREE.MathUtils.damp(
        droneRootRef.current.rotation.y,
        target.droneRot[1] + mouseX * 0.08,
        5.5,
        dt
      );
      droneRootRef.current.rotation.z = THREE.MathUtils.damp(
        droneRootRef.current.rotation.z,
        target.droneRot[2],
        5.5,
        dt
      );
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, target.camPos[0], 5.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, target.camPos[1], 5.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, target.camPos[2], 5.5, dt);

    lookTargetRef.current.x = THREE.MathUtils.damp(
      lookTargetRef.current.x,
      target.lookAt[0],
      6,
      dt
    );
    lookTargetRef.current.y = THREE.MathUtils.damp(
      lookTargetRef.current.y,
      target.lookAt[1],
      6,
      dt
    );
    lookTargetRef.current.z = THREE.MathUtils.damp(
      lookTargetRef.current.z,
      target.lookAt[2],
      6,
      dt
    );
    camera.lookAt(lookTargetRef.current);
  });

  return (
    <>
      <Environment resolution={256}>
        {/* Cool-neutral overhead softbox */}
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[0, 6, 1.5]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 6, 1]}
          color="#FFFFFF"
        />
        {/* Crisp carbon specular kicker */}
        <Lightformer
          form="rect"
          intensity={1.7}
          position={[-5, 2, 3]}
          scale={[4, 5, 1]}
          color="#E2E8F0"
        />
        {/* Cyan telemetry rim */}
        <Lightformer
          form="rect"
          intensity={2.0}
          position={[5, 1.5, -3.5]}
          scale={[5, 5, 1]}
          color="#38BDF8"
        />
        {/* Warm rim bounce from below */}
        <Lightformer
          form="rect"
          intensity={1.5}
          position={[0, -5, 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[9, 5, 1]}
          color="#EFCEBE"
        />
      </Environment>

      <ambientLight intensity={0.28} color="#DCE4F0" />
      <directionalLight position={[2, 6.5, 4]} intensity={2.4} color="#FFFFFF" />
      <pointLight position={[0, -3.5, 1.5]} intensity={2.0} color="#EFCEBE" distance={12} />
      <pointLight position={[1.5, 0.5, 3.2]} intensity={1.1} color="#38BDF8" distance={10} />

      <group ref={droneRootRef}>
        <Scene3DErrorBoundary
          fallback={<ProceduralDroneModel explodeRef={explodeRef} scanRef={scanRef} />}
        >
          <Suspense
            fallback={<ProceduralDroneModel explodeRef={explodeRef} scanRef={scanRef} />}
          >
            <DroneGLBModel explodeRef={explodeRef} scanRef={scanRef} />
          </Suspense>
        </Scene3DErrorBoundary>
      </group>
    </>
  );
};

export const TaiDrone3DScene: React.FC<{
  scrollRef: React.MutableRefObject<DroneScrollState>;
}> = ({ scrollRef }) => {
  const { width } = useViewportSize();
  const isCompact = width < 768;

  return (
    <Canvas
      dpr={isCompact ? [1, 1.5] : [1, 2]}
      camera={{ fov: 38, near: 0.05, far: 100, position: [0, 0.36, 5.25] }}
      gl={{
        alpha: true,
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      style={{ width: '100%', height: '100%', background: 'transparent' }}
    >
      <DroneRig scrollRef={scrollRef} />
    </Canvas>
  );
};

useGLTF.preload(DRONE_MODEL_URL);
