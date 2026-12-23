import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crest, MatchCard, Shell } from '../components/Shell';
import { championships, clubs, matches, stadiumMeta, clubById, stadiumById } from '../data/catalog';
import { stadiumConfigs } from '../stadiums';

export default function Home() {
  const [q, setQ] = useState(''); const [club, setClub] = useState(''); const [champ, setChamp] = useState(''); const [city, setCity] = useState('');
  const [stad, setStad] = useState(''); const [date, setDate] = useState(''); const [price, setPrice] = useState(400);
  const cities = Array.from(new Set(stadiumMeta.map((s) => s.city)));
  const list = useMemo(() => matches.filter((m) => {
    const h = clubById(m.homeId), a = clubById(m.awayId), s = stadiumById(m.stadiumId);
    const text = `${h.name} ${a.name} ${s.name} ${s.city}`.toLowerCase();
    return (!q || text.includes(q.toLowerCase())) && (!club || m.homeId === club || m.awayId === club) && (!champ || m.championshipId === champ)
      && (!city || s.city === city) && (!stad || s.id === stad) && (!date || m.date.startsWith(date)) && m.priceFrom <= price;
  }).sort((a, b) => a.date.localeCompare(b.date)), [q, club, champ, city, stad, date, price]);
  const featured = matches.filter((m) => stadiumConfigs[m.stadiumId]);

  return (
    <Shell>
      <section className="hero-home">
        <div className="eyebrow">O FUTURO DO INGRESSO</div>
        <h1>Escolha o seu lugar <span>vendo o jogo de lá.</span></h1>
        <input className="search" placeholder="Pesquisar clube, estádio ou cidade" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Pesquisar" />
      </section>
      <section className="block"><h2>Em destaque · experiência 3D</h2><div className="grid">{featured.map((m) => <MatchCard key={m.id} m={m} />)}</div></section>
      <section className="block"><h2>Próximas partidas</h2>
        <div className="filters">
          <select value={club} onChange={(e) => setClub(e.target.value)} aria-label="Clube"><option value="">Clube</option>{clubs.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select value={champ} onChange={(e) => setChamp(e.target.value)} aria-label="Campeonato"><option value="">Campeonato</option>{championships.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="Cidade"><option value="">Cidade</option>{cities.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={stad} onChange={(e) => setStad(e.target.value)} aria-label="Estádio"><option value="">Estádio</option>{stadiumMeta.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Data" />
          <label className="range">Até R$ {price}<input type="range" min={50} max={400} step={10} value={price} onChange={(e) => setPrice(+e.target.value)} /></label>
        </div>
        <div className="grid">{list.map((m) => <MatchCard key={m.id} m={m} />)}{!list.length && <p className="mut">Nenhuma partida encontrada.</p>}</div></section>
      <section className="block"><h2>Clubes</h2><div className="row">{clubs.filter((c) => c.stadiumIds.length).map((c) => <Link key={c.id} to={'/clube/' + c.id} className="mini"><Crest id={c.id} size={44} /><span>{c.name}</span></Link>)}</div></section>
      <section className="block"><h2>Estádios</h2><div className="grid s">{stadiumMeta.map((s) => <Link key={s.id} to={'/estadio/' + s.id} className="scard"><b>{s.name}</b><span className="mut small">{s.city}, {s.state}</span>{stadiumConfigs[s.id] ? <span className="tag y">3D DISPONÍVEL</span> : <span className="tag">EM BREVE</span>}</Link>)}</div></section>
    </Shell>
  );
}
