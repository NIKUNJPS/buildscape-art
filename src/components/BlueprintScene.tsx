"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const blocks: Array<[number, number, number, number, number, number]> = [
  [-2.4, -0.5, 0, 2.6, 1.2, 2.5],
  [0, 0.2, 0, 2.1, 2.6, 2.5],
  [2.1, 1.4, -0.1, 1.4, 5, 2.3],
  [0.35, 2.6, -0.15, 1.35, 2.2, 2.2],
  [-1.25, 1.65, -0.2, 1.25, 3.1, 2.1],
];

function Building() {
  const group = useRef<THREE.Group>(null);
  const edges = useMemo(
    () =>
      blocks.map(([, , , w, h, d]) =>
        new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)),
      ),
    [],
  );

  useFrame((state, rawDelta) => {
    if (!group.current) return;
    const delta = Math.min(rawDelta, 0.05);
    group.current.rotation.y += delta * 0.08;
    group.current.rotation.x = THREE.MathUtils.lerp(
      group.current.rotation.x,
      state.pointer.y * 0.08,
      1 - Math.exp(-3 * delta),
    );
    group.current.position.x = THREE.MathUtils.lerp(
      group.current.position.x,
      state.pointer.x * 0.45,
      1 - Math.exp(-3 * delta),
    );
  });

  return (
    <group ref={group} rotation={[0.05, -0.45, 0]} position={[1.15, -0.8, 0]}>
      {blocks.map(([x, y, z, w, h, d], index) => (
        <group key={`${x}-${y}`} position={[x, y, z]}>
          <mesh castShadow>
            <boxGeometry args={[w, h, d]} />
            <meshPhysicalMaterial
              color="#2B1D17"
              metalness={0.55}
              roughness={0.28}
              transparent
              opacity={0.72}
            />
          </mesh>
          <lineSegments geometry={edges[index]}>
            <lineBasicMaterial color="#C48A5A" transparent opacity={0.8} />
          </lineSegments>
          {Array.from({ length: Math.max(2, Math.floor(h / 0.42)) }).map((_, floor) => (
            <mesh key={floor} position={[0, -h / 2 + 0.42 + floor * 0.42, d / 2 + 0.012]}>
              <planeGeometry args={[w * 0.82, 0.025]} />
              <meshBasicMaterial color="#E7D6C1" transparent opacity={0.38} />
            </mesh>
          ))}
        </group>
      ))}
      <gridHelper args={[18, 24, "#C48A5A", "#6B4A3A"]} position={[0, -1.15, 0]} />
    </group>
  );
}

export function BlueprintScene() {
  return (
    <div className="absolute inset-0" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={{ position: [1.5, 3.4, 9], fov: 42 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.55} />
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