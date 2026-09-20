"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/* ------------------------------------------------------------------ *
 * GAK Properties — real-time construction simulation (optimised)
 * Sequence per loop: the tower crane self-erects from the ground →
 * foundations are laid → the crane lifts the skyscraper's floors into
 * place one by one, with an apartment block and a villa rising beside
 * it → facade glazing → crown. Home-only; render pauses off-screen.
 * ------------------------------------------------------------------ */

const GROUND_Y = -1.9;

const C = {
  ink: "#0E1A2B",
  gold: "#2E90D0",       // brand azure (accent)
  goldSoft: "#5FB0E4",
  champagne: "#DCE8F4",  // light steel / near-white
  bronze: "#37506E",     // slate roof
  steel: "#37485F",
  steelLight: "#57748F",
  concrete: "#8A93A2",
  concreteWarm: "#9CA5B2",
  slab: "#6C7482",
  glass: "#16233B",
  glassCool: "#356AA6",
};

// ---- master timeline (seconds) ----
const CRANE_ERECT = 1.7;                 // crane grows from the ground
const SKY = { start: 2.1, delay: 0.4, grow: 0.72, floors: 12, fh: 0.52, x: -0.3, z: -1.15 };
const STRUCT_DUR = (SKY.floors - 1) * SKY.delay + SKY.grow; // ≈ 5.12
const FOUND_AT = 1.3;                     // foundations after the crane is up
const FACADE_START = SKY.start + STRUCT_DUR * 0.28;
const CROWN_START = SKY.start + STRUCT_DUR + 0.1;
const COMPLETE_AT = CROWN_START + 0.8;
const CYCLE = 15;
const RESET_START = CYCLE - 0.8;
const RESET_DUR = 0.7;

const CRANE = { x: -2.0, z: SKY.z, mastH: SKY.floors * SKY.fh + 1.75 };

function smoothStep(v: number) {
  const t = THREE.MathUtils.clamp(v, 0, 1);
  return t * t * (3 - 2 * t);
}
function phaseTime(clock: THREE.Clock, reduced: boolean) {
  return reduced ? COMPLETE_AT : clock.getElapsedTime() % CYCLE;
}
function resetVis(t: number) {
  return 1 - smoothStep((t - RESET_START) / RESET_DUR);
}
// current top of the skyscraper structure in site-space (for crane tracking)
function skyBuildTop(t: number) {
  const hp = smoothStep((t - SKY.start) / STRUCT_DUR);
  return GROUND_Y + 0.14 + hp * SKY.floors * SKY.fh;
}

/* ------------------------------ Crane ------------------------------- */

function TowerCrane({ reduced }: { reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const jib = useRef<THREE.Group>(null);
  const hook = useRef<THREE.Group>(null);
  const cable = useRef<THREE.Mesh>(null);
  const load = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = phaseTime(state.clock, reduced);
    const vis = resetVis(t);

    // self-erect: grow uniformly from the base, then hold, then collapse on reset
    const erect = smoothStep(t / CRANE_ERECT);
    if (root.current) root.current.scale.setScalar(Math.max(0.0001, erect * vis));
    // jib unfolds slightly after the mast is up
    if (jib.current) {
      const j = smoothStep((t - CRANE_ERECT * 0.55) / 0.7);
      jib.current.scale.setScalar(Math.max(0.0001, j));
      jib.current.rotation.y = Math.sin(t * 0.4) * 0.1;
    }

    // hook tracks the working level and bobs as it places a floor
    const building = t > SKY.start && t < COMPLETE_AT;
    const top = skyBuildTop(t);
    const placing = building ? Math.abs(Math.sin(t * 3.0)) * 0.32 : 0;
    const targetSiteY = building ? top + 0.42 + placing : GROUND_Y + SKY.floors * SKY.fh + 0.5;
    const localY = targetSiteY - (GROUND_Y + CRANE.mastH);
    if (hook.current) hook.current.position.y = THREE.MathUtils.lerp(hook.current.position.y || localY, localY, 0.16);
    if (cable.current) {
      const len = Math.max(0.1, -(hook.current?.position.y ?? localY));
      cable.current.scale.y = len;
      cable.current.position.y = -len / 2;
    }
    if (load.current) (load.current.material as THREE.MeshStandardMaterial).opacity = building ? 1 : 0.2;
  });

  const trolleyX = SKY.x - CRANE.x; // trolley sits directly above the skyscraper
  const rungH = CRANE.mastH / 7;
  return (
    <group ref={root} position={[CRANE.x, GROUND_Y, CRANE.z]}>
      {/* mast */}
      <mesh position={[0, CRANE.mastH / 2, 0]}>
        <boxGeometry args={[0.18, CRANE.mastH, 0.18]} />
        <meshStandardMaterial color={C.gold} metalness={0.7} roughness={0.32} />
      </mesh>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[0, i * rungH + rungH / 2, 0]} rotation-z={Math.PI / 4}>
          <boxGeometry args={[0.05, rungH + 0.14, 0.05]} />
          <meshStandardMaterial color={C.champagne} metalness={0.55} roughness={0.38} />
        </mesh>
      ))}
      {/* base foot */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.7, 0.24, 0.7]} />
        <meshStandardMaterial color={C.steel} metalness={0.5} roughness={0.5} />
      </mesh>
      {/* slewing jib assembly */}
      <group ref={jib} position={[0, CRANE.mastH, 0]}>
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[0.34, 0.36, 0.34]} />
          <meshStandardMaterial color={C.steelLight} metalness={0.65} roughness={0.32} />
        </mesh>
        {/* operating jib toward the skyscraper (+x) */}
        <mesh position={[trolleyX / 2 + 0.4, 0, 0]}>
          <boxGeometry args={[trolleyX + 1.5, 0.12, 0.12]} />
          <meshStandardMaterial color={C.gold} metalness={0.74} roughness={0.28} />
        </mesh>
        {/* counter jib + weight */}
        <mesh position={[-1.2, 0, 0]}>
          <boxGeometry args={[2.2, 0.1, 0.1]} />
          <meshStandardMaterial color={C.champagne} metalness={0.65} roughness={0.32} />
        </mesh>
        <mesh position={[-2.1, -0.24, 0]}>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial color={C.steel} metalness={0.45} roughness={0.5} />
        </mesh>
        {/* apex + tie bars */}
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 1.7, 6]} />
          <meshStandardMaterial color={C.champagne} metalness={0.55} roughness={0.32} />
        </mesh>
        <mesh position={[trolleyX / 2, 0.55, 0]} rotation-z={-0.52}>
          <boxGeometry args={[trolleyX + 0.5, 0.025, 0.025]} />
          <meshBasicMaterial color={C.champagne} />
        </mesh>
        <mesh position={[-1.0, 0.6, 0]} rotation-z={0.72}>
          <boxGeometry args={[2.0, 0.025, 0.025]} />
          <meshBasicMaterial color={C.champagne} />
        </mesh>
        {/* operator cab */}
        <mesh position={[0.55, -0.28, 0]}>
          <boxGeometry args={[0.32, 0.3, 0.3]} />
          <meshStandardMaterial color={C.glassCool} emissive={C.gold} emissiveIntensity={0.25} metalness={0.6} roughness={0.2} />
        </mesh>
        {/* trolley + hoist cable + load */}
        <group position={[trolleyX, 0, 0]}>
          <mesh ref={cable} position={[0, -1, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 1, 6]} />
            <meshBasicMaterial color={C.champagne} />
          </mesh>
          <group ref={hook} position={[0, -2, 0]}>
            <mesh ref={load}>
              <boxGeometry args={[0.9, 0.15, 0.72]} />
              <meshStandardMaterial color={C.slab} metalness={0.1} roughness={0.85} transparent opacity={1} />
            </mesh>
          </group>
        </group>
      </group>
      {/* beacon */}
      <mesh position={[0, CRANE.mastH + 0.3, 0]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshBasicMaterial color={C.gold} />
      </mesh>
    </group>
  );
}

/* --------------------------- Skyscraper ----------------------------- */

function skySize(i: number): [number, number] {
  const k = i / SKY.floors;
  return [2.3 - k * 0.8, 1.95 - k * 0.68];
}

function Skyscraper({ reduced, onPhase }: { reduced: boolean; onPhase: (p: string) => void }) {
  const foundation = useRef<THREE.Mesh>(null);
  const floors = useRef<Array<THREE.Group | null>>([]);
  const glass = useRef<Array<THREE.Mesh | null>>([]);
  const crown = useRef<THREE.Group>(null);
  const phaseRef = useRef("ERECTING");

  useFrame((state) => {
    const t = phaseTime(state.clock, reduced);
    const vis = resetVis(t);

    if (foundation.current) {
      const p = smoothStep((t - FOUND_AT) / 0.7) * vis;
      foundation.current.visible = p > 0.01;
      foundation.current.scale.set(0.7 + p * 0.3, Math.max(0.05, p), 0.7 + p * 0.3);
    }
    floors.current.forEach((floor, i) => {
      if (!floor) return;
      const targetY = GROUND_Y + 0.14 + i * SKY.fh;
      const p = smoothStep((t - SKY.start - i * SKY.delay) / SKY.grow) * vis;
      floor.visible = p > 0.006;
      floor.position.y = THREE.MathUtils.lerp(targetY - 0.95, targetY, p);
      floor.scale.set(0.82 + p * 0.18, Math.max(0.03, p), 0.82 + p * 0.18);
      const g = glass.current[i];
      if (g) {
        const fp = smoothStep((t - FACADE_START - i * SKY.delay * 0.7) / 0.7) * vis;
        g.visible = fp > 0.02;
        (g.material as THREE.MeshPhysicalMaterial).opacity = fp * 0.9;
      }
    });
    if (crown.current) {
      const p = smoothStep((t - CROWN_START) / 0.8) * vis;
      crown.current.visible = p > 0.01;
      crown.current.scale.setScalar(Math.max(0.02, p));
    }

    const next =
      t < CRANE_ERECT ? "ERECTING CRANE"
      : t < SKY.start ? "GROUNDWORK"
      : t < FACADE_START ? "STRUCTURE"
      : t < COMPLETE_AT ? "FACADE"
      : "COMPLETE";
    if (next !== phaseRef.current) {
      phaseRef.current = next;
      onPhase(next);
    }
  });

  return (
    <group position={[SKY.x, 0, SKY.z]}>
      <mesh ref={foundation} position={[0, GROUND_Y - 0.02, 0]}>
        <boxGeometry args={[2.8, 0.22, 2.4]} />
        <meshStandardMaterial color={C.slab} roughness={0.85} metalness={0.08} />
      </mesh>
      {Array.from({ length: SKY.floors }).map((_, i) => {
        const [w, d] = skySize(i);
        const lit = i % 3 === 0;
        return (
          <group key={i} ref={(n) => { floors.current[i] = n; }} position={[0, GROUND_Y, 0]} visible={false}>
            <mesh>
              <boxGeometry args={[w, 0.1, d]} />
              <meshStandardMaterial color={C.concrete} roughness={0.8} metalness={0.06} />
            </mesh>
            <mesh ref={(n) => { glass.current[i] = n; }} position={[0, SKY.fh * 0.45, 0]} visible={false}>
              <boxGeometry args={[w * 0.9, SKY.fh * 0.88, d * 0.9]} />
              <meshPhysicalMaterial
                color={lit ? C.glassCool : C.glass}
                emissive={lit ? C.gold : C.glassCool}
                emissiveIntensity={lit ? 0.4 : 0.08}
                metalness={0.6}
                roughness={0.16}
                clearcoat={0.7}
                transparent
                opacity={0}
              />
            </mesh>
          </group>
        );
      })}
      <group ref={crown} position={[0, GROUND_Y + 0.14 + SKY.floors * SKY.fh, 0]} visible={false}>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[1.4, 0.26, 1.15]} />
          <meshStandardMaterial color={C.steelLight} metalness={0.65} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.05, 0.16, 1.1, 6]} />
          <meshStandardMaterial color={C.gold} emissive={C.gold} emissiveIntensity={0.45} metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.4, 0]}>
          <sphereGeometry args={[0.08, 10, 10]} />
          <meshBasicMaterial color={C.goldSoft} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------- Apartment block -------------------------- */

const APT = { start: 2.4, delay: 0.4, grow: 0.7, floors: 6, fh: 0.55, x: 3.55, z: 1.35 };

function ApartmentBlock({ reduced }: { reduced: boolean }) {
  const foundation = useRef<THREE.Mesh>(null);
  const floors = useRef<Array<THREE.Group | null>>([]);
  const roof = useRef<THREE.Group>(null);
  const completeAt = APT.start + (APT.floors - 1) * APT.delay + APT.grow + 0.7;

  useFrame((state) => {
    const t = phaseTime(state.clock, reduced);
    const vis = resetVis(t);
    if (foundation.current) {
      const p = smoothStep((t - FOUND_AT - 0.2) / 0.7) * vis;
      foundation.current.visible = p > 0.01;
      foundation.current.scale.set(0.7 + p * 0.3, Math.max(0.05, p), 0.7 + p * 0.3);
    }
    floors.current.forEach((floor, i) => {
      if (!floor) return;
      const targetY = GROUND_Y + 0.12 + i * APT.fh;
      const p = smoothStep((t - APT.start - i * APT.delay) / APT.grow) * vis;
      floor.visible = p > 0.006;
      floor.position.y = THREE.MathUtils.lerp(targetY - 0.7, targetY, p);
      floor.scale.set(0.85 + p * 0.15, Math.max(0.03, p), 0.85 + p * 0.15);
    });
    if (roof.current) {
      const p = smoothStep((t - completeAt + 0.4) / 0.6) * vis;
      roof.current.visible = p > 0.01;
      roof.current.scale.setScalar(Math.max(0.02, p));
    }
  });

  const w = 2.0;
  const d = 1.6;
  return (
    <group position={[APT.x, 0, APT.z]} rotation-y={-0.4}>
      <mesh ref={foundation} position={[0, GROUND_Y + 0.04, 0]}>
        <boxGeometry args={[w + 0.4, 0.16, d + 0.4]} />
        <meshStandardMaterial color={C.slab} roughness={0.85} />
      </mesh>
      {Array.from({ length: APT.floors }).map((_, i) => {
        const lit = i % 2 === 0;
        return (
          <group key={i} ref={(n) => { floors.current[i] = n; }} position={[0, GROUND_Y, 0]} visible={false}>
            <mesh>
              <boxGeometry args={[w, APT.fh * 0.9, d]} />
              <meshStandardMaterial color={C.concreteWarm} roughness={0.66} metalness={0.05} />
            </mesh>
            <mesh position={[0, 0, d / 2 + 0.01]}>
              <boxGeometry args={[w * 0.82, APT.fh * 0.5, 0.05]} />
              <meshPhysicalMaterial color={C.glassCool} emissive={C.gold} emissiveIntensity={lit ? 0.34 : 0.1} metalness={0.6} roughness={0.16} clearcoat={0.6} />
            </mesh>
            <mesh position={[0, -APT.fh * 0.38, d / 2 + 0.12]}>
              <boxGeometry args={[w * 0.9, 0.05, 0.22]} />
              <meshStandardMaterial color={C.champagne} metalness={0.3} roughness={0.5} />
            </mesh>
          </group>
        );
      })}
      <group ref={roof} position={[0, GROUND_Y + 0.12 + APT.floors * APT.fh, 0]} visible={false}>
        <mesh>
          <boxGeometry args={[w * 0.5, 0.4, d * 0.5]} />
          <meshStandardMaterial color={C.steel} metalness={0.45} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.32, 0]}>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color={C.gold} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------ Villa ------------------------------- */

const VILLA = { start: 2.2, x: -3.4, z: 1.5 };

function Villa({ reduced }: { reduced: boolean }) {
  const base = useRef<THREE.Mesh>(null);
  const g0 = useRef<THREE.Group>(null);
  const g1 = useRef<THREE.Group>(null);
  const roof = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = phaseTime(state.clock, reduced);
    const vis = resetVis(t);
    if (base.current) {
      const p = smoothStep((t - FOUND_AT - 0.1) / 0.6) * vis;
      base.current.visible = p > 0.01;
      base.current.scale.set(0.7 + p * 0.3, Math.max(0.06, p), 0.7 + p * 0.3);
    }
    if (g0.current) {
      const p = smoothStep((t - VILLA.start) / 0.65) * vis;
      g0.current.visible = p > 0.01;
      g0.current.scale.y = Math.max(0.02, p);
    }
    if (g1.current) {
      const p = smoothStep((t - VILLA.start - 0.75) / 0.65) * vis;
      g1.current.visible = p > 0.01;
      g1.current.scale.y = Math.max(0.02, p);
    }
    if (roof.current) {
      const p = smoothStep((t - VILLA.start - 1.55) / 0.6) * vis;
      roof.current.visible = p > 0.01;
      roof.current.scale.setScalar(Math.max(0.02, p));
    }
  });

  const wallH = 0.85;
  return (
    <group position={[VILLA.x, GROUND_Y, VILLA.z]} rotation-y={0.5}>
      <mesh ref={base} position={[0, 0.03, 0]}>
        <boxGeometry args={[3.2, 0.16, 2.5]} />
        <meshStandardMaterial color={C.slab} roughness={0.85} />
      </mesh>
      <group ref={g0} position={[0, 0.11, 0]} visible={false}>
        <mesh position={[0, wallH / 2, 0]}>
          <boxGeometry args={[2.8, wallH, 2.1]} />
          <meshStandardMaterial color={C.concreteWarm} roughness={0.68} metalness={0.05} />
        </mesh>
        {[-0.8, 0.8].map((x) => (
          <mesh key={x} position={[x, wallH * 0.5, 1.06]}>
            <boxGeometry args={[0.62, 0.5, 0.05]} />
            <meshPhysicalMaterial color={C.glassCool} emissive={C.gold} emissiveIntensity={0.4} metalness={0.6} roughness={0.15} clearcoat={0.6} />
          </mesh>
        ))}
        <mesh position={[0, wallH * 0.34, 1.06]}>
          <boxGeometry args={[0.5, wallH * 0.62, 0.06]} />
          <meshStandardMaterial color={C.bronze} metalness={0.4} roughness={0.5} />
        </mesh>
      </group>
      <group ref={g1} position={[0, 0.11 + wallH, 0]} visible={false}>
        <mesh position={[0, wallH / 2, 0]}>
          <boxGeometry args={[2.5, wallH, 1.9]} />
          <meshStandardMaterial color={C.concrete} roughness={0.7} metalness={0.05} />
        </mesh>
        <mesh position={[0, wallH * 0.5, 0.98]}>
          <boxGeometry args={[1.5, 0.5, 0.05]} />
          <meshPhysicalMaterial color={C.glassCool} emissive={C.gold} emissiveIntensity={0.34} metalness={0.6} roughness={0.15} clearcoat={0.6} />
        </mesh>
      </group>
      <group ref={roof} position={[0, 0.11 + wallH * 2, 0]} visible={false}>
        <mesh position={[0, 0.45, 0]} rotation-y={Math.PI / 4}>
          <coneGeometry args={[2.05, 0.95, 4]} />
          <meshStandardMaterial color={C.bronze} metalness={0.3} roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
}

/* --------------------------- Atmosphere ----------------------------- */

function SiteAtmosphere({ reduced }: { reduced: boolean }) {
  const dust = useRef<Array<THREE.Mesh | null>>([]);
  useFrame((state) => {
    if (reduced) return;
    const e = state.clock.getElapsedTime();
    dust.current.forEach((p, i) => {
      if (!p) return;
      const cycle = (e * (0.11 + i * 0.005) + i * 0.3) % 1;
      p.position.y = GROUND_Y + cycle * 3.2;
      p.position.x = Math.sin(i * 2.3 + cycle * 3.6) * (2.8 + (i % 4) * 0.6);
      p.position.z = Math.cos(i * 1.5) * 1.6;
      p.scale.setScalar(0.4 + cycle * 1.3);
      (p.material as THREE.MeshBasicMaterial).opacity = Math.sin(cycle * Math.PI) * 0.14;
    });
  });
  return (
    <group>
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} ref={(n) => { dust.current[i] = n; }}>
          <sphereGeometry args={[0.035, 6, 6]} />
          <meshBasicMaterial color={C.champagne} transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
      {[[-2.4, 2.0], [2.6, 1.8]].map(([x, z], i) => (
        <mesh key={i} position={[x, GROUND_Y + 0.35, z]}>
          <sphereGeometry args={[0.07, 8, 8]} />
          <meshBasicMaterial color={C.goldSoft} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------ Site -------------------------------- */

function Site({ onPhase, reduced }: { onPhase: (p: string) => void; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state, rawDelta) => {
    if (!group.current) return;
    const delta = Math.min(rawDelta, 0.05);
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, -0.34 + state.pointer.x * 0.1, 1 - Math.exp(-3 * delta));
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0.06 + state.pointer.y * 0.03, 1 - Math.exp(-3 * delta));
  });

  return (
    <group ref={group} position={[0.1, -0.12, 0]} rotation={[0.06, -0.28, 0]} scale={0.64}>
      <Skyscraper reduced={reduced} onPhase={onPhase} />
      <ApartmentBlock reduced={reduced} />
      <Villa reduced={reduced} />
      <TowerCrane reduced={reduced} />
      <SiteAtmosphere reduced={reduced} />
      <gridHelper args={[24, 26, C.gold, C.steel]} position={[0, GROUND_Y - 0.02, 0]} />
      <ContactShadows position={[0, GROUND_Y - 0.03, 0]} opacity={0.55} scale={16} blur={2.6} far={9} resolution={256} color="#030812" />
    </group>
  );
}

export function BlueprintScene() {
  const [phase, setPhase] = useState("ERECTING CRANE");
  const [active, setActive] = useState(true);
  const [reduced, setReduced] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    const onVis = () => setActive(!document.hidden && el.getBoundingClientRect().bottom > 0);
    document.addEventListener("visibilitychange", onVis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, []);

  return (
    <div className="construction-scene" ref={wrap} aria-hidden="true">
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.3]}
        camera={{ position: [0.25, 2.4, 14.8], fov: 46 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        performance={{ min: 0.5 }}
      >
        <fog attach="fog" args={[C.ink, 17, 32]} />
        <hemisphereLight args={[C.champagne, C.ink, 1.05]} />
        <directionalLight position={[6, 10, 7]} intensity={2.6} color="#FBF6EA" />
        <pointLight position={[-5, 3, 4]} intensity={14} color={C.gold} distance={16} />
        <Environment>
          <Lightformer intensity={2.4} color="#FBF6EA" position={[0, 7, 4]} scale={[11, 4, 1]} />
          <Lightformer intensity={2.8} color={C.gold} position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[9, 2, 1]} />
        </Environment>
        <Site onPhase={setPhase} reduced={reduced} />
      </Canvas>
      <div className="construction-status">
        <span>Live build sequence</span>
        <strong>{phase}</strong>
        <i><b key={phase} /></i>
      </div>
    </div>
  );
}
