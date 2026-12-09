import { provideRouter } from '@angular/router';
import { configurar, montar, texto } from '../../testing/ambiente';
import { routes } from '../app.routes';
import { TermosPage } from './termos.page';

describe('TermosPage', () => {
  it('mostra os termos, a política e o suporte publicados', async () => {
    configurar([provideRouter(routes)]);
    const fixture = await montar(TermosPage);
    const html = texto(fixture);
    expect(html).toContain('Aceitação dos Termos');
    expect(html).toContain('contato@myiatrip.com');
    expect(html).toContain('Informações que Coletamos');
    expect(html).toContain('privacidade@myiatrip.com');
    expect(html).toContain('09/12/2026');
    expect(html).toContain('suporte@mayahtrip.com');
    expect(html).toContain('24 horas úteis');
    expect(html).toContain('Excluir conta');
    const hrefs = [...fixture.nativeElement.querySelectorAll('a')].map((a: HTMLAnchorElement) => a.getAttribute('href'));
    expect(hrefs).toContain('mailto:suporte@mayahtrip.com');
    expect(hrefs).toContain('/excluir-conta');
    expect(hrefs).toContain('#termos-de-uso');
    expect(hrefs).toContain('#privacidade');
  });
});
