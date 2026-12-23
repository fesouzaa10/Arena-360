import { Link, useParams } from 'react-router-dom';
import { Crest, MatchCard, Shell } from '../components/Shell';
import { clubById, matchesAt, matchesOf, stadiumById, stadiumMeta, clubs } from '../data/catalog';
import { stadiumConfigs } from '../stadiums';
import { brl } from '../utils/format';

export function ClubPage() {
  const { id = '' } = useParams(); const c = clubs.find((x) => x.id === id);
  if (!c) return <Shell><p>Clube não encontrado.</p></Shell>;
  return (
    <Shell>
      <section className="hero-home club" style={{ borderColor: c.colors[1] }}><Crest id={c.id} size={72} /><div><h1>{c.name}</h1><p className="mut">{c.city}, {c.state} · identidade visual demonstrativa (escudo oficial não incluído)</p></div></section>
      <section className="block"><h2>Estádios</h2><div className="row">{c.stadiumIds.map((sid) => <Link key={sid} className="mini wide" to={'/estadio/' + sid}>{stadiumById(sid).name}</Link>)}</div></section>
      <section className="block"><h2>Partidas disponíveis</h2><div className="grid">{matchesOf(c.id).map((m) => <MatchCard key={m.id} m={m} />)}{!matchesOf(c.id).length && <p className="mut">Sem partidas demonstrativas.</p>}</div></section>
    </Shell>
  );
}

export function StadiumPage() {
  const { id = '' } = useParams(); const s = stadiumMeta.find((x) => x.id === id); const cfg = stadiumConfigs[id];
  if (!s) return <Shell><p>Estádio não encontrado.</p></Shell>;
  const first = matchesAt(id)[0];
  return (
    <Shell>
      <section className="hero-home"><div className="eyebrow">{s.city.toUpperCase()}, {s.state}</div><h1>{s.name}</h1>
        <p className="mut">Clubes: {s.clubIds.map((c) => clubById(c).name).join(', ')} · Capacidade: {cfg?.capacity ?? 'não verificada'}</p>
        {cfg && first ? <Link className="cta sm inline" to={'/comprar/' + first.id}>Explorar o estádio em 3D</Link> : <span className="tag">EXPERIÊNCIA 3D EM BREVE</span>}
      </section>
      {cfg && <section className="block"><h2>Setores</h2><div className="grid s">{cfg.sectors.map((x) => <div key={x.id} className="scard"><b>{x.name}</b><span className="mut small">{x.street}</span><span className="gold">{x.access === 'open' ? brl(x.basePrice) : x.access === 'renovation' ? 'Em reforma' : 'Só proprietários'}</span></div>)}</div><p className="mut small">{cfg.assetsNote}</p></section>}
      <section className="block"><h2>Próximas partidas</h2><div className="grid">{matchesAt(id).map((m) => <MatchCard key={m.id} m={m} />)}{!matchesAt(id).length && <p className="mut">Sem partidas demonstrativas.</p>}</div></section>
    </Shell>
  );
}
