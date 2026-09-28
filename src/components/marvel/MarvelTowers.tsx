"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Edges, Environment, Html, Lightformer, OrbitControls, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { marvelImages } from "@/lib/marvel-data";

/* Procedural model of the Marvel twin towers — 43 floors each on a landscaped
   parking podium, bronze crowns carrying the Marvel logo, a glass sky bridge,
   and a copper-louvred clubhouse. Floors rise one by one on first view. */

export const FLOORS = 43;
const FH = 0.15; // floor height (world units)
const PODIUM_H = 0.62;
const WING = 0.62; // wing footprint
const WING_OFF = 0.36; // wing centre offset from tower centre
const TOWER_H = FLOORS * FH;
const GROUP_Y = -3.7; // lifts the whole site so the towers sit centred in frame
const MID_Y = GROUP_Y + PODIUM_H + TOWER_H * 0.5;
const CROWN_HX = WING_OFF + (WING + 0.12) / 2; // crown half-width
const CROWN_HZ = WING + 0.12; // crown half-depth
const LOGO_W = 1.05;
export const TOWER_X = [-1.12, 1.12] as const;
const TOWER_Z = [-0.12, 0.12] as const;

const C = {
  bronze: "#6d4a37",
  copper: "#c27a5e",
  balcony: "#eef0f2",
  glass: "#23384a",
  podium: "#2b2622",
  green: "#2c4a31",
  greenDark: "#1f3f27",
  ground: "#0c1620",
};

const wingOffsets: Array<[number, number]> = [
  [-WING_OFF, -WING_OFF],
  [WING_OFF, -WING_OFF],
  [-WING_OFF, WING_OFF],
  [WING_OFF, WING_OFF],
];

function useWindowTexture() {
  return useMemo(() => {
    const cols = 6;
    const canvas = document.createElement("canvas");
    canvas.width = cols * 8;
    canvas.height = FLOORS * 8;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let r = 0; r < FLOORS; r++) {
      for (let c = 0; c < cols; c++) {
        if (Math.random() < 0.55) {
          const warm = 190 + Math.floor(Math.random() * 65);
          ctx.fillStyle = `rgb(255,${warm},${Math.floor(warm * 0.55)})`;
          ctx.fillRect(c * 8 + 1, r * 8 + 2, 6, 5);
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }, []);
}

function Tower({ index, progress, dusk }: { index: 0 | 1; progress: RefObject<number>; dusk: RefObject<number> }) {
  const bodies = useRef<THREE.Group>(null);
  const slabs = useRef<THREE.InstancedMesh>(null);
  const fins = useRef<THREE.Group>(null);
  const crown = useRef<THREE.Group>(null);
  const windows = useWindowTexture();
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: C.glass, roughness: 0.25, metalness: 0.55, emissive: new THREE.Color("#ffb070"), emissiveMap: windows, emissiveIntensity: 0 }), [windows]);
  const logo = useTexture(marvelImages.logoLight);

  useLayoutEffect(() => {
    logo.colorSpace = THREE.SRGBColorSpace;
    logo.anisotropy = 8;
  }, [logo]);

  // Balcony slabs: floor-major ordering so `count` reveals them bottom-up.
  useLayoutEffect(() => {
    const mesh = slabs.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    let i = 0;
    for (let f = 0; f < FLOORS; f++) {
      for (const [x, z] of wingOffsets) {
        m.makeTranslation(x, PODIUM_H + (f + 1) * FH - 0.008, z);
        mesh.setMatrixAt(i++, m);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.count = 0;
  }, []);

  useFrame(() => {
    const p = progress.current;
    const floorsUp = Math.min(FLOORS, Math.floor(p * FLOORS + 0.0001));
    if (slabs.current) slabs.current.count = floorsUp * 4;
    const h = Math.max(0.0001, p);
    if (bodies.current) {
      bodies.current.scale.y = h;
    }
    if (fins.current) fins.current.scale.y = h;
    if (crown.current) {
      const c = THREE.MathUtils.clamp((p - 0.96) / 0.04, 0, 1);
      crown.current.scale.setScalar(Math.max(0.0001, c));
    }
    glass.emissiveIntensity = dusk.current * 1.25;
  });

  return (
    <group position={[TOWER_X[index], 0, TOWER_Z[index]]}>
      {/* Wing bodies, scaled from the podium top */}
      <group ref={bodies} position={[0, PODIUM_H, 0]}>
        {wingOffsets.map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, TOWER_H / 2, z]} material={glass} castShadow>
            <boxGeometry args={[WING, TOWER_H, WING]} />
          </mesh>
        ))}
        {/* Recessed core */}
        <mesh position={[0, TOWER_H / 2, 0]}>
          <boxGeometry args={[0.5, TOWER_H, 0.5]} />
          <meshStandardMaterial color="#d9dcdf" roughness={0.7} />
        </mesh>
      </group>

      {/* White balcony bands, one per floor per wing */}
      <instancedMesh ref={slabs} args={[undefined, undefined, FLOORS * 4]}>
        <boxGeometry args={[WING + 0.06, 0.016, WING + 0.06]} />
        <meshStandardMaterial color={C.balcony} roughness={0.5} />
      </instancedMesh>

      {/* Bronze vertical fins framing each wing */}
      <group ref={fins} position={[0, PODIUM_H, 0]}>
        {wingOffsets.flatMap(([x, z]) =>
          [-1, 1].map((s) => (
            <mesh key={`${x}${z}${s}`} position={[x + (s * (WING + 0.07)) / 2, TOWER_H / 2, z + (z > 0 ? (WING + 0.07) / 2 : -(WING + 0.07) / 2)]}>
              <boxGeometry args={[0.045, TOWER_H, 0.045]} />
              <meshStandardMaterial color={C.bronze} roughness={0.45} metalness={0.4} />
            </mesh>
          )),
        )}
        {/* Mid-height bronze setback ring */}
        <mesh position={[0, TOWER_H * 0.7, 0]}>
          <boxGeometry args={[WING * 2 + 0.26, 0.07, WING * 2 + 0.26]} />
          <meshStandardMaterial color={C.bronze} roughness={0.45} metalness={0.4} />
        </mesh>
      </group>

      {/* Crown with Marvel logo */}
      <group ref={crown} position={[0, PODIUM_H + TOWER_H, 0]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * WING_OFF, 0.25, 0]}>
            <boxGeometry args={[WING + 0.12, 0.5, CROWN_HZ * 2]} />
            <meshStandardMaterial color={C.bronze} roughness={0.4} metalness={0.45} />
          </mesh>
        ))}
        <mesh position={[0, 0.2, CROWN_HZ + 0.005]}>
          <planeGeometry args={[LOGO_W, LOGO_W / 6.87]} />
          <meshBasicMaterial map={logo} transparent toneMapped={false} />
        </mesh>
        <mesh position={[CROWN_HX + 0.005, 0.2, 0]} rotation-y={Math.PI / 2}>
          <planeGeometry args={[LOGO_W, LOGO_W / 6.87]} />
          <meshBasicMaterial map={logo} transparent toneMapped={false} />
        </mesh>
        <mesh position={[-CROWN_HX - 0.005, 0.2, 0]} rotation-y={-Math.PI / 2}>
          <planeGeometry args={[LOGO_W, LOGO_W / 6.87]} />
          <meshBasicMaterial map={logo} transparent toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function Podium() {
  const louvers = useMemo(() => Array.from({ length: 34 }, (_, i) => -1.95 + i * 0.075), []);
  return (
    <group>
      {/* Parking podium */}
      <mesh position={[0, PODIUM_H / 2, 0]} receiveShadow>
        <boxGeometry args={[4.8, PODIUM_H, 2.9]} />
        <meshStandardMaterial color={C.podium} roughness={0.8} />
      </mesh>
      {/* Green podium edges */}
      {[
        [0, 1.4, 4.8, 0.16],
        [0, -1.4, 4.8, 0.16],
        [2.35, 0, 0.16, 2.9],
        [-2.35, 0, 0.16, 2.9],
      ].map(([x, z, w, d]) => (
        <mesh key={`${x}${z}`} position={[x!, PODIUM_H + 0.05, z!]}>
          <boxGeometry args={[w!, 0.1, d!]} />
          <meshStandardMaterial color={C.green} roughness={0.9} />
        </mesh>
      ))}
      {/* Clubhouse with copper louvres */}
      <group position={[-0.7, 0, 1.95]}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[3, 0.6, 1]} />
          <meshStandardMaterial color="#3a2a20" roughness={0.6} emissive="#ff9a55" emissiveIntensity={0.18} />
        </mesh>
        {louvers.map((x) => (
          <mesh key={x} position={[x + 0.47, 0.32, 0.52]}>
            <boxGeometry args={[0.022, 0.56, 0.04]} />
            <meshStandardMaterial color={C.copper} roughness={0.4} metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0.62, 0]}>
          <boxGeometry args={[3.1, 0.05, 1.08]} />
          <meshStandardMaterial color={C.bronze} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

function SkyBridge({ progress }: { progress: RefObject<number> }) {
  const ref = useRef<THREE.Mesh>(null);
  const y = PODIUM_H + FH * 31;
  useFrame(() => {
    if (ref.current) ref.current.visible = progress.current > 31 / FLOORS;
  });
  return (
    <mesh ref={ref} position={[0, y, 0]}>
      <boxGeometry args={[TOWER_X[1] - TOWER_X[0] - WING * 2 - 0.1, FH * 2, 0.5]} />
      <meshStandardMaterial color="#9fc3d8" roughness={0.08} metalness={0.8} transparent opacity={0.7} />
    </mesh>
  );
}

function Landscape({ count }: { count: number }) {
  const trees = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = trees.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    let placed = 0;
    let seed = 7;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    while (placed < count) {
      const a = rand() * Math.PI * 2;
      const r = 3.4 + rand() * 4.2;
      p.set(Math.cos(a) * r * 1.2, 0, Math.sin(a) * r);
      if (p.z > 2.7 && p.z < 3.9) continue; // keep the approach road clear
      const k = 0.18 + rand() * 0.2;
      s.set(k, k * (1.2 + rand() * 0.6), k);
      p.y = s.y * 0.5;
      m.compose(p, q, s);
      mesh.setMatrixAt(placed++, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count]);

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0]} receiveShadow>
        <circleGeometry args={[11, 64]} />
        <meshStandardMaterial color={C.ground} roughness={1} />
      </mesh>
      {/* 120 ft approach road */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 3.3]}>
        <planeGeometry args={[20, 0.9]} />
        <meshStandardMaterial color="#1d242b" roughness={0.9} />
      </mesh>
      <instancedMesh ref={trees} args={[undefined, undefined, count]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial color={C.greenDark} roughness={0.95} />
      </instancedMesh>
    </group>
  );
}


/* Invisible hit volumes over each tower: hover shows a ghost floor, a click
   (not a drag) picks it. */
function FloorPicker({ enabled, onPick }: { enabled: boolean; onPick: (tower: 0 | 1, floor: number) => void }) {
  const [hover, setHover] = useState<{ tower: 0 | 1; floor: number } | null>(null);
  const floorAt = (y: number) => THREE.MathUtils.clamp(Math.floor((y - GROUP_Y - PODIUM_H) / FH) + 1, 1, FLOORS);
  const size = WING * 2 + 0.12;

  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);

  if (!enabled) return null;
  return (
    <group>
      {([0, 1] as const).map((t) => (
        <mesh
          key={t}
          position={[TOWER_X[t], PODIUM_H + TOWER_H / 2, TOWER_Z[t]]}
          onPointerMove={(e) => {
            e.stopPropagation();
            const f = floorAt(e.point.y);
            setHover((h) => (h && h.tower === t && h.floor === f ? h : { tower: t, floor: f }));
          }}
          onPointerOut={() => setHover(null)}
          onClick={(e) => {
            e.stopPropagation();
            if (e.delta > 6) return; // it was a drag
            onPick(t, floorAt(e.point.y));
          }}
        >
          <boxGeometry args={[size, TOWER_H, size]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
      {hover ? (
        <group position={[TOWER_X[hover.tower], PODIUM_H + (hover.floor - 0.5) * FH, TOWER_Z[hover.tower]]}>
          <mesh renderOrder={3}>
            <boxGeometry args={[size + 0.08, FH * 1.02, size + 0.08]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.35} depthWrite={false} toneMapped={false} />
            <Edges color="#C9A24B" threshold={15} />
          </mesh>
          <Html position={[-(size / 2 + 0.1), 0, size / 2]} zIndexRange={[25, 0]} className="marvel-hover-tag">
            <span>
              {hover.tower === 0 ? "Block A" : "Block B"} · Floor {hover.floor}
              <small>Click to explore this floor</small>
            </span>
          </Html>
        </group>
      ) : null}
    </group>
  );
}

function FloorMarker({ tower, floor }: { tower: 0 | 1; floor: number }) {
  const ref = useRef<THREE.Group>(null);
  const target = PODIUM_H + (floor - 0.5) * FH;
  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    g.position.x = THREE.MathUtils.damp(g.position.x, TOWER_X[tower], 6, delta);
    g.position.z = THREE.MathUtils.damp(g.position.z, TOWER_Z[tower], 6, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, target, 6, delta);
    const pulse = 0.75 + Math.sin(state.clock.elapsedTime * 4) * 0.25;
    g.children.forEach((c) => {
      const mat = (c as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
      if (mat && "opacity" in mat) mat.opacity = pulse * 0.85;
    });
  });
  const size = WING * 2 + 0.34;
  return (
    <group ref={ref} position={[TOWER_X[tower], target, TOWER_Z[tower]]}>
      <mesh renderOrder={2}>
        <boxGeometry args={[size, FH * 1.05, size]} />
        <meshBasicMaterial color="#ff9a6a" transparent opacity={0.6} depthWrite={false} toneMapped={false} />
        <Edges color="#ffe2cf" threshold={15} />
      </mesh>
      <Html position={[size / 2 + 0.15, 0, size / 2]} center={false} zIndexRange={[20, 0]} className="marvel-floor-tag">
        <span>
          Floor {floor} · {tower === 0 ? "Block A" : "Block B"}
        </span>
      </Html>
    </group>
  );
}

function Rig({ floor, tower, focus, zoomNonce, progress, onBuilt, reduced }: { floor: number; tower: 0 | 1; focus: boolean; zoomNonce: number; progress: RefObject<number>; onBuilt: () => void; reduced: boolean }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const built = useRef(false);
  const flying = useRef(false);
  const camGoal = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => {
    if (zoomNonce > 0) flying.current = true;
  }, [zoomNonce]);
  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (progress.current < 1) {
      progress.current = reduced ? 1 : Math.min(1, progress.current + delta / 4.2);
    } else if (!built.current) {
      built.current = true;
      onBuilt();
    }
    const c = controls.current;
    if (!c) return;
    // While building, the camera tilts up with the rising floors.
    const buildY = THREE.MathUtils.lerp(GROUP_Y + PODIUM_H + 0.6, MID_Y, progress.current);
    const ty = focus ? GROUP_Y + PODIUM_H + floor * FH : buildY;
    const tx = focus ? TOWER_X[tower] * 0.6 : 0;
    c.target.x = THREE.MathUtils.damp(c.target.x, tx, 3, delta);
    c.target.y = THREE.MathUtils.damp(c.target.y, ty, 3, delta);
    c.target.z = THREE.MathUtils.damp(c.target.z, focus ? TOWER_Z[tower] : 0, 3, delta);
    if (flying.current) {
      // Swoop in close to the picked floor, then hand the camera back.
      const side = tower === 0 ? -1 : 1;
      camGoal.set(TOWER_X[tower] + side * 2.4, ty + 0.7, TOWER_Z[tower] + 3.6);
      c.object.position.lerp(camGoal, 1 - Math.exp(-2.6 * delta));
      if (c.object.position.distanceTo(camGoal) < 0.05) flying.current = false;
    }
    c.update();
  });
  return <OrbitControls ref={controls} makeDefault enablePan={false} enableDamping autoRotate={!reduced && !focus} autoRotateSpeed={0.55} minDistance={3} maxDistance={20} minPolarAngle={0.35} maxPolarAngle={1.48} target={[0, MID_Y, 0]} />;
}

function Lighting({ dusk }: { dusk: RefObject<number> }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const day = useMemo(() => new THREE.Color("#fff4e6"), []);
  const eve = useMemo(() => new THREE.Color("#ff9b5c"), []);
  useFrame(() => {
    const d = dusk.current;
    if (sun.current) {
      sun.current.intensity = 2.8 - d * 1.6;
      sun.current.color.copy(day).lerp(eve, d);
    }
    if (hemi.current) hemi.current.intensity = 1.1 - d * 0.55;
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#dbe8ff", "#0b1622", 1.1]} />
      <directionalLight ref={sun} position={[7, 11, 6]} intensity={2.8} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-6, 3, 5]} intensity={18} color="#c27a5e" distance={18} />
    </>
  );
}

function DuskDriver({ duskOn, dusk }: { duskOn: boolean; dusk: RefObject<number> }) {
  useFrame((_, delta) => {
    dusk.current = THREE.MathUtils.damp(dusk.current, duskOn ? 1 : 0, 2.2, Math.min(delta, 0.05));
  });
  return null;
}

export type MarvelTowersProps = { floor: number; tower: 0 | 1; focus: boolean; dusk: boolean; zoomNonce?: number; paused?: boolean; onBuilt?: () => void; onPickFloor?: (tower: 0 | 1, floor: number) => void };

export function MarvelTowers({ floor, tower, focus, dusk: duskOn, zoomNonce = 0, paused = false, onBuilt, onPickFloor }: MarvelTowersProps) {
  const [built, setBuilt] = useState(false);
  const [active, setActive] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [small, setSmall] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const dusk = useRef(0);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setSmall(window.matchMedia("(max-width: 768px)").matches);
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(Boolean(entry?.isIntersecting)), { threshold: 0.02 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="marvel-canvas" ref={wrap}>
      <Canvas frameloop={active && !paused ? "always" : "never"} shadows dpr={[1, small ? 1.25 : 1.6]} camera={{ position: [8.6, 1.8, 11.2], fov: 40 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}>
        <fog attach="fog" args={["#07111c", 18, 34]} />
        <DuskDriver duskOn={duskOn} dusk={dusk} />
        <Lighting dusk={dusk} />
        <Environment resolution={128}>
          <Lightformer intensity={2.2} color="#fff6ea" position={[0, 8, 5]} scale={[12, 4, 1]} />
          <Lightformer intensity={2.6} color="#c27a5e" position={[-7, 2, 0]} rotation-y={Math.PI / 2} scale={[10, 2, 1]} />
          <Lightformer intensity={1.6} color="#8fb8ff" position={[7, 3, -2]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
        </Environment>
        <Suspense fallback={null}>
          <group position={[0, GROUP_Y, 0]}>
            <Landscape count={small ? 60 : 130} />
            <Podium />
            <Tower index={0} progress={progress} dusk={dusk} />
            <Tower index={1} progress={progress} dusk={dusk} />
            <SkyBridge progress={progress} />
            {focus ? <FloorMarker tower={tower} floor={floor} /> : null}
            <FloorPicker enabled={built && Boolean(onPickFloor)} onPick={(t, f) => onPickFloor?.(t, f)} />
            <ContactShadows position={[0, 0.01, 0]} opacity={0.6} scale={16} blur={2.4} far={8} resolution={256} color="#02060c" />
          </group>
          <Rig floor={floor} tower={tower} focus={focus} zoomNonce={zoomNonce} progress={progress} onBuilt={() => { setBuilt(true); onBuilt?.(); }} reduced={reduced} />
        </Suspense>
      </Canvas>
    </div>
  );
}
