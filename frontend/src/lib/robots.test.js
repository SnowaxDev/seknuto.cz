// robots.txt: robot se řídí jen nejkonkrétnější skupinou, která na něj sedí.
// Každá skupina proto musí mít zákazy pro admin, API a poukazy.
const fs = require('fs');
const path = require('path');

function groups(txt) {
  const out = [];
  let cur = null;
  txt.split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean).forEach((line) => {
    const [key, ...rest] = line.split(':');
    const value = rest.join(':').trim();
    if (/^user-agent$/i.test(key)) {
      if (!cur || cur.rules.length) { cur = { agents: [], rules: [] }; out.push(cur); }
      cur.agents.push(value.toLowerCase());
    } else if (cur && /^(allow|disallow)$/i.test(key)) {
      cur.rules.push(`${key.toLowerCase()}:${value}`);
    }
  });
  return out;
}

const txt = fs.readFileSync(path.join(__dirname, '../../public/robots.txt'), 'utf8');

test.each(groups(txt).map((g) => [g.agents.join(', '), g]))('skupina %s zakazuje admin, API a poukazy', (_, g) => {
  expect(g.rules).toEqual(expect.arrayContaining(['disallow:/admin', 'disallow:/api/', 'disallow:/poukaz/']));
  expect(g.rules).not.toContain('disallow:/');
});

test('Googlebot, SeznamBot i bingbot jsou ve skupině se zákazy', () => {
  ['googlebot', 'seznambot', 'bingbot', '*'].forEach((bot) => {
    expect(groups(txt).find((g) => g.agents.includes(bot))).toBeTruthy();
  });
  expect(txt).toMatch(/Sitemap: https:\/\/seknuto\.cz\/sitemap\.xml/);
});
