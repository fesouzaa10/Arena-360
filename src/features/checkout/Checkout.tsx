import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Match, SectorConfig, Ticket } from '../../types';
import { useStore, RESERVATION_MS } from '../../store/useStore';
import { clubById } from '../../data/catalog';
import { brl, seatKey, shortDate } from '../../utils/format';
import { DemoQR } from '../../components/DemoQR';

const STEPS = ['Ingressos', 'Seus dados', 'Pagamento', 'Pronto'];
type Kind = 'inteira' | 'meia';
interface Props {
  match: Match; stadiumName: string; sector: SectorConfig; row: number; seat: number; maxQty: number;
  qty: number; onQty: (n: number) => void; onClose: () => void; onDone: (t: Ticket[]) => void;
}

export function Checkout({ match, stadiumName, sector, row, seat, maxQty, qty, onQty, onClose, onDone }: Props) {
  const { session, reserve, release, commit, purgeExpired } = useStore();
  const [step, setStep] = useState(0);
  const [kinds, setKinds] = useState<Kind[]>(['inteira', 'inteira', 'inteira', 'inteira']);
  const [name, setName] = useState(session?.name ?? ''); const [email, setEmail] = useState(session?.email ?? ''); const [doc, setDoc] = useState('');
  const [pay, setPay] = useState<'pix' | 'card'>('pix');
  const [card, setCard] = useState({ n: '', v: '', c: '' }); const [err, setErr] = useState('');
  const [resId, setResId] = useState<string | null>(null); const [left, setLeft] = useState(RESERVATION_MS);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const done = useRef(false);

  const seats = useMemo(() => Array.from({ length: qty }, (_, i) => seat + i), [qty, seat]);
  const priceOf = (k: Kind) => (k === 'meia' ? sector.basePrice / 2 : sector.basePrice);
  const total = seats.reduce((a, _, i) => a + priceOf(kinds[i]), 0);
  const home = clubById(match.homeId), away = clubById(match.awayId);

  // reserva temporária enquanto o checkout está aberto (simulada, local)
  const expiresAt = useRef(0);
  useEffect(() => {
    if (!resId) return;
    const t = setInterval(() => {
      const l = expiresAt.current - Date.now(); setLeft(l);
      if (l <= 0 && !done.current) { purgeExpired(); setErr('A reserva expirou e os lugares voltaram ao estoque.'); setResId(null); setStep(0); }
    }, 1000);
    return () => clearInterval(t);
  }, [resId, purgeExpired]);
  useEffect(() => () => { if (!done.current && resIdRef.current) release(resIdRef.current); }, [release]);
  const resIdRef = useRef<string | null>(null); resIdRef.current = resId;

  const next = () => {
    setErr('');
    if (step === 0) {
      const id = reserve(match.id, seats.map((s) => seatKey(sector.id, row, s)));
      if (!id) { setErr('Algum lugar acabou de ser reservado ou vendido. Volte ao mapa e escolha outro.'); return; }
      expiresAt.current = Date.now() + RESERVATION_MS; setLeft(RESERVATION_MS); setResId(id); setStep(1);
    } else if (step === 1) {
      if (name.trim().length < 3) return setErr('Informe o nome do titular.');
      if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Informe um e-mail válido.');
      setStep(2);
    }
  };
  const back = () => { if (step === 2) setStep(1); else if (step === 1) { if (resId) release(resId); setResId(null); setStep(0); } };
  const confirm = () => {
    setErr('');
    if (pay === 'card') {
      const digits = card.n.replace(/\s/g, '');
      if (digits !== '4242424242424242') { setErr('Este ambiente é demonstrativo: use apenas o cartão de teste 4242 4242 4242 4242.'); return; }
    }
    if (!resId) return;
    const created = commit(resId, seats.map((s, i) => ({
      orderId: 'ORD-' + Date.now().toString(36).toUpperCase(), matchId: match.id, sectorId: sector.id, sectorName: sector.name,
      row, seat: s, kind: kinds[i], price: priceOf(kinds[i]), holder: name.trim(),
    })));
    done.current = true; setCard({ n: '', v: '', c: '' }); setTickets(created); setResId(null); setStep(3);
  };
  const mm = String(Math.max(0, Math.floor(left / 60000))).padStart(2, '0'), ss = String(Math.max(0, Math.floor((left % 60000) / 1000))).padStart(2, '0');

  return (
    <div className="sheet" role="dialog" aria-label="Compra de ingressos">
      <div className="sheet-top">
        <div className="steps">{STEPS.map((s, i) => <div key={s} className={'st' + (i <= step ? ' on' : '')}><i />{s}</div>)}</div>
        <button className="x" onClick={() => { done.current ? onDone(tickets) : onClose(); }} aria-label="Fechar">✕</button>
      </div>
      <div className="sheet-body">
        <div className="sum">
          <h3>{home.name} × {away.name}</h3>
          <div className="mut">{shortDate(match.date)} · {stadiumName}</div>
          <div className="gold">{sector.name} · Fila {row + 1} · {qty > 1 ? `Assentos ${seat + 1} a ${seat + qty}` : `Assento ${seat + 1}`}</div>
        </div>
        {resId && step < 3 && <div className="mut small">Reserva temporária (simulada): {mm}:{ss}</div>}
        {err && <div className="err" role="alert">{err}</div>}

        {step === 0 && <>
          <div className="qty"><span>Quantos ingressos?</span><div className="stepper"><button disabled={qty <= 1} onClick={() => onQty(qty - 1)}>−</button><b>{qty}</b><button disabled={qty >= maxQty} onClick={() => onQty(qty + 1)}>+</button></div></div>
          <p className="mut small">Lugares lado a lado, na mesma fila. Máximo de {Math.min(4, maxQty)} por compra neste lugar.</p>
          {seats.map((s, i) => (
            <div className="line" key={s}><div><b>Assento {s + 1}</b><div className="mut small">Fila {row + 1}</div></div>
              <select value={kinds[i]} onChange={(e) => setKinds(kinds.map((k, j) => (j === i ? (e.target.value as Kind) : k)))}>
                <option value="inteira">Inteira · {brl(sector.basePrice)}</option><option value="meia">Meia (demo) · {brl(sector.basePrice / 2)}</option>
              </select></div>))}
        </>}

        {step === 1 && <div className="form">
          <label>Nome do titular<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>
          <label>E-mail<input value={email} onChange={(e) => setEmail(e.target.value)} inputMode="email" /></label>
          <label>Documento (fictício, não é salvo)<input value={doc} onChange={(e) => setDoc(e.target.value)} placeholder="000.000.000-00" /></label>
        </div>}

        {step === 2 && <>
          <div className="tabs"><button className={pay === 'pix' ? 'on' : ''} onClick={() => setPay('pix')}>Pix</button><button className={pay === 'card' ? 'on' : ''} onClick={() => setPay('card')}>Cartão de crédito</button></div>
          {pay === 'pix' ? (
            <div className="pix"><div className="qrbox"><DemoQR seed={match.id + seat + row} size={104} /></div>
              <div><div className="big gold">{brl(total)}</div><p className="mut small">Aponte a câmera do app do banco. Aqui é demonstração: o QR não cobra nada.</p></div></div>
          ) : (
            <div className="form">
              <p className="mut small">Apenas cartão de teste. Nada é enviado, cobrado ou armazenado.</p>
              <label>Número (teste: 4242 4242 4242 4242)<input value={card.n} onChange={(e) => setCard({ ...card, n: e.target.value })} inputMode="numeric" autoComplete="off" /></label>
              <div className="two"><label>Validade<input value={card.v} onChange={(e) => setCard({ ...card, v: e.target.value })} placeholder="MM/AA" autoComplete="off" /></label>
                <label>CVV<input value={card.c} onChange={(e) => setCard({ ...card, c: e.target.value })} placeholder="123" autoComplete="off" /></label></div>
            </div>)}
        </>}

        {step === 3 && <div>
          <h3 className="gold">Compra confirmada (demonstração)</h3>
          {tickets.map((t) => <div className="line" key={t.id}><div><b>{t.sectorName}</b><div className="mut small">Fila {t.row + 1} · Assento {t.seat + 1} · {t.kind}</div></div><span className="gold">{brl(t.price)}</span></div>)}
          <p className="mut small">Os ingressos digitais estão em <Link to="/ingressos" onClick={() => onDone(tickets)}>Meus ingressos</Link>.</p>
        </div>}
      </div>

      {step < 3 && step !== 2 && <div className="sum-foot"><span className="mut">Taxa de conveniência</span><span className="mut">R$ 0,00</span></div>}
      {step < 3 && step !== 2 && <div className="sum-foot big-row"><b>Total</b><b className="gold big">{brl(total)}</b></div>}
      <div className="sheet-actions">
        {step > 0 && step < 3 && <button className="ghost" onClick={back}>Voltar</button>}
        {step < 2 && <button className="cta" onClick={next}>{step === 0 ? 'CONTINUAR' : 'IR PARA O PAGAMENTO'}</button>}
        {step === 2 && <button className="cta" onClick={confirm}>{pay === 'pix' ? 'JÁ PAGUEI!' : 'PAGAR (DEMO)'}</button>}
        {step === 3 && <button className="cta" onClick={() => onDone(tickets)}>VER NO ESTÁDIO</button>}
      </div>
      {step === 2 && <div className="mut small center">Demonstração: nenhum pagamento é processado.</div>}
    </div>
  );
}
