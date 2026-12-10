import { Link } from 'react-router-dom';
import '../styles/pages/legal.css';
import SEOHead from '../components/SEOHead';
import { PageHero } from '../components/brand/Bits';
import { BookLink } from '../components/brand/booking';
import { Arrow } from '../components/brand/Arrow';

/**
 * Stránka 404. Prerender ji uloží jako build/404.html a Vercel ji vrací
 * se statusem 404 pro každou neznámou adresu (dřív se na všechno vracela
 * homepage se statusem 200 = „soft 404“, které Google penalizuje).
 */
const LINKS = [
  { to: '/pravidelne-sekani-travy', label: 'Sekání trávy' },
  { to: '/strihani-keru-kaceni-stromu', label: 'Stříhání keřů a tújí' },
  { to: '/kaceni-stromu', label: 'Kácení stromů' },
  { to: '/likvidace-pozemku', label: 'Likvidace pozemků' },
  { to: '/cisteni-zahrady', label: 'Úklid zahrady' },
  { to: '/sluzby', label: 'Všechny služby' },
];

const NotFoundPage = () => (
  <div data-testid="not-found-page">
    <SEOHead
      title="Stránka nenalezena | SeknuTo.cz"
      description="Tato stránka na SeknuTo.cz neexistuje. Pokračujte na přehled služeb nebo nám pošlete nezávaznou poptávku."
      canonical="https://seknuto.cz/404"
      keywords=""
      noindex
    />
    <PageHero
      eyebrow="Chyba 404"
      title={<>Tahle stránka <em>neexistuje</em></>}
      lead="Možná se změnila adresa, nebo je v odkazu překlep. Zkuste některou z našich služeb:"
      ctas={false}
    >
      <ul className="b-chips" style={{ listStyle: 'none', padding: 0, margin: '28px 0 0' }}>
        {LINKS.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="b-chip">{l.label}</Link>
          </li>
        ))}
      </ul>
      <div className="b-ctas" style={{ marginTop: 32 }}>
        <Link to="/" className="b-btn b-btn-primary magnet">Zpět na hlavní stránku <Arrow /></Link>
        <BookLink className="b-btn b-btn-ghost magnet">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
      </div>
    </PageHero>
  </div>
);

export default NotFoundPage;
