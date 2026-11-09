import { LEAD_SOURCES, LEAD_SOURCE_IDS, leadSourceLabel } from './leadSources';

const fs = require('fs');
const path = require('path');

describe('Jak jste se o nás dozvěděli?', () => {
  test('nabízí přesně zadané možnosti v daném pořadí', () => {
    expect(LEAD_SOURCES.map((s) => s.label)).toEqual([
      'Google mapa', 'Google hledání', 'ChatGPT nebo jiná AI', 'Firmy.cz', 'Reklama',
      'Doporučil mi známý', 'Viděl jsem vás pracovat / leták', 'Jinak',
    ]);
  });

  test('id jsou unikátní a bez diakritiky (jdou do GA4)', () => {
    expect(new Set(LEAD_SOURCE_IDS).size).toBe(LEAD_SOURCE_IDS.length);
    LEAD_SOURCE_IDS.forEach((id) => expect(id).toMatch(/^[a-z_]+$/));
  });

  test('backend přijímá stejná id', () => {
    const server = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'backend', 'server.py'), 'utf8');
    const m = server.match(/LEAD_SOURCE_IDS = \(([^)]*)\)/);
    expect(m).not.toBeNull();
    const backendIds = [...m[1].matchAll(/"([a-z_]+)"/g)].map((x) => x[1]);
    expect(backendIds).toEqual(LEAD_SOURCE_IDS);
  });

  test('popisek pro admin', () => {
    expect(leadSourceLabel('ai')).toBe('ChatGPT nebo jiná AI');
    expect(leadSourceLabel('neznamo')).toBe('');
  });
});
