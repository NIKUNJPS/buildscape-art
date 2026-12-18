"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Edges, Environment, Html, Lightformer, OrbitControls, useTexture } from "@react-three/drei";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode, type BloomEffect } from "postprocessing";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Motes as Glow } from "@/components/three/Motes";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { marvelImages } from "@/lib/marvel-data";
import { clockRate, notifySunClock, SUNRISE, SUNSET, sunAt, type SunClock } from "@/lib/sun";

/* Procedural model of the Marvel twin towers — 43 floors each on a landscaped
   parking podium, bronze crowns carrying the Marvel logo, a glass sky bridge,
   and a copper-louvred clubhouse.

   It doubles as a sun study: a solar clock for Puppalaguda (17.4° N) drives the
   sun along its real sunrise → sunset path, so shadows sweep across the site,
   the sky warms through dawn and golden hour, and the towers light up at night.
   On first view the towers are built the way a high-rise is: the concrete frame
   climbs behind a jump-form deck with a crane on each core, and the glass
   cladding follows a few floors below. */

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

/* Construction timeline: progress runs 0 → BUILD_END. The frame tops out at 1,
   the cladding (FACADE_LAG floors behind) closes at BUILD_END. */
const FACADE_LAG = 4;
const BUILD_END = 1 + FACADE_LAG / FLOORS;
const BUILD_SECONDS = 8.5;
const SUN_R = 8.6; // radius of the sun-path diagram around the site

const C = {
  bronze: "#6d4a37",
  copper: "#c27a5e",
  balcony: "#eef0f2",
  podium: "#2b2622",
  greenDark: "#1f3f27",
  ground: "#0c1620",
  concrete: "#b9b4ab",
  crane: "#f0b429",
};

/* ------------------------------------------------------------------ sky model */

/** Per-frame lighting state shared by every part of the scene. */
type Sky = {
  hour: number;
  el: number; // sun elevation, degrees
  sun: THREE.Vector3; // unit direction to the sun
  night: number; // 0 day … 1 full night
  warm: number; // 0 … 1, how much sunrise/sunset colour is in the air
  sunLight: number; // 0 … 1 direct-sun strength
};

type Key = { el: number; top: string; horizon: string; fog: string; sun: string; hemiSky: string; hemiGround: string; hemi: number };
const KEYS: Key[] = [
  { el: -90, top: "#01040b", horizon: "#0a1528", fog: "#070e1a", sun: "#ff6a2a", hemiSky: "#1b2a4a", hemiGround: "#05080c", hemi: 0.28 },
  { el: -16, top: "#02060f", horizon: "#0d1a30", fog: "#08101c", sun: "#ff6a2a", hemiSky: "#1b2a4a", hemiGround: "#05080c", hemi: 0.3 },
  { el: -8, top: "#0a1631", horizon: "#3b3459", fog: "#1d2238", sun: "#ff6a2a", hemiSky: "#2e3a63", hemiGround: "#0d0d14", hemi: 0.4 },
  { el: -2.5, top: "#1d3366", horizon: "#e07a4f", fog: "#6a5262", sun: "#ff7233", hemiSky: "#6f6f9a", hemiGround: "#2a1f1d", hemi: 0.6 },
  { el: 3, top: "#36598f", horizon: "#ffaa68", fog: "#d9a184", sun: "#ff8c45", hemiSky: "#a7a9c9", hemiGround: "#3e3027", hemi: 0.85 },
  { el: 10, top: "#4677bb", horizon: "#f7cfa5", fog: "#e8d3c2", sun: "#ffc184", hemiSky: "#c6d3ea", hemiGround: "#44402f", hemi: 1.1 },
  { el: 24, top: "#3f7fd0", horizon: "#d9e8f5", fog: "#d8e6f2", sun: "#fff1dc", hemiSky: "#cfe3ff", hemiGround: "#3d4a35", hemi: 1.3 },
  { el: 90, top: "#3478cf", horizon: "#d4e6f6", fog: "#d6e5f2", sun: "#fff6e8", hemiSky: "#d3e6ff", hemiGround: "#3d4a35", hemi: 1.35 },
];
const KEY_COLORS = KEYS.map((k) => ({
  top: new THREE.Color(k.top),
  horizon: new THREE.Color(k.horizon),
  fog: new THREE.Color(k.fog),
  sun: new THREE.Color(k.sun),
  hemiSky: new THREE.Color(k.hemiSky),
  hemiGround: new THREE.Color(k.hemiGround),
}));

type Palette = { top: THREE.Color; horizon: THREE.Color; fog: THREE.Color; sun: THREE.Color; hemiSky: THREE.Color; hemiGround: THREE.Color; hemi: number };
function samplePalette(el: number, out: Palette) {
  let i = 0;
  while (i < KEYS.length - 2 && el > KEYS[i + 1]!.el) i++;
  const a = KEYS[i]!;
  const b = KEYS[i + 1]!;
  const t = THREE.MathUtils.smoothstep(el, a.el, b.el);
  const ca = KEY_COLORS[i]!;
  const cb = KEY_COLORS[i + 1]!;
  out.top.copy(ca.top).lerp(cb.top, t);
  out.horizon.copy(ca.horizon).lerp(cb.horizon, t);
  out.fog.copy(ca.fog).lerp(cb.fog, t);
  out.sun.copy(ca.sun).lerp(cb.sun, t);
  out.hemiSky.copy(ca.hemiSky).lerp(cb.hemiSky, t);
  out.hemiGround.copy(ca.hemiGround).lerp(cb.hemiGround, t);
  out.hemi = THREE.MathUtils.lerp(a.hemi, b.hemi, t);
  return out;
}

const MOON_DIR = new THREE.Vector3(-0.45, 0.62, -0.4).normalize();

const GROUND_DAY = new THREE.Color("#5f7f4f");
const GROUND_NIGHT = new THREE.Color("#0b141d");
const TREE_DAY = new THREE.Color("#3f7a3e");
const TREE_NIGHT = new THREE.Color("#12261a");
const LAWN_DAY = new THREE.Color("#4f8a43");
const LAWN_NIGHT = new THREE.Color("#1a3322");
const GLASS_DAY = new THREE.Color("#8fa9bf");
const GLASS_SUNSET = new THREE.Color("#d79a72");
const GLASS_NIGHT = new THREE.Color("#0c1621");

const wingOffsets: Array<[number, number]> = [
  [-WING_OFF, -WING_OFF],
  [WING_OFF, -WING_OFF],
  [-WING_OFF, WING_OFF],
  [WING_OFF, WING_OFF],
];

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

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
    const rand = seeded(29);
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

/** Floors whose frame is cast, and fraction of the cladding that is closed. */
function buildState(p: number) {
  const frame = Math.min(1, p);
  const floorsUp = Math.min(FLOORS, Math.floor(frame * FLOORS + 0.0001));
  const facade = THREE.MathUtils.clamp((p * FLOORS - FACADE_LAG) / FLOORS, 0, 1);
  return { frame, floorsUp, facade };
}

/* ------------------------------------------------------------------ towers */

function Tower({ index, progress, sky }: { index: 0 | 1; progress: RefObject<number>; sky: RefObject<Sky> }) {
  const shell = useRef<THREE.Group>(null);
  const frame = useRef<THREE.Group>(null);
  const slabs = useRef<THREE.InstancedMesh>(null);
  const fins = useRef<THREE.Group>(null);
  const crown = useRef<THREE.Group>(null);
  const deck = useRef<THREE.Group>(null);
  const beacon = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ff2a1a", transparent: true, opacity: 0, toneMapped: false, fog: false }), []);
  const windows = useWindowTexture();
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: GLASS_DAY.clone(), roughness: 0.1, metalness: 0.7, envMapIntensity: 1.4, emissive: new THREE.Color("#ffc27a"), emissiveMap: windows, emissiveIntensity: 0 }), [windows]);
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({ color: C.concrete, roughness: 0.92 }), []);
  const logo = useTexture(marvelImages.logoLight);
  const bronze = useMemo(() => new THREE.MeshStandardMaterial({ color: C.bronze, roughness: 0.42, metalness: 0.45, emissive: new THREE.Color("#ff9a55"), emissiveIntensity: 0 }), []);
  const grown = useRef(0);

  useLayoutEffect(() => {
    logo.colorSpace = THREE.SRGBColorSpace;
    logo.anisotropy = 8;
  }, [logo]);

  // Floor slabs: floor-major ordering so `count` reveals them bottom-up.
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

  useFrame((state, delta) => {
    const p = progress.current;
    const b = buildState(p);
    if (slabs.current) slabs.current.count = b.floorsUp * 4;
    // The newest pour settles in rather than popping: interpolate the frame height.
    grown.current = THREE.MathUtils.damp(grown.current, b.floorsUp / FLOORS, 14, Math.min(delta, 0.05));
    if (frame.current) {
      frame.current.scale.y = Math.max(0.0001, grown.current);
      frame.current.visible = b.facade < 1;
    }
    if (shell.current) shell.current.scale.y = Math.max(0.0001, b.facade);
    if (fins.current) fins.current.scale.y = Math.max(0.0001, b.facade);
    if (crown.current) {
      const c = THREE.MathUtils.clamp((p - 1) / (BUILD_END - 1), 0, 1);
      crown.current.scale.setScalar(Math.max(0.0001, THREE.MathUtils.smootherstep(c, 0, 1)));
    }
    if (deck.current) {
      deck.current.visible = b.frame < 1;
      deck.current.position.y = PODIUM_H + grown.current * TOWER_H + FH * 0.55;
    }
    const s = sky.current;
    const n = s.night;
    glass.emissiveIntensity = n * 1.7;
    glass.color.copy(GLASS_DAY).lerp(GLASS_SUNSET, s.warm * (1 - n) * 0.7).lerp(GLASS_NIGHT, n);
    glass.envMapIntensity = 1.5 - n * 1.2;
    bronze.emissiveIntensity = n * 0.14;
    // Red aviation obstruction lights: slow blink, only visible after dusk.
    const blink = Math.sin(state.clock.elapsedTime * 2.4 + index) > 0.2 ? 1 : 0.12;
    beacon.opacity = Math.min(1, n * 1.4) * blink;
  });

  return (
    <group position={[TOWER_X[index], 0, TOWER_Z[index]]}>
      {/* Bare concrete frame, cast floor by floor */}
      <group ref={frame} position={[0, PODIUM_H, 0]}>
        {wingOffsets.map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, TOWER_H / 2, z]} material={concrete} castShadow receiveShadow>
            <boxGeometry args={[WING * 0.9, TOWER_H, WING * 0.9]} />
          </mesh>
        ))}
      </group>

      {/* Glass curtain wall, closing a few floors behind the frame */}
      <group ref={shell} position={[0, PODIUM_H, 0]}>
        {wingOffsets.map(([x, z]) => (
          <mesh key={`${x}${z}`} position={[x, TOWER_H / 2, z]} material={glass} castShadow receiveShadow>
            <boxGeometry args={[WING, TOWER_H, WING]} />
          </mesh>
        ))}
      </group>
      {/* Core walls climb with the frame */}
      <group position={[0, PODIUM_H, 0]}>
        <CoreWall progress={progress} />
      </group>

      {/* White balcony bands, one per floor per wing */}
      <instancedMesh ref={slabs} args={[undefined, undefined, FLOORS * 4]} frustumCulled={false} castShadow receiveShadow>
        <boxGeometry args={[WING + 0.06, 0.016, WING + 0.06]} />
        <meshStandardMaterial color={C.balcony} roughness={0.5} />
      </instancedMesh>

      {/* Jump-form deck with safety screens at the working floor */}
      <group ref={deck}>
        <mesh>
          <boxGeometry args={[WING * 2 + 0.2, FH * 1.5, WING * 2 + 0.2]} />
          <meshStandardMaterial color="#d6922c" roughness={0.75} transparent opacity={0.82} />
        </mesh>
        <mesh position={[0, FH * 0.76, 0]}>
          <boxGeometry args={[WING * 2 + 0.24, 0.012, WING * 2 + 0.24]} />
          <meshStandardMaterial color="#2c2f33" roughness={0.8} />
        </mesh>
      </group>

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
        {/* Aviation obstruction lights on the crown corners */}
        {[-1, 1].map((s) => (
          <mesh key={`b${s}`} position={[s * CROWN_HX, 0.53, 0]} material={beacon}>
            <sphereGeometry args={[0.03, 8, 6]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function CoreWall({ progress }: { progress: RefObject<number> }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    // Slip-formed core walls run a floor or two ahead of the slabs.
    const h = Math.min(1, progress.current * 1.03 + 0.02);
    if (ref.current) {
      ref.current.scale.y = Math.max(0.0001, h);
      ref.current.position.y = (TOWER_H * h) / 2;
    }
  });
  return (
    <mesh ref={ref} castShadow>
      <boxGeometry args={[0.5, TOWER_H, 0.5]} />
      <meshStandardMaterial color="#d9dcdf" roughness={0.7} />
    </mesh>
  );
}

/* A luffing tower crane riding each core while the frame goes up. It slews,
   runs its trolley and lowers loads, then is dismantled once the tower tops out. */
function Crane({ index, progress, sky }: { index: 0 | 1; progress: RefObject<number>; sky: RefObject<Sky> }) {
  const root = useRef<THREE.Group>(null);
  const mast = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Group>(null);
  const trolley = useRef<THREE.Group>(null);
  const cable = useRef<THREE.Mesh>(null);
  const tip = useRef<THREE.MeshBasicMaterial>(null);
  const gone = useRef(0);
  const yellow = useMemo(() => new THREE.MeshStandardMaterial({ color: C.crane, roughness: 0.55, metalness: 0.35 }), []);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a3f45", roughness: 0.6, metalness: 0.5 }), []);
  const JIB = 2.1;

  useFrame((state, raw) => {
    const delta = Math.min(raw, 0.05);
    const t = state.clock.elapsedTime;
    const p = progress.current;
    const b = buildState(p);
    // Dismantle (shrink away) once the cladding is closing out.
    gone.current = THREE.MathUtils.damp(gone.current, p >= 1 ? 1 : 0, 2.2, delta);
    const g = root.current;
    if (!g) return;
    g.visible = gone.current < 0.985;
    const top = PODIUM_H + b.frame * TOWER_H + 0.75;
    const mastH = Math.max(0.01, top - 0.1) * (1 - gone.current);
    if (mast.current) {
      mast.current.scale.y = mastH;
      mast.current.position.y = mastH / 2;
    }
    if (head.current) {
      head.current.position.y = mastH;
      head.current.rotation.y = index * 2.2 + Math.sin(t * 0.32 + index * 1.7) * 1.3 + t * 0.05;
      head.current.scale.setScalar(Math.max(0.0001, 1 - gone.current));
    }
    const run = 0.55 + (Math.sin(t * 0.55 + index * 2) * 0.5 + 0.5) * (JIB - 0.75);
    if (trolley.current) trolley.current.position.x = run;
    const drop = 0.4 + (Math.sin(t * 0.8 + index) * 0.5 + 0.5) * Math.min(3.2, mastH * 0.55);
    if (cable.current) {
      cable.current.scale.y = drop;
      cable.current.position.y = -drop / 2;
      const hook = cable.current.parent?.children[1];
      if (hook) hook.position.y = -drop - 0.04;
    }
    if (tip.current) {
      const blink = Math.sin(t * 3 + index) > 0 ? 1 : 0.15;
      tip.current.opacity = (0.25 + sky.current.night * 0.75) * blink;
    }
  });

  return (
    <group ref={root} position={[TOWER_X[index], 0, TOWER_Z[index]]}>
      <mesh ref={mast} material={yellow} castShadow>
        <boxGeometry args={[0.085, 1, 0.085]} />
      </mesh>
      <group ref={head}>
        {/* slewing unit + operator cab */}
        <mesh position={[0, 0.05, 0]} material={steel}>
          <boxGeometry args={[0.14, 0.1, 0.14]} />
        </mesh>
        <mesh position={[0.1, 0.02, 0.07]} material={yellow}>
          <boxGeometry args={[0.07, 0.07, 0.06]} />
        </mesh>
        {/* A-frame apex */}
        <mesh position={[0, 0.28, 0]} material={yellow} castShadow>
          <boxGeometry args={[0.04, 0.46, 0.04]} />
        </mesh>
        {/* jib */}
        <mesh position={[JIB / 2, 0.12, 0]} material={yellow} castShadow>
          <boxGeometry args={[JIB, 0.06, 0.06]} />
        </mesh>
        {/* counter-jib + counterweights */}
        <mesh position={[-0.42, 0.12, 0]} material={yellow} castShadow>
          <boxGeometry args={[0.84, 0.05, 0.08]} />
        </mesh>
        <mesh position={[-0.74, 0.06, 0]} material={steel} castShadow>
          <boxGeometry args={[0.2, 0.14, 0.12]} />
        </mesh>
        {/* pendant ties */}
        <mesh position={[JIB * 0.3, 0.33, 0]} rotation-z={-Math.atan2(0.42, JIB * 0.6)} material={steel}>
          <boxGeometry args={[Math.hypot(JIB * 0.6, 0.42), 0.008, 0.008]} />
        </mesh>
        <mesh position={[-0.38, 0.33, 0]} rotation-z={Math.atan2(0.4, 0.76)} material={steel}>
          <boxGeometry args={[Math.hypot(0.76, 0.4), 0.008, 0.008]} />
        </mesh>
        <mesh position={[JIB, 0.17, 0]}>
          <sphereGeometry args={[0.025, 8, 6]} />
          <meshBasicMaterial ref={tip} color="#ff2a1a" transparent opacity={0} toneMapped={false} fog={false} />
        </mesh>
        {/* trolley, hoist rope and a load of rebar */}
        <group ref={trolley} position={[1, 0.08, 0]}>
          <mesh material={steel}>
            <boxGeometry args={[0.08, 0.03, 0.08]} />
          </mesh>
          <group>
            <mesh ref={cable} material={steel}>
              <boxGeometry args={[0.006, 1, 0.006]} />
            </mesh>
            <mesh material={steel} castShadow>
              <boxGeometry args={[0.22, 0.04, 0.06]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ site */

function Podium({ sky }: { sky: RefObject<Sky> }) {
  const louvers = useMemo(() => Array.from({ length: 34 }, (_, i) => -1.95 + i * 0.075), []);
  const club = useRef<THREE.MeshStandardMaterial>(null);
  const lawn = useMemo(() => new THREE.MeshStandardMaterial({ color: LAWN_DAY.clone(), roughness: 0.9 }), []);
  useFrame(() => {
    const n = sky.current.night;
    if (club.current) club.current.emissiveIntensity = 0.15 + n * 1.6;
    lawn.color.copy(LAWN_DAY).lerp(LAWN_NIGHT, n);
  });
  return (
    <group>
      {/* Parking podium */}
      <mesh position={[0, PODIUM_H / 2, 0]} castShadow receiveShadow>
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
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[3, 0.6, 1]} />
          <meshStandardMaterial ref={club} color="#3a2a20" roughness={0.6} emissive="#ffa25e" emissiveIntensity={0.15} />
        </mesh>
        {louvers.map((x) => (
          <mesh key={x} position={[x + 0.47, 0.32, 0.52]} castShadow>
            <boxGeometry args={[0.022, 0.56, 0.04]} />
            <meshStandardMaterial color={C.copper} roughness={0.4} metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[0, 0.62, 0]} castShadow>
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
    if (ref.current) ref.current.visible = buildState(progress.current).facade > 33 / FLOORS;
  });
  return (
    <mesh ref={ref} position={[0, y, 0]} castShadow>
      <boxGeometry args={[TOWER_X[1] - TOWER_X[0] - WING * 2 - 0.1, FH * 2, 0.5]} />
      <meshStandardMaterial color="#9fc3d8" roughness={0.08} metalness={0.8} transparent opacity={0.7} />
    </mesh>
  );
}

function Landscape({ count, sky }: { count: number; sky: RefObject<Sky> }) {
  const trees = useRef<THREE.InstancedMesh>(null);
  const ground = useRef<THREE.MeshStandardMaterial>(null);
  const foliage = useRef<THREE.MeshStandardMaterial>(null);
  const lamp = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fff3d6", emissive: new THREE.Color("#ffc27a"), emissiveIntensity: 0.2, toneMapped: false }), []);
  const base = useRef<THREE.Matrix4[]>([]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const shear = useMemo(() => new THREE.Matrix4(), []);
  useFrame((state) => {
    const n = sky.current.night;
    ground.current?.color.copy(GROUND_DAY).lerp(GROUND_NIGHT, n);
    foliage.current?.color.copy(TREE_DAY).lerp(TREE_NIGHT, n);
    lamp.emissiveIntensity = 0.2 + n * 3;
    // A light breeze: each canopy leans gently on its own phase.
    const mesh = trees.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < base.current.length; i++) {
      const lean = Math.sin(t * 1.3 + i * 0.73) * 0.05 + Math.sin(t * 0.47 + i) * 0.03;
      shear.set(1, lean, 0, 0, 0, 1, 0, 0, 0, lean * 0.5, 1, 0, 0, 0, 0, 1);
      m.copy(base.current[i]!).multiply(shear);
      mesh.setMatrixAt(i, m);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  useLayoutEffect(() => {
    const mesh = trees.current;
    if (!mesh) return;
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    const tint = new THREE.Color();
    const rand = seeded(7);
    base.current = [];
    while (base.current.length < count) {
      const a = rand() * Math.PI * 2;
      const r = 3.4 + rand() * 4.2;
      p.set(Math.cos(a) * r * 1.2, 0, Math.sin(a) * r);
      if (p.z > 2.6 && p.z < 4.0) continue; // keep the approach road clear
      const k = 0.18 + rand() * 0.2;
      s.set(k, k * (1.2 + rand() * 0.6), k);
      p.y = s.y * 0.5;
      const mm = new THREE.Matrix4().compose(p, q, s);
      mesh.setMatrixAt(base.current.length, mm);
      tint.setHSL(0.26 + rand() * 0.08, 0.35 + rand() * 0.2, 0.75 + rand() * 0.35);
      mesh.setColorAt(base.current.length, tint);
      base.current.push(mm);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count]);

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0]} receiveShadow>
        <circleGeometry args={[70, 96]} />
        <meshStandardMaterial ref={ground} color={C.ground} roughness={1} />
      </mesh>
      {/* 120 ft approach road with a centre line */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 3.3]} receiveShadow>
        <planeGeometry args={[140, 0.9]} />
        <meshStandardMaterial color="#1d242b" roughness={0.9} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 3.3]}>
        <planeGeometry args={[140, 0.018]} />
        <meshStandardMaterial color="#c9b27a" roughness={0.8} />
      </mesh>
      <instancedMesh ref={trees} args={[undefined, undefined, count]} frustumCulled={false} castShadow receiveShadow>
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

/* Cars on the 120 ft road — two lanes, varied speeds, headlights and tail
   lights that come on as the sun goes down. */
function Traffic({ count, sky }: { count: number; sky: RefObject<Sky> }) {
  const bodies = useRef<THREE.InstancedMesh>(null);
  const cabins = useRef<THREE.InstancedMesh>(null);
  const heads = useRef<THREE.InstancedMesh>(null);
  const tails = useRef<THREE.InstancedMesh>(null);
  const headMat = useRef<THREE.MeshBasicMaterial>(null);
  const tailMat = useRef<THREE.MeshBasicMaterial>(null);
  const cars = useMemo(() => {
    const rand = seeded(91);
    return Array.from({ length: count }, (_, i) => {
      const lane = i % 2;
      return { lane, x: -16 + rand() * 32, speed: (0.55 + rand() * 0.5) * (lane === 0 ? 1 : -1), len: 0.17 + rand() * 0.05 };
    });
  }, [count]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  useLayoutEffect(() => {
    const mesh = bodies.current;
    if (!mesh) return;
    const palette = ["#e9e9ea", "#1c1e22", "#8a8f96", "#7b1f24", "#20344f", "#c9c3b5", "#e9e9ea", "#3c3f44"];
    const c = new THREE.Color();
    cars.forEach((_, i) => mesh.setColorAt(i, c.set(palette[i % palette.length]!)));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [cars]);
  useFrame((_, raw) => {
    const delta = Math.min(raw, 0.05);
    const n = sky.current.night;
    if (headMat.current) headMat.current.opacity = 0.08 + n * 0.92;
    if (tailMat.current) tailMat.current.opacity = 0.15 + n * 0.85;
    cars.forEach((car, i) => {
      car.x += car.speed * delta;
      if (car.x > 16) car.x -= 32;
      if (car.x < -16) car.x += 32;
      const z = car.lane === 0 ? 3.48 : 3.12;
      const dir = Math.sign(car.speed);
      m.makeScale(car.len, 1, 1).setPosition(car.x, 0.035, z);
      bodies.current?.setMatrixAt(i, m);
      m.makeScale(car.len * 0.55, 1, 1).setPosition(car.x - dir * car.len * 0.06, 0.075, z);
      cabins.current?.setMatrixAt(i, m);
      m.makeTranslation(car.x + (dir * car.len) / 2, 0.035, z);
      heads.current?.setMatrixAt(i, m);
      m.makeTranslation(car.x - (dir * car.len) / 2, 0.04, z);
      tails.current?.setMatrixAt(i, m);
    });
    for (const r of [bodies, cabins, heads, tails]) if (r.current) r.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <instancedMesh ref={bodies} args={[undefined, undefined, count]} frustumCulled={false} castShadow>
        <boxGeometry args={[1, 0.045, 0.085]} />
        <meshStandardMaterial roughness={0.3} metalness={0.6} />
      </instancedMesh>
      <instancedMesh ref={cabins} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 0.04, 0.075]} />
        <meshStandardMaterial color="#141a22" roughness={0.15} metalness={0.8} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[0.012, 0.016, 0.07]} />
        <meshBasicMaterial ref={headMat} color="#fff4d8" transparent opacity={0} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={tails} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[0.012, 0.014, 0.07]} />
        <meshBasicMaterial ref={tailMat} color="#ff2418" transparent opacity={0} toneMapped={false} />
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
    if (progress.current < BUILD_END) {
      // Ease in like a real programme: mobilisation, then a steady floor cycle.
      const step = delta / BUILD_SECONDS;
      progress.current = reduced ? BUILD_END : Math.min(BUILD_END, progress.current + step * (progress.current < 0.06 ? 0.55 : 1));
    } else if (!built.current) {
      built.current = true;
      onBuilt();
    }
    const c = controls.current;
    if (!c) return;
    // While building, the camera tilts up with the rising floors.
    const buildY = THREE.MathUtils.lerp(GROUP_Y + PODIUM_H + 0.6, MID_Y, Math.min(1, progress.current));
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
  return <OrbitControls ref={controls} makeDefault enablePan={false} enableDamping autoRotate={!reduced && !focus} autoRotateSpeed={0.55} minDistance={3} maxDistance={24} minPolarAngle={0.35} maxPolarAngle={1.48} target={[0, MID_Y, 0]} />;
}

/* ------------------------------------------------------------------ sky, sun path, light */

function SkyDome({ sky }: { sky: RefObject<Sky> }) {
  const pal = useMemo<Palette>(() => ({ top: new THREE.Color(), horizon: new THREE.Color(), fog: new THREE.Color(), sun: new THREE.Color(), hemiSky: new THREE.Color(), hemiGround: new THREE.Color(), hemi: 1 }), []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: new THREE.Color() },
          horizon: { value: new THREE.Color() },
          sunDir: { value: new THREE.Vector3(0, 1, 0) },
          sunColor: { value: new THREE.Color() },
          halo: { value: 1 },
          warm: { value: 0 },
          moonDir: { value: MOON_DIR.clone() },
          moon: { value: 0 },
        },
        vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunColor; uniform float halo; uniform float warm; uniform vec3 moonDir; uniform float moon; varying vec3 vDir;
          void main(){
            vec3 d = normalize(vDir);
            float h = clamp(d.y, -0.2, 1.0);
            vec3 col = mix(horizon, top, pow(max(h, 0.0), 0.55));
            // Rayleigh-ish: the horizon glows hottest under the sun's azimuth at sunrise/sunset.
            vec2 hz = normalize(d.xz + 1e-5); vec2 sz = normalize(sunDir.xz + 1e-5);
            float facing = pow(max(dot(hz, sz), 0.0), 2.5);
            float band = pow(1.0 - clamp(abs(d.y + 0.02), 0.0, 1.0), 7.0);
            col = mix(col, sunColor * 1.15, band * facing * warm * 0.75);
            float g = max(dot(d, sunDir), 0.0);
            col += sunColor * (pow(g, 10.0) * 0.28 + pow(g, 90.0) * 0.55 + pow(g, 900.0) * 1.5) * halo;
            float m = max(dot(d, moonDir), 0.0);
            col += vec3(0.86, 0.9, 1.0) * (smoothstep(0.99955, 0.9997, m) * 1.4 + pow(m, 80.0) * 0.12) * moon;
            col = mix(col, horizon * 0.92, smoothstep(0.0, -0.08, d.y));
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  const { scene } = useThree();
  useFrame(() => {
    const s = sky.current;
    samplePalette(s.el, pal);
    const u = mat.uniforms;
    u["top"]!.value.copy(pal.top);
    u["horizon"]!.value.copy(pal.horizon);
    u["sunDir"]!.value.copy(s.sun);
    u["sunColor"]!.value.copy(pal.sun);
    u["halo"]!.value = THREE.MathUtils.smoothstep(s.el, -6, 2);
    u["warm"]!.value = s.warm;
    u["moon"]!.value = s.night;
    // Fog takes the horizon colour so the far ground melts into the sky.
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(pal.horizon).lerp(pal.fog, 0.35);
  });
  return (
    <mesh material={mat} renderOrder={-2} frustumCulled={false}>
      <sphereGeometry args={[60, 48, 24]} />
    </mesh>
  );
}

/* Text drawn to a canvas once and shown as a camera-facing sprite: far cheaper
   than DOM overlays, and it sorts with the 3D scene. */
function useLabel(text: string, color = "rgba(255,236,205,0.95)", px = 44) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d")!;
    const font = `600 ${px}px Manrope, system-ui, sans-serif`;
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(text).width) + px;
    c.width = w;
    c.height = Math.ceil(px * 1.6);
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,0.6)";
    ctx.shadowBlur = px * 0.25;
    ctx.fillStyle = color;
    ctx.fillText(text, w / 2, c.height / 2);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false });
    return { mat, aspect: w / c.height };
  }, [text, color, px]);
}

function Label({ text, position, height = 0.26, color }: { text: string; position: THREE.Vector3 | [number, number, number]; height?: number; color?: string }) {
  const { mat, aspect } = useLabel(text, color);
  return <sprite material={mat} position={position} scale={[height * aspect, height, 1]} renderOrder={4} />;
}

function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(255,240,210,0.85)");
    g.addColorStop(0.45, "rgba(255,190,120,0.22)");
    g.addColorStop(1, "rgba(255,160,90,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
}

/* An architect's sun-path diagram over the site: a compass ring on the ground,
   the day's dotted arc from sunrise to sunset with hour marks, and the sun
   riding it. The key light always shines from the sun's true direction. */
function SunPath({ sky, clock }: { sky: RefObject<Sky>; clock: SunClock }) {
  const diagram = useRef<THREE.Group>(null);
  const sunGroup = useRef<THREE.Group>(null);
  const glowTex = useGlowTexture();
  const discMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#fff3d6", toneMapped: false, fog: false }), []);
  const glowMat = useMemo(() => new THREE.SpriteMaterial({ map: glowTex, color: "#ffd9a0", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }), [glowTex]);
  const dotMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffd9a0", transparent: true, opacity: 0.7, toneMapped: false, fog: false, depthWrite: false }), []);
  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffe2b8", transparent: true, opacity: 0.4, toneMapped: false, fog: false, depthWrite: false, side: THREE.DoubleSide }), []);
  const { dots, hours, ticks } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let h = SUNRISE; h <= SUNSET + 0.001; h += 1 / 8) {
      const d = sunAt(h).dir;
      pts.push(new THREE.Vector3(d[0], d[1], d[2]).multiplyScalar(SUN_R));
    }
    const marks = [7, 9, 12, 15, 17].map((h) => {
      const d = sunAt(h).dir;
      return { h, pos: new THREE.Vector3(d[0], d[1], d[2]).multiplyScalar(SUN_R) };
    });
    const tk = Array.from({ length: 72 }, (_, i) => (i / 72) * Math.PI * 2);
    return { dots: pts, hours: marks, ticks: tk };
  }, []);
  const dotsRef = useRef<THREE.InstancedMesh>(null);
  const ticksRef = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const mesh = dotsRef.current;
    if (mesh) {
      dots.forEach((p, i) => mesh.setMatrixAt(i, m.makeTranslation(p.x, p.y, p.z)));
      mesh.instanceMatrix.needsUpdate = true;
    }
    const tm = ticksRef.current;
    if (tm) {
      const q = new THREE.Quaternion();
      const one = new THREE.Vector3(1, 1, 1);
      const big = new THREE.Vector3(1, 1, 2.2);
      ticks.forEach((a, i) => {
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a);
        m.compose(new THREE.Vector3(Math.sin(a) * SUN_R, 0.02, -Math.cos(a) * SUN_R), q, i % 6 === 0 ? big : one);
        tm.setMatrixAt(i, m);
      });
      tm.instanceMatrix.needsUpdate = true;
    }
  }, [dots, ticks]);
  const pal = useMemo<Palette>(() => ({ top: new THREE.Color(), horizon: new THREE.Color(), fog: new THREE.Color(), sun: new THREE.Color(), hemiSky: new THREE.Color(), hemiGround: new THREE.Color(), hemi: 1 }), []);
  useFrame(() => {
    const s = sky.current;
    if (diagram.current) diagram.current.visible = clock.showPath;
    const g = sunGroup.current;
    if (g) {
      g.position.copy(s.sun).multiplyScalar(SUN_R);
      g.visible = clock.showPath && s.el > -2;
      samplePalette(s.el, pal);
      // A low sun is deep orange and swollen by the haze; a high sun is near white.
      discMat.color.copy(pal.sun).multiplyScalar(1.4 + THREE.MathUtils.smoothstep(s.el, 0, 30) * 1.4);
      glowMat.color.copy(pal.sun);
      glowMat.opacity = 0.65 + (1 - THREE.MathUtils.smoothstep(s.el, 0, 20)) * 0.35;
      g.scale.setScalar(1 + (1 - THREE.MathUtils.smoothstep(s.el, 0, 15)) * 0.4);
    }
    const day = 1 - s.night;
    dotMat.opacity = 0.25 + day * 0.5;
    ringMat.opacity = 0.18 + day * 0.27;
  });
  return (
    <>
      <group ref={sunGroup}>
        <sprite material={glowMat} scale={[2.4, 2.4, 1]} renderOrder={3} />
        <mesh material={discMat} renderOrder={3}>
          <sphereGeometry args={[0.26, 24, 16]} />
        </mesh>
      </group>
      <group ref={diagram}>
        <instancedMesh ref={dotsRef} args={[undefined, undefined, dots.length]} material={dotMat} frustumCulled={false} renderOrder={2}>
          <sphereGeometry args={[0.035, 8, 6]} />
        </instancedMesh>
        {hours.map(({ h, pos }) => (
          <group key={h} position={pos}>
            <mesh material={dotMat} renderOrder={2}>
              <sphereGeometry args={[0.08, 10, 8]} />
            </mesh>
            <Label text={h === 12 ? "NOON" : h < 12 ? `${h} AM` : `${h - 12} PM`} position={[0, 0.38, 0]} height={0.34} />
          </group>
        ))}
        {/* Compass ring on the ground */}
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 0]} material={ringMat} renderOrder={1}>
          <ringGeometry args={[SUN_R - 0.025, SUN_R + 0.025, 128]} />
        </mesh>
        <instancedMesh ref={ticksRef} args={[undefined, undefined, ticks.length]} material={ringMat} frustumCulled={false} renderOrder={1}>
          <boxGeometry args={[0.02, 0.004, 0.16]} />
        </instancedMesh>
        {(
          [
            ["N", 0, -1],
            ["E", 1, 0],
            ["S", 0, 1],
            ["W", -1, 0],
          ] as const
        ).map(([t, x, z]) => (
          <Label key={t} text={t} position={[x * (SUN_R + 0.45), 0.2, z * (SUN_R + 0.45)]} height={0.46} color={t === "N" ? "rgba(217,184,98,1)" : "rgba(255,236,205,0.95)"} />
        ))}
        {/* Sunrise and sunset bearings */}
        {[SUNRISE, SUNSET].map((h) => {
          const d = sunAt(h).dir;
          return <Label key={h} text={h < 12 ? "SUNRISE" : "SUNSET"} position={[d[0] * (SUN_R + 0.2), 0.55, d[2] * (SUN_R + 0.2)]} height={0.3} color="rgba(255,190,120,1)" />;
        })}
      </group>
    </>
  );
}

function StarField({ sky }: { sky: RefObject<Sky> }) {
  const geo = useMemo(() => {
    const n = 1100;
    const pos = new Float32Array(n * 3);
    const rand = seeded(11);
    for (let i = 0; i < n; i++) {
      const u = rand() * Math.PI * 2;
      const v = Math.acos(rand() * 0.97); // upper hemisphere only
      pos[i * 3] = Math.sin(v) * Math.cos(u) * 55;
      pos[i * 3 + 1] = Math.cos(v) * 55 + 1;
      pos[i * 3 + 2] = Math.sin(v) * Math.sin(u) * 55;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const mat = useMemo(() => new THREE.PointsMaterial({ color: "#ffffff", size: 0.16, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, fog: false }), []);
  useFrame(() => {
    mat.opacity = THREE.MathUtils.clamp((sky.current.night - 0.45) / 0.55, 0, 1) * 0.9;
  });
  return <points geometry={geo} material={mat} renderOrder={-1} />;
}

function Lighting({ sky }: { sky: RefObject<Sky> }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const upA = useRef<THREE.SpotLight>(null);
  const upB = useRef<THREE.SpotLight>(null);
  const warm = useRef<THREE.PointLight>(null);
  const { scene } = useThree();
  const moon = useMemo(() => new THREE.Color("#9db8ff"), []);
  const pal = useMemo<Palette>(() => ({ top: new THREE.Color(), horizon: new THREE.Color(), fog: new THREE.Color(), sun: new THREE.Color(), hemiSky: new THREE.Color(), hemiGround: new THREE.Color(), hemi: 1 }), []);
  const target = useMemo(() => new THREE.Vector3(0, GROUP_Y + 2, 0), []);
  useFrame(() => {
    const s = sky.current;
    samplePalette(s.el, pal);
    const l = sun.current;
    if (l) {
      // One shadow-casting key light: the sun by day, the moon by night. The
      // hand-over happens below the horizon, where both are nearly dark.
      const useSun = s.el > -3;
      const dir = useSun ? s.sun : MOON_DIR;
      const dirY = Math.max(dir.y, 0.06); // keep shadows from stretching to infinity at the horizon
      l.position.set(dir.x * 20, dirY * 20, dir.z * 20).add(target);
      l.target.position.copy(target);
      l.target.updateMatrixWorld();
      if (useSun) {
        l.intensity = s.sunLight * (2.4 + THREE.MathUtils.smoothstep(s.el, 5, 50) * 1.4);
        l.color.copy(pal.sun);
      } else {
        l.intensity = s.night * 0.5;
        l.color.copy(moon);
      }
    }
    if (hemi.current) {
      hemi.current.intensity = pal.hemi;
      hemi.current.color.copy(pal.hemiSky);
      hemi.current.groundColor.copy(pal.hemiGround);
    }
    // Architectural uplights wash the towers after dark.
    const n = s.night;
    if (upA.current) {
      upA.current.intensity = n * 70;
      upA.current.target.updateMatrixWorld();
    }
    if (upB.current) {
      upB.current.intensity = n * 70;
      upB.current.target.updateMatrixWorld();
    }
    if (warm.current) warm.current.intensity = n * 14;
    scene.environmentIntensity = THREE.MathUtils.lerp(1, 0.12, n);
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#cfe3ff", "#3d4a35", 1.3]} />
      <directionalLight
        ref={sun}
        position={[10, 11, 10]}
        intensity={3.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-camera-near={1}
        shadow-camera-far={48}
      />
      <spotLight ref={upA} position={[TOWER_X[0], GROUP_Y + 0.7, 2.4]} angle={0.32} penumbra={0.8} distance={16} decay={1.4} color="#ffcf94" intensity={0} target-position={[TOWER_X[0], GROUP_Y + 5, 0]} />
      <spotLight ref={upB} position={[TOWER_X[1], GROUP_Y + 0.7, 2.4]} angle={0.32} penumbra={0.8} distance={16} decay={1.4} color="#ffcf94" intensity={0} target-position={[TOWER_X[1], GROUP_Y + 5, 0]} />
      <pointLight ref={warm} position={[-0.7, GROUP_Y + 1.2, 3.2]} color="#ffb877" distance={7} intensity={0} />
    </>
  );
}

/* Advances the study clock and derives the frame's lighting state. While the
   clock plays it runs on its own; when the user scrubs, the sun glides to the
   chosen time along the shortest way round the dial. */
function SunDriver({ clock, sky }: { clock: SunClock; sky: RefObject<Sky> }) {
  const lastReport = useRef(0);
  const lastHour = useRef(-1);
  useFrame((state, raw) => {
    const dt = Math.min(raw, 0.05);
    if (clock.playing) {
      clock.hour = (clock.hour + clockRate(clock.hour) * dt) % 24;
      clock.target = clock.hour;
    } else {
      const diff = ((clock.target - clock.hour + 36) % 24) - 12;
      clock.hour = Math.abs(diff) < 0.002 ? clock.target : (clock.hour + diff * (1 - Math.exp(-5 * dt)) + 24) % 24;
    }
    const sn = sunAt(clock.hour);
    const s = sky.current;
    s.hour = clock.hour;
    s.el = sn.elevation;
    s.sun.set(sn.dir[0], sn.dir[1], sn.dir[2]);
    s.night = 1 - THREE.MathUtils.smoothstep(sn.elevation, -9, 3);
    s.sunLight = THREE.MathUtils.smoothstep(sn.elevation, -1.5, 9);
    s.warm = THREE.MathUtils.smoothstep(sn.elevation, -10, -1) * (1 - THREE.MathUtils.smoothstep(sn.elevation, 6, 20));
    const now = state.clock.elapsedTime;
    if (now - lastReport.current > 0.1 && Math.abs(clock.hour - lastHour.current) > 0.004) {
      lastReport.current = now;
      lastHour.current = clock.hour;
      notifySunClock(clock);
    }
  });
  return null;
}

/* Cinematic grade: selective bloom that swells after dark (lit windows, lamps,
   the sun disc), a soft vignette and a whisper of film grain. */
function Grade({ sky, small }: { sky: RefObject<Sky>; small: boolean }) {
  const bloom = useRef<BloomEffect>(null);
  useFrame(() => {
    const s = sky.current;
    if (bloom.current) bloom.current.intensity = 0.55 + s.night * 1.25 + s.warm * 0.5;
  });
  return (
    <EffectComposer multisampling={small ? 0 : 4}>
      <Bloom ref={bloom} mipmapBlur luminanceThreshold={0.82} luminanceSmoothing={0.18} intensity={0.8} radius={0.78} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.28} darkness={0.62} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.16} />
    </EffectComposer>
  );
}

/* Golden motes drifting through the air — dust in the sun, fireflies at night. */
function Motes({ small }: { small: boolean }) {
  return (
    <>
      <Glow count={small ? 40 : 110} scale={[12, 7, 9]} position={[0, 3.2, 0]} size={2.4} speed={0.22} opacity={0.55} color="#ffd9a0" />
      <Glow count={small ? 18 : 46} scale={[9, 1.4, 7]} position={[0, 0.7, 0]} size={3.6} speed={0.35} opacity={0.7} color="#ffbe6e" />
    </>
  );
}

export type MarvelTowersProps = { floor: number; tower: 0 | 1; focus: boolean; clock: SunClock; zoomNonce?: number; paused?: boolean; onBuilt?: () => void; onPickFloor?: (tower: 0 | 1, floor: number) => void };

export function MarvelTowers({ floor, tower, focus, clock, zoomNonce = 0, paused = false, onBuilt, onPickFloor }: MarvelTowersProps) {
  const [built, setBuilt] = useState(false);
  const [active, setActive] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [small, setSmall] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const sky = useRef<Sky>({ hour: clock.hour, el: 0, sun: new THREE.Vector3(0, 1, 0), night: 0, warm: 0, sunLight: 1 });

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
      <Canvas
        frameloop={active && !paused ? "always" : "never"}
        shadows
        dpr={[1, small ? 1.25 : 1.75]}
        camera={{ position: [8.6, 1.8, 11.2], fov: 40, far: 140 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <fog attach="fog" args={["#d8e6f2", 24, 62]} />
        <SunDriver clock={clock} sky={sky} />
        <group position={[0, GROUP_Y, 0]}>
          <SkyDome sky={sky} />
          <StarField sky={sky} />
        </group>
        <Lighting sky={sky} />
        <Environment resolution={128}>
          {/* Reflection environment: bright sky dome above, warm horizon, cool side fill */}
          <Lightformer form="rect" intensity={1.6} color="#bcd6ff" position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={[30, 30, 1]} />
          <Lightformer intensity={2.2} color="#fff1dc" position={[8, 6, 8]} scale={[10, 5, 1]} />
          <Lightformer intensity={1.2} color="#9cc0ea" position={[-9, 3, -2]} rotation-y={Math.PI / 2} scale={[12, 4, 1]} />
          <Lightformer intensity={0.8} color="#e3c9a3" position={[0, -1, -10]} scale={[20, 3, 1]} />
        </Environment>
        <Suspense fallback={null}>
          <group position={[0, GROUP_Y, 0]}>
            <Landscape count={small ? 60 : 130} sky={sky} />
            <Traffic count={small ? 10 : 18} sky={sky} />
            <Podium sky={sky} />
            <Tower index={0} progress={progress} sky={sky} />
            <Tower index={1} progress={progress} sky={sky} />
            <Crane index={0} progress={progress} sky={sky} />
            <Crane index={1} progress={progress} sky={sky} />
            <SkyBridge progress={progress} />
            <SunPath sky={sky} clock={clock} />
            {focus ? <FloorMarker tower={tower} floor={floor} /> : null}
            <FloorPicker enabled={built && Boolean(onPickFloor)} onPick={(t, f) => onPickFloor?.(t, f)} />
            <Motes small={small} />
            <ContactShadows position={[0, 0.01, 0]} opacity={0.45} scale={16} blur={2.4} far={8} resolution={256} color="#02060c" />
          </group>
          <Rig
            floor={floor}
            tower={tower}
            focus={focus}
            zoomNonce={zoomNonce}
            progress={progress}
            onBuilt={() => {
              setBuilt(true);
              onBuilt?.();
            }}
            reduced={reduced}
          />
        </Suspense>
        <Grade sky={sky} small={small} />
      </Canvas>
    </div>
  );
}
