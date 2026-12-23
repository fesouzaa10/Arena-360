import { Link, NavLink } from 'react-router-dom';
import { ShieldIcon } from './Logo';
import { useStore } from '../store/useStore';
import { clubById } from '../data/catalog';
import type { Match } from '../types';
import { brl, shortDate } from '../utils/format';
import { stadiumById } from '../data/catalog';
import { stadiumConfigs } from '../stadiums';

export function Shell({ children }: { children: React.ReactNode }) {
  const session = useStore((s) => s.session);
  return (
    <div className="site">
      <header className="top">
        <Link to="/" className="brand"><ShieldIcon /><div><div className="brand-t">ARENA360</div><div className="brand-s">INGRESSOS EM 3D</div></div></Link>
        <nav><NavLink to="/" end>Partidas</NavLink><NavLink to="/ingressos">Meus ingressos</NavLink></nav>
        <Link className="pill" to="/conta">{session ? session.name.split(' ')[0] : 'Entrar (demo)'}</Link>
      </header>
      <main>{children}</main>
      <footer className="site-foot">Arena360 é um projeto independente, demonstrativo e educacional, sem vínculo oficial com clubes, estádios, federações ou empresas de ingressos. Partidas, preços e escudos são fictícios/placeholder.</footer>
    </div>
  );
}

export function Crest({ id, size = 34 }: { id: string; size?: number }) {
  const c = clubById(id);
  return <span className="crest" style={{ width: size, height: size, background: c.colors[0], color: c.colors[1], borderColor: c.colors[1], fontSize: size * 0.32 }} title={c.name}>{c.short}</span>;
}

export function MatchCard({ m }: { m: Match }) {
  const h = clubById(m.homeId), a = clubById(m.awayId), s = stadiumById(m.stadiumId);
  const has3d = stadiumConfigs[m.stadiumId]?.status3d === 'available';
  return (
    <article className="mcard">
      <div className="mc-top"><span className="mut small">{m.championshipId === 'copa-br' ? 'Copa do Brasil (fict.)' : 'Brasileirão (fict.)'}</span>{has3d ? <span className="tag y">3D DISPONÍVEL</span> : <span className="tag">3D EM BREVE</span>}</div>
      <div className="mc-teams"><div><Crest id={h.id} /><b>{h.name}</b></div><i>×</i><div><Crest id={a.id} /><b>{a.name}</b></div></div>
      <div className="mut small">{shortDate(m.date)} · <Link to={'/estadio/' + s.id}>{s.name}</Link>{m.tag && <span className="gold"> · {m.tag}</span>}</div>
      <div className="mc-foot"><div><small className="mut">A PARTIR DE</small><div className="gold b">{brl(m.priceFrom)}</div></div>
        {has3d ? <Link className="cta sm" to={'/comprar/' + m.id}>Escolher ingressos</Link> : <button className="cta sm" disabled>Em breve</button>}</div>
    </article>
  );
}
