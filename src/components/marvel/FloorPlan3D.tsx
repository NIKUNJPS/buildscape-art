"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Box, Eye, Pause, Play, RotateCcw } from "lucide-react";
import { marvelUnits, type MarvelUnit } from "@/lib/marvel-data";
import wallData from "@/lib/marvel-walls.json";

/* A walk-around 3D model of each unit: the architect's plan is printed on the
   floor slab and the walls (traced from the same drawing) rise out of it.
   Orbit a full 360°, snap to a true top view, or let it turn on its own. */

const SLAB_H = 0.1;
const SPAN = 4.4; // longest side of the slab in world units
const WALL_H = 0.5;
const walls = wallData as Record<string, number[][]>;

type View = "3d" | "top";
const PRESETS: Record<View, THREE.Vector3> = {
  "3d": new THREE.Vector3(4.2, 5.4, 5.8),
  top: new THREE.Vector3(0, 9.6, 0.001),
};
const ORIGIN = new THREE.Vector3(0, 0, 0);

function Walls({ unit, w, d, t }: { unit: MarvelUnit; w: number; d: number; t: RefObject<number> }) {
  const body = useRef<THREE.InstancedMesh>(null);
  const cap = useRef<THREE.InstancedMesh>(null);
  const rects = walls[unit.id] ?? [];
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3() }), []);
  const done = useRef(false);

  useFrame(() => {
    if (done.current) return;
    const k = THREE.MathUtils.clamp((t.current - 0.45) / 0.55, 0, 1);
    const e = 1 - Math.pow(1 - k, 3);
    const { m, p, q, s } = tmp;
    const h = Math.max(0.0001, WALL_H * e);
    rects.forEach(([x0, y0, x1, y1], i) => {
      const sx = (x1! - x0!) * w;
      const sz = (y1! - y0!) * d;
      const cx = ((x0! + x1!) / 2) * w - w / 2;
      const cz = ((y0! + y1!) / 2) * d - d / 2;
      p.set(cx, SLAB_H / 2 + h / 2, cz);
      s.set(sx, h, sz);
      m.compose(p, q, s);
      body.current?.setMatrixAt(i, m);
      p.set(cx, SLAB_H / 2 + h + 0.006, cz);
      s.set(sx, e > 0.02 ? 0.012 : 0.0001, sz);
      m.compose(p, q, s);
      cap.current?.setMatrixAt(i, m);
    });
    if (body.current) body.current.instanceMatrix.needsUpdate = true;
    if (cap.current) cap.current.instanceMatrix.needsUpdate = true;
    if (k >= 1) done.current = true;
  });

  return (
    <group>
      <instancedMesh ref={body} args={[undefined, undefined, rects.length]} frustumCulled={false} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#F4F1EA" roughness={0.75} />
      </instancedMesh>
      <instancedMesh ref={cap} args={[undefined, undefined, rects.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0A1F44" roughness={0.5} />
      </instancedMesh>
    </group>
  );
}

function Model({ unit }: { unit: MarvelUnit }) {
  const tex = useTexture(unit.plan);
  const group = useRef<THREE.Group>(null);
  const t = useRef(0);

  useLayoutEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 12;
    tex.needsUpdate = true;
  }, [tex]);

  const [w, d] = unit.aspect >= 1 ? [SPAN, SPAN / unit.aspect] : [SPAN * unit.aspect, SPAN];

  const materials = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({ color: "#EDE7DA", roughness: 0.7 });
    const bottom = new THREE.MeshStandardMaterial({ color: "#1B3A6B", roughness: 0.6 });
    const top = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    // BoxGeometry face order: +x, -x, +y (top), -y, +z, -z
    return [edge, edge, top, bottom, edge, edge];
  }, [tex]);

  useFrame((_, rawDelta) => {
    t.current = Math.min(1, t.current + Math.min(rawDelta, 0.05) / 1.8);
    const e = 1 - Math.pow(1 - Math.min(1, t.current / 0.45), 3);
    if (group.current) {
      group.current.position.y = (1 - e) * 1.6;
      group.current.scale.setScalar(0.85 + e * 0.15);
    }
  });

  return (
    <group ref={group}>
      <mesh material={materials} receiveShadow>
        <boxGeometry args={[w, SLAB_H, d]} />
      </mesh>
      <Walls unit={unit} w={w} d={d} t={t} />
      <Compass x={w / 2 + 0.42} z={-d / 2 + 0.3} />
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
        <meshBasicMaterial color="#C9A24B" toneMapped={false} />
      </mesh>
    </group>
  );
}

/* Glides the camera to a preset, then hands control back to the user. */
function CameraRig({ view, nonce, controls }: { view: View; nonce: number; controls: RefObject<OrbitControlsImpl | null> }) {
  const { camera } = useThree();
  const moving = useRef(false);
  useEffect(() => {
    moving.current = true;
  }, [view, nonce]);
  useFrame((_, rawDelta) => {
    if (!moving.current) return;
    const k = 1 - Math.exp(-4.5 * Math.min(rawDelta, 0.05));
    camera.position.lerp(PRESETS[view], k);
    const c = controls.current;
    if (c) {
      c.target.lerp(ORIGIN, k);
      c.update();
    }
    if (camera.position.distanceTo(PRESETS[view]) < 0.02) moving.current = false;
  });
  return null;
}

export function FloorPlan3D({ unitId }: { unitId: string }) {
  const unit = marvelUnits.find((u) => u.id === unitId) ?? marvelUnits[0]!;
  const [active, setActive] = useState(true);
  const [view, setView] = useState<View>("3d");
  const [spin, setSpin] = useState(true);
  const [nonce, setNonce] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const controls = useRef<OrbitControlsImpl>(null);

  useEffect(() => {
    marvelUnits.forEach((u) => useTexture.preload(u.plan));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setSpin(false);
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(Boolean(entry?.isIntersecting)), { threshold: 0.02 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (v: View) => {
    setView(v);
    setNonce((n) => n + 1);
    if (v === "top") setSpin(false);
  };

  return (
    <div className="marvel-canvas marvel-canvas--plan" ref={wrap}>
      <Canvas frameloop={active ? "always" : "never"} shadows dpr={[1, 1.75]} camera={{ position: PRESETS["3d"].toArray(), fov: 38 }} gl={{ antialias: true, alpha: true }}>
        <hemisphereLight args={["#ffffff", "#0b1622", 1.25]} />
        <directionalLight position={[4, 9, 3]} intensity={2.3} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />
        <Environment resolution={64}>
          <Lightformer intensity={2} color="#fff6ea" position={[0, 6, 4]} scale={[10, 4, 1]} />
          <Lightformer intensity={2.2} color="#C9A24B" position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        </Environment>
        <Suspense fallback={null}>
          <Model key={unit.id} unit={unit} />
        </Suspense>
        <gridHelper args={[16, 32, "#C9A24B", "#24384d"]} position={[0, -0.3, 0]} />
        <ContactShadows position={[0, -0.29, 0]} opacity={0.55} scale={11} blur={2.4} far={4} resolution={256} color="#02060c" />
        <OrbitControls ref={controls} makeDefault enablePan={false} enableDamping autoRotate={spin} autoRotateSpeed={0.6} minDistance={3} maxDistance={13} minPolarAngle={0} maxPolarAngle={1.42} onStart={() => setSpin(false)} />
        <CameraRig view={view} nonce={nonce} controls={controls} />
      </Canvas>

      <div className="plan3d-toolbar" role="toolbar" aria-label="3D view controls">
        <button type="button" className={view === "3d" ? "is-on" : ""} onClick={() => go("3d")}><Box /> 3D view</button>
        <button type="button" className={view === "top" ? "is-on" : ""} onClick={() => go("top")}><Eye /> Top view</button>
        <button type="button" onClick={() => setSpin((s) => !s)} aria-pressed={spin}>{spin ? <Pause /> : <Play />} {spin ? "Pause" : "Rotate"}</button>
        <button type="button" onClick={() => go(view)} aria-label="Reset camera"><RotateCcw /></button>
      </div>
    </div>
  );
}
