import { useState } from 'react';
import { Shell } from '../components/Shell';
import { DemoQR } from '../components/DemoQR';
import { useStore } from '../store/useStore';
import { clubById, matchById, stadiumById, clubs } from '../data/catalog';
import { brl, shortDate } from '../utils/format';

export function TicketsPage() {
  const tickets = useStore((s) => s.tickets);
  return (
    <Shell><section className="block"><h2>Meus ingressos</h2>
      {!tickets.length && <p className="mut">Nenhum ingresso ainda. Compre um lugar na experiência 3D.</p>}
      <div className="grid">{tickets.map((t) => { const m = matchById(t.matchId); return (
        <article key={t.id} className="ticket"><div><div className="eyebrow">INGRESSO DIGITAL · DEMO</div>
          <h3>{m ? `${clubById(m.homeId).name} × ${clubById(m.awayId).name}` : t.matchId}</h3>
          <div className="mut small">{m && `${shortDate(m.date)} · ${stadiumById(m.stadiumId).name}`}</div>
          <div className="gold">{t.sectorName} · Fila {t.row + 1} · Assento {t.seat + 1}</div>
          <div className="mut small">{t.kind} · {brl(t.price)} · {t.holder} · {t.id}</div></div>
          <div className="qrbox"><DemoQR seed={t.id} size={92} /></div></article>); })}</div></section></Shell>
  );
}

/** Sessão demonstrativa: nenhuma senha é lida ou armazenada. */
export function AccountPage() {
  const { session, login, logout, tickets } = useStore();
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [fav, setFav] = useState('santos');
  return (
    <Shell><section className="block narrow"><h2>{session ? 'Perfil' : 'Entrar / cadastrar (demonstração)'}</h2>
      {session ? <div className="form"><p><b>{session.name}</b><br /><span className="mut">{session.email}</span></p>
        <p>Clube favorito: <span className="gold">{clubById(session.favoriteClub).name}</span></p><p className="mut small">{tickets.length} ingresso(s) neste navegador.</p>
        <button className="ghost" onClick={logout}>Sair</button></div>
        : <form className="form" onSubmit={(e) => { e.preventDefault(); if (name.trim() && /\S+@\S+/.test(email)) login({ name: name.trim(), email, favoriteClub: fav }); }}>
          <label>Nome<input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>E-mail<input value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label>Clube favorito<select value={fav} onChange={(e) => setFav(e.target.value)}>{clubs.filter((c) => c.stadiumIds.length).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <p className="mut small">Sem senha nesta versão: a autenticação real chega com o backend (v0.4).</p>
          <button className="cta" type="submit">ENTRAR</button></form>}</section></Shell>
  );
}
