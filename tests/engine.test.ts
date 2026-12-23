import { describe, expect, it } from 'vitest';
import { eyeFor, sectorWidth, worldSeat } from '../src/stadium-engine/seatMath';
import { vilaBelmiro } from '../src/stadiums/vila-belmiro/config';
import { baselineSold } from '../src/store/useStore';

describe('seatMath', () => {
  it('cada setor tem largura positiva e assentos acima do chão', () => {
    for (const s of vilaBelmiro.sectors) {
      expect(sectorWidth(s)).toBeGreaterThan(5);
      expect(worldSeat(s, 0, 0).y).toBeGreaterThan(0);
    }
  });
  it('assentos de filas mais altas ficam mais altos e mais longe do campo', () => {
    const s = vilaBelmiro.sectors.find((x) => x.id === 'coberta-dp')!;
    const a = worldSeat(s, 0, 10), b = worldSeat(s, 8, 10);
    expect(b.y).toBeGreaterThan(a.y);
    expect(Math.abs(b.z)).toBeGreaterThan(Math.abs(a.z));
  });
  it('olho do torcedor fica acima do assento', () => {
    const s = vilaBelmiro.sectors[1];
    expect(eyeFor(s, 2, 5, 1.2).y).toBeGreaterThan(worldSeat(s, 2, 5).y);
  });
});
describe('disponibilidade demonstrativa', () => {
  it('é determinística por partida e diferente entre partidas', () => {
    const a1 = baselineSold('m1', vilaBelmiro), a2 = baselineSold('m1', vilaBelmiro), b = baselineSold('m2', vilaBelmiro);
    expect(a1).toBe(a2); expect([...a1].join()).not.toBe([...b].join());
  });
});
