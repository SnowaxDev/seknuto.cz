// Odkazy pro rychlé akce v adminu

// wa.me potřebuje číslo s předvolbou bez + a mezer
export const waNumber = (phone) => {
  const d = String(phone || '').replace(/\D/g, '');
  if (d.length === 9) return `420${d}`;
  if (d.startsWith('00')) return d.slice(2);
  return d;
};

export const waHref = (phone, text = '') => `https://wa.me/${waNumber(phone)}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

// Mapy.cz otevřou na mobilu navigaci, na počítači mapu
export const mapsHref = (address) => `https://mapy.cz/zakladni?q=${encodeURIComponent(address || '')}`;
