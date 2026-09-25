"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { marvelUnits, type MarvelUnit } from "@/lib/marvel-data";

/* The selected unit's architectural plan printed onto a floating 3D slab:
   drops in on change, a copper scan line sweeps the drawing, and the viewer
   can orbit, tilt and zoom freely. */

const SLAB_H = 0.12;
const SPAN = 4.2; // longest side of the slab in world units

function Slab({ unit }: { unit: MarvelUnit }) {
  const tex = useTexture(unit.plan);
  const group = useRef<THREE.Group>(null);
  const scan = useRef<THREE.Mesh>(null);
  const t = useRef(0);

  useLayoutEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 12;
    tex.needsUpdate = true;
  }, [tex]);

  const [w, d] = unit.aspect >= 1 ? [SPAN, SPAN / unit.aspect] : [SPAN * unit.aspect, SPAN];

  const materials = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({ color: "#f3efe9", roughness: 0.6 });
    const bottom = new THREE.MeshStandardMaterial({ color: "#6d4a37", roughness: 0.5, metalness: 0.3 });
    const top = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    // BoxGeometry face order: +x, -x, +y (top), -y, +z, -z
    return [edge, edge, top, bottom, edge, edge];
  }, [tex]);

  useEffect(() => {
    t.current = 0;
  }, [unit.id]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    t.current = Math.min(1, t.current + delta / 1.1);
    const e = 1 - Math.pow(1 - t.current, 3);
    const g = group.current;
    if (g) {
      g.position.y = (1 - e) * 2.2 + Math.sin(state.clock.elapsedTime * 0.8) * 0.04;
      g.rotation.y = (1 - e) * -0.9;
      g.rotation.x = (1 - e) * 0.5;
      g.scale.setScalar(0.6 + e * 0.4);
    }
    if (scan.current) {
      const s = (state.clock.elapsedTime * 0.28) % 1;
      scan.current.position.z = -d / 2 + s * d;
      (scan.current.material as THREE.MeshBasicMaterial).opacity = Math.sin(s * Math.PI) * 0.85;
    }
  });

  return (
    <group ref={group}>
      <mesh material={materials} castShadow receiveShadow>
        <boxGeometry args={[w, SLAB_H, d]} />
      </mesh>
      {/* Copper scan line */}
      <mesh ref={scan} position={[0, SLAB_H / 2 + 0.012, 0]}>
        <boxGeometry args={[w * 1.02, 0.01, 0.025]} />
        <meshBasicMaterial color="#D9B862" transparent opacity={0.8} toneMapped={false} />
      </mesh>
      {/* Corner posts hint at the walls rising from the drawing */}
      {[
        [-w / 2, -d / 2],
        [w / 2, -d / 2],
        [-w / 2, d / 2],
        [w / 2, d / 2],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x!, SLAB_H / 2 + 0.16, z!]}>
          <boxGeometry args={[0.05, 0.32, 0.05]} />
          <meshStandardMaterial color="#6d4a37" roughness={0.45} metalness={0.4} />
        </mesh>
      ))}
      <Compass x={w / 2 + 0.45} z={-d / 2 + 0.3} />
    </group>
  );
}

function Compass({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, SLAB_H / 2, z]}>
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.2, 0.235, 40]} />
        <meshBasicMaterial color="#C9A24B" toneMapped={false} />
      </mesh>
      {/* North arrow points to -z (north on the drawings) */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, -0.02]}>
        <coneGeometry args={[0.08, 0.3, 3]} />
        <meshBasicMaterial color="#e24c3b" toneMapped={false} />
      </mesh>
    </group>
  );
}

export function FloorPlan3D({ unitId }: { unitId: string }) {
  const unit = marvelUnits.find((u) => u.id === unitId) ?? marvelUnits[0]!;
  const [active, setActive] = useState(true);
  const [reduced, setReduced] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    marvelUnits.forEach((u) => useTexture.preload(u.plan));
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(Boolean(entry?.isIntersecting)), { threshold: 0.02 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="marvel-canvas marvel-canvas--plan" ref={wrap}>
      <Canvas frameloop={active ? "always" : "never"} shadows dpr={[1, 1.75]} camera={{ position: [0, 6.4, 5.8], fov: 38 }} gl={{ antialias: true, alpha: true }}>
        <hemisphereLight args={["#ffffff", "#0b1622", 1.2]} />
        <directionalLight position={[4, 8, 3]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
        <Environment resolution={64}>
          <Lightformer intensity={2} color="#fff6ea" position={[0, 6, 4]} scale={[10, 4, 1]} />
          <Lightformer intensity={2.4} color="#C9A24B" position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        </Environment>
        <Suspense fallback={null}>
          <Slab key={unit.id} unit={unit} />
        </Suspense>
        <gridHelper args={[14, 28, "#C9A24B", "#24384d"]} position={[0, -0.55, 0]} />
        <ContactShadows position={[0, -0.54, 0]} opacity={0.55} scale={10} blur={2.4} far={4} resolution={256} color="#02060c" />
        <OrbitControls makeDefault enablePan={false} enableDamping autoRotate={!reduced} autoRotateSpeed={0.45} minDistance={3.5} maxDistance={10} minPolarAngle={0.05} maxPolarAngle={1.35} />
      </Canvas>
    </div>
  );
}
