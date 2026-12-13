import { cleanBlogContent } from './blogContent';

const QUOTE = `<p>Pošlete poptávku.</p>

<blockquote style="border-left:4px solid #3FA34D;padding:16px 20px;">
  <p style="font-style:italic;color:#374151;margin:0 0 8px;">„Po loňské zimě byl trávník samá plešina.“</p>
  <p style="font-weight:600;color:#1B4332;margin:0;font-size:13px;">– Tomáš V., Vrchlabí</p>
</blockquote>

<div style="background:linear-gradient(135deg,#1B4332,#2D6A4F);">CTA</div>`;

describe('úpravy článků blogu (audit D P0-4)', () => {
  test('vynechá nedoložené „citace zákazníků“ s iniciálami', () => {
    const out = cleanBlogContent(QUOTE);
    expect(out).not.toMatch(/Tomáš V\.|blockquote|plešina/);
    expect(out).toContain('<p>Pošlete poptávku.</p>');
    expect(out).toContain('CTA</div>');
  });

  test.each(['Martin K., Dvůr Králové nad Labem', 'Petra M., Jaroměř', 'Jana P., Trutnov'])('vynechá i „%s“', (sig) => {
    expect(cleanBlogContent(`<blockquote><p>„Text.“</p>\n<p>– ${sig}</p>\n</blockquote>`)).toBe('');
  });

  test('běžnou citaci bez podpisu zákazníka nechá', () => {
    const html = '<blockquote><p>Pravidlo třetin: nikdy neubírejte víc než třetinu výšky.</p></blockquote>';
    expect(cleanBlogContent(html)).toBe(html);
  });

  test('30 km → 50 km jako na zbytku webu, opravy jen v textu, ne ve stylech', () => {
    const html = '<p><strong>Hostinném</strong> a okolí do 30 km.</p><table style="width:100%;"><tr><td>Sleva 5%</td></tr></table>';
    expect(cleanBlogContent(html)).toBe('<p><strong>Hostinném</strong> a okolí do 50 km.</p><table style="width:100%;"><tr><td>Sleva 5 %</td></tr></table>');
  });

  test('jazykové opravy', () => {
    expect(cleanBlogContent('<p>Jsme z Dvora Králové, pracujeme v Dvoře Králové. Kdy je nejlepší dobu na vertikutaci?</p>'))
      .toBe('<p>Jsme ze Dvora Králové, pracujeme ve Dvoře Králové. Kdy je nejlepší doba na vertikutaci?</p>');
  });
});
