"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const FLOOR_HEIGHT = 0.34;
const FLOOR_COUNT = 19;
const FOUNDATION_Y = -1.05;
const STEP_DELAY = 0.23;
const BUILD_DURATION = 0.72;
const HOLD_DURATION = 3.2;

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

function Building() {
  const building = useRef<THREE.Group>(null);
  const crown = useRef<THREE.Group>(null);
  const floorGroups = useRef<Array<THREE.Group | null>>([]);
  const solidMaterials = useRef<Array<THREE.MeshPhysicalMaterial | null>>([]);
  const edgeMaterials = useRef<Array<THREE.LineBasicMaterial | null>>([]);
  const animationTime = useRef(0);
  const reducedMotion = useRef(false);
  const totalBuildTime = (FLOOR_COUNT - 1) * STEP_DELAY + BUILD_DURATION;
  const cycleDuration = totalBuildTime + HOLD_DURATION + 0.8;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => {
      reducedMotion.current = mediaQuery.matches;
    };
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useFrame((state, rawDelta) => {
    if (!building.current) return;
    const delta = Math.min(rawDelta, 0.05);

    building.current.rotation.y += delta * 0.1;
    building.current.rotation.x = THREE.MathUtils.lerp(
      building.current.rotation.x,
      0.035 + state.pointer.y * 0.065,
      1 - Math.exp(-3 * delta),
    );
    building.current.position.x = THREE.MathUtils.lerp(
      building.current.position.x,
      1.05 + state.pointer.x * 0.4,
      1 - Math.exp(-3 * delta),
    );

    animationTime.current = reducedMotion.current
      ? totalBuildTime
      : (animationTime.current + delta) % cycleDuration;

    floorGroups.current.forEach((floor, index) => {
      if (!floor) return;
      const targetY = FOUNDATION_Y + 0.18 + index * FLOOR_HEIGHT;
      const localTime = animationTime.current - index * STEP_DELAY;
      const progress = smoothStep(localTime / BUILD_DURATION);
      const resetStart = totalBuildTime + HOLD_DURATION;
      const resetProgress = smoothStep((animationTime.current - resetStart) / 0.55);
      const visibility = progress * (1 - resetProgress);
      const rise = THREE.MathUtils.lerp(targetY - 0.68, targetY, progress);

      floor.visible = visibility > 0.006;
      floor.position.y = rise;
      floor.scale.set(0.82 + visibility * 0.18, Math.max(0.035, visibility), 0.82 + visibility * 0.18);
      floor.rotation.y = (1 - progress) * 0.16;

      const solid = solidMaterials.current[index];
      if (solid) solid.opacity = 0.08 + visibility * 0.7;
      const edge = edgeMaterials.current[index];
      if (edge) edge.opacity = 0.12 + visibility * 0.84;
    });

    if (crown.current) {
      const crownProgress = smoothStep(
        (animationTime.current - FLOOR_COUNT * STEP_DELAY) / BUILD_DURATION,
      );
      const resetStart = totalBuildTime + HOLD_DURATION;
      const crownReset = smoothStep((animationTime.current - resetStart) / 0.55);
      const crownVisibility = crownProgress * (1 - crownReset);
      crown.current.visible = crownVisibility > 0.006;
      crown.current.scale.setScalar(Math.max(0.02, crownVisibility));
      crown.current.rotation.y = (1 - crownProgress) * Math.PI;
    }
  });

  return (
    <group ref={building} rotation={[0.035, -0.48, 0]} position={[3.15, -1.2, 0]}>
      <group position={[0, FOUNDATION_Y - 0.08, 0]}>
        <mesh castShadow>
          <boxGeometry args={[3.8, 0.18, 3.05]} />
          <meshPhysicalMaterial color="#2B1D17" metalness={0.45} roughness={0.35} />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(3.8, 0.18, 3.05)]} />
          <lineBasicMaterial color="#C48A5A" transparent opacity={0.72} />
        </lineSegments>
      </group>

      {Array.from({ length: FLOOR_COUNT }).map((_, index) => {
        const [width, depth] = floorSize(index);
        return (
          <group
            key={index}
            ref={(node) => {
              floorGroups.current[index] = node;
            }}
            position={[0, FOUNDATION_Y, 0]}
            visible={false}
          >
            <mesh castShadow>
              <boxGeometry args={[width, FLOOR_HEIGHT - 0.055, depth]} />
              <meshPhysicalMaterial
                ref={(node) => {
                  solidMaterials.current[index] = node;
                }}
                color="#2B1D17"
                emissive="#6B4A3A"
                emissiveIntensity={0.12}
                metalness={0.62}
                roughness={0.24}
                transparent
                opacity={0.08}
              />
            </mesh>
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(width, FLOOR_HEIGHT - 0.055, depth)]} />
              <lineBasicMaterial
                ref={(node) => {
                  edgeMaterials.current[index] = node;
                }}
                color="#C48A5A"
                transparent
                opacity={0.12}
              />
            </lineSegments>
            <mesh position={[0, 0, depth / 2 + 0.012]}>
              <planeGeometry args={[width * 0.78, 0.032]} />
              <meshBasicMaterial color="#E7D6C1" transparent opacity={0.52} />
            </mesh>
          </group>
        );
      })}

      <group ref={crown} position={[0, FOUNDATION_Y + FLOOR_COUNT * FLOOR_HEIGHT + 0.22, 0]} visible={false}>
        <mesh>
          <cylinderGeometry args={[0.12, 0.22, 0.72, 4]} />
          <meshPhysicalMaterial color="#C48A5A" metalness={0.72} roughness={0.22} />
        </mesh>
      </group>
      <gridHelper args={[18, 24, "#C48A5A", "#6B4A3A"]} position={[0, FOUNDATION_Y - 0.18, 0]} />
    </group>
  );
}

export function BlueprintScene() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 2.1, 13.5], fov: 42 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.58} />
        <directionalLight position={[6, 8, 8]} intensity={2.2} color="#E7D6C1" />
        <pointLight position={[-4, 2, 3]} intensity={18} color="#C48A5A" distance={12} />
        <Environment>
          <Lightformer intensity={2} color="#E7D6C1" position={[0, 5, 2]} scale={[10, 2, 1]} />
          <Lightformer intensity={3} color="#C48A5A" position={[-5, 1, 0]} rotation-y={Math.PI / 2} scale={[8, 1, 1]} />
        </Environment>
        <Building />
      </Canvas>
    </div>
  );
}