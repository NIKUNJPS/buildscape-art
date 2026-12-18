"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

/* Drifting glow particles — dust in the sun, fireflies at night, spray over a
   fountain. A soft round sprite whose alpha stays finite everywhere, so the
   HDR bloom pass never picks up an Inf or NaN (drei's <Sparkles> divides by
   the distance to the sprite centre, which can blank the whole frame). */
export function Motes({
  count,
  scale,
  position = [0, 0, 0],
  size = 2,
  speed = 0.3,
  opacity = 0.6,
  color = "#ffd9a0",
  seed = 1,
}: {
  count: number;
  scale: [number, number, number];
  position?: [number, number, number];
  size?: number;
  speed?: number;
  opacity?: number;
  color?: string;
  seed?: number;
}) {
  const geo = useMemo(() => {
    let s = seed * 9301 + 49297;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const pos = new Float32Array(count * 3);
    const rnd = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (r() - 0.5) * scale[0];
      pos[i * 3 + 1] = (r() - 0.5) * scale[1];
      pos[i * 3 + 2] = (r() - 0.5) * scale[2];
      rnd.set([r(), r(), r(), 0.5 + r()], i * 4);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("rnd", new THREE.BufferAttribute(rnd, 4));
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, scale.join(","), seed]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: {
          time: { value: 0 },
          size: { value: size },
          speed: { value: speed },
          opacity: { value: opacity },
          color: { value: new THREE.Color(color) },
          box: { value: new THREE.Vector3(...scale) },
          pr: { value: 1 },
        },
        vertexShader: `
          uniform float time; uniform float size; uniform float speed; uniform vec3 box; uniform float pr;
          attribute vec4 rnd; varying float vTw;
          void main() {
            vec3 p = position;
            float t = time * speed;
            p.x += sin(t * (0.6 + rnd.x) + rnd.y * 6.28) * 0.35;
            p.y = mod(p.y + box.y * 0.5 + t * 0.25 * rnd.w, box.y) - box.y * 0.5;
            p.z += cos(t * (0.5 + rnd.z) + rnd.x * 6.28) * 0.35;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = clamp(size * rnd.w * pr * 18.0 / max(-mv.z, 0.5), 1.0, 48.0);
            vTw = 0.55 + 0.45 * sin(time * (1.5 + rnd.y * 2.0) + rnd.z * 6.28);
          }`,
        fragmentShader: `
          uniform vec3 color; uniform float opacity; varying float vTw;
          void main() {
            float d = length(gl_PointCoord - 0.5) * 2.0;
            float a = pow(clamp(1.0 - d, 0.0, 1.0), 2.2);
            gl_FragColor = vec4(color * 1.6, a * opacity * vTw);
          }`,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useFrame((st) => {
    mat.uniforms["time"]!.value = st.clock.elapsedTime;
    mat.uniforms["pr"]!.value = st.viewport.dpr;
  });
  return <points geometry={geo} material={mat} position={position} frustumCulled={false} />;
}
