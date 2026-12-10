import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AlertCircle } from 'lucide-react';
import '../styles/pages/legal.css';
import SEOHead from '../components/SEOHead';
import { Arrow } from '../components/brand/Arrow';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Poukaz = tenká přesměrovací stránka: platný kód rovnou otevře rezervaci
// s předvyplněnou slevou; neplatný ukáže hlášku. Žádná složitá karta = nic se
// nemůže "rozbít" do prázdna.
const VoucherPage = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const go = async () => {
      try {
        const res = await axios.get(`${API}/vouchers/${code}`, { timeout: 30000 });
        if (cancelled) return;
        const v = res.data;
        if (v && v.is_valid) {
          try {
            localStorage.setItem('active_voucher', JSON.stringify({
              code: v.code,
              discount_type: v.discount_type,
              discount_value: v.discount_value,
              display_discount: v.display_discount,
              description: v.description,
            }));
          } catch { /* localStorage může být blokované */ }
          navigate(`/rezervace?voucher=${encodeURIComponent(v.code)}&auto_apply=true`, { replace: true });
        } else {
          setError(v?.validation_error || 'Tento poukaz už není platný.');
        }
      } catch {
        if (!cancelled) setError('Tento poukaz neexistuje nebo už není platný.');
      }
    };
    go();
    return () => { cancelled = true; };
  }, [code, navigate]);

  // Poukazy nepatří do vyhledávačů (robots.txt je zakazuje, tady i noindex)
  const seo = (
    <SEOHead
      title="Dárkový poukaz | SeknuTo.cz"
      description="Uplatnění dárkového poukazu SeknuTo.cz – platný poukaz otevře nezávaznou poptávku s předvyplněnou slevou."
      canonical={`https://seknuto.cz/poukaz/${encodeURIComponent(code || '')}`}
      keywords=""
      noindex
    />
  );

  const wrap = {
    minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center',
    justifyContent: 'center', gap: 18, padding: '120px 16px 64px', textAlign: 'center',
  };

  if (error) {
    return (
      <div style={wrap} data-testid="voucher-page">
        {seo}
        <div className="b-card" style={{ maxWidth: 520, width: '100%', padding: '40px 28px' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', display: 'grid', placeItems: 'center', margin: '0 auto 18px', background: 'rgba(229,72,77,.14)', color: '#ff8a8d' }}>
            <AlertCircle width={32} height={32} aria-hidden="true" />
          </div>
          <h1 className="b-h2">Poukaz <em>nenalezen.</em></h1>
          <p className="b-muted" style={{ marginTop: 12 }}>{error} Zkontrolujte prosím odkaz, nebo nám rovnou napište nezávaznou poptávku.</p>
          <div className="b-ctas" style={{ justifyContent: 'center', marginTop: 26 }}>
            <button type="button" onClick={() => navigate('/rezervace')} className="b-btn b-btn-primary">
              Nezávazná poptávka <Arrow />
            </button>
            <button type="button" onClick={() => navigate('/')} className="b-btn b-btn-ghost">
              Zpět na web
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Načítání / přesměrování
  return (
    <div style={wrap} data-testid="voucher-page" aria-busy="true">
      {seo}
      <div className="animate-spin" style={{ width: 48, height: 48, borderRadius: '50%', border: '4px solid var(--g)', borderTopColor: 'transparent' }} />
      <h1 className="b-h2" style={{ fontSize: 'clamp(22px, 3vw, 30px)' }}>Otevíráme vaši <em>slevu…</em></h1>
      <p className="b-muted b-small">Za okamžik vás přesměrujeme na poptávku.</p>
    </div>
  );
};

export default VoucherPage;
