import { hash, rng } from '../utils/format';

/** QR DEMONSTRATIVO: padrão pseudoaleatório com marcadores de canto. Não codifica dados e não inicia cobrança. */
export function DemoQR({ seed, size = 112, dark = '#111', light = '#fff' }: { seed: string; size?: number; dark?: string; light?: string }) {
  const N = 29, r = rng(hash(seed)); const cells: JSX.Element[] = [];
  const finder = (x: number, y: number) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!finder(x, y) && r() > 0.52) cells.push(<rect key={x + '-' + y} x={x} y={y} width="1" height="1" />);
  const F = (x: number, y: number) => (<g key={x + ',' + y} transform={`translate(${x} ${y})`}><rect width="7" height="7" /><rect x="1" y="1" width="5" height="5" fill={light} /><rect x="2" y="2" width="3" height="3" /></g>);
  return (
    <svg width={size} height={size} viewBox={`-1 -1 ${N + 2} ${N + 2}`} role="img" aria-label="QR Code demonstrativo (não funcional)" shapeRendering="crispEdges">
      <rect x="-1" y="-1" width={N + 2} height={N + 2} fill={light} /><g fill={dark}>{cells}{F(0, 0)}{F(N - 7, 0)}{F(0, N - 7)}</g>
    </svg>
  );
}
