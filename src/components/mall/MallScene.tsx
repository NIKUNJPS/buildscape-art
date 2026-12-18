"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, OrbitControls } from "@react-three/drei";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode, type BloomEffect } from "postprocessing";
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { Motes as Glow } from "@/components/three/Motes";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

/* Procedural concept of a destination shopping mall: two retail wings either
   side of a glass-domed grand atrium, a flagship anchor store, a multiplex and
   a rooftop dining terrace, an animated LED media façade, an event plaza with a
   fountain, palm-lined promenades, shoppers on foot and traffic on the ring
   road. Day, golden hour and night are blended continuously; after dark the
   storefronts, signage and searchlights come alive. */

export type MallMode = "day" | "dusk" | "night";
export type MallSpotId = "atrium" | "dining" | "cinema" | "anchor" | "plaza" | "parking";

export const MALL_SPOTS: Array<{ id: MallSpotId; label: string; pin: [number, number, number]; cam: [number, number, number]; target: [number, number, number] }> = [
  { id: "atrium", label: "Grand Atrium", pin: [0, 6.3, 1.2], cam: [7.5, 3.4, 15.5], target: [0, 2.6, 1.2] },
  { id: "anchor", label: "Flagship Anchor", pin: [11.25, 5.6, 0], cam: [19, 5, 11], target: [11, 2.6, 0] },
  { id: "dining", label: "Rooftop Dining", pin: [-5.6, 4.7, 0], cam: [-13, 8.5, 8], target: [-5.6, 3.6, 0] },
  { id: "cinema", label: "Multiplex", pin: [5.6, 5.6, -0.8], cam: [13, 9, 6], target: [5.6, 4, -0.8] },
  { id: "plaza", label: "Event Plaza", pin: [0, 2.2, 8.2], cam: [6, 3.2, 17.5], target: [0, 1, 7.5] },
  { id: "parking", label: "Parking & Drop-off", pin: [-14, 1.2, 9], cam: [-24, 9, 21], target: [-13, 0, 8] },
];

type Env = { n: number; w: number; t: number };

const LEVEL = 1.2;
const WING_H = LEVEL * 3;
const WING_D = 7;
const ATRIUM_R = 2.4;
const ATRIUM_Z = 1.2;
const ATRIUM_H = 5;
const ROAD = { x: 18, z0: -12, z1: 16 };

const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ------------------------------------------------------------------ palette */

const PAL = {
  top: [new THREE.Color("#3f86dc"), new THREE.Color("#2f3a72"), new THREE.Color("#03070f")],
  horizon: [new THREE.Color("#d5e6f2"), new THREE.Color("#ff9e62"), new THREE.Color("#132038")],
  sun: [new THREE.Color("#fff4e2"), new THREE.Color("#ff9a52"), new THREE.Color("#8fa8ff")],
  hemiSky: [new THREE.Color("#cfe3ff"), new THREE.Color("#ffc28c"), new THREE.Color("#25345a")],
  hemiGround: [new THREE.Color("#7a6a55"), new THREE.Color("#5a3a2a"), new THREE.Color("#07090f")],
};
function mix3(arr: THREE.Color[], env: Env, out: THREE.Color) {
  return out.copy(arr[0]!).lerp(arr[1]!, env.w).lerp(arr[2]!, env.n);
}
const glowOf = (e: Env) => THREE.MathUtils.clamp(e.n + e.w * 0.55, 0, 1);

/* ------------------------------------------------------------------ textures */

function useCanvasTexture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, w: number, h: number, repeat?: [number, number]) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    if (repeat) {
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat[0], repeat[1]);
    }
    return tex;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

const SHOP_TONES = ["#ffd9a0", "#ffe9cc", "#ffc88a", "#f7f1e6", "#ffb877", "#cfe6ff", "#ffd0b0", "#fff2d8"];

function useStorefronts(seed: number) {
  return useCanvasTexture(
    (ctx, w, h) => {
      const r = seeded(seed);
      ctx.fillStyle = "#120d0a";
      ctx.fillRect(0, 0, w, h);
      const bays = 9;
      const bw = w / bays;
      for (let i = 0; i < bays; i++) {
        const x = i * bw;
        const g = ctx.createLinearGradient(0, 0, 0, h);
        const tone = SHOP_TONES[Math.floor(r() * SHOP_TONES.length)]!;
        g.addColorStop(0, tone);
        g.addColorStop(1, "#5a3a22");
        ctx.fillStyle = g;
        ctx.globalAlpha = 0.65 + r() * 0.35;
        ctx.fillRect(x + 6, h * 0.28, bw - 12, h * 0.68);
        ctx.globalAlpha = 1;
        // shop sign fascia
        ctx.fillStyle = r() < 0.5 ? "#fff6e4" : "#ffcf8a";
        ctx.fillRect(x + bw * 0.22, h * 0.08, bw * 0.56, h * 0.1);
        // mannequins / displays
        ctx.fillStyle = "rgba(40,24,14,.55)";
        for (let k = 0; k < 3; k++) ctx.fillRect(x + 14 + k * (bw - 28) / 3, h * 0.55 + r() * 8, 6, h * 0.36);
        ctx.fillStyle = "#1b1410";
        ctx.fillRect(x, 0, 6, h);
      }
    },
    1024,
    128,
  );
}

function useRibbonGlass() {
  return useCanvasTexture(
    (ctx, w, h) => {
      const r = seeded(41);
      ctx.fillStyle = "#0b0a0a";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 48; i++) {
        const lit = r() < 0.7;
        ctx.fillStyle = lit ? SHOP_TONES[Math.floor(r() * SHOP_TONES.length)]! : "#2a2420";
        ctx.globalAlpha = lit ? 0.5 + r() * 0.5 : 1;
        ctx.fillRect(i * (w / 48) + 2, 6, w / 48 - 4, h - 12);
      }
      ctx.globalAlpha = 1;
    },
    1024,
    64,
  );
}

function useSign(text: string, color = "#fff1d6", font = "600 92px Georgia, 'Times New Roman', serif", w = 1024, h = 160) {
  return useCanvasTexture(
    (ctx) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = color;
      ctx.shadowBlur = 18;
      ctx.fillStyle = color;
      ctx.fillText(text, w / 2, h / 2 + 4);
    },
    w,
    h,
  );
}

/* ------------------------------------------------------------------ sky */

function SkyBackdrop({ env }: { env: RefObject<Env> }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: new THREE.Color() }, horizon: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0.5, 0.5, 0) }, sunCol: { value: new THREE.Color() }, sunAmt: { value: 1 } },
        vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunCol; uniform float sunAmt; varying vec3 vDir;
          void main(){ float h = clamp(vDir.y, -0.2, 1.0); vec3 c = mix(horizon, top, pow(max(h,0.0), 0.55));
            float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
            c += sunCol * (pow(s, 900.0) * 6.0 + pow(s, 12.0) * 0.35) * sunAmt;
            gl_FragColor = vec4(c, 1.0); }`,
      }),
    [],
  );
  const { scene } = useThree();
  const fogC = useMemo(() => new THREE.Color(), []);
  useFrame(() => {
    const e = env.current;
    mix3(PAL.top, e, mat.uniforms["top"]!.value);
    mix3(PAL.horizon, e, mat.uniforms["horizon"]!.value);
    mix3(PAL.sun, e, mat.uniforms["sunCol"]!.value);
    mat.uniforms["sunAmt"]!.value = 1 - e.n;
    (mat.uniforms["sunDir"]!.value as THREE.Vector3).copy(sunDirOf(e));
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(mix3(PAL.horizon, e, fogC));
  });
  return (
    <mesh material={mat} scale={150}>
      <sphereGeometry args={[1, 32, 16]} />
    </mesh>
  );
}

const SUN_DAY = new THREE.Vector3(0.45, 0.8, 0.4).normalize();
const SUN_DUSK = new THREE.Vector3(0.85, 0.12, -0.5).normalize();
const MOON = new THREE.Vector3(-0.5, 0.7, 0.3).normalize();
const _sd = new THREE.Vector3();
function sunDirOf(e: Env) {
  return _sd.copy(SUN_DAY).lerp(SUN_DUSK, e.w).lerp(MOON, e.n).normalize();
}

function Stars({ env }: { env: RefObject<Env> }) {
  const geo = useMemo(() => {
    const r = seeded(7);
    const pts: number[] = [];
    for (let i = 0; i < 900; i++) {
      const th = r() * Math.PI * 2;
      const y = 0.08 + r() * 0.92;
      const rad = Math.sqrt(1 - y * y);
      pts.push(Math.cos(th) * rad * 140, y * 140, Math.sin(th) * rad * 140);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  const mat = useMemo(() => new THREE.PointsMaterial({ color: "#dfe8ff", size: 0.45, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, fog: false }), []);
  useFrame(() => {
    mat.opacity = Math.max(0, env.current.n - 0.25) * 1.2;
  });
  return <points geometry={geo} material={mat} />;
}

/* ------------------------------------------------------------------ ground */

function Ground({ env }: { env: RefObject<Env> }) {
  const paving = useCanvasTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#cdbfa9";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(90,70,50,.35)";
      ctx.lineWidth = 2;
      for (let i = 0; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo((i * w) / 8, 0);
        ctx.lineTo((i * w) / 8, h);
        ctx.moveTo(0, (i * h) / 8);
        ctx.lineTo(w, (i * h) / 8);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(140,100,60,.55)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w * 0.42, 0, Math.PI * 2);
      ctx.stroke();
    },
    256,
    256,
    [6, 3],
  );
  const parking = useCanvasTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#2b2c2f";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#e9e4d6";
      ctx.lineWidth = 3;
      for (let row = 0; row < 4; row++) {
        const y = (row + 0.5) * (h / 4);
        for (let i = 0; i <= 12; i++) {
          const x = (i * w) / 12;
          ctx.beginPath();
          ctx.moveTo(x, y - h / 10);
          ctx.lineTo(x, y + h / 10);
          ctx.stroke();
        }
      }
    },
    512,
    512,
  );
  const road = useCanvasTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#26272a";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#e8d9a8";
      for (let i = 0; i < 8; i++) ctx.fillRect(w / 2 - 2, i * (h / 8), 4, h / 16);
    },
    64,
    256,
  );
  const grass = useRef<THREE.MeshStandardMaterial>(null);
  const day = useMemo(() => new THREE.Color("#5e7d4a"), []);
  const night = useMemo(() => new THREE.Color("#0c1510"), []);
  useFrame(() => {
    if (grass.current) grass.current.color.copy(day).lerp(night, env.current.n * 0.8);
  });
  const longRoad = useMemo(() => {
    const t = road.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 9);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 });
  }, [road]);
  const crossRoad = useMemo(() => {
    const t = road.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 12);
    t.rotation = Math.PI / 2;
    t.center.set(0.5, 0.5);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 });
  }, [road]);
  const zMid = (ROAD.z0 + ROAD.z1) / 2;
  const zLen = ROAD.z1 - ROAD.z0;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[320, 320]} />
        <meshStandardMaterial ref={grass} color="#5e7d4a" roughness={1} />
      </mesh>
      {/* site pad */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 2]} receiveShadow>
        <planeGeometry args={[34, 25]} />
        <meshStandardMaterial color="#8d8578" roughness={0.95} />
      </mesh>
      {/* plaza */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 8]} receiveShadow>
        <planeGeometry args={[21, 9]} />
        <meshStandardMaterial map={paving} roughness={0.7} metalness={0.05} />
      </mesh>
      {/* parking lots */}
      {[-14, 14].map((x) => (
        <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.012, 9]} receiveShadow>
          <planeGeometry args={[6.4, 10]} />
          <meshStandardMaterial map={parking} roughness={0.9} />
        </mesh>
      ))}
      {/* ring road */}
      {[-ROAD.x, ROAD.x].map((x) => (
        <mesh key={x} rotation-x={-Math.PI / 2} position={[x, 0.015, zMid]} receiveShadow material={longRoad}>
          <planeGeometry args={[1.8, zLen + 1.8]} />
        </mesh>
      ))}
      {[ROAD.z0, ROAD.z1].map((z) => (
        <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0.016, z]} receiveShadow material={crossRoad}>
          <planeGeometry args={[ROAD.x * 2 + 1.8, 1.8]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ building */

const LED_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const LED_FRAG = `uniform float time; uniform float glow; uniform float aspect; varying vec2 vUv;
  void main(){
    vec2 uv = vUv; uv.x *= aspect;
    float w1 = sin(uv.x * 2.2 - time * 0.9 + sin(uv.y * 5.0 + time * 0.7) * 1.6);
    float w2 = sin(uv.x * 4.7 + time * 1.4 + uv.y * 3.0);
    float band = smoothstep(0.2, 1.0, w1 * 0.5 + 0.5);
    vec3 caramel = vec3(0.77, 0.42, 0.18);
    vec3 gold = vec3(1.0, 0.78, 0.42);
    vec3 cream = vec3(1.0, 0.95, 0.86);
    vec3 teal = vec3(0.18, 0.62, 0.78);
    vec3 c = mix(caramel, gold, band);
    c = mix(c, cream, smoothstep(0.75, 1.0, w2 * 0.5 + 0.5) * 0.6);
    c = mix(c, teal, smoothstep(0.85, 1.0, sin(uv.x * 0.9 + time * 0.35)) * 0.55);
    float sweep = smoothstep(0.03, 0.0, abs(fract(uv.x * 0.18 - time * 0.12) - 0.5));
    c += sweep * 0.8;
    vec2 px = fract(vec2(vUv.x * 180.0 * aspect / 8.0, vUv.y * 22.0));
    float dot = smoothstep(0.5, 0.25, length(px - 0.5));
    gl_FragColor = vec4(c * (0.35 + dot * 0.75) * (0.45 + glow * 2.4), 1.0);
  }`;

function LedBand({ width, height, position, env }: { width: number; height: number; position: [number, number, number]; env: RefObject<Env> }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({ uniforms: { time: { value: 0 }, glow: { value: 0 }, aspect: { value: width / height } }, vertexShader: LED_VERT, fragmentShader: LED_FRAG, toneMapped: false }), [width, height]);
  useFrame((s) => {
    mat.uniforms["time"]!.value = s.clock.elapsedTime;
    mat.uniforms["glow"]!.value = glowOf(env.current);
  });
  return (
    <mesh position={position} material={mat}>
      <planeGeometry args={[width, height]} />
    </mesh>
  );
}

function Wing({ x0, x1, seed, env, mats }: { x0: number; x1: number; seed: number; env: RefObject<Env>; mats: BuildingMats }) {
  const w = x1 - x0;
  const cx = (x0 + x1) / 2;
  const shops = useStorefronts(seed);
  const shopMat = useMemo(() => new THREE.MeshStandardMaterial({ map: shops, emissiveMap: shops, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.25, roughness: 0.15, metalness: 0.4 }), [shops]);
  const ribbon = mats.ribbon;
  useFrame(() => {
    shopMat.emissiveIntensity = 0.25 + glowOf(env.current) * 1.9;
  });
  const fz = WING_D / 2;
  return (
    <group>
      <mesh position={[cx, WING_H / 2, 0]} castShadow receiveShadow material={mats.stone}>
        <boxGeometry args={[w, WING_H, WING_D]} />
      </mesh>
      {/* slab edges */}
      {[LEVEL, LEVEL * 2, WING_H].map((y) => (
        <mesh key={y} position={[cx, y, fz + 0.06]} castShadow material={mats.bronze}>
          <boxGeometry args={[w + 0.1, 0.08, 0.16]} />
        </mesh>
      ))}
      {/* L1 storefronts */}
      <mesh position={[cx, LEVEL * 0.48, fz + 0.012]} material={shopMat}>
        <planeGeometry args={[w - 0.2, LEVEL * 0.9]} />
      </mesh>
      {/* L2 ribbon glazing */}
      <mesh position={[cx, LEVEL * 1.5, fz + 0.012]} material={ribbon}>
        <planeGeometry args={[w - 0.2, LEVEL * 0.72]} />
      </mesh>
      {/* L3 LED media façade */}
      <LedBand width={w - 0.2} height={LEVEL * 0.86} position={[cx, LEVEL * 2.5, fz + 0.012]} env={env} />
      {/* vertical fins framing the façade */}
      {Array.from({ length: Math.floor(w / 1.1) + 1 }, (_, i) => x0 + 0.1 + (i * (w - 0.2)) / Math.floor(w / 1.1)).map((x) => (
        <mesh key={x} position={[x, LEVEL * 1.95, fz + 0.1]} castShadow material={mats.bronze}>
          <boxGeometry args={[0.05, LEVEL * 1.9, 0.2]} />
        </mesh>
      ))}
      {/* parapet */}
      <mesh position={[cx, WING_H + 0.14, 0]} castShadow material={mats.stoneDark}>
        <boxGeometry args={[w + 0.06, 0.28, WING_D + 0.06]} />
      </mesh>
      <mesh position={[cx, WING_H + 0.15, 0]} material={mats.roof}>
        <boxGeometry args={[w - 0.3, 0.29, WING_D - 0.3]} />
      </mesh>
    </group>
  );
}

type BuildingMats = { stone: THREE.Material; stoneDark: THREE.Material; bronze: THREE.MeshStandardMaterial; roof: THREE.Material; glass: THREE.MeshStandardMaterial; ribbon: THREE.MeshStandardMaterial };

function useBuildingMats(env: RefObject<Env>): BuildingMats {
  const ribbonTex = useRibbonGlass();
  const mats = useMemo<BuildingMats>(
    () => ({
      stone: new THREE.MeshStandardMaterial({ color: "#e3d6c2", roughness: 0.75 }),
      stoneDark: new THREE.MeshStandardMaterial({ color: "#8a7765", roughness: 0.7 }),
      bronze: new THREE.MeshStandardMaterial({ color: "#a87447", roughness: 0.35, metalness: 0.75, emissive: new THREE.Color("#ff9a55"), emissiveIntensity: 0 }),
      roof: new THREE.MeshStandardMaterial({ color: "#5d5a55", roughness: 0.95 }),
      glass: new THREE.MeshStandardMaterial({ color: "#a9c9dc", roughness: 0.14, metalness: 0.9, transparent: true, opacity: 0.42, envMapIntensity: 1.6, depthWrite: false }),
      ribbon: new THREE.MeshStandardMaterial({ color: "#7d97a8", map: ribbonTex, emissiveMap: ribbonTex, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0, roughness: 0.16, metalness: 0.8 }),
    }),
    [ribbonTex],
  );
  useFrame(() => {
    const g = glowOf(env.current);
    mats.ribbon.emissiveIntensity = g * 1.4;
    mats.bronze.emissiveIntensity = g * 0.12;
  });
  return mats;
}

function Atrium({ env, mats }: { env: RefObject<Env>; mats: BuildingMats }) {
  const interior = useCanvasTexture(
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, "#ffd9a0");
      g.addColorStop(0.5, "#ffb877");
      g.addColorStop(1, "#7a4a2a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(30,18,10,.85)";
      for (let i = 1; i < 4; i++) ctx.fillRect(0, h - (i * h) / 4.2 - 6, w, 10);
      const r = seeded(3);
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = `rgba(255,${200 + Math.floor(r() * 50)},${140 + Math.floor(r() * 60)},.9)`;
        ctx.fillRect(r() * w, r() * h, 6, 22);
      }
    },
    512,
    256,
  );
  const inner = useMemo(() => new THREE.MeshStandardMaterial({ map: interior, emissiveMap: interior, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.35, side: THREE.BackSide, roughness: 0.6 }), [interior]);
  const ring = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fff1d6", emissive: new THREE.Color("#ffcf8f"), emissiveIntensity: 0.4, toneMapped: false }), []);
  const ringRef = useRef<THREE.Group>(null);
  useFrame((s) => {
    const g = glowOf(env.current);
    inner.emissiveIntensity = 0.35 + g * 1.7;
    ring.emissiveIntensity = 0.4 + g * 4;
    if (ringRef.current) ringRef.current.rotation.y = s.clock.elapsedTime * 0.15;
  });
  const ribs = useMemo(() => Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2), []);
  return (
    <group position={[0, 0, ATRIUM_Z]}>
      <mesh position={[0, ATRIUM_H / 2, 0]} material={inner}>
        <cylinderGeometry args={[ATRIUM_R - 0.25, ATRIUM_R - 0.25, ATRIUM_H, 48, 1, true]} />
      </mesh>
      {/* floor plates seen through the glass */}
      {[LEVEL, LEVEL * 2, LEVEL * 3].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={mats.stoneDark}>
          <cylinderGeometry args={[ATRIUM_R - 0.3, ATRIUM_R - 0.3, 0.08, 40, 1, false, 0, Math.PI * 2]} />
        </mesh>
      ))}
      {/* suspended light sculpture */}
      <group ref={ringRef} position={[0, LEVEL * 3.6, 0]}>
        {[0.6, 1.0, 1.4].map((r, i) => (
          <mesh key={r} position={[0, -i * 0.28, 0]} rotation-x={Math.PI / 2} material={ring}>
            <torusGeometry args={[r, 0.025, 8, 64]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, ATRIUM_H / 2, 0]} material={mats.glass}>
        <cylinderGeometry args={[ATRIUM_R, ATRIUM_R, ATRIUM_H, 56, 1, true]} />
      </mesh>
      {ribs.map((a) => (
        <mesh key={a} position={[Math.cos(a) * ATRIUM_R, ATRIUM_H / 2, Math.sin(a) * ATRIUM_R]} rotation-y={-a} castShadow material={mats.bronze}>
          <boxGeometry args={[0.05, ATRIUM_H, 0.05]} />
        </mesh>
      ))}
      {[LEVEL, LEVEL * 2, LEVEL * 3, ATRIUM_H].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation-x={Math.PI / 2} material={mats.bronze}>
          <torusGeometry args={[ATRIUM_R, 0.04, 6, 64]} />
        </mesh>
      ))}
      {/* dome */}
      <group position={[0, ATRIUM_H, 0]} scale={[1, 0.55, 1]}>
        <mesh material={mats.glass}>
          <sphereGeometry args={[ATRIUM_R, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {ribs.filter((_, i) => i % 2 === 0).map((a) => (
          <mesh key={a} rotation-y={a} material={mats.bronze}>
            <torusGeometry args={[ATRIUM_R, 0.035, 6, 32, Math.PI]} />
          </mesh>
        ))}
      </group>
      {/* lantern */}
      <mesh position={[0, ATRIUM_H + ATRIUM_R * 0.55, 0]} material={ring}>
        <cylinderGeometry args={[0.28, 0.32, 0.3, 24]} />
      </mesh>
    </group>
  );
}

function Canopy({ env, mats }: { env: RefObject<Env>; mats: BuildingMats }) {
  const lamp = useMemo(() => new THREE.MeshStandardMaterial({ color: "#fff4dc", emissive: new THREE.Color("#ffd49a"), emissiveIntensity: 0.3, toneMapped: false }), []);
  useFrame(() => {
    lamp.emissiveIntensity = 0.3 + glowOf(env.current) * 5;
  });
  const lights = useMemo(() => {
    const out: Array<[number, number]> = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) out.push([-3 + i * 0.75, 4.15 + j * 0.6]);
    return out;
  }, []);
  return (
    <group>
      <mesh position={[0, 1.55, 4.75]} castShadow receiveShadow material={mats.stoneDark}>
        <boxGeometry args={[7, 0.12, 2.2]} />
      </mesh>
      <mesh position={[0, 1.62, 4.75]} material={mats.bronze}>
        <boxGeometry args={[7.04, 0.04, 2.24]} />
      </mesh>
      {lights.map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 1.485, z]} material={lamp}>
          <cylinderGeometry args={[0.06, 0.06, 0.02, 12]} />
        </mesh>
      ))}
      {[-3.3, 3.3].map((x) => (
        <mesh key={x} position={[x, 0.78, 5.7]} castShadow material={mats.bronze}>
          <cylinderGeometry args={[0.07, 0.07, 1.56, 12]} />
        </mesh>
      ))}
    </group>
  );
}

function Sign({ text, position, width, env, color, font, rotationY = 0 }: { text: string; position: [number, number, number]; width: number; env: RefObject<Env>; color?: string; font?: string; rotationY?: number }) {
  const tex = useSign(text, color, font);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }), [tex]);
  useFrame(() => {
    const g = glowOf(env.current);
    mat.color.setScalar(0.9 + g * 1.3);
  });
  return (
    <mesh position={position} rotation-y={rotationY} material={mat}>
      <planeGeometry args={[width, width * (160 / 1024)]} />
    </mesh>
  );
}

function Anchor({ env, mats }: { env: RefObject<Env>; mats: BuildingMats }) {
  const fins = useMemo(() => Array.from({ length: 16 }, (_, i) => 9.25 + i * 0.26), []);
  const glow = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a2a20", emissive: new THREE.Color("#ffb877"), emissiveIntensity: 0.2, roughness: 0.4 }), []);
  useFrame(() => {
    glow.emissiveIntensity = 0.2 + glowOf(env.current) * 2.2;
  });
  return (
    <group>
      <mesh position={[11.25, 2.4, -0.2]} castShadow receiveShadow material={mats.stoneDark}>
        <boxGeometry args={[4.5, 4.8, 6.6]} />
      </mesh>
      <mesh position={[11.25, 2.2, 3.14]} material={glow}>
        <planeGeometry args={[4.2, 4.2]} />
      </mesh>
      {fins.map((x) => (
        <mesh key={x} position={[x, 2.25, 3.25]} castShadow material={mats.bronze}>
          <boxGeometry args={[0.06, 4.4, 0.24]} />
        </mesh>
      ))}
      <mesh position={[11.25, 4.86, -0.2]} castShadow material={mats.bronze}>
        <boxGeometry args={[4.7, 0.14, 6.8]} />
      </mesh>
    </group>
  );
}

function Cinema({ env, mats }: { env: RefObject<Env>; mats: BuildingMats }) {
  const marquee = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1a0f0a", emissive: new THREE.Color("#ff7a3a"), emissiveIntensity: 0.4, toneMapped: false }), []);
  useFrame((s) => {
    const g = glowOf(env.current);
    marquee.emissiveIntensity = (0.4 + g * 3.2) * (0.85 + Math.sin(s.clock.elapsedTime * 3) * 0.15);
  });
  return (
    <group position={[5.6, WING_H, -0.8]}>
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow material={mats.stoneDark}>
        <boxGeometry args={[4.4, 1.5, 4.2]} />
      </mesh>
      <mesh position={[0, 0.75, 2.11]} material={marquee}>
        <planeGeometry args={[4.2, 0.08]} />
      </mesh>
      <mesh position={[0, 1.42, 2.11]} material={marquee}>
        <planeGeometry args={[4.2, 0.05]} />
      </mesh>
      <Sign text="C I N E M A" position={[0, 1.08, 2.12]} width={2.8} env={env} color="#ffd9a8" font="700 86px 'Helvetica Neue', Arial, sans-serif" />
    </group>
  );
}

function RoofDining({ env }: { env: RefObject<Env> }) {
  const r = useMemo(() => seeded(11), []);
  const umbrellas = useMemo(() => Array.from({ length: 12 }, (_, i) => [-8.2 + (i % 4) * 1.6 + r() * 0.2, -1.8 + Math.floor(i / 4) * 1.6 + r() * 0.2] as [number, number]), [r]);
  const bulbs = useRef<THREE.InstancedMesh>(null);
  const bulbMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffd9a0", toneMapped: false }), []);
  const strings = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s < 4; s++) {
      const z = -2.6 + s * 1.6;
      for (let i = 0; i <= 22; i++) {
        const t = i / 22;
        pts.push(new THREE.Vector3(-8.7 + t * 6.2, WING_H + 1.25 - Math.sin(t * Math.PI) * 0.35, z));
      }
    }
    return pts;
  }, []);
  useEffect(() => {
    const m = new THREE.Matrix4();
    strings.forEach((p, i) => {
      m.makeTranslation(p.x, p.y, p.z);
      bulbs.current?.setMatrixAt(i, m);
    });
    if (bulbs.current) bulbs.current.instanceMatrix.needsUpdate = true;
  }, [strings]);
  useFrame((s) => {
    const g = glowOf(env.current);
    bulbMat.color.setRGB(1, 0.85, 0.62).multiplyScalar(0.6 + g * 4 * (0.9 + Math.sin(s.clock.elapsedTime * 2.2) * 0.1));
  });
  const canvasCols = ["#c48a5a", "#f3e7d3", "#6b4a3a"];
  return (
    <group>
      {/* timber deck */}
      <mesh position={[-5.6, WING_H + 0.3, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.02, 6.4]} />
        <meshStandardMaterial color="#8a5f3e" roughness={0.8} />
      </mesh>
      {umbrellas.map(([x, z], i) => (
        <group key={i} position={[x, WING_H + 0.3, z]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.9, 6]} />
            <meshStandardMaterial color="#3a2a20" />
          </mesh>
          <mesh position={[0, 0.9, 0]} castShadow>
            <coneGeometry args={[0.55, 0.22, 8]} />
            <meshStandardMaterial color={canvasCols[i % 3]!} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.04, 16]} />
            <meshStandardMaterial color="#efe6d8" />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={bulbs} args={[undefined, undefined, strings.length]} material={bulbMat}>
        <sphereGeometry args={[0.035, 6, 6]} />
      </instancedMesh>
    </group>
  );
}

function Searchlights({ env }: { env: RefObject<Env> }) {
  const alpha = useCanvasTexture(
    (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.6, "#555555");
      g.addColorStop(1, "#000000");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    },
    4,
    128,
  );
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffe2b0", alphaMap: alpha, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), [alpha]);
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  useFrame((s) => {
    const t = s.clock.elapsedTime;
    mat.opacity = env.current.n * 0.22;
    if (a.current) a.current.rotation.set(Math.sin(t * 0.35) * 0.5, 0, 0.35 + Math.sin(t * 0.27) * 0.25);
    if (b.current) b.current.rotation.set(Math.cos(t * 0.31) * 0.5, 0, -0.35 - Math.sin(t * 0.23) * 0.25);
  });
  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(1.6, 0.06, 40, 24, 1, true);
    g.translate(0, 20, 0);
    return g;
  }, []);
  return (
    <group>
      <group ref={a} position={[-1.2, WING_H + 0.4, -2.5]}>
        <mesh geometry={geo} material={mat} />
      </group>
      <group ref={b} position={[1.2, WING_H + 0.4, -2.5]}>
        <mesh geometry={geo} material={mat} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ plaza life */

function Fountain({ env }: { env: RefObject<Env>; small: boolean }) {
  const water = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5aa2c4", roughness: 0.16, metalness: 0.6, emissive: new THREE.Color("#2f9fd8"), emissiveIntensity: 0 }), []);
  const jet = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e8f6ff", transparent: true, opacity: 0.55, emissive: new THREE.Color("#8fd6ff"), emissiveIntensity: 0.1, toneMapped: false, depthWrite: false }), []);
  const jets = useRef<THREE.Group>(null);
  useFrame((s) => {
    const g = glowOf(env.current);
    water.emissiveIntensity = g * 0.9;
    jet.emissiveIntensity = 0.1 + g * 3;
    const t = s.clock.elapsedTime;
    jets.current?.children.forEach((c, i) => {
      c.scale.y = 0.75 + Math.sin(t * 2.4 + i * 0.9) * 0.25;
    });
  });
  const ring = useMemo(() => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2), []);
  return (
    <group position={[0, 0, 8.4]}>
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.2, 2.3, 0.3, 48]} />
        <meshStandardMaterial color="#d8cab4" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.27, 0]} material={water}>
        <cylinderGeometry args={[2.0, 2.0, 0.04, 48]} />
      </mesh>
      <group ref={jets}>
        <mesh position={[0, 1.05, 0]} material={jet}>
          <cylinderGeometry args={[0.03, 0.12, 1.6, 12, 1, true]} />
        </mesh>
        {ring.map((a) => (
          <mesh key={a} position={[Math.cos(a) * 1.4, 0.6, Math.sin(a) * 1.4]} rotation={[Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35]} material={jet}>
            <cylinderGeometry args={[0.015, 0.05, 0.7, 8, 1, true]} />
          </mesh>
        ))}
      </group>
      <Glow count={60} scale={[2.6, 1.8, 2.6]} position={[0, 1, 0]} size={2.2} speed={0.8} opacity={0.8} color="#dff4ff" />
    </group>
  );
}

const CLOTHES = ["#2b1d17", "#6b4a3a", "#c48a5a", "#e7d6c1", "#faf6f0", "#33435a", "#8a2f2f", "#3d6b5a", "#d9b46a"];

function People({ count }: { count: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const state = useMemo(() => {
    const r = seeded(19);
    return Array.from({ length: count }, () => {
      const p = { x: -9 + r() * 18, z: 4.4 + r() * 7.6, tx: 0, tz: 0, speed: 0.35 + r() * 0.35, phase: r() * 10, h: 0.26 + r() * 0.06 };
      p.tx = -9 + r() * 18;
      p.tz = 4.4 + r() * 7.6;
      return p;
    });
  }, [count]);
  const rand = useMemo(() => seeded(23), []);
  useEffect(() => {
    const c = new THREE.Color();
    state.forEach((_, i) => mesh.current?.setColorAt(i, c.set(CLOTHES[i % CLOTHES.length]!)));
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [state]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const sc = useMemo(() => new THREE.Vector3(), []);
  useFrame((s, raw) => {
    const dt = Math.min(raw, 0.05);
    const t = s.clock.elapsedTime;
    state.forEach((p, i) => {
      const dx = p.tx - p.x;
      const dz = p.tz - p.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.1) {
        p.tx = -9 + rand() * 18;
        p.tz = 4.4 + rand() * 7.6;
        // stay clear of the fountain basin
        if (Math.hypot(p.tx, p.tz - 8.4) < 2.5) p.tz = p.tz < 8.4 ? 5 : 11.6;
      } else {
        p.x += (dx / d) * p.speed * dt;
        p.z += (dz / d) * p.speed * dt;
      }
      const bob = Math.abs(Math.sin(t * 7 * p.speed + p.phase)) * 0.015;
      v.set(p.x, p.h / 2 + bob, p.z);
      sc.set(1, p.h / 0.3, 1);
      m.compose(v, q, sc);
      mesh.current?.setMatrixAt(i, m);
    });
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} castShadow>
      <capsuleGeometry args={[0.05, 0.2, 3, 6]} />
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  );
}

const CAR_COLORS = ["#f2f2f0", "#1c1c1e", "#8a8f96", "#7a1f1f", "#1f3b6b", "#c9c3b6", "#2e4f3f", "#b08a52"];

function ParkedCars() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const cars = useMemo(() => {
    const r = seeded(31);
    const out: Array<{ x: number; z: number; c: string }> = [];
    for (const lx of [-14, 14])
      for (let row = 0; row < 4; row++)
        for (let i = 0; i < 12; i++) {
          if (r() < 0.28) continue;
          out.push({ x: lx - 3.2 + (i + 0.5) * (6.4 / 12), z: 9 - 5 + (row + 0.5) * 2.5, c: CAR_COLORS[Math.floor(r() * CAR_COLORS.length)]! });
        }
    return out;
  }, []);
  useEffect(() => {
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    cars.forEach((car, i) => {
      m.makeTranslation(car.x, 0.11, car.z);
      mesh.current?.setMatrixAt(i, m);
      mesh.current?.setColorAt(i, c.set(car.c));
    });
    if (mesh.current) {
      mesh.current.instanceMatrix.needsUpdate = true;
      if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
    }
  }, [cars]);
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, cars.length]} castShadow receiveShadow>
      <boxGeometry args={[0.32, 0.2, 0.68]} />
      <meshStandardMaterial roughness={0.3} metalness={0.6} />
    </instancedMesh>
  );
}

function Traffic({ count, env }: { count: number; env: RefObject<Env> }) {
  const body = useRef<THREE.InstancedMesh>(null);
  const head = useRef<THREE.InstancedMesh>(null);
  const tail = useRef<THREE.InstancedMesh>(null);
  const headMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#fff4dc", toneMapped: false }), []);
  const tailMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ff3a2a", toneMapped: false }), []);
  const per = 2 * (ROAD.x * 2) + 2 * (ROAD.z1 - ROAD.z0);
  const cars = useMemo(() => {
    const r = seeded(51);
    return Array.from({ length: count }, (_, i) => ({ s: (i / count) * per + r() * 2, speed: 2.2 + r() * 1.4, lane: r() < 0.5 ? 1 : -1, c: CAR_COLORS[Math.floor(r() * CAR_COLORS.length)]! }));
  }, [count, per]);
  useEffect(() => {
    const c = new THREE.Color();
    cars.forEach((car, i) => body.current?.setColorAt(i, c.set(car.c)));
    if (body.current?.instanceColor) body.current.instanceColor.needsUpdate = true;
  }, [cars]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const o = useMemo(() => new THREE.Object3D(), []);
  const pos = (s: number, lane: number) => {
    // perimeter: bottom edge (z1) left→right, right edge up, top edge right→left, left edge down
    const W = ROAD.x * 2;
    const H = ROAD.z1 - ROAD.z0;
    let x: number, z: number, rot: number;
    const off = lane * 0.4;
    if (s < W) [x, z, rot] = [-ROAD.x + s, ROAD.z1 + off, Math.PI / 2];
    else if (s < W + H) [x, z, rot] = [ROAD.x + off, ROAD.z1 - (s - W), Math.PI];
    else if (s < 2 * W + H) [x, z, rot] = [ROAD.x - (s - W - H), ROAD.z0 - off, -Math.PI / 2];
    else [x, z, rot] = [-ROAD.x - off, ROAD.z0 + (s - 2 * W - H), 0];
    return { x, z, rot };
  };
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    const g = glowOf(env.current);
    headMat.color.setRGB(1, 0.95, 0.85).multiplyScalar(0.4 + g * 4);
    tailMat.color.setRGB(1, 0.2, 0.12).multiplyScalar(0.3 + g * 3);
    cars.forEach((car, i) => {
      car.s = (car.s + car.speed * dt * (car.lane > 0 ? 1 : -1) + per) % per;
      const p = pos(car.s, car.lane);
      const rot = car.lane > 0 ? p.rot : p.rot + Math.PI;
      o.position.set(p.x, 0.12, p.z);
      o.rotation.set(0, rot, 0);
      o.updateMatrix();
      body.current?.setMatrixAt(i, o.matrix);
      m.copy(o.matrix).multiply(new THREE.Matrix4().makeTranslation(0, 0.02, 0.36));
      head.current?.setMatrixAt(i, m);
      m.copy(o.matrix).multiply(new THREE.Matrix4().makeTranslation(0, 0.02, -0.36));
      tail.current?.setMatrixAt(i, m);
    });
    [body, head, tail].forEach((r) => {
      if (r.current) r.current.instanceMatrix.needsUpdate = true;
    });
  });
  return (
    <group>
      <instancedMesh ref={body} args={[undefined, undefined, count]} castShadow>
        <boxGeometry args={[0.32, 0.22, 0.7]} />
        <meshStandardMaterial roughness={0.3} metalness={0.6} />
      </instancedMesh>
      <instancedMesh ref={head} args={[undefined, undefined, count]} material={headMat}>
        <boxGeometry args={[0.26, 0.05, 0.02]} />
      </instancedMesh>
      <instancedMesh ref={tail} args={[undefined, undefined, count]} material={tailMat}>
        <boxGeometry args={[0.26, 0.05, 0.02]} />
      </instancedMesh>
    </group>
  );
}

function Palms({ env }: { env: RefObject<Env> }) {
  const spots = useMemo(() => {
    const out: Array<[number, number]> = [];
    for (let i = 0; i < 8; i++) out.push([-10 + i * (20 / 7), 12.6]);
    for (let i = 0; i < 4; i++) out.push([-10.4, 4.6 + i * 2.4], [10.4, 4.6 + i * 2.4]);
    for (let i = 0; i < 6; i++) out.push([-ROAD.x + 1.6, -9 + i * 4], [ROAD.x - 1.6, -9 + i * 4]);
    return out;
  }, []);
  const FR = 8;
  const trunk = useRef<THREE.InstancedMesh>(null);
  const leaves = useRef<THREE.InstancedMesh>(null);
  const leafMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4f7f3a", roughness: 0.8, side: THREE.DoubleSide }), []);
  const day = useMemo(() => new THREE.Color("#4f7f3a"), []);
  const night = useMemo(() => new THREE.Color("#10201a"), []);
  const leafGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.22, 1.2, 1, 6);
    const p = g.attributes["position"] as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 0.6; // 0..1.2 along the frond
      const t = y / 1.2;
      p.setX(i, p.getX(i) * Math.sin(t * Math.PI) * 1.3);
      p.setZ(i, -t * t * 0.6);
      p.setY(i, y);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => {
    const o = new THREE.Object3D();
    const r = seeded(61);
    spots.forEach(([x, z], i) => {
      const h = 1.8 + r() * 0.8;
      o.position.set(x, h / 2, z);
      o.rotation.set(0, 0, (r() - 0.5) * 0.12);
      o.scale.set(1, h, 1);
      o.updateMatrix();
      trunk.current?.setMatrixAt(i, o.matrix);
      for (let k = 0; k < FR; k++) {
        o.position.set(x, h, z);
        o.rotation.set(0, 0, 0);
        o.scale.setScalar(0.9 + r() * 0.3);
        o.rotateY((k / FR) * Math.PI * 2 + r() * 0.3);
        o.rotateX(-1.0 - r() * 0.3);
        o.updateMatrix();
        leaves.current?.setMatrixAt(i * FR + k, o.matrix);
      }
    });
    if (trunk.current) trunk.current.instanceMatrix.needsUpdate = true;
    if (leaves.current) leaves.current.instanceMatrix.needsUpdate = true;
  }, [spots]);
  useFrame(() => {
    leafMat.color.copy(day).lerp(night, env.current.n * 0.7);
  });
  return (
    <group>
      <instancedMesh ref={trunk} args={[undefined, undefined, spots.length]} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 1, 6]} />
        <meshStandardMaterial color="#7a5a3e" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={leaves} args={[leafGeo, leafMat, spots.length * FR]} castShadow />
    </group>
  );
}

function StreetLights({ env }: { env: RefObject<Env> }) {
  const spots = useMemo(() => {
    const out: Array<[number, number]> = [];
    for (let i = 0; i < 10; i++) out.push([-ROAD.x + i * ((ROAD.x * 2) / 9), ROAD.z1 - 1.3]);
    for (let i = 0; i < 6; i++) out.push([-6 + i * 2.4, 4.2]);
    return out;
  }, []);
  const lamp = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffd49a", toneMapped: false }), []);
  const poles = useRef<THREE.InstancedMesh>(null);
  const heads = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = new THREE.Matrix4();
    spots.forEach(([x, z], i) => {
      m.makeTranslation(x, 0.7, z);
      poles.current?.setMatrixAt(i, m);
      m.makeTranslation(x, 1.42, z);
      heads.current?.setMatrixAt(i, m);
    });
    if (poles.current) poles.current.instanceMatrix.needsUpdate = true;
    if (heads.current) heads.current.instanceMatrix.needsUpdate = true;
  }, [spots]);
  useFrame(() => {
    lamp.color.setRGB(1, 0.83, 0.6).multiplyScalar(0.35 + glowOf(env.current) * 5);
  });
  return (
    <group>
      <instancedMesh ref={poles} args={[undefined, undefined, spots.length]} castShadow>
        <cylinderGeometry args={[0.025, 0.03, 1.4, 6]} />
        <meshStandardMaterial color="#2a2522" metalness={0.6} roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, spots.length]} material={lamp}>
        <sphereGeometry args={[0.07, 10, 8]} />
      </instancedMesh>
    </group>
  );
}

function Skyline({ env, count }: { env: RefObject<Env>; count: number }) {
  const win = useCanvasTexture(
    (ctx, w, h) => {
      const r = seeded(77);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 8; x++)
          if (r() < 0.45) {
            ctx.fillStyle = r() < 0.15 ? "#cfe2ff" : "#ffcf8a";
            ctx.globalAlpha = 0.5 + r() * 0.5;
            ctx.fillRect(x * 8 + 2, y * 8 + 2, 4, 5);
          }
    },
    64,
    256,
  );
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8794a3", roughness: 0.6, metalness: 0.3, emissiveMap: win, emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0 }), [win]);
  const mesh = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const r = seeded(91);
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      // leave a clear corridor along the camera's fly-in path
      let a = r() * Math.PI * 2;
      const gap = Math.atan2(26, 22);
      if (Math.abs(((a - gap + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.3) a += 0.6;
      const d = 48 + r() * 44;
      const h = 2 + Math.pow(r(), 2) * 16;
      const w = 1.4 + r() * 2.4;
      o.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d);
      o.rotation.set(0, r() * Math.PI, 0);
      o.scale.set(w, h, w * (0.7 + r() * 0.6));
      o.updateMatrix();
      mesh.current?.setMatrixAt(i, o.matrix);
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, [count]);
  useFrame(() => {
    const e = env.current;
    mat.emissiveIntensity = e.n * 1.6 + e.w * 0.3;
    mat.color.set("#8794a3").lerp(new THREE.Color("#141b26"), e.n);
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} material={mat} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ light, grade, camera */

function Lighting({ env }: { env: RefObject<Env> }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const plaza = useRef<THREE.PointLight>(null);
  const atrium = useRef<THREE.PointLight>(null);
  const { scene } = useThree();
  useFrame(() => {
    const e = env.current;
    const d = sunDirOf(e);
    if (sun.current) {
      sun.current.position.set(d.x * 40, Math.max(d.y, 0.08) * 40, d.z * 40);
      mix3(PAL.sun, e, sun.current.color);
      sun.current.intensity = THREE.MathUtils.lerp(THREE.MathUtils.lerp(3.2, 2.4, e.w), 0.35, e.n);
    }
    if (hemi.current) {
      mix3(PAL.hemiSky, e, hemi.current.color);
      mix3(PAL.hemiGround, e, hemi.current.groundColor);
      hemi.current.intensity = THREE.MathUtils.lerp(1.2, 0.25, e.n);
    }
    const g = glowOf(e);
    if (plaza.current) plaza.current.intensity = g * 40;
    if (atrium.current) atrium.current.intensity = g * 30;
    scene.environmentIntensity = THREE.MathUtils.lerp(1, 0.15, e.n);
  });
  return (
    <>
      <hemisphereLight ref={hemi} args={["#cfe3ff", "#7a6a55", 1.2]} />
      <directionalLight ref={sun} castShadow intensity={3} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-camera-left={-24} shadow-camera-right={24} shadow-camera-top={24} shadow-camera-bottom={-24} shadow-camera-near={1} shadow-camera-far={90} />
      <pointLight ref={plaza} position={[0, 2.4, 8]} color="#ffc98f" distance={16} decay={1.6} intensity={0} />
      <pointLight ref={atrium} position={[0, 2.2, 4.8]} color="#ffb877" distance={12} decay={1.6} intensity={0} />
    </>
  );
}

function ModeDriver({ mode, env }: { mode: MallMode; env: RefObject<Env> }) {
  const goal = mode === "day" ? { n: 0, w: 0 } : mode === "dusk" ? { n: 0.12, w: 1 } : { n: 1, w: 0.15 };
  useFrame((s, raw) => {
    const dt = Math.min(raw, 0.05);
    const e = env.current;
    e.n = THREE.MathUtils.damp(e.n, goal.n, 1.6, dt);
    e.w = THREE.MathUtils.damp(e.w, goal.w, 1.6, dt);
    e.t = s.clock.elapsedTime;
  });
  return null;
}

function Grade({ env, small }: { env: RefObject<Env>; small: boolean }) {
  const bloom = useRef<BloomEffect>(null);
  useFrame(() => {
    if (bloom.current) bloom.current.intensity = 0.5 + glowOf(env.current) * 1.3;
  });
  return (
    <EffectComposer multisampling={small ? 0 : 4}>
      <Bloom ref={bloom} mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.8} radius={0.8} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.25} darkness={0.65} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.14} />
    </EffectComposer>
  );
}

const HOME_CAM = new THREE.Vector3(22, 11, 26);
const HOME_TARGET = new THREE.Vector3(0, 2, 2);

function Rig({ focus, reduced }: { focus: MallSpotId | null; reduced: boolean }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const flying = useRef(true);
  const goalCam = useMemo(() => new THREE.Vector3(), []);
  const goalTarget = useMemo(() => new THREE.Vector3(), []);
  const { camera } = useThree();
  useEffect(() => {
    if (!reduced) camera.position.set(48, 30, 56);
    else camera.position.copy(HOME_CAM);
  }, [camera, reduced]);
  useEffect(() => {
    flying.current = true;
  }, [focus]);
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05);
    const c = controls.current;
    if (!c) return;
    const spot = focus ? MALL_SPOTS.find((s) => s.id === focus) : null;
    goalTarget.set(...(spot ? spot.target : (HOME_TARGET.toArray() as [number, number, number])));
    c.target.x = THREE.MathUtils.damp(c.target.x, goalTarget.x, 2.4, dt);
    c.target.y = THREE.MathUtils.damp(c.target.y, goalTarget.y, 2.4, dt);
    c.target.z = THREE.MathUtils.damp(c.target.z, goalTarget.z, 2.4, dt);
    if (flying.current) {
      goalCam.set(...(spot ? spot.cam : (HOME_CAM.toArray() as [number, number, number])));
      c.object.position.lerp(goalCam, 1 - Math.exp(-(spot ? 2.2 : 1.1) * dt));
      if (c.object.position.distanceTo(goalCam) < 0.08) flying.current = false;
    }
    c.update();
  });
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      autoRotate={!reduced && !focus}
      autoRotateSpeed={0.35}
      minDistance={4}
      maxDistance={42}
      minPolarAngle={0.2}
      maxPolarAngle={1.45}
      onStart={() => {
        flying.current = false;
      }}
    />
  );
}

function Pins({ focus, onPick }: { focus: MallSpotId | null; onPick: (id: MallSpotId) => void }) {
  return (
    <>
      {MALL_SPOTS.map((s, i) => (
        <Html key={s.id} position={s.pin} center zIndexRange={[5, 0]}>
          <button type="button" className={`mall-pin${focus === s.id ? " is-on" : ""}`} onClick={() => onPick(s.id)}>
            <i>{String(i + 1).padStart(2, "0")}</i>
            <span>{s.label}</span>
          </button>
        </Html>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ scene */

function Building({ env }: { env: RefObject<Env> }) {
  const mats = useBuildingMats(env);
  return (
    <group>
      <Wing x0={-9} x1={-ATRIUM_R + 0.2} seed={5} env={env} mats={mats} />
      <Wing x0={ATRIUM_R - 0.2} x1={9} seed={9} env={env} mats={mats} />
      {/* spine behind the atrium */}
      <mesh position={[0, WING_H / 2, -1.8]} castShadow receiveShadow material={mats.stone}>
        <boxGeometry args={[ATRIUM_R * 2, WING_H, 3.4]} />
      </mesh>
      <Atrium env={env} mats={mats} />
      <Canopy env={env} mats={mats} />
      <Sign text="THE GALLERIA" position={[0, 2.75, ATRIUM_Z + ATRIUM_R + 0.06]} width={3.8} env={env} />
      <Anchor env={env} mats={mats} />
      <Sign text="FLAGSHIP" position={[11.25, 4.45, 3.4]} width={2.6} env={env} font="600 100px 'Helvetica Neue', Arial, sans-serif" />
      <Cinema env={env} mats={mats} />
      <RoofDining env={env} />
      {/* rooftop plant on the anchor */}
      {[-1.4, 0, 1.4].map((z) => (
        <mesh key={z} position={[11.8, 5.1, z - 0.6]} castShadow>
          <boxGeometry args={[1.2, 0.36, 0.9]} />
          <meshStandardMaterial color="#9a9a96" metalness={0.5} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

export type MallSceneProps = { mode: MallMode; focus: MallSpotId | null; onPick: (id: MallSpotId) => void };

export function MallScene({ mode, focus, onPick }: MallSceneProps) {
  const [active, setActive] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [small, setSmall] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const env = useRef<Env>({ n: mode === "night" ? 1 : 0, w: mode === "dusk" ? 1 : 0, t: 0 });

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
    <div className="mall-canvas" ref={wrap}>
      <Canvas
        frameloop={active ? "always" : "never"}
        shadows
        dpr={[1, small ? 1.25 : 1.75]}
        camera={{ position: [48, 30, 56], fov: 38, near: 0.1, far: 400 }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <fog attach="fog" args={["#d5e6f2", 45, 140]} />
        <ModeDriver mode={mode} env={env} />
        <SkyBackdrop env={env} />
        <Stars env={env} />
        <Lighting env={env} />
        <Environment resolution={128}>
          <Lightformer form="rect" intensity={1.6} color="#bcd6ff" position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={[30, 30, 1]} />
          <Lightformer intensity={2.4} color="#fff1dc" position={[8, 6, 8]} scale={[10, 5, 1]} />
          <Lightformer intensity={1.2} color="#9cc0ea" position={[-9, 3, -2]} rotation-y={Math.PI / 2} scale={[12, 4, 1]} />
          <Lightformer intensity={1} color="#e3a473" position={[0, 1, -10]} scale={[20, 3, 1]} />
        </Environment>
        <Suspense fallback={null}>
          <Ground env={env} />
          <Building env={env} />
          <Fountain env={env} small={small} />
          <People count={small ? 70 : 150} />
          <ParkedCars />
          <Traffic count={small ? 14 : 26} env={env} />
          <Palms env={env} />
          <StreetLights env={env} />
          <Skyline env={env} count={small ? 50 : 110} />
          <Searchlights env={env} />
          <Glow count={small ? 40 : 100} scale={[30, 8, 22]} position={[0, 4, 4]} size={2.2} speed={0.2} opacity={0.5} color="#ffd9a0" />
          <ContactShadows position={[0, 0.02, 2]} opacity={0.4} scale={40} blur={2.6} far={10} resolution={512} color="#05070a" />
          <Pins focus={focus} onPick={onPick} />
          <Rig focus={focus} reduced={reduced} />
        </Suspense>
        <Grade env={env} small={small} />
      </Canvas>
    </div>
  );
}
