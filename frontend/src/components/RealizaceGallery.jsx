import { Link } from 'react-router-dom';
import BeforeAfterSlider from './BeforeAfterSlider';

/**
 * Galerie před/po ze skutečných zakázek. Fotky leží v public/reference jako
 * {name}-pred-{480|768}.webp a {name}-po-{480|768}.webp (vlastní snímky, žádné
 * fotobanky). `ratio` je poměr stran zdrojových fotek: '3/4' (na výšku) nebo '4/3'.
 */
const DIMENSIONS = {
  '3/4': { width: 768, height: 1024, cls: 'aspect-[3/4]' },
  '4/3': { width: 768, height: 576, cls: 'aspect-[4/3]' },
};

const variants = (name, kind) => `/reference/${name}-${kind}-480.webp 480w, /reference/${name}-${kind}-768.webp 768w`;

const RealizaceGallery = ({ title, text, items, ratio = '3/4', testId = 'realizace-gallery' }) => {
  const dim = DIMENSIONS[ratio] || DIMENSIONS['3/4'];
  return (
    <div data-testid={testId}>
      {title && (
        <h2 className="text-2xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>
          {title}
        </h2>
      )}
      {text && <p className="text-gray-700 mb-5">{text}</p>}
      <div className="grid sm:grid-cols-2 gap-4">
        {items.map((it) => (
          <figure key={it.name} className="rounded-2xl overflow-hidden border border-gray-100 bg-white">
            <BeforeAfterSlider
              before={`/reference/${it.name}-pred-768.webp`}
              after={`/reference/${it.name}-po-768.webp`}
              beforeSrcSet={variants(it.name, 'pred')}
              afterSrcSet={variants(it.name, 'po')}
              sizes="(min-width: 640px) 360px, 100vw"
              width={dim.width}
              height={dim.height}
              alt={it.alt}
              className={dim.cls}
            />
            {it.caption && (
              <figcaption className="px-4 py-3 text-sm text-gray-600">
                {it.link
                  ? <Link to={it.link} className="font-semibold text-[#2E8B3E] hover:underline">{it.caption}</Link>
                  : <span className="font-semibold text-gray-800">{it.caption}</span>}
                {it.location ? ` – ${it.location}` : ''}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </div>
  );
};

export default RealizaceGallery;
