import * as THREE from 'three';
import type { SectorConfig } from '../types';

export function sectorWidth(s: SectorConfig) {
  const aisles = Math.floor((s.seatsPerRow - 1) / s.aisleEvery);
  return s.seatsPerRow * s.seatPitch + aisles * s.aisleWidth;
}
export function localSeat(s: SectorConfig, row: number, seat: number): THREE.Vector3 {
  const aisles = Math.floor(seat / s.aisleEvery);
  const x = seat * s.seatPitch + aisles * s.aisleWidth + s.seatPitch / 2 - sectorWidth(s) / 2;
  return new THREE.Vector3(x, s.baseY + row * s.rowRise + 0.22, row * s.rowDepth + s.rowDepth * 0.35);
}
export function sectorMatrix(s: SectorConfig) {
  const m = new THREE.Matrix4();
  m.compose(new THREE.Vector3(s.origin[0], 0, s.origin[1]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.heading, 0)), new THREE.Vector3(1, 1, 1));
  return m;
}
export function worldSeat(s: SectorConfig, row: number, seat: number) {
  return localSeat(s, row, seat).applyMatrix4(sectorMatrix(s));
}
/** Olho de um torcedor sentado. */
export function eyeFor(s: SectorConfig, row: number, seat: number, eyeHeight: number) {
  const p = worldSeat(s, row, seat); p.y += eyeHeight - 0.22;
  return p;
}
