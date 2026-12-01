import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { acharTodos, clicar, configurar, memoria, montar, porTexto, texto } from '../../testing/ambiente';
import { AuthService } from '../core/auth.service';
import { CascaPage } from './casca.page';

describe('CascaPage', () => {
  const auth = { sair: vi.fn() };

  async function iniciar(armazenamento = memoria()) {
    configurar([provideRouter([]), { provide: AuthService, useValue: auth }], armazenamento);
    return montar(CascaPage);
  }

  beforeEach(() => auth.sair.mockReset().mockResolvedValue(undefined));

  it('navegação lateral leva para início, plano e faturas', async () => {
    const fixture = await iniciar();
    const links = acharTodos<HTMLAnchorElement>(fixture, 'nav a').map((a) => [a.textContent?.trim(), a.getAttribute('href')]);
    expect(links).toEqual([['Início', '/'], ['Plano', '/plano'], ['Faturas', '/faturas']]);
  });

  it('trocar o idioma traduz a casca e persiste a escolha', async () => {
    const armazenamento = memoria();
    const fixture = await iniciar(armazenamento);
    expect(texto(fixture)).toContain('Início');

    await clicar(fixture, porTexto(fixture, 'en'));
    expect(texto(fixture)).toContain('Home');
    expect(texto(fixture)).toContain('Sign out');
    expect(armazenamento.getItem('mayahtrip.web.idioma')).toBe('en');

    await clicar(fixture, porTexto(fixture, 'es'));
    expect(texto(fixture)).toContain('Inicio');
    expect(armazenamento.getItem('mayahtrip.web.idioma')).toBe('es');
  });

  it('o botão do idioma ativo fica destacado', async () => {
    const fixture = await iniciar();
    const ativo = porTexto(fixture, 'pt-BR')!;
    expect(ativo.classList.contains('bg-brand-tint')).toBe(true);
    expect(porTexto(fixture, 'en')!.classList.contains('bg-brand-tint')).toBe(false);
  });

  it('sair encerra a sessão e volta para /entrar', async () => {
    const fixture = await iniciar();
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    await clicar(fixture, porTexto(fixture, 'Sair'));
    await fixture.whenStable();

    expect(auth.sair).toHaveBeenCalledOnce();
    expect(navegar).toHaveBeenCalledWith('/entrar');
  });
});
