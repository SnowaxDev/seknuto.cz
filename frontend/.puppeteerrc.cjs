const { join } = require('path');

/**
 * Kam puppeteer ukládá stažený Chrome.
 *
 * Výchozí je ~/.cache/puppeteer, což je na Vercelu /vercel/.cache/puppeteer –
 * a tahle složka se mezi buildy NEcachuje. Vercel přitom obnoví node_modules
 * z cache, `yarn install` pak nic nedělá, postinstall puppeteeru se nespustí
 * a Chrome v buildu prostě chybí. Prerender tak na produkci nikdy neproběhl
 * (ověřeno v build logu nasazení 37ffdcf i 728b329).
 *
 * Uvnitř node_modules se Chrome cachuje spolu se závislostmi a přežije i
 * build, ve kterém se nic neinstaluje.
 */
module.exports = {
  cacheDirectory: join(__dirname, 'node_modules', '.cache', 'puppeteer'),
};
