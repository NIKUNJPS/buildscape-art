"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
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

const GROUND_DAY = new THREE.Color("#5f7f4f");
const GROUND_NIGHT = new THREE.Color("#0b141d");
const TREE_DAY = new THREE.Color("#3f7a3e");
const TREE_NIGHT = new THREE.Color("#12261a");
const LAWN_DAY = new THREE.Color("#4f8a43");
const LAWN_NIGHT = new THREE.Color("#1a3322");
const SKY_DAY_TOP = new THREE.Color("#3f7fd0");
const SKY_DAY_HORIZON = new THREE.Color("#dbe9f5");
const SKY_NIGHT_TOP = new THREE.Color("#030814");
const SKY_NIGHT_HORIZON = new THREE.Color("#1a2c4a");
const FOG_DAY = new THREE.Color("#d8e6f2");
const FOG_NIGHT = new THREE.Color("#0a1424");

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

const GLASS_DAY = new THREE.Color("#8fa9bf");
const GLASS_NIGHT = new THREE.Color("#0c1621");

const wingOffsets: Array<[number, number]> = [
  [-WING_OFF, -WING_OFF],
  [WING_OFF, -WING_OFF],
  [-WING_OFF, WING_OFF],
  [WING_OFF, WING_OFF],
];

function useWindowTexture() {
  return useMemo(() => {
    const cols = 12;
    const cw = 10;
    const ch = 12;
    const canvas = document.createElement("canvas");
    canvas.width = cols * cw;
    canvas.height = FLOORS * ch;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    let seed = 29;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let r = 0; r < FLOORS; r++) {
      for (let c = 0; c < cols; c++) {
        const roll = rand();
        if (roll < 0.52) {
          // mostly warm interiors, a few cool LED / TV-lit rooms
          const cool = rand() < 0.1;
          const warm = 175 + Math.floor(rand() * 70);
          ctx.fillStyle = cool ? `rgb(${200 + Math.floor(rand() * 40)},${215 + Math.floor(rand() * 30)},255)` : `rgb(255,${warm},${Math.floor(warm * 0.52)})`;
          ctx.globalAlpha = 0.55 + rand() * 0.45;
          ctx.fillRect(c * cw + 1, r * ch + 3, cw - 2, ch - 5);
          ctx.globalAlpha = 1;
        }
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 8;
    return tex;
  }, []);
}

function Tower({ index, progress, dusk }: { index: 0 | 1; progress: RefObject<number>; dusk: RefObject<number> }) {
  const bodies = useRef<THREE.Group>(null);
  const slabs = useRef<THREE.InstancedMesh>(null);
  const fins = useRef<THREE.Group>(null);
  const crown = useRef<THREE.Group>(null);
  const windows = useWindowTexture();
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: GLASS_DAY.clone(), roughness: 0.12, metalness: 0.65, envMapIntensity: 1.4, emissive: new THREE.Color("#ffc27a"), emissiveMap: windows, emissiveIntensity: 0 }), [windows]);
  const logo = useTexture(marvelImages.logoLight);
  const bronze = useMemo(() => new THREE.MeshStandardMaterial({ color: C.bronze, roughness: 0.42, metalness: 0.45, emissive: new THREE.Color("#ff9a55"), emissiveIntensity: 0 }), []);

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
    const d = dusk.current;
    glass.emissiveIntensity = d * 1.7;
    glass.color.copy(GLASS_DAY).lerp(GLASS_NIGHT, d);
    glass.envMapIntensity = 1.4 - d * 1.1;
    bronze.emissiveIntensity = d * 0.14;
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
      <instancedMesh ref={slabs} args={[undefined, undefined, FLOORS * 4]} frustumCulled={false} castShadow receiveShadow>
        <boxGeometry args={[WING + 0.06, 0.016, WING + 0.06]} />
        <meshStandardMaterial color={C.balcony} roughness={0.5} />
      </instancedMesh>

      {/* Bronze vertical fins framing each wing */}
      <group ref={fins} position={[0, PODIUM_H, 0]}>
        {wingOffsets.flatMap(([x, z]) =>
          [-1, 1].map((s) => (
            <mesh key={`${x}${z}${s}`} position={[x + (s * (WING + 0.07)) / 2, TOWER_H / 2, z + (z > 0 ? (WING + 0.07) / 2 : -(WING + 0.07) / 2)]} material={bronze} castShadow>
              <boxGeometry args={[0.045, TOWER_H, 0.045]} />
            </mesh>
          )),
        )}
        {/* Mid-height bronze setback ring */}
        <mesh position={[0, TOWER_H * 0.7, 0]} material={bronze} castShadow>
          <boxGeometry args={[WING * 2 + 0.26, 0.07, WING * 2 + 0.26]} />
        </mesh>
      </group>

      {/* Crown with Marvel logo */}
      <group ref={crown} position={[0, PODIUM_H + TOWER_H, 0]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * WING_OFF, 0.25, 0]} material={bronze} castShadow>
            <boxGeometry args={[WING + 0.12, 0.5, CROWN_HZ * 2]} />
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

function Podium({ dusk }: { dusk: RefObject<number> }) {
  const louvers = useMemo(() => Array.from({ length: 34 }, (_, i) => -1.95 + i * 0.075), []);
  const club = useRef<THREE.MeshStandardMaterial>(null);
  const lawn = useMemo(() => new THREE.MeshStandardMaterial({ color: LAWN_DAY.clone(), roughness: 0.9 }), []);
  useFrame(() => {
    const d = dusk.current;
    if (club.current) club.current.emissiveIntensity = 0.15 + d * 1.6;
    lawn.color.copy(LAWN_DAY).lerp(LAWN_NIGHT, d);
  });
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
        <mesh key={`${x}${z}`} position={[x!, PODIUM_H + 0.05, z!]} material={lawn} receiveShadow>
          <boxGeometry args={[w!, 0.1, d!]} />
        </mesh>
      ))}
      {/* Clubhouse with copper louvres */}
      <group position={[-0.7, 0, 1.95]}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[3, 0.6, 1]} />
          <meshStandardMaterial ref={club} color="#3a2a20" roughness={0.6} emissive="#ffa25e" emissiveIntensity={0.15} />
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

function Landscape({ count, dusk }: { count: number; dusk: RefObject<number> }) {
  const trees = useRef<THREE.InstancedMesh>(null);
  const ground = useRef<THREE.MeshStandardMaterial>(null);
  const foliage = useRef<THREE.MeshStandardMaterial>(null);
  const lamp = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fff3d6", emissive: new THREE.Color("#ffc27a"), emissiveIntensity: 0.2, toneMapped: false }), []);
  useFrame(() => {
    const d = dusk.current;
    ground.current?.color.copy(GROUND_DAY).lerp(GROUND_NIGHT, d);
    foliage.current?.color.copy(TREE_DAY).lerp(TREE_NIGHT, d);
    lamp.emissiveIntensity = 0.2 + d * 3;
  });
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
        <circleGeometry args={[70, 96]} />
        <meshStandardMaterial ref={ground} color={C.ground} roughness={1} />
      </mesh>
      {/* 120 ft approach road */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 3.3]}>
        <planeGeometry args={[140, 0.9]} />
        <meshStandardMaterial color="#1d242b" roughness={0.9} />
      </mesh>
      <instancedMesh ref={trees} args={[undefined, undefined, count]} frustumCulled={false} castShadow>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial ref={foliage} color={C.greenDark} roughness={0.95} />
      </instancedMesh>
      {/* Street lamps along the approach road */}
      {Array.from({ length: 11 }, (_, i) => -7.5 + i * 1.5).map((x) => (
        <group key={x} position={[x, 0, 2.72]}>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.44, 6]} />
            <meshStandardMaterial color="#39424d" />
          </mesh>
          <mesh position={[0, 0.45, 0]} material={lamp}>
            <sphereGeometry args={[0.035, 10, 8]} />
          </mesh>
        </group>
      ))}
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

/* Sky dome: a vertical gradient with a soft sun (day) or moon (night) glow. */
const SUN_DIR = new THREE.Vector3(0.55, 0.62, 0.56).normalize();
const MOON_DIR = new THREE.Vector3(-0.5, 0.55, -0.35).normalize();

function SkyDome({ dusk }: { dusk: RefObject<number> }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: SKY_DAY_TOP.clone() },
          horizon: { value: SKY_DAY_HORIZON.clone() },
          glowDir: { value: SUN_DIR.clone() },
          glowColor: { value: new THREE.Color("#fff1d0") },
          glowStrength: { value: 1 },
        },
        vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 glowDir; uniform vec3 glowColor; uniform float glowStrength; varying vec3 vDir;
          void main(){
            float h = clamp(vDir.y, -0.2, 1.0);
            vec3 col = mix(horizon, top, pow(max(h, 0.0), 0.6));
            float g = max(dot(normalize(vDir), glowDir), 0.0);
            col += glowColor * (pow(g, 900.0) * 1.6 + pow(g, 24.0) * 0.35) * glowStrength;
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    [],
  );
  useFrame(() => {
    const d = dusk.current;
    mat.uniforms["top"]!.value.copy(SKY_DAY_TOP).lerp(SKY_NIGHT_TOP, d);
    mat.uniforms["horizon"]!.value.copy(SKY_DAY_HORIZON).lerp(SKY_NIGHT_HORIZON, d);
    mat.uniforms["glowDir"]!.value.copy(SUN_DIR).lerp(MOON_DIR, d).normalize();
    (mat.uniforms["glowColor"]!.value as THREE.Color).set(d < 0.5 ? "#fff1d0" : "#dfe8ff");
    mat.uniforms["glowStrength"]!.value = d < 0.5 ? 1 - d * 1.2 : (d - 0.5) * 1.1;
  });
  return (
    <mesh material={mat} renderOrder={-1}>
      <sphereGeometry args={[60, 48, 24]} />
    </mesh>
  );
}

function StarField({ dusk }: { dusk: RefObject<number> }) {
  const geo = useMemo(() => {
    const n = 900;
    const pos = new Float32Array(n * 3);
    let seed = 11;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const u = rand() * Math.PI * 2;
      const v = Math.acos(rand() * 0.95); // upper hemisphere only
      pos[i * 3] = Math.sin(v) * Math.cos(u) * 55;
      pos[i * 3 + 1] = Math.cos(v) * 55 + 2;
      pos[i * 3 + 2] = Math.sin(v) * Math.sin(u) * 55;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const mat = useMemo(() => new THREE.PointsMaterial({ color: "#ffffff", size: 0.16, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, fog: false }), []);
  useFrame(() => {
    mat.opacity = THREE.MathUtils.clamp((dusk.current - 0.35) / 0.65, 0, 1) * 0.9;
  });
  return <points geometry={geo} material={mat} renderOrder={-1} />;
}

function Lighting({ dusk }: { dusk: RefObject<number> }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const upA = useRef<THREE.SpotLight>(null);
  const upB = useRef<THREE.SpotLight>(null);
  const warm = useRef<THREE.PointLight>(null);
  const { scene } = useThree();
  const sunDay = useMemo(() => new THREE.Color("#fff3df"), []);
  const moon = useMemo(() => new THREE.Color("#9db8ff"), []);
  const skyDay = useMemo(() => new THREE.Color("#cfe3ff"), []);
  const skyNight = useMemo(() => new THREE.Color("#1b2a4a"), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const d = dusk.current;
    if (sun.current) {
      sun.current.intensity = THREE.MathUtils.lerp(3.4, 0.55, d);
      sun.current.color.copy(sunDay).lerp(moon, d);
      pos.copy(SUN_DIR).lerp(MOON_DIR, d).normalize().multiplyScalar(18);
      sun.current.position.copy(pos);
    }
    if (hemi.current) {
      hemi.current.intensity = THREE.MathUtils.lerp(1.35, 0.35, d);
      hemi.current.color.copy(skyDay).lerp(skyNight, d);
    }
    // Architectural uplights wash the towers at night.
    if (upA.current) { upA.current.intensity = d * 70; upA.current.target.updateMatrixWorld(); }
    if (upB.current) { upB.current.intensity = d * 70; upB.current.target.updateMatrixWorld(); }
    if (warm.current) warm.current.intensity = d * 14;
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(FOG_DAY).lerp(FOG_NIGHT, d);
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#cfe3ff", "#3d4a35", 1.35]} />
      <directionalLight
        ref={sun}
        position={[10, 11, 10]}
        intensity={3.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={45}
      />
      <spotLight ref={upA} position={[TOWER_X[0], GROUP_Y + 0.7, 2.4]} angle={0.32} penumbra={0.8} distance={16} decay={1.4} color="#ffcf94" intensity={0} target-position={[TOWER_X[0], GROUP_Y + 5, 0]} />
      <spotLight ref={upB} position={[TOWER_X[1], GROUP_Y + 0.7, 2.4]} angle={0.32} penumbra={0.8} distance={16} decay={1.4} color="#ffcf94" intensity={0} target-position={[TOWER_X[1], GROUP_Y + 5, 0]} />
      <pointLight ref={warm} position={[-0.7, GROUP_Y + 1.2, 3.2]} color="#ffb877" distance={7} intensity={0} />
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
        <fog attach="fog" args={["#d8e6f2", 22, 58]} />
        <SkyDome dusk={dusk} />
        <StarField dusk={dusk} />
        <DuskDriver duskOn={duskOn} dusk={dusk} />
        <Lighting dusk={dusk} />
        <Environment resolution={128}>
          {/* Reflection environment: bright sky dome above, warm horizon, cool side fill */}
          <Lightformer form="rect" intensity={1.6} color="#bcd6ff" position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={[30, 30, 1]} />
          <Lightformer intensity={2.2} color="#fff1dc" position={[8, 6, 8]} scale={[10, 5, 1]} />
          <Lightformer intensity={1.2} color="#9cc0ea" position={[-9, 3, -2]} rotation-y={Math.PI / 2} scale={[12, 4, 1]} />
          <Lightformer intensity={0.8} color="#e3c9a3" position={[0, -1, -10]} scale={[20, 3, 1]} />
        </Environment>
        <Suspense fallback={null}>
          <group position={[0, GROUP_Y, 0]}>
            <Landscape count={small ? 60 : 130} dusk={dusk} />
            <Podium dusk={dusk} />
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
