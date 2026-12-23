import type { Championship, Club, Match } from '../types';

export const clubs: Club[] = [
  { id: 'santos', name: 'Santos', short: 'SAN', city: 'Santos', state: 'SP', colors: ['#ffffff', '#111111'], stadiumIds: ['vila-belmiro'] },
  { id: 'corinthians', name: 'Corinthians', short: 'COR', city: 'São Paulo', state: 'SP', colors: ['#ffffff', '#111111'], stadiumIds: ['neo-quimica-arena'] },
  { id: 'palmeiras', name: 'Palmeiras', short: 'PAL', city: 'São Paulo', state: 'SP', colors: ['#1d8a4b', '#ffffff'], stadiumIds: ['allianz-parque'] },
  { id: 'sao-paulo', name: 'São Paulo', short: 'SPA', city: 'São Paulo', state: 'SP', colors: ['#d9202b', '#111111'], stadiumIds: ['morumbis'] },
  { id: 'flamengo', name: 'Flamengo', short: 'FLA', city: 'Rio de Janeiro', state: 'RJ', colors: ['#d9202b', '#111111'], stadiumIds: ['maracana'] },
  { id: 'fluminense', name: 'Fluminense', short: 'FLU', city: 'Rio de Janeiro', state: 'RJ', colors: ['#7a1f3d', '#1d8a4b'], stadiumIds: ['maracana'] },
  { id: 'botafogo', name: 'Botafogo', short: 'BOT', city: 'Rio de Janeiro', state: 'RJ', colors: ['#111111', '#ffffff'], stadiumIds: ['nilton-santos'] },
  { id: 'vasco', name: 'Vasco', short: 'VAS', city: 'Rio de Janeiro', state: 'RJ', colors: ['#111111', '#ffffff'], stadiumIds: ['sao-januario'] },
  { id: 'atletico-mg', name: 'Atlético-MG', short: 'CAM', city: 'Belo Horizonte', state: 'MG', colors: ['#111111', '#ffffff'], stadiumIds: ['arena-mrv'] },
  { id: 'cruzeiro', name: 'Cruzeiro', short: 'CRU', city: 'Belo Horizonte', state: 'MG', colors: ['#1e4fb0', '#ffffff'], stadiumIds: ['mineirao'] },
  { id: 'gremio', name: 'Grêmio', short: 'GRE', city: 'Porto Alegre', state: 'RS', colors: ['#2a8fd1', '#111111'], stadiumIds: ['arena-gremio'] },
  { id: 'internacional', name: 'Internacional', short: 'INT', city: 'Porto Alegre', state: 'RS', colors: ['#d9202b', '#ffffff'], stadiumIds: ['beira-rio'] },
  { id: 'athletico-pr', name: 'Athletico Paranaense', short: 'CAP', city: 'Curitiba', state: 'PR', colors: ['#d9202b', '#111111'], stadiumIds: ['arena-baixada'] },
  { id: 'coritiba', name: 'Coritiba', short: 'CFC', city: 'Curitiba', state: 'PR', colors: ['#1d8a4b', '#ffffff'], stadiumIds: ['couto-pereira'] },
  // Adversário fictício de catálogo (sem estádio nesta versão)
  { id: 'bahia', name: 'Bahia', short: 'BAH', city: 'Salvador', state: 'BA', colors: ['#1e4fb0', '#d9202b'], stadiumIds: [] },
];

/** Metadados de catálogo dos estádios (a geometria 3D vive em src/stadiums). Capacidades não verificadas = omitidas. */
export const stadiumMeta = [
  { id: 'vila-belmiro', name: 'Vila Belmiro', city: 'Santos', state: 'SP', clubIds: ['santos'] },
  { id: 'neo-quimica-arena', name: 'Neo Química Arena', city: 'São Paulo', state: 'SP', clubIds: ['corinthians'] },
  { id: 'allianz-parque', name: 'Allianz Parque', city: 'São Paulo', state: 'SP', clubIds: ['palmeiras'] },
  { id: 'morumbis', name: 'MorumBIS', city: 'São Paulo', state: 'SP', clubIds: ['sao-paulo'] },
  { id: 'maracana', name: 'Maracanã', city: 'Rio de Janeiro', state: 'RJ', clubIds: ['flamengo', 'fluminense'] },
  { id: 'nilton-santos', name: 'Estádio Nilton Santos', city: 'Rio de Janeiro', state: 'RJ', clubIds: ['botafogo'] },
  { id: 'sao-januario', name: 'São Januário', city: 'Rio de Janeiro', state: 'RJ', clubIds: ['vasco'] },
  { id: 'arena-mrv', name: 'Arena MRV', city: 'Belo Horizonte', state: 'MG', clubIds: ['atletico-mg'] },
  { id: 'mineirao', name: 'Mineirão', city: 'Belo Horizonte', state: 'MG', clubIds: ['cruzeiro'] },
  { id: 'arena-gremio', name: 'Arena do Grêmio', city: 'Porto Alegre', state: 'RS', clubIds: ['gremio'] },
  { id: 'beira-rio', name: 'Beira-Rio', city: 'Porto Alegre', state: 'RS', clubIds: ['internacional'] },
  { id: 'arena-baixada', name: 'Arena da Baixada', city: 'Curitiba', state: 'PR', clubIds: ['athletico-pr'] },
  { id: 'couto-pereira', name: 'Couto Pereira', city: 'Curitiba', state: 'PR', clubIds: ['coritiba'] },
];

export const championships: Championship[] = [
  { id: 'brasileirao', name: 'Brasileirão (fictício)' },
  { id: 'copa-br', name: 'Copa do Brasil (fictícia)' },
];

// Partidas FICTÍCIAS de demonstração (datas em dez/2026).
const m = (id: string, homeId: string, awayId: string, stadiumId: string, date: string, priceFrom: number, tag?: string, championshipId = 'brasileirao'): Match =>
  ({ id, homeId, awayId, stadiumId, championshipId, date, tag, priceFrom, demo: true });

export const matches: Match[] = [
  m('san-pal', 'santos', 'palmeiras', 'vila-belmiro', '2026-12-06T16:00', 240, 'Clássico'),
  m('san-bah', 'santos', 'bahia', 'vila-belmiro', '2026-12-09T21:30', 240),
  m('san-gre', 'santos', 'gremio', 'vila-belmiro', '2026-12-13T16:00', 240, 'Última rodada'),
  m('cor-sao', 'corinthians', 'sao-paulo', 'neo-quimica-arena', '2026-12-06T18:30', 180, 'Majestoso'),
  m('pal-cor', 'palmeiras', 'corinthians', 'allianz-parque', '2026-12-10T21:30', 200, 'Derby'),
  m('fla-flu', 'flamengo', 'fluminense', 'maracana', '2026-12-07T20:00', 150, 'Fla-Flu'),
  m('bot-vas', 'botafogo', 'vasco', 'nilton-santos', '2026-12-12T19:00', 120),
  m('cam-cru', 'atletico-mg', 'cruzeiro', 'arena-mrv', '2026-12-13T16:00', 130, 'Clássico mineiro', 'copa-br'),
  m('gre-int', 'gremio', 'internacional', 'arena-gremio', '2026-12-14T20:00', 140, 'Gre-Nal'),
  m('cap-cfc', 'athletico-pr', 'coritiba', 'arena-baixada', '2026-12-11T20:00', 90, 'Atletiba'),
];

export const clubById = (id: string) => clubs.find((c) => c.id === id)!;
export const stadiumById = (id: string) => stadiumMeta.find((s) => s.id === id)!;
export const matchById = (id: string) => matches.find((x) => x.id === id);
export const matchesAt = (stadiumId: string) => matches.filter((x) => x.stadiumId === stadiumId);
export const matchesOf = (clubId: string) => matches.filter((x) => x.homeId === clubId || x.awayId === clubId);
