import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Reservation, SeatStatus, StadiumConfig, Ticket } from '../types';
import { hash, rng, seatKey } from '../utils/format';

export const RESERVATION_MS = 10 * 60 * 1000;

interface Session { name: string; email: string; favoriteClub: string }
interface State {
  night: boolean; session: Session | null;
  sold: Record<string, string[]>;       // matchId -> chaves vendidas (compradas aqui)
  tickets: Ticket[]; reservations: Reservation[];
  toggleNight: () => void;
  login: (s: Session) => void; logout: () => void;
  reserve: (matchId: string, keys: string[]) => string | null;
  release: (id: string) => void; purgeExpired: () => void;
  commit: (resId: string, tickets: Omit<Ticket, 'id' | 'createdAt'>[]) => Ticket[];
}

/**
 * ⚠ Persistência LOCAL e demonstrativa. Não é mecanismo seguro de venda:
 * o backend (v0.4) deve usar transações + UNIQUE(matchId, seatId).
 */
export const useStore = create<State>()(persist((set, get) => ({
  night: false, session: null, sold: {}, tickets: [], reservations: [],
  toggleNight: () => set((s) => ({ night: !s.night })),
  login: (session) => set({ session }), logout: () => set({ session: null }),
  reserve: (matchId, keys) => {
    get().purgeExpired();
    const st = get();
    const taken = new Set([...(st.sold[matchId] ?? []), ...st.reservations.filter((r) => r.matchId === matchId).flatMap((r) => r.keys)]);
    if (keys.some((k) => taken.has(k))) return null;
    const id = 'res_' + Math.random().toString(36).slice(2, 9);
    set({ reservations: [...st.reservations, { id, matchId, keys, expires: Date.now() + RESERVATION_MS }] });
    return id;
  },
  release: (id) => set((s) => ({ reservations: s.reservations.filter((r) => r.id !== id) })),
  purgeExpired: () => {
    const now = Date.now();
    if (get().reservations.some((r) => r.expires <= now)) set((s) => ({ reservations: s.reservations.filter((r) => r.expires > now) }));
  },
  commit: (resId, items) => {
    const st = get(); const res = st.reservations.find((r) => r.id === resId);
    if (!res) return [];
    const created = items.map((t, i) => ({ ...t, id: 'TKT-' + Math.random().toString(36).slice(2, 8).toUpperCase() + i, createdAt: Date.now() }));
    set({
      sold: { ...st.sold, [res.matchId]: [...(st.sold[res.matchId] ?? []), ...res.keys] },
      tickets: [...created, ...st.tickets], reservations: st.reservations.filter((r) => r.id !== resId),
    });
    return created;
  },
}), { name: 'arena360-v0.1', partialize: (s) => ({ night: s.night, session: s.session, sold: s.sold, tickets: s.tickets, reservations: s.reservations }) }));

/** Vendidos "de fundo" (demonstrativo), determinísticos por partida. */
const baselineCache = new Map<string, Set<string>>();
export function baselineSold(matchId: string, cfg: StadiumConfig): Set<string> {
  const ck = matchId + cfg.id; const hit = baselineCache.get(ck); if (hit) return hit;
  const r = rng(hash(ck)); const out = new Set<string>();
  const fill = 0.25 + r() * 0.3;
  for (const s of cfg.sectors) for (let row = 0; row < s.rows; row++) for (let seat = 0; seat < s.seatsPerRow; seat++) {
    const lowRowBias = 1 - row / (s.rows * 1.6);
    if (r() < fill * lowRowBias + 0.05) out.add(seatKey(s.id, row, seat));
  }
  baselineCache.set(ck, out); return out;
}

export function seatStatus(cfg: StadiumConfig, matchId: string, key: string, st: Pick<State, 'sold' | 'reservations' | 'tickets'>, sectorId: string): SeatStatus {
  const sector = cfg.sectors.find((s) => s.id === sectorId)!;
  if (sector.access !== 'open') return 'blocked';
  if (st.tickets.some((t) => t.matchId === matchId && seatKey(t.sectorId, t.row, t.seat) === key)) return 'mine';
  if (st.sold[matchId]?.includes(key)) return 'sold';
  if (baselineSold(matchId, cfg).has(key)) return 'sold';
  const now = Date.now();
  if (st.reservations.some((r) => r.matchId === matchId && r.expires > now && r.keys.includes(key))) return 'reserved';
  return 'available';
}

/** Resolver rápido (Sets) usado pelo motor 3D para pintar milhares de assentos. */
export function buildResolver(cfg: StadiumConfig, matchId: string, st: Pick<State, 'sold' | 'reservations' | 'tickets'>, selected: Set<string>) {
  const now = Date.now();
  const sold = new Set(st.sold[matchId] ?? []);
  const base = baselineSold(matchId, cfg);
  const mine = new Set(st.tickets.filter((t) => t.matchId === matchId).map((t) => seatKey(t.sectorId, t.row, t.seat)));
  const res = new Set(st.reservations.filter((r) => r.matchId === matchId && r.expires > now).flatMap((r) => r.keys));
  const closed = new Set(cfg.sectors.filter((s) => s.access !== 'open').map((s) => s.id));
  return (sectorId: string, row: number, seat: number): SeatStatus => {
    if (closed.has(sectorId)) return 'blocked';
    const k = seatKey(sectorId, row, seat);
    if (mine.has(k)) return 'mine';
    if (selected.has(k)) return 'selected';
    if (sold.has(k) || base.has(k)) return 'sold';
    if (res.has(k)) return 'reserved';
    return 'available';
  };
}
