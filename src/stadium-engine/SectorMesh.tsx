import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { SeatStatus, SectorConfig } from '../types';
import { localSeat, sectorMatrix, sectorWidth } from './seatMath';

const STATUS_COLOR: Record<SeatStatus, string> = {
  available: '', selected: '#f7c83d', reserved: '#f08a24', sold: '#2c2e35', blocked: '#23252b', mine: '#19e06b',
};
let seatGeo: THREE.BufferGeometry | null = null;
function getSeatGeo() {
  if (seatGeo) return seatGeo;
  const base = new THREE.BoxGeometry(0.46, 0.07, 0.4); base.translate(0, 0, 0);
  const back = new THREE.BoxGeometry(0.46, 0.38, 0.07); back.translate(0, 0.2, 0.17);
  return (seatGeo = mergeGeometries([base, back])!);
}

export interface HoverInfo { sectorId: string; x: number; y: number }
interface Props {
  sector: SectorConfig; statusOf: (s: string, r: number, c: number) => SeatStatus; statusVersion: number;
  highlighted: boolean; night: boolean; onHover: (h: HoverInfo | null) => void;
  onPick: (sectorId: string, hint: { row: number; seat: number }) => void; interactive: boolean;
}

export function SectorMesh({ sector: s, statusOf, statusVersion, highlighted, onHover, onPick, interactive }: Props) {
  const seats = useRef<THREE.InstancedMesh>(null!);
  const steps = useRef<THREE.InstancedMesh>(null!);
  const hit = useRef<THREE.Mesh>(null!);
  const W = sectorWidth(s);
  const m4 = useMemo(() => sectorMatrix(s), [s]);
  const inv = useMemo(() => m4.clone().invert(), [m4]);
  const total = s.rows * s.seatsPerRow;
  const aisles = Math.floor((s.seatsPerRow - 1) / s.aisleEvery);

  // geometria estática (instâncias de assentos + degraus), montada uma vez por setor
  useEffect(() => {
    const d = new THREE.Object3D(); let i = 0;
    for (let r = 0; r < s.rows; r++) for (let c = 0; c < s.seatsPerRow; c++) {
      d.position.copy(localSeat(s, r, c)); d.position.y -= 0.18; d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1);
      d.updateMatrix(); seats.current.setMatrixAt(i++, d.matrix);
    }
    seats.current.instanceMatrix.needsUpdate = true;
    // degraus: 1 caixa por fila + faixas de escada (amarelo/preto) nos corredores
    let k = 0;
    for (let r = 0; r < s.rows; r++) {
      const h = s.baseY + r * s.rowRise + 0.02;
      d.position.set(0, h / 2, r * s.rowDepth + s.rowDepth / 2); d.scale.set(W, h, s.rowDepth); d.updateMatrix(); steps.current.setMatrixAt(k, d.matrix);
      steps.current.setColorAt(k++, new THREE.Color('#3b3d44'));
      for (let a = 0; a < aisles; a++) {
        const ax = (a + 1) * s.aisleEvery * s.seatPitch + a * s.aisleWidth + s.aisleWidth / 2 - W / 2;
        d.position.set(ax, h + 0.01, r * s.rowDepth + s.rowDepth / 2); d.scale.set(s.aisleWidth, 0.03, s.rowDepth * 0.92); d.updateMatrix();
        steps.current.setMatrixAt(k, d.matrix); steps.current.setColorAt(k++, new THREE.Color(r % 2 ? '#f2c230' : '#16171a'));
      }
    }
    steps.current.count = k; steps.current.instanceMatrix.needsUpdate = true; if (steps.current.instanceColor) steps.current.instanceColor.needsUpdate = true;
  }, [s, W, aisles]);

  // cores por estado (re-executa quando disponibilidade/seleção muda)
  useEffect(() => {
    const col = new THREE.Color(); let i = 0;
    for (let r = 0; r < s.rows; r++) for (let c = 0; c < s.seatsPerRow; c++) {
      const st = statusOf(s.id, r, c);
      col.set(STATUS_COLOR[st] || s.seatColors[r % 2]);
      seats.current.setColorAt(i++, col);
    }
    if (seats.current.instanceColor) seats.current.instanceColor.needsUpdate = true;
  }, [s, statusOf, statusVersion]);

  useFrame((_, dt) => {
    const mat = hit.current.material as THREE.MeshBasicMaterial;
    mat.opacity += ((highlighted ? 0.22 : 0) - mat.opacity) * Math.min(1, dt * 10);
  });

  const H = s.baseY + s.rows * s.rowRise + 0.6, D = s.rows * s.rowDepth;
  const onMove = (e: any) => { e.stopPropagation(); onHover({ sectorId: s.id, x: e.nativeEvent.clientX, y: e.nativeEvent.clientY }); };
  const toHint = (e: any) => {
    const p = e.point.clone().applyMatrix4(inv);
    const row = Math.max(0, Math.min(s.rows - 1, Math.floor(p.z / s.rowDepth)));
    const seat = Math.max(0, Math.min(s.seatsPerRow - 1, Math.floor((p.x + W / 2) / (W / s.seatsPerRow))));
    return { row, seat };
  };
  return (
    <group matrixAutoUpdate={false} matrix={m4}>
      <instancedMesh ref={seats} args={[getSeatGeo(), undefined, total]} frustumCulled={false} raycast={() => null}>
        <meshStandardMaterial roughness={0.7} metalness={0.05} />
      </instancedMesh>
      <instancedMesh ref={steps} args={[new THREE.BoxGeometry(1, 1, 1), undefined, s.rows * (1 + aisles)]} frustumCulled={false} raycast={() => null} castShadow receiveShadow>
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      {/* proxy de raycast + destaque do setor */}
      <mesh ref={hit} position={[0, H / 2, D / 2]}
        onPointerMove={interactive ? onMove : undefined} onPointerOut={interactive ? () => onHover(null) : undefined}
        onClick={interactive ? (e) => { e.stopPropagation(); onPick(s.id, toHint(e)); } : undefined}>
        <boxGeometry args={[W + 0.2, H, D + 0.2]} />
        <meshBasicMaterial color="#f7c83d" transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
