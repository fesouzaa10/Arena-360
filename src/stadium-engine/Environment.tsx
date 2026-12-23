import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { StadiumConfig } from '../types';
import { createFieldTexture } from './textures';

export function Field({ cfg }: { cfg: StadiumConfig }) {
  const tex = useMemo(() => createFieldTexture(cfg.field.length, cfg.field.width), [cfg]);
  useEffect(() => () => tex.dispose(), [tex]);
  const { length: L, width: Wd } = cfg.field;
  const goal = (x: number) => (
    <group position={[x, 0, 0]} key={x}>
      <mesh position={[0, 1.22, -3.66]}><boxGeometry args={[0.12, 2.44, 0.12]} /><meshStandardMaterial color="#f4f4f4" /></mesh>
      <mesh position={[0, 1.22, 3.66]}><boxGeometry args={[0.12, 2.44, 0.12]} /><meshStandardMaterial color="#f4f4f4" /></mesh>
      <mesh position={[0, 2.44, 0]}><boxGeometry args={[0.12, 0.12, 7.32]} /><meshStandardMaterial color="#f4f4f4" /></mesh>
      <mesh position={[x > 0 ? 1.1 : -1.1, 1.2, 0]}><boxGeometry args={[0.04, 2.4, 7.3]} /><meshBasicMaterial color="#fff" transparent opacity={0.18} /></mesh>
    </group>
  );
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.06, 0]} receiveShadow><planeGeometry args={[L + 16, Wd + 16]} /><meshStandardMaterial color="#2b6b2e" roughness={1} /></mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[L, Wd]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.1, 0]} receiveShadow><circleGeometry args={[220, 48]} /><meshStandardMaterial color="#35363b" roughness={1} /></mesh>
      {goal(-L / 2)}{goal(L / 2)}
    </group>
  );
}

export function Structures({ cfg, lampMats }: { cfg: StadiumConfig; lampMats: React.MutableRefObject<THREE.MeshStandardMaterial[]> }) {
  const push = (m: THREE.MeshStandardMaterial | null) => { if (m && !lampMats.current.includes(m)) lampMats.current.push(m); };
  return (
    <group>
      {cfg.walls.map((w, i) => (
        <mesh key={i} position={w.pos} castShadow receiveShadow><boxGeometry args={w.size} /><meshStandardMaterial color={w.color ?? '#ccc'} roughness={0.9} /></mesh>
      ))}
      {cfg.roofs.map((r, i) => (
        <group key={i}>
          <mesh position={r.pos} rotation-x={r.rot ?? 0} castShadow receiveShadow><boxGeometry args={r.size} /><meshStandardMaterial color={r.color ?? '#f1f2f6'} roughness={0.8} /></mesh>
          {[-45, -22, 0, 22, 45].map((x) => (
            <mesh key={x} position={[x, r.pos[1] / 2, r.pos[2] + r.size[2] / 2 - 1]} castShadow><boxGeometry args={[0.5, r.pos[1], 0.5]} /><meshStandardMaterial color="#d8dae2" /></mesh>
          ))}
        </group>
      ))}
      {cfg.towers.map((t, i) => {
        const dir = Math.atan2(-t.pos[0], -t.pos[1]); // painel voltado ao gramado
        return (
          <group key={i} position={[t.pos[0], 0, t.pos[1]]} rotation-y={dir + Math.PI}>
            <mesh position={[0, t.height / 2, 0]} castShadow><boxGeometry args={[0.7, t.height, 0.7]} /><meshStandardMaterial color="#8d9099" /></mesh>
            <mesh position={[0, t.height - 3, -0.6]}>
              <boxGeometry args={[7, 5.5, 0.5]} />
              <meshStandardMaterial ref={push} color="#cfd2da" emissive="#fff7da" emissiveIntensity={0} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
