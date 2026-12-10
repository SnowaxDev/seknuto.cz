import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { BookLink } from './booking';
import { Arrow, PhoneIcon } from './Arrow';
import { NAV, SERVICES, PHONE, PHONE_HREF } from './siteData';

export default function SiteHeader() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [hide, setHide] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 30);
      setHide(y > lastY && y > 400);
      lastY = y;
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.classList.toggle('bk-lock', open);
    const k = (e) => e.key === 'Escape' && setOpen(false);
    if (open) window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);

  const svcActive = pathname === '/sluzby' || SERVICES.some((s) => s.to === pathname);
  const slug = (l) => l.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-');

  return (
    <>
      <header className={`b-hdr${scrolled ? ' scrolled' : ''}${hide && !open ? ' hide' : ''}`} data-testid="header">
        <div className="b-wrap">
          <Link to="/" className="b-brand" data-testid="header-logo" aria-label="SeknuTo.cz – úvod">
            <img src="/logo192.png" alt="" width="40" height="40" />
            <span>Seknu<span className="to">To</span><span className="cz">.cz</span></span>
          </Link>
          <nav className="b-nav" data-testid="desktop-nav" aria-label="Hlavní navigace">
            {NAV.map((l) => (l.dropdown ? (
              <div className={`dd${svcActive ? ' on' : ''}`} key={l.to}>
                <NavLink to={l.to} className="dd-t" aria-haspopup="true" data-testid={`nav-link-${slug(l.label)}`}>{l.label} <ChevronDown size={14} aria-hidden="true" /></NavLink>
                <div className="dd-menu">
                  {SERVICES.map((s) => (
                    <Link key={s.to} to={s.to}><b>{s.name}</b>{s.short}</Link>
                  ))}
                  <Link to="/sluzby" className="all">Všechny zahradnické služby <Arrow className="ia" /></Link>
                </div>
              </div>
            ) : (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'on' : '')} data-testid={`nav-link-${slug(l.label)}`}>{l.label}</NavLink>
            )))}
          </nav>
          <div className="b-hdr-ctas">
            <a href={PHONE_HREF} className="b-btn b-btn-ghost sm" data-testid="header-phone"><PhoneIcon width="16" height="16" /> {PHONE}</a>
            <BookLink className="b-btn b-btn-primary sm magnet" data-testid="header-cta-button" aria-label="Bezplatná prohlídka – vybrat termín">
              <span className="lbl">Bezplatná prohlídka</span><Arrow />
            </BookLink>
            <button type="button" className="b-burger" onClick={() => setOpen(true)} aria-label="Otevřít menu" aria-expanded={open} data-testid="mobile-menu-button"><Menu aria-hidden="true" /></button>
          </div>
        </div>
      </header>

      <div className={`b-mnav${open ? ' open' : ''}`} data-testid="mobile-nav" aria-hidden={!open} role="dialog" aria-label="Menu">
        <button type="button" className="b-burger b-mnav-x" style={{ display: 'grid' }} onClick={() => setOpen(false)} aria-label="Zavřít menu" tabIndex={open ? 0 : -1}><X aria-hidden="true" /></button>
        <Link to="/" className={`big${pathname === '/' ? ' on' : ''}`} tabIndex={open ? 0 : -1}>Domů</Link>
        {NAV.map((l) => (
          <Link key={l.to} to={l.to} className={`big${pathname === l.to ? ' on' : ''}`} data-testid={`mobile-nav-link-${slug(l.label)}`} tabIndex={open ? 0 : -1}>{l.label}</Link>
        ))}
        <div className="sm">
          {SERVICES.map((s) => <Link key={s.to} to={s.to} className="b-chip" tabIndex={open ? 0 : -1}>{s.name}</Link>)}
        </div>
        <div className="bot">
          <BookLink className="b-btn b-btn-primary block" data-testid="mobile-cta-button" tabIndex={open ? 0 : -1}>Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
          <a href={PHONE_HREF} className="b-btn b-btn-ghost block" data-testid="mobile-phone" tabIndex={open ? 0 : -1}><PhoneIcon width="18" height="18" /> {PHONE}</a>
        </div>
      </div>
    </>
  );
}
