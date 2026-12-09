import { provideRouter } from '@angular/router';
import { configurar, montar, texto } from '../../testing/ambiente';
import { SuportePage } from './suporte.page';

describe('SuportePage', () => {
  it('mostra o e-mail, o prazo e os links de termos, privacidade e exclusão', async () => {
    configurar([provideRouter([])]);
    const fixture = await montar(SuportePage);
    const html = texto(fixture);
    expect(html).toContain('suporte@mayahtrip.com');
    expect(html).toContain('24 horas úteis');
    const hrefs = [...fixture.nativeElement.querySelectorAll('a')].map((a: HTMLAnchorElement) => a.getAttribute('href'));
    expect(hrefs).toContain('mailto:suporte@mayahtrip.com');
    expect(hrefs).toContain('/termos');
    expect(hrefs).toContain('/privacidade');
    expect(hrefs).toContain('/excluir-conta');
  });
});
