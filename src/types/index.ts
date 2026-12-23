export type SeatStatus = 'available' | 'selected' | 'reserved' | 'sold' | 'blocked' | 'mine';
export type SectorAccess = 'open' | 'renovation' | 'owners';

/** Setor = bloco de arquibancada descrito geometricamente. Frame local: x ao longo da bancada, z para trás (longe do gramado), y para cima. */
export interface SectorConfig {
  id: string; name: string; street: string; basePrice: number;
  access: SectorAccess; accessible?: boolean;
  origin: [number, number]; heading: number;
  rows: number; seatsPerRow: number; baseY: number; rowRise: number; rowDepth: number;
  seatPitch: number; aisleEvery: number; aisleWidth: number;
  seatColors: [string, string]; defaultRow: number;
}
export interface RoofConfig { pos: [number, number, number]; size: [number, number, number]; rot?: number; color?: string }
export interface LightTower { pos: [number, number]; height: number }
export interface StadiumConfig {
  id: string; name: string; city: string; capacity?: number; capacityNote?: string;
  clubIds: string[]; status3d: 'available' | 'soon';
  field: { length: number; width: number };
  sectors: SectorConfig[]; roofs: RoofConfig[]; towers: LightTower[];
  walls: { pos: [number, number, number]; size: [number, number, number]; color?: string }[];
  camera: { map: { position: [number, number, number]; target: [number, number, number]; fov: number; minDistance: number; maxDistance: number; maxPolar: number }; eyeHeight: number; seatFov: number };
  panoramas: string[]; thumbnail?: string; assetsNote: string;
}
export interface Club { id: string; name: string; short: string; city: string; state: string; colors: [string, string]; stadiumIds: string[]; }
export interface Championship { id: string; name: string }
export interface Match {
  id: string; homeId: string; awayId: string; stadiumId: string; championshipId: string;
  date: string; tag?: string; priceFrom: number; demo: true;
}
export interface SeatRef { sectorId: string; row: number; seat: number } // 0-based
export interface Ticket {
  id: string; orderId: string; matchId: string; sectorId: string; sectorName: string;
  row: number; seat: number; kind: 'inteira' | 'meia'; price: number; holder: string; createdAt: number;
}
export interface Reservation { id: string; matchId: string; keys: string[]; expires: number }
