import * as THREE from 'three';
import { rng } from '../utils/format';

/** Gramado procedural: listras de corte, manchas de tonalidade e marcações regulamentares. */
export function createFieldTexture(length: number, width: number) {
  const W = 2048, H = Math.round((2048 * width) / length);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!; const r = rng(7);
  const stripes = 14;
  for (let i = 0; i < stripes; i++) { g.fillStyle = i % 2 ? '#2f7d31' : '#3a8f3a'; g.fillRect((i * W) / stripes, 0, W / stripes + 1, H); }
  for (let i = 0; i < 260; i++) {
    const x = r() * W, y = r() * H, rad = 40 + r() * 140, d = r() > 0.5;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, d ? 'rgba(20,70,20,.16)' : 'rgba(120,190,80,.12)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const s = W / length; g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = Math.max(3, 0.14 * s); g.lineCap = 'square';
  const cx = W / 2, cy = H / 2, L = (m: number) => m * s;
  g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, W - g.lineWidth, H - g.lineWidth);
  g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, H); g.stroke();
  g.beginPath(); g.arc(cx, cy, L(9.15), 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, L(0.3), 0, 7); g.fill();
  for (const side of [0, 1]) {
    const sx = side ? W : 0, dir = side ? -1 : 1;
    g.strokeRect(side ? W - L(16.5) : 0, cy - L(20.16), L(16.5), L(40.32));
    g.strokeRect(side ? W - L(5.5) : 0, cy - L(9.16), L(5.5), L(18.32));
    g.beginPath(); g.arc(sx + dir * L(11), cy, L(0.3), 0, 7); g.fill();
    g.beginPath(); g.arc(sx + dir * L(11), cy, L(9.15), side ? Math.PI - 0.93 : -0.93, side ? Math.PI + 0.93 : 0.93); g.stroke();
    for (const cyy of [0, H]) { g.beginPath(); g.arc(sx, cyy, L(1), 0, 7); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** Céu com nuvens (usado na vista do assento). */
export function createSkyTexture() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d')!;
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  gr.addColorStop(0, '#2f6fc0'); gr.addColorStop(0.45, '#7fb2e6'); gr.addColorStop(0.5, '#cfe3f5'); gr.addColorStop(1, '#8fa07a');
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  const r = rng(21);
  for (let i = 0; i < 70; i++) {
    const x = r() * 2048, y = 120 + r() * 300, n = 6 + Math.floor(r() * 8);
    for (let k = 0; k < n; k++) {
      const rx = x + (r() - 0.5) * 260, ry = y + (r() - 0.5) * 50, rad = 40 + r() * 70;
      const rg = g.createRadialGradient(rx, ry, 0, rx, ry, rad);
      rg.addColorStop(0, 'rgba(255,255,255,.85)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg; g.fillRect(rx - rad, ry - rad, rad * 2, rad * 2);
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
