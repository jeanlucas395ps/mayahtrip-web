import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { achar, clicar, configurar, digitar, enviarFormulario, montar, texto } from '../../testing/ambiente';
import { AuthService } from '../core/auth.service';
import { EntrarPage } from './entrar.page';

describe('EntrarPage', () => {
  const auth = { entrar: vi.fn(), assumir: vi.fn() };
  let query: Record<string, string>;
  let navegar: ReturnType<typeof vi.spyOn>;

  async function iniciar() {
    configurar([
      provideRouter([]),
      { provide: AuthService, useValue: auth },
      { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(query) } } },
    ]);
    navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    return montar(EntrarPage);
  }

  const botaoEntrar = (fixture: Awaited<ReturnType<typeof iniciar>>) => achar<HTMLButtonElement>(fixture, 'button[type=submit]')!;

  beforeEach(() => {
    query = {};
    auth.entrar.mockReset().mockResolvedValue(null);
    auth.assumir.mockReset().mockResolvedValue(null);
  });

  it('só habilita "Entrar" com e-mail e senha preenchidos', async () => {
    const fixture = await iniciar();
    expect(botaoEntrar(fixture).disabled).toBe(true);

    await digitar(fixture, 'input[name=email]', '   ');
    await digitar(fixture, 'input[name=senha]', 'segredo');
    expect(botaoEntrar(fixture).disabled).toBe(true);

    await digitar(fixture, 'input[name=email]', 'ana@exemplo.com');
    expect(botaoEntrar(fixture).disabled).toBe(false);
  });

  it('entra com as credenciais digitadas e vai para o início', async () => {
    const fixture = await iniciar();
    await digitar(fixture, 'input[name=email]', 'ana@exemplo.com');
    await digitar(fixture, 'input[name=senha]', 'segredo');
    await enviarFormulario(fixture);

    expect(auth.entrar).toHaveBeenCalledExactlyOnceWith('ana@exemplo.com', 'segredo');
    expect(navegar).toHaveBeenCalledExactlyOnceWith('/');
    expect(achar(fixture, '.bg-danger-tint')).toBeNull();
  });

  it('credencial inválida mostra a mensagem, não navega e permite tentar de novo', async () => {
    auth.entrar.mockResolvedValueOnce('E-mail ou senha incorretos');
    const fixture = await iniciar();
    await digitar(fixture, 'input[name=email]', 'ana@exemplo.com');
    await digitar(fixture, 'input[name=senha]', 'errada');
    await enviarFormulario(fixture);

    expect(texto(fixture)).toContain('E-mail ou senha incorretos');
    expect(navegar).not.toHaveBeenCalled();
    expect(botaoEntrar(fixture).disabled).toBe(false);

    await enviarFormulario(fixture);
    expect(auth.entrar).toHaveBeenCalledTimes(2);
    expect(achar(fixture, '.bg-danger-tint')).toBeNull();
    expect(navegar).toHaveBeenCalledWith('/');
  });

  it('alterna a visibilidade da senha com o rótulo acessível correspondente', async () => {
    const fixture = await iniciar();
    const campo = () => achar<HTMLInputElement>(fixture, 'input[name=senha]')!;
    const olho = () => achar<HTMLButtonElement>(fixture, 'button[type=button]')!;
    expect(campo().type).toBe('password');
    expect(olho().getAttribute('aria-label')).toBe('Mostrar senha');

    await clicar(fixture, olho());
    expect(campo().type).toBe('text');
    expect(olho().getAttribute('aria-label')).toBe('Ocultar senha');

    await clicar(fixture, olho());
    expect(campo().type).toBe('password');
  });

  it('?codigo= troca o handoff do app e entra sem digitar nada', async () => {
    query = { codigo: 'handoff-123' };
    await iniciar();
    await new Promise((resolver) => setTimeout(resolver));

    expect(auth.assumir).toHaveBeenCalledExactlyOnceWith('handoff-123');
    expect(auth.entrar).not.toHaveBeenCalled();
    expect(navegar).toHaveBeenCalledWith('/');
  });

  it('handoff expirado mostra o erro e fica na tela de entrada', async () => {
    query = { codigo: 'velho' };
    auth.assumir.mockResolvedValue('Código expirado');
    const fixture = await iniciar();
    expect(texto(fixture)).toContain('Código expirado');
    expect(navegar).not.toHaveBeenCalled();
  });

  it('sem ?codigo= não tenta handoff e oferece a recuperação de senha', async () => {
    const fixture = await iniciar();
    expect(auth.assumir).not.toHaveBeenCalled();
    expect(achar<HTMLAnchorElement>(fixture, 'a[href="/senha"]')?.textContent).toContain('Esqueci a senha');
  });
});
