/**
 * Zajistí, že před prerenderem existuje Chrome pro puppeteer.
 *
 * Na postinstall puppeteeru se spolehnout nejde: když Vercel obnoví
 * node_modules z cache, `yarn install` skončí jako „Already up-to-date"
 * a postinstall (který Chrome stahuje) se vůbec nespustí.
 *
 * `puppeteer browsers install chrome` je idempotentní – když Chrome v cache
 * (.puppeteerrc.cjs → node_modules/.cache/puppeteer) už je, jen to ověří.
 *
 * Lokálně a v testech se Chrome předává přes PUPPETEER_EXECUTABLE_PATH;
 * pak nic nestahujeme.
 */
const { execSync } = require('child_process');
const fs = require('fs');

const custom = process.env.PUPPETEER_EXECUTABLE_PATH;
if (custom) {
  if (!fs.existsSync(custom)) {
    console.error(`[ensure-chrome] PUPPETEER_EXECUTABLE_PATH ukazuje na neexistující soubor: ${custom}`);
    process.exit(1);
  }
  console.log(`[ensure-chrome] Používám Chrome z PUPPETEER_EXECUTABLE_PATH: ${custom}`);
  process.exit(0);
}

try {
  execSync('npx --no-install puppeteer browsers install chrome', { stdio: 'inherit' });
  console.log('[ensure-chrome] Chrome pro prerender je připravený.');
} catch (e) {
  console.error('[ensure-chrome] Chrome se nepodařilo nainstalovat – prerender by neproběhl.');
  process.exit(1);
}
