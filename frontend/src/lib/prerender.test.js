// Pojistky prerenderu (scripts/routes.js, scripts/verify-prerender.js)
const fs = require('fs');
const os = require('os');
const path = require('path');
const { blogRoutes, STATIC_ROUTES } = require('../../scripts/routes');

const tmpBuild = (posts, withFiles) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'build-'));
  fs.mkdirSync(path.join(dir, 'data', 'blog'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'data', 'blog.json'), JSON.stringify(posts));
  withFiles.forEach((slug) => fs.writeFileSync(path.join(dir, 'data', 'blog', `${slug}.json`), '{}'));
  return dir;
};

describe('routy pro prerender', () => {
  test('článek blogu se prerenderuje jen se staženým textem', () => {
    const dir = tmpBuild([{ slug: 'jak-sekat' }, { slug: 'bez-textu' }], ['jak-sekat']);
    expect(blogRoutes(dir)).toEqual(['/blog/jak-sekat']);
  });

  test('slug s podivnými znaky neunikne z build/', () => {
    const dir = tmpBuild([{ slug: '../../etc/passwd' }], []);
    expect(blogRoutes(dir)).toEqual([]);
  });

  test('bez blog.json žádné články, statické stránky zůstávají', () => {
    expect(blogRoutes(fs.mkdtempSync(path.join(os.tmpdir(), 'empty-')))).toEqual([]);
    expect(STATIC_ROUTES).toEqual(expect.arrayContaining(['/', '/gdpr', '/obchodni-podminky', '/blog']));
  });
});
