import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import { ClubPage, StadiumPage } from './pages/Catalog';
import { TicketsPage, AccountPage } from './pages/User';
const Experience = lazy(() => import('./pages/Experience'));

export default function App() {
  return (
    <Suspense fallback={<div className="loading">Carregando estádio…</div>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/clube/:id" element={<ClubPage />} />
        <Route path="/estadio/:id" element={<StadiumPage />} />
        <Route path="/comprar/:matchId" element={<Experience />} />
        <Route path="/ingressos" element={<TicketsPage />} />
        <Route path="/conta" element={<AccountPage />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </Suspense>
  );
}
