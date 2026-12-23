# Arena360

**Experiência demonstrativa de compra de ingressos de futebol com visualização interativa de estádios em 3D.**

O Arena360 é um projeto de desenvolvimento de software que explora a integração entre interfaces web, visualização tridimensional e seleção de assentos em estádios de futebol.

O protótipo utiliza a Vila Belmiro como primeiro ambiente 3D, com geometria procedural e navegação interativa.

> **Aviso:** projeto demonstrativo e educacional, sem vínculo oficial com clubes, estádios, federações ou empresas de ingressos. Não realiza pagamentos reais nem emite ingressos válidos.

## Funcionalidades

- Página inicial com filtros e catálogo de clubes e estádios.
- Catálogo com 14 clubes e 13 estádios cadastrados.
- Visualização interativa da Vila Belmiro em 3D.
- Oito setores com aproximadamente 8 mil assentos instanciados.
- Seleção de setores por interação 3D ou painel de navegação.
- Seleção de filas e assentos com validação.
- Movimentação de câmera e visualização da perspectiva do assento.
- Alternância entre iluminação diurna e noturna.
- Fluxo demonstrativo de checkout em quatro etapas.
- Reservas temporárias e disponibilidade simulada por partida.
- Ingressos digitais demonstrativos e persistência local.

## Tecnologias

- React 18
- TypeScript
- Vite
- React Router
- Three.js
- React Three Fiber
- React Three Drei
- Zustand
- GSAP

## Como executar

**Pré-requisitos:** Node.js e npm.

```bash
git clone <URL_DO_REPOSITORIO>
cd Arena360
npm install
npm run dev
```

O Vite disponibilizará o endereço local para acessar a aplicação.

### Outros comandos

```bash
npm run build
npm run build:single
npm run lint
npm test
```

## Arquitetura

O projeto separa o motor de visualização 3D das configurações individuais dos estádios.

- `src/stadium-engine/`: componentes e cálculos reutilizáveis do ambiente 3D.
- `src/stadiums/`: configurações específicas de cada estádio.
- `src/data/`: catálogo de clubes, estádios e partidas demonstrativas.
- `src/store/`: gerenciamento de estado e persistência local.
- `src/features/checkout/`: fluxo demonstrativo de compra.
- `src/pages/`: páginas e experiências da aplicação.

Mais detalhes em [ARCHITECTURE.md](ARCHITECTURE.md).

## Limitações atuais

- A geometria da Vila Belmiro é procedural e aproximada, não uma réplica arquitetônica oficial.
- Os demais estádios estão cadastrados, mas ainda não possuem ambientes 3D implementados.
- A disponibilidade de assentos e as reservas são simuladas localmente.
- Não existe backend, autenticação ou processamento de pagamentos reais.
- Os ingressos e QR Codes são demonstrativos.
- A fidelidade visual e a compatibilidade com dispositivos reais ainda possuem pontos a aprimorar.

## Testes e qualidade

O projeto possui testes automatizados com Vitest, verificação de tipos com TypeScript e análise estática com ESLint.

As verificações mais recentes foram concluídas com sucesso:

- Build de produção.
- ESLint sem erros.
- 4 testes automatizados aprovados.
- Auditoria de dependências sem vulnerabilidades reportadas.

## Roadmap

- Aprimoramento da fidelidade visual do ambiente 3D.
- Implementação de novos estádios.
- Integração de modelos 3D autorizados.
- Desenvolvimento de backend com NestJS, Prisma e PostgreSQL.
- Autenticação e gerenciamento de usuários.
- Painel administrativo e testes de ponta a ponta.

## Status

**Versão atual: v0.1 — protótipo demonstrativo.**

Projeto em desenvolvimento.
