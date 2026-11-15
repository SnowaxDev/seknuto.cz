const { test, expect } = require('@playwright/test');

/**
 * Obsah z prerenderu nesmí při startu Reactu zmizet (audit bod 16, LCP):
 * dřív ho na podstránkách na chvíli nahradil spinner a v hero ho skryla
 * vstupní animace (opacity 0) – prohlížeč pak počítal LCP až od cookie lišty.
 */
const visibleH1Watcher = () => {
  window.__h1Gaps = 0;
  const check = () => {
    const h1 = document.querySelector('#root h1');
    let hidden = !h1;
    for (let el = h1; el && !hidden; el = el.parentElement) {
      if (parseFloat(getComputedStyle(el).opacity) < 0.99) hidden = true;
    }
    if (hidden && document.querySelector('#root')?.children.length) window.__h1Gaps += 1;
    if (performance.now() < 4000) requestAnimationFrame(check);
  };
  document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(check));
};

for (const url of ['/', '/sekani-travy-trutnov', '/sluzby', '/kontakt']) {
  test(`${url}: nadpis z prerenderu zůstane vidět i během startu`, async ({ page }) => {
    await page.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
    await page.addInitScript(visibleH1Watcher);
    await page.goto(url);
    await page.waitForTimeout(2500);
    expect(await page.evaluate(() => window.__h1Gaps)).toBe(0);
  });
}

test('po přechodu na další stránku se animace vrací', async ({ page }) => {
  await page.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }));
  await page.goto('/');
  await page.evaluate(() => window.history.pushState({}, '', '/sluzby'));
  await page.evaluate(() => window.dispatchEvent(new PopStateEvent('popstate')));
  await expect(page.locator('main .page-enter')).toHaveCount(1);
});
