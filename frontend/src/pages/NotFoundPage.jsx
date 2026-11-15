import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SEOHead from '../components/SEOHead';

/**
 * Stránka 404. Prerender ji uloží jako build/404.html a Vercel ji vrací
 * se statusem 404 pro každou neznámou adresu (dřív se na všechno vracela
 * homepage se statusem 200 = „soft 404“, které Google penalizuje).
 */
const LINKS = [
  { to: '/pravidelne-sekani-travy', label: 'Sekání trávy' },
  { to: '/strihani-tuji-cena', label: 'Stříhání tújí a živých plotů' },
  { to: '/kaceni-stromu', label: 'Kácení stromů' },
  { to: '/likvidace-pozemku', label: 'Likvidace pozemků' },
  { to: '/cisteni-zahrady', label: 'Úklid zahrady' },
  { to: '/sluzby', label: 'Všechny služby' },
];

const NotFoundPage = () => (
  <div className="min-h-screen pt-28 pb-16 bg-gradient-to-b from-[#F0FDF4] to-white" data-testid="not-found-page">
    <SEOHead
      title="Stránka nenalezena | SeknuTo.cz"
      description="Tato stránka na SeknuTo.cz neexistuje. Pokračujte na přehled služeb nebo nám pošlete nezávaznou poptávku."
      canonical="https://seknuto.cz/404"
      keywords=""
      noindex
    />
    <div className="max-w-2xl mx-auto px-4 text-center">
      <p className="text-6xl font-black text-[#2E8B3E] mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>404</p>
      <h1 className="text-3xl md:text-4xl font-bold text-[#222222] mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
        Tahle stránka neexistuje
      </h1>
      <p className="text-[#4B5563] mb-8">
        Možná se změnila adresa, nebo je v odkazu překlep. Zkuste některou z našich služeb:
      </p>
      <ul className="flex flex-wrap justify-center gap-2.5 mb-10">
        {LINKS.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="inline-flex items-center px-4 py-2 rounded-full border border-gray-200 bg-white text-sm font-medium text-[#374151] hover:border-[#2E8B3E] hover:bg-[#F0FDF4] transition-all">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/rezervace" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2E8B3E] hover:bg-[#256d31] text-white font-bold px-8 h-12 transition-colors" data-testid="not-found-cta">
          Nezávazná poptávka
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link to="/" className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#2E8B3E] text-[#2E8B3E] font-bold px-8 h-12 transition-colors hover:bg-[#F0FDF4]">
          Zpět na hlavní stránku
        </Link>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
