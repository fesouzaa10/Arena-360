import type { SectorConfig, StadiumConfig } from '../../types';

const base = { seatPitch: 0.58, aisleEvery: 22, aisleWidth: 1.1, rowRise: 0.42, rowDepth: 0.82 };
const sec = (o: Partial<SectorConfig> & Pick<SectorConfig, 'id' | 'name' | 'street' | 'origin' | 'heading' | 'rows' | 'seatsPerRow' | 'baseY'>): SectorConfig => ({
  basePrice: 266.67, access: 'open', seatColors: ['#15161a', '#d7dae2'], defaultRow: 3, ...base, ...o,
});

/**
 * Vila Belmiro — geometria PROCEDURAL baseada nos frames de referência (projeto conceito).
 * Medidas aproximadas e NÃO oficiais. Nomes dos setores seguem as referências.
 */
export const vilaBelmiro: StadiumConfig = {
  id: 'vila-belmiro', name: 'Vila Belmiro', city: 'Santos, SP',
  clubIds: ['santos'], status3d: 'available',
  capacityNote: 'Capacidade oficial não verificada nesta versão.',
  field: { length: 105, width: 68 },
  sectors: [
    sec({ id: 'pcr-pmr', name: 'PCR e PMR (acessível)', street: 'Rua Dom Pedro I', origin: [-42, -39], heading: Math.PI, rows: 2, seatsPerRow: 26, baseY: 0.5, accessible: true, aisleEvery: 99, defaultRow: 0, seatColors: ['#e9c53c', '#e9c53c'] }),
    sec({ id: 'terrea-dp', name: 'Cadeira Térrea Dom Pedro', street: 'Rua Dom Pedro I', origin: [8.5, -39], heading: Math.PI, rows: 6, seatsPerRow: 140, baseY: 0.5, defaultRow: 2 }),
    sec({ id: 'social-dp', name: 'Cadeira Social Dom Pedro', street: 'Rua Dom Pedro I', origin: [-31, -46], heading: Math.PI, rows: 12, seatsPerRow: 62, baseY: 3.6, rowRise: 0.45 }),
    sec({ id: 'cativa-dp', name: 'Cadeira Cativa Dom Pedro', street: 'Rua Dom Pedro I', origin: [0, -46], heading: Math.PI, rows: 12, seatsPerRow: 40, baseY: 3.6, rowRise: 0.45, access: 'owners' }),
    sec({ id: 'coberta-dp', name: 'Cadeira Coberta Dom Pedro', street: 'Rua Dom Pedro I', origin: [31, -46], heading: Math.PI, rows: 12, seatsPerRow: 62, baseY: 3.6, rowRise: 0.45 }),
    sec({ id: 'social-pi', name: 'Cadeira Social Princesa Isabel', street: 'Rua Princesa Isabel', origin: [0, 39], heading: 0, rows: 14, seatsPerRow: 150, baseY: 0.5, seatColors: ['#8a8f9c', '#e4e6ec'] }),
    sec({ id: 'cosmo-damiao', name: 'Arquibancada Cosmo Damião', street: 'Portões 7 e 8', origin: [-58, 0], heading: -Math.PI / 2, basePrice: 240, rows: 16, seatsPerRow: 110, baseY: 0.4, access: 'renovation', seatColors: ['#15161a', '#2b2d34'] }),
    sec({ id: 'leste', name: 'Arquibancada Leste (demonstrativa)', street: 'Portões 1 e 2', origin: [58, 0], heading: Math.PI / 2, basePrice: 240, rows: 16, seatsPerRow: 110, baseY: 0.4 }),
  ],
  roofs: [{ pos: [0, 13.4, -56], size: [100, 0.5, 20], rot: -0.06 }],
  towers: [{ pos: [-64, -46], height: 34 }, { pos: [64, -46], height: 34 }, { pos: [-64, 46], height: 34 }, { pos: [64, 46], height: 34 }],
  walls: [
    { pos: [0, 5, -57.2], size: [100, 10, 0.5], color: '#e8eaf0' },
    { pos: [0, 4, 52.5], size: [100, 8, 0.4], color: '#cfd2da' },
    { pos: [-72.5, 4.5, 0], size: [0.4, 9, 70], color: '#cfd2da' },
    { pos: [72.5, 4.5, 0], size: [0.4, 9, 70], color: '#cfd2da' },
    { pos: [0, 0.6, -35.2], size: [106, 1.2, 0.3], color: '#111' },
    { pos: [0, 0.6, 35.2], size: [106, 1.2, 0.3], color: '#111' },
    { pos: [-53.7, 0.6, 0], size: [0.3, 1.2, 70], color: '#111' },
    { pos: [53.7, 0.6, 0], size: [0.3, 1.2, 70], color: '#111' },
  ],
  camera: {
    map: { position: [78, 92, 96], target: [0, 0, -2], fov: 38, minDistance: 25, maxDistance: 190, maxPolar: Math.PI * 0.47 },
    eyeHeight: 1.2, seatFov: 68,
  },
  panoramas: [],
  assetsNote: 'Sem GLB/panoramas autorizados: geometria procedural. Ver docs/ASSETS.md.',
};
