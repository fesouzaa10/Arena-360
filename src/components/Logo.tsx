export function ShieldIcon({ size = 30 }: { size?: number }) {
  return (
    <span className="shield" style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6} fill="none" stroke="#111" strokeWidth="2" strokeLinejoin="round"><path d="M12 3l7 2.5v6c0 4.2-2.9 7.6-7 9.5-4.1-1.900-7-5.300-7-9.500v-6L12 3z" /><path d="M9 9.500h6M9 12.500h6" strokeLinecap="round" /></svg>
    </span>
  );
}
export function Brand({ title, sub }: { title: string; sub: string }) {
  return <div className="brand"><ShieldIcon /><div><div className="brand-t">{title}</div><div className="brand-s">{sub}</div></div></div>;
}
export const Moon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.800A9 9 0 1111.200 3a7 7 0 009.800 9.800z" /></svg>;
export const Sun = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.900 4.900l1.400 1.400m11.400 11.400l1.400 1.400M2 12h2m16 0h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400" /></svg>;
