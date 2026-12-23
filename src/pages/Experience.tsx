import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { StadiumCanvas, hasWebGL } from '../stadium-engine/StadiumCanvas';
import type { HoverInfo } from '../stadium-engine/SectorMesh';
import { stadiumConfigs } from '../stadiums';
import { clubById, matchById, matchesAt } from '../data/catalog';
import { useStore, buildResolver } from '../store/useStore';
import type { SeatRef, SectorConfig, Ticket } from '../types';
import { Brand, Moon } from '../components/Logo';
import { Checkout } from '../features/checkout/Checkout';
import { brl, seatKey, shortDate } from '../utils/format';
import { worldSeat } from '../stadium-engine/seatMath';

export default function Experience() {
  const { matchId = '' } = useParams(); const nav = useNavigate();
  const match = matchById(matchId); const cfg = match ? stadiumConfigs[match.stadiumId] : undefined;
  const st = useStore(); const { night, toggleNight } = st;
  const [sel, setSel] = useState<SeatRef | null>(null); const [qty, setQty] = useState(1);
  const [hover, setHover] = useState<HoverInfo | null>(null); const [panel, setPanel] = useState(false);
  const [buying, setBuying] = useState(false); const [flying, setFlying] = useState(false);
  const [toast, setToast] = useState(''); const [rv, setRv] = useState<{ pos: [number, number, number]; target: [number, number, number] } | null>(null); const [tick, setTick] = useState(0); const [webgl] = useState(hasWebGL);
  useEffect(() => { const t = setInterval(() => { st.purgeExpired(); setTick((x) => x + 1); }, 3000); return () => clearInterval(t); }, []); // eslint-disable-line
  useEffect(() => { setSel(null); setBuying(false); setQty(1); }, [matchId]);

  const sector = (id: string) => cfg!.sectors.find((s) => s.id === id)!;
  const selectedKeys = useMemo(() => {
    const set = new Set<string>(); if (sel && buying) for (let i = 0; i < qty; i++) set.add(seatKey(sel.sectorId, sel.row, sel.seat + i));
    else if (sel) set.add(seatKey(sel.sectorId, sel.row, sel.seat)); return set;
  }, [sel, qty, buying]);
  const statusOf = useMemo(() => cfg && match ? buildResolver(cfg, match.id, st, selectedKeys) : () => 'available' as const,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cfg, match, st.sold, st.tickets, st.reservations, selectedKeys, tick]);
  const free = (s: SectorConfig, r: number, c: number) => { const x = statusOf(s.id, r, c); return x === 'available' || x === 'selected'; };
  const freeCount = useMemo(() => {
    const o: Record<string, number> = {}; if (!cfg) return o;
    for (const s of cfg.sectors) { let n = 0; for (let r = 0; r < s.rows; r++) for (let c = 0; c < s.seatsPerRow; c++) if (free(s, r, c)) n++; o[s.id] = n; }
    return o; // eslint-disable-next-line
  }, [cfg, statusOf]);

  const nearest = useCallback((s: SectorConfig, row: number, seat: number, dir = 0) => {
    for (let d = 0; d < s.seatsPerRow; d++) {
      const cands = dir ? [seat + dir * d] : [seat + d, seat - d];
      for (const c of cands) if (c >= 0 && c < s.seatsPerRow && free(s, row, c)) return c;
    } return -1; // eslint-disable-next-line
  }, [statusOf]);

  const pick = (sectorId: string, hint?: { row: number; seat: number }) => {
    if (!cfg || flying) return; const s = sector(sectorId); setHover(null);
    if (s.access !== 'open' || !freeCount[sectorId]) return;
    const rows = [hint?.row ?? s.defaultRow, ...Array.from({ length: s.rows }, (_, i) => i)];
    for (const r of rows) { const c = nearest(s, r, hint?.seat ?? Math.floor(s.seatsPerRow / 2)); if (c >= 0) { setSel({ sectorId, row: r, seat: c }); setQty(1); setPanel(false); return; } }
  };
  const moveRow = (d: number) => { if (!sel) return; const s = sector(sel.sectorId); for (let r = sel.row + d; r >= 0 && r < s.rows; r += d) { const c = nearest(s, r, sel.seat); if (c >= 0) return setSel({ ...sel, row: r, seat: c }); } };
  const moveSeat = (d: number) => { if (!sel) return; const s = sector(sel.sectorId); const c = nearest(s, sel.row, sel.seat + d, d); if (c >= 0 && c !== sel.seat) setSel({ ...sel, seat: c }); };
  const canRow = (d: number) => { if (!sel) return false; const s = sector(sel.sectorId); for (let r = sel.row + d; r >= 0 && r < s.rows; r += d) if (nearest(s, r, sel.seat) >= 0) return true; return false; };
  const canSeat = (d: number) => !!sel && (() => { const s = sector(sel.sectorId); const c = nearest(s, sel.row, sel.seat + d, d); return c >= 0 && c !== sel.seat; })();
  const maxQty = useMemo(() => { if (!sel || !cfg) return 1; const s = sector(sel.sectorId); let n = 0; while (n < 4 && sel.seat + n < s.seatsPerRow && (n === 0 || free(s, sel.row, sel.seat + n))) n++; return Math.max(1, n); // eslint-disable-next-line
  }, [sel, statusOf]);

  const onDone = (t: Ticket[]) => {
    setBuying(false);
    if (t.length && cfg) { // volta ao estádio focando os lugares comprados
      const sc = sector(t[0].sectorId); const p = worldSeat(sc, t[0].row, t[0].seat); const n = Math.hypot(p.x, p.z) || 1;
      setRv({ pos: [p.x - (p.x / n) * 30, p.y + 22, p.z - (p.z / n) * 30], target: [p.x, p.y, p.z] });
    } else setRv(null);
    setSel(null);
    if (t.length) { setToast(`Seus ${t.length} torcedor${t.length > 1 ? 'es' : ''} chegaram na Vila!`); setTimeout(() => setToast(''), 5200); }
  };

  if (!match || !cfg) return <div className="page"><p>Esta partida não possui experiência 3D disponível. <Link to="/">Voltar</Link></p></div>;
  const home = clubById(match.homeId), away = clubById(match.awayId);
  const mode = sel ? 'seat' : 'map'; const cur = sel ? sector(sel.sectorId) : null;
  const hovered = hover ? sector(hover.sectorId) : null;
  const streets = Array.from(new Set(cfg.sectors.map((s) => s.street)));

  return (
    <div className={'exp' + (night ? ' night' : '')}>
      <div className="stage">
        {webgl ? <StadiumCanvas config={cfg} night={night} mode={mode} selection={sel} statusOf={statusOf} statusVersion={0}
          highlightSector={hover?.sectorId ?? null} onHover={setHover} onPick={pick} onFlight={setFlying} flying={flying} returnView={rv} />
          : <div className="nogl">WebGL indisponível neste navegador. Use a lista de setores abaixo.</div>}
      </div>
      <header className="exp-head">
        <Link to="/" aria-label="Voltar à Arena360"><Brand title={cfg.name.toUpperCase()} sub="INGRESSOS" /></Link>
        <button className="pill" onClick={toggleNight} aria-label="Alternar dia e noite">{night ? <><Moon /> Noite</> : <><Moon /> Dia</>}</button>
      </header>
      <div className="chips" role="tablist">
        {matchesAt(cfg.id).map((m) => { const a = clubById(m.awayId); const h = clubById(m.homeId); return (
          <button key={m.id} role="tab" aria-selected={m.id === match.id} className={'chip' + (m.id === match.id ? ' on' : '')} onClick={() => nav('/comprar/' + m.id)}>
            <b>{h.name} <i>×</i> {a.name}</b><span>{shortDate(m.date)}{m.tag && <em> · {m.tag}</em>}</span></button>); })}
      </div>

      {mode === 'map' && <>
        <div className="hero"><div className="eyebrow">O FUTURO DO INGRESSO</div>
          <h1>Escolha o seu lugar <span>vendo o jogo de lá.</span></h1>
          <p>Passe o mouse no estádio e clique num setor.</p></div>
        <section className={'panel' + (panel ? ' open' : '')}>
          <button className="panel-h" onClick={() => setPanel(!panel)} aria-expanded={panel}><b>SETORES E PREÇOS</b><span>{panel ? 'Toque para fechar' : 'Toque para ver a lista'}</span></button>
          {panel && <div className="panel-b">
            <p className="mut small">{home.name} × {away.name} · disponibilidade e preços demonstrativos.</p>
            {streets.map((street) => <div key={street}><h4>{street.toUpperCase()}</h4>
              {cfg.sectors.filter((s) => s.street === street).map((s) => { const n = freeCount[s.id] ?? 0; const out = s.access === 'open' && n === 0; return (
                <button key={s.id} className={'sec' + (hover?.sectorId === s.id ? ' hi' : '') + (s.access !== 'open' || out ? ' dis' : '')} disabled={s.access !== 'open' || out}
                  onMouseEnter={() => setHover({ sectorId: s.id, x: -1, y: -1 })} onMouseLeave={() => setHover(null)} onClick={() => pick(s.id)}>
                  <i className="box" /><div><b>{s.name}</b>
                    <div className="mut small">{s.access === 'renovation' ? 'Em reforma' : s.access === 'owners' ? 'Reservado' : out ? 'Esgotado' : `${n} livres`}</div>
                    {s.accessible && <span className="tag">ACESSÍVEL</span>}{s.access === 'owners' && <span className="tag">SÓ PROPRIETÁRIOS</span>}{s.access === 'renovation' && <span className="tag">EM REFORMA</span>}{out && <span className="tag">ESGOTADO</span>}</div>
                  <span className={s.access === 'open' && !out ? 'gold' : 'mut small'}>{s.access === 'open' && !out ? brl(s.basePrice) : s.access === 'owners' ? 'Só proprietários' : '—'}</span>
                </button>); })}</div>)}
            <div className="foot"><i className="dot g" /> Estádio vazio: compre e veja o torcedor entrar</div>
          </div>}
        </section>
      </>}

      {mode === 'seat' && cur && sel && !buying && <>
        <button className="back" onClick={() => setSel(null)}>‹ Mapa</button>
        <div className="hint">Arraste para olhar em volta · role para dar zoom</div>
        <div className="vtag"><i className="dot" /> Vista 3D do assento</div>
        {!flying && <section className="seatp">
          <h2>{cur.name}</h2><div className="mut small">{freeCount[cur.id]} livres · {cur.street}</div>
          <div className="seat-row">
            <div className="ctl"><small>FILA</small><div><button disabled={!canRow(-1)} onClick={() => moveRow(-1)} aria-label="Fila anterior">‹</button><b>{sel.row + 1}</b><button disabled={!canRow(1)} onClick={() => moveRow(1)} aria-label="Próxima fila">›</button></div></div>
            <div className="ctl"><small>ASSENTO</small><div><button disabled={!canSeat(-1)} onClick={() => moveSeat(-1)} aria-label="Assento anterior">‹</button><b>{sel.seat + 1}</b><button disabled={!canSeat(1)} onClick={() => moveSeat(1)} aria-label="Próximo assento">›</button></div></div>
            <div className="price"><small>PREÇO</small><div className="gold">{brl(cur.basePrice)}</div></div>
          </div>
          <button className="cta" onClick={() => setBuying(true)}>COMPRAR INGRESSO</button>
        </section>}
      </>}

      {buying && cur && sel && <Checkout match={match} stadiumName={cfg.name} sector={cur} row={sel.row} seat={sel.seat} maxQty={maxQty} qty={Math.min(qty, maxQty)} onQty={setQty} onClose={() => { setBuying(false); setQty(1); }} onDone={onDone} />}

      {hovered && hover && hover.x >= 0 && mode === 'map' && (
        <div className="tip" style={{ left: Math.min(hover.x + 14, window.innerWidth - 300), top: Math.min(hover.y + 14, window.innerHeight - 130) }}>
          <b>{hovered.name}</b>{hovered.access === 'renovation' && <span className="tag">EM REFORMA</span>}
          <div>a partir de <span className="gold">{brl(hovered.basePrice)}</span></div>
          <div className="mut small">{freeCount[hovered.id] ?? 0} lugares livres · {hovered.street}</div>
        </div>)}
      {toast && <div className="toast" role="status">{toast}</div>}
      <div className="demo-note">Demonstração educacional · sem vínculo oficial · nenhum pagamento real</div>
    </div>
  );
}
