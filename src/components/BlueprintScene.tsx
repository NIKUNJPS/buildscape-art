"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const FLOOR_HEIGHT = 0.34;
const FLOOR_COUNT = 19;
const FOUNDATION_Y = -1.05;
const STEP_DELAY = 0.23;
const BUILD_DURATION = 0.72;
const HOLD_DURATION = 3.2;

type ConstructionPhase = "FOUNDATION" | "STRUCTURE" | "FACADE" | "COMPLETE";

function floorSize(index: number): [number, number] {
  if (index < 7) return [3.15, 2.45];
  if (index < 13) return [2.6, 2.15];
  if (index < 17) return [2.05, 1.85];
  return [1.52, 1.48];
}

function smoothStep(value: number) {
  const clamped = THREE.MathUtils.clamp(value, 0, 1);
  return clamped * clamped * (3 - 2 * clamped);
}

function Crane() {
  const jib = useRef<THREE.Group>(null);
  const hook = useRef<THREE.Group>(null);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (jib.current) jib.current.rotation.y += delta * 0.065;
    if (hook.current) {
      hook.current.position.y = -1.25 - Math.sin(state.clock.elapsedTime * 0.72) * 0.42;
      hook.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <group position={[-2.65, FOUNDATION_Y, -0.7]}>
      <mesh position={[0, 3.35, 0]} castShadow>
        <boxGeometry args={[0.12, 6.7, 0.12]} />
        <meshStandardMaterial color="#C48A5A" metalness={0.7} roughness={0.28} />
      </mesh>
      {Array.from({ length: 9 }).map((_, index) => (
        <group key={index} position={[0, index * 0.72 + 0.3, 0]}>
          <mesh rotation-z={Math.PI / 4}>
            <boxGeometry args={[0.055, 0.78, 0.055]} />
            <meshStandardMaterial color="#E7D6C1" metalness={0.65} roughness={0.3} />
          </mesh>
          <mesh rotation-z={-Math.PI / 4}>
            <boxGeometry args={[0.055, 0.78, 0.055]} />
            <meshStandardMaterial color="#6B4A3A" metalness={0.6} roughness={0.34} />
          </mesh>
        </group>
      ))}
      <group ref={jib} position={[0, 6.75, 0]} rotation-y={0.4}>
        <mesh position={[1.15, 0, 0]} castShadow>
          <boxGeometry args={[4.7, 0.1, 0.1]} />
          <meshStandardMaterial color="#C48A5A" metalness={0.72} roughness={0.25} />
        </mesh>
        <mesh position={[-1.05, 0.15, 0]} rotation-z={-0.18}>
          <boxGeometry args={[2.15, 0.07, 0.07]} />
          <meshStandardMaterial color="#E7D6C1" metalness={0.7} roughness={0.28} />
        </mesh>
        <group ref={hook} position={[2.65, -1.25, 0]}>
          <mesh position={[0, 0.62, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 1.3, 6]} />
            <meshBasicMaterial color="#E7D6C1" />
          </mesh>
          <mesh rotation-z={Math.PI / 2}>
            <torusGeometry args={[0.1, 0.025, 6, 12, Math.PI * 1.45]} />
            <meshStandardMaterial color="#C48A5A" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0, -0.28, 0]} castShadow>
            <boxGeometry args={[0.55, 0.08, 0.42]} />
            <meshStandardMaterial color="#8B8278" roughness={0.78} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function SiteAtmosphere() {
  const dust = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state) => {
    dust.current.forEach((particle, index) => {
      if (!particle) return;
      const cycle = (state.clock.elapsedTime * (0.13 + index * 0.004) + index * 0.31) % 1;
      particle.position.y = FOUNDATION_Y - 0.03 + cycle * 1.35;
      particle.position.x = Math.sin(index * 2.6 + cycle * 4.5) * (1.5 + (index % 4) * 0.28);
      particle.position.z = Math.cos(index * 1.7) * 1.45;
      particle.scale.setScalar(0.45 + cycle * 1.4);
      const material = particle.material as THREE.MeshBasicMaterial;
      material.opacity = Math.sin(cycle * Math.PI) * 0.2;
    });
  });

  return (
    <group>
      {Array.from({ length: 18 }).map((_, index) => (
        <mesh key={index} ref={(node) => { dust.current[index] = node; }}>
          <sphereGeometry args={[0.035 + (index % 3) * 0.012, 6, 6]} />
          <meshBasicMaterial color="#E7D6C1" transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
      {[-1.7, 1.7].map((x) => (
        <group key={x} position={[x, FOUNDATION_Y + 0.22, 1.42]}>
          <mesh position={[0, -0.16, 0]}>
            <cylinderGeometry args={[0.055, 0.09, 0.32, 8]} />
            <meshStandardMaterial color="#2B1D17" metalness={0.55} roughness={0.4} />
          </mesh>
          <pointLight color="#C48A5A" intensity={8} distance={4} decay={2} />
          <mesh>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshBasicMaterial color="#E7D6C1" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Building({ onPhaseChange }: { onPhaseChange: (phase: ConstructionPhase) => void }) {
  const building = useRef<THREE.Group>(null);
  const foundation = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const crown = useRef<THREE.Group>(null);
  const floorGroups = useRef<Array<THREE.Group | null>>([]);
  const facadeGroups = useRef<Array<THREE.Group | null>>([]);
  const edgeMaterials = useRef<Array<THREE.LineBasicMaterial | null>>([]);
  const animationTime = useRef(0);
  const reducedMotion = useRef(false);
  const currentPhase = useRef<ConstructionPhase>("FOUNDATION");
  const totalBuildTime = (FLOOR_COUNT - 1) * STEP_DELAY + BUILD_DURATION;
  const facadeStart = totalBuildTime * 0.34;
  const crownStart = totalBuildTime + 0.15;
  const completedAt = crownStart + BUILD_DURATION;
  const cycleDuration = completedAt + HOLD_DURATION + 0.85;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => { reducedMotion.current = mediaQuery.matches; };
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useFrame((state, rawDelta) => {
    if (!building.current) return;
    const delta = Math.min(rawDelta, 0.05);
    building.current.rotation.y += delta * 0.085;
    building.current.rotation.x = THREE.MathUtils.lerp(building.current.rotation.x, 0.035 + state.pointer.y * 0.05, 1 - Math.exp(-3 * delta));
    building.current.position.x = THREE.MathUtils.lerp(building.current.position.x, 1.1 + state.pointer.x * 0.34, 1 - Math.exp(-3 * delta));

    animationTime.current = reducedMotion.current ? completedAt : (animationTime.current + delta) % cycleDuration;
    const time = animationTime.current;
    const resetProgress = smoothStep((time - (completedAt + HOLD_DURATION)) / 0.55);
    const sceneVisibility = 1 - resetProgress;
    const foundationProgress = smoothStep(time / 0.85) * sceneVisibility;

    if (foundation.current) {
      foundation.current.visible = foundationProgress > 0.01;
      foundation.current.scale.set(0.72 + foundationProgress * 0.28, Math.max(0.04, foundationProgress), 0.72 + foundationProgress * 0.28);
    }
    if (core.current) {
      const coreProgress = smoothStep((time - 0.3) / Math.max(0.1, totalBuildTime * 0.78)) * sceneVisibility;
      core.current.visible = coreProgress > 0.01;
      core.current.scale.y = Math.max(0.01, coreProgress);
      core.current.position.y = FOUNDATION_Y + (FLOOR_COUNT * FLOOR_HEIGHT * coreProgress) / 2;
    }

    floorGroups.current.forEach((floor, index) => {
      if (!floor) return;
      const targetY = FOUNDATION_Y + 0.18 + index * FLOOR_HEIGHT;
      const progress = smoothStep((time - 0.52 - index * STEP_DELAY) / BUILD_DURATION) * sceneVisibility;
      floor.visible = progress > 0.006;
      floor.position.y = THREE.MathUtils.lerp(targetY - 0.6, targetY, progress);
      floor.scale.set(0.84 + progress * 0.16, Math.max(0.035, progress), 0.84 + progress * 0.16);
      floor.rotation.y = (1 - progress) * 0.1;
      const edge = edgeMaterials.current[index];
      if (edge) edge.opacity = 0.12 + progress * 0.52;

      const facade = facadeGroups.current[index];
      if (!facade) return;
      const facadeProgress = smoothStep((time - facadeStart - index * STEP_DELAY * 0.72) / 0.62) * sceneVisibility;
      facade.visible = facadeProgress > 0.01;
      facade.position.y = (1 - facadeProgress) * 0.22;
      facade.scale.y = Math.max(0.02, facadeProgress);
      facade.children.forEach((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        const material = child.material as THREE.MeshPhysicalMaterial;
        material.opacity = facadeProgress * 0.84;
      });
    });

    if (crown.current) {
      const crownProgress = smoothStep((time - crownStart) / BUILD_DURATION) * sceneVisibility;
      crown.current.visible = crownProgress > 0.006;
      crown.current.scale.setScalar(Math.max(0.02, crownProgress));
      crown.current.rotation.y = (1 - crownProgress) * Math.PI;
    }

    const nextPhase: ConstructionPhase = time < 0.75 ? "FOUNDATION" : time < facadeStart ? "STRUCTURE" : time < completedAt ? "FACADE" : "COMPLETE";
    if (nextPhase !== currentPhase.current) {
      currentPhase.current = nextPhase;
      onPhaseChange(nextPhase);
    }
  });

  return (
    <group ref={building} rotation={[0.035, -0.48, 0]} position={[3.15, -1.2, 0]}>
      <group ref={foundation} position={[0, FOUNDATION_Y - 0.08, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.8, 0.22, 3.05]} />
          <meshStandardMaterial color="#8B8278" roughness={0.86} metalness={0.08} />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(3.8, 0.22, 3.05)]} />
          <lineBasicMaterial color="#C48A5A" transparent opacity={0.76} />
        </lineSegments>
      </group>

      <mesh ref={core} position={[0, FOUNDATION_Y, 0]} visible={false} castShadow>
        <boxGeometry args={[0.72, FLOOR_COUNT * FLOOR_HEIGHT, 0.66]} />
        <meshStandardMaterial color="#6F6861" roughness={0.88} metalness={0.04} />
      </mesh>

      {Array.from({ length: FLOOR_COUNT }).map((_, index) => {
        const [width, depth] = floorSize(index);
        const columnX = width / 2 - 0.11;
        const columnZ = depth / 2 - 0.11;
        const glassColor = index % 4 === 0 ? "#A98B73" : "#302C2A";
        return (
          <group key={index} ref={(node) => { floorGroups.current[index] = node; }} position={[0, FOUNDATION_Y, 0]} visible={false}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[width, 0.09, depth]} />
              <meshStandardMaterial color="#9A9187" roughness={0.82} metalness={0.06} />
            </mesh>
            {([[-columnX, -columnZ], [columnX, -columnZ], [-columnX, columnZ], [columnX, columnZ]] as Array<[number, number]>).map(([x, z]) => (
              <mesh key={`${x}-${z}`} position={[x, FLOOR_HEIGHT * 0.42, z]} castShadow>
                <boxGeometry args={[0.1, FLOOR_HEIGHT * 0.92, 0.1]} />
                <meshStandardMaterial color="#4D4945" metalness={0.72} roughness={0.3} />
              </mesh>
            ))}
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(width, 0.09, depth)]} />
              <lineBasicMaterial ref={(node) => { edgeMaterials.current[index] = node; }} color="#E7D6C1" transparent opacity={0.12} />
            </lineSegments>
            <group ref={(node) => { facadeGroups.current[index] = node; }} visible={false}>
              <mesh position={[0, FLOOR_HEIGHT * 0.42, depth / 2 + 0.008]}>
                <boxGeometry args={[width * 0.93, FLOOR_HEIGHT * 0.72, 0.025]} />
                <meshPhysicalMaterial color={glassColor} emissive={index % 5 === 0 ? "#C48A5A" : "#2B1D17"} emissiveIntensity={index % 5 === 0 ? 0.28 : 0.05} metalness={0.68} roughness={0.12} clearcoat={0.72} transparent opacity={0} />
              </mesh>
              <mesh position={[0, FLOOR_HEIGHT * 0.42, -depth / 2 - 0.008]}>
                <boxGeometry args={[width * 0.93, FLOOR_HEIGHT * 0.72, 0.025]} />
                <meshPhysicalMaterial color="#302C2A" metalness={0.68} roughness={0.12} clearcoat={0.72} transparent opacity={0} />
              </mesh>
              <mesh position={[width / 2 + 0.008, FLOOR_HEIGHT * 0.42, 0]}>
                <boxGeometry args={[0.025, FLOOR_HEIGHT * 0.72, depth * 0.91]} />
                <meshPhysicalMaterial color="#403733" metalness={0.66} roughness={0.14} clearcoat={0.65} transparent opacity={0} />
              </mesh>
            </group>
          </group>
        );
      })}

      <group ref={crown} position={[0, FOUNDATION_Y + FLOOR_COUNT * FLOOR_HEIGHT + 0.22, 0]} visible={false}>
        <mesh castShadow>
          <cylinderGeometry args={[0.1, 0.2, 0.78, 6]} />
          <meshPhysicalMaterial color="#C48A5A" emissive="#C48A5A" emissiveIntensity={0.3} metalness={0.82} roughness={0.18} />
        </mesh>
        <pointLight color="#C48A5A" intensity={5} distance={3} />
      </group>
      <Crane />
      <SiteAtmosphere />
      <gridHelper args={[18, 24, "#C48A5A", "#6B4A3A"]} position={[0, FOUNDATION_Y - 0.18, 0]} />
      <ContactShadows position={[0, FOUNDATION_Y - 0.19, 0]} opacity={0.45} scale={11} blur={2.4} far={8} color="#2B1D17" />
    </group>
  );
}

export function BlueprintScene() {
  const [phase, setPhase] = useState<ConstructionPhase>("FOUNDATION");

  return (
    <div className="construction-scene absolute inset-0" aria-hidden="true">
      <Canvas shadows dpr={[1, 1.45]} camera={{ position: [0, 2.15, 13.5], fov: 42 }} gl={{ antialias: true, alpha: true }}>
        <fog attach="fog" args={["#2B1D17", 14, 25]} />
        <hemisphereLight args={["#E7D6C1", "#2B1D17", 1.05]} />
        <directionalLight position={[6, 9, 8]} intensity={2.75} color="#FAF6F0" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={9} shadow-camera-bottom={-3} />
        <pointLight position={[-4, 2, 3]} intensity={15} color="#C48A5A" distance={12} />
        <Environment>
          <Lightformer intensity={2.4} color="#FAF6F0" position={[0, 6, 3]} scale={[10, 3, 1]} />
          <Lightformer intensity={2.8} color="#C48A5A" position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[8, 1, 1]} />
          <Lightformer intensity={1.2} color="#6B4A3A" position={[5, 2, -2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
        </Environment>
        <Building onPhaseChange={setPhase} />
      </Canvas>
      <div className="construction-status">
        <span>Live build sequence</span>
        <strong>{phase}</strong>
        <i><b key={phase} /></i>
      </div>
    </div>
  );
}