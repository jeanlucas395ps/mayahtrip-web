import { provideRouter } from '@angular/router';
import { configurar, montar, texto } from '../../testing/ambiente';
import { SuportePage } from './suporte.page';

describe('SuportePage', () => {
  it('mostra o FAQ, o e-mail e os links das páginas publicadas', async () => {
    configurar([provideRouter([])]);
    const fixture = await montar(SuportePage);
    const html = texto(fixture);
    expect(html).toContain('suporte@mayahtrip.com');
    expect(html).toContain('24 horas úteis');
    expect(html).toContain('Perguntas frequentes');
    expect(html).toContain('Como bloqueio uma pessoa?');
    expect(html).toContain('Esqueci a senha. Como recupero?');
    expect(html).toContain('O que a Maya faz?');
    expect(html).toContain('Excluir conta');
    const hrefs = [...fixture.nativeElement.querySelectorAll('a')].map((a: HTMLAnchorElement) => a.getAttribute('href'));
    expect(hrefs).toContain('mailto:suporte@mayahtrip.com');
    expect(hrefs).toContain('https://mayahtrip.com/terms');
    expect(hrefs).toContain('https://mayahtrip.com/policy');
    expect(hrefs).toContain('/excluir-conta');
    const externos = [...fixture.nativeElement.querySelectorAll('a')].filter((a: HTMLAnchorElement) =>
      a.getAttribute('href')?.startsWith('https://mayahtrip.com/'),
    );
    expect(externos.every((a: HTMLAnchorElement) => a.getAttribute('target') === '_blank')).toBe(true);
  });
});
