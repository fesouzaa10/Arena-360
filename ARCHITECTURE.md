# Arquitetura

**Stack:** React 18 + TypeScript + Vite, React Router (HashRouter), Zustand (persist), three + @react-three/fiber + drei, GSAP.

## Pastas
- `src/stadium-engine/` — motor reutilizável (nada específico de estádio): `StadiumCanvas` (cena, câmera, dia/noite, voo), `SectorMesh` (InstancedMesh de assentos/degraus + proxy de raycast), `Environment` (gramado, estruturas, refletores), `seatMath`, `textures`.
- `src/stadiums/<id>/config.ts` — **dados** de cada estádio (`StadiumConfig`); `src/stadiums/index.ts` é o registro.
- `src/data/catalog.ts` — clubes, estádios (metadados), campeonatos e partidas **fictícias**.
- `src/store/useStore.ts` — sessão demo, noite, vendas, reservas, ingressos; `buildResolver` calcula o status de cada assento.
- `src/features/checkout/` — fluxo em 4 etapas. `src/pages/` — Home, Catalog (clube/estádio), Experience, User.

## Motor 3D
Cada setor é um bloco com frame local (x ao longo da bancada, z para trás, y para cima), `origin` + `heading`, filas, assentos, corredores. `seatMath` converte (setor, fila, assento) em posição mundial — usado tanto para renderizar quanto para posicionar a câmera. Seleção: um box transparente por setor serve de proxy de raycast e de destaque. A câmera tem dois modos: órbita (mapa) e assento (olhar livre via arrasto/roda/toque). Transições com GSAP (posição em arco, slerp de rotação, FOV).

## Disponibilidade
Por partida: vendidos "de fundo" determinísticos (demo) + vendidos pelo usuário + reservas (10 min, expiram) + bloqueados (setor em reforma/proprietários). ⚠ Local e inseguro por natureza; o backend deve usar transação + `UNIQUE(matchId, seatId)`.

## Novo estádio
1. Criar `src/stadiums/<id>/config.ts` (setores, tetos, torres, câmera). 2. Registrar em `stadiums/index.ts` com `status3d: 'available'`. 3. Garantir partidas em `catalog.ts`. Nenhuma alteração no motor. Para GLB: carregar via drei `useGLTF` em um componente de `Structures` por config (a implementar na v0.2).
## Novo clube
Adicionar em `clubs` (+ `stadiumIds`) e, se necessário, em `stadiumMeta.clubIds`. Um clube pode ter vários estádios e vice-versa (ex.: Maracanã).

## Backend (v0.4)
NestJS + Prisma + PostgreSQL: ver `docs/DATABASE.md`. O store local mapeia 1:1 para os serviços (`reserve`, `release`, `commit`).
