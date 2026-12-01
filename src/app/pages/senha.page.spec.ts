import { provideRouter } from '@angular/router';
import { achar, clicar, configurar, digitar, enviarFormulario, montar, texto } from '../../testing/ambiente';
import { AuthService } from '../core/auth.service';
import { SenhaPage } from './senha.page';

describe('SenhaPage (recuperação em 3 passos)', () => {
  const auth = { pedirCodigo: vi.fn(), confirmarCodigo: vi.fn(), redefinir: vi.fn() };

  function iniciar() {
    configurar([provideRouter([]), { provide: AuthService, useValue: auth }]);
    return montar(SenhaPage);
  }

  beforeEach(() => {
    auth.pedirCodigo.mockReset().mockResolvedValue(null);
    auth.confirmarCodigo.mockReset().mockResolvedValue(null);
    auth.redefinir.mockReset().mockResolvedValue(null);
  });

  it('percorre e-mail → código → nova senha → concluído, enviando os dados de cada passo', async () => {
    const fixture = await iniciar();
    expect(achar(fixture, 'input[name=email]')).not.toBeNull();

    await digitar(fixture, 'input[name=email]', 'ana@exemplo.com');
    await enviarFormulario(fixture);
    expect(auth.pedirCodigo).toHaveBeenCalledExactlyOnceWith('ana@exemplo.com');
    expect(achar(fixture, 'input[name=email]')).toBeNull();

    await digitar(fixture, 'input[name=codigo]', '4821');
    await enviarFormulario(fixture);
    expect(auth.confirmarCodigo).toHaveBeenCalledExactlyOnceWith('ana@exemplo.com', '4821');

    await digitar(fixture, 'input[name=senha]', 'NovaSenha!9');
    await enviarFormulario(fixture);
    expect(auth.redefinir).toHaveBeenCalledExactlyOnceWith('ana@exemplo.com', '4821', 'NovaSenha!9');

    expect(texto(fixture)).toContain('Senha atualizada. Já pode entrar.');
    expect(achar(fixture, 'form input')).toBeNull();
    expect(achar<HTMLAnchorElement>(fixture, 'form a[href="/entrar"]')?.textContent).toContain('Ir para o login');
  });

  it('e-mail desconhecido mostra o erro e permanece no primeiro passo', async () => {
    auth.pedirCodigo.mockResolvedValue('E-mail não cadastrado');
    const fixture = await iniciar();
    await digitar(fixture, 'input[name=email]', 'x@x.com');
    await enviarFormulario(fixture);

    expect(texto(fixture)).toContain('E-mail não cadastrado');
    expect(achar(fixture, 'input[name=email]')).not.toBeNull();
    expect(achar(fixture, 'input[name=codigo]')).toBeNull();
  });

  it('código errado fica no passo do código; ao corrigir o erro some', async () => {
    auth.confirmarCodigo.mockResolvedValueOnce('Código inválido');
    const fixture = await iniciar();
    await digitar(fixture, 'input[name=email]', 'a@a.com');
    await enviarFormulario(fixture);
    await digitar(fixture, 'input[name=codigo]', '0000');
    await enviarFormulario(fixture);
    expect(texto(fixture)).toContain('Código inválido');
    expect(achar(fixture, 'input[name=codigo]')).not.toBeNull();

    await digitar(fixture, 'input[name=codigo]', '1234');
    await enviarFormulario(fixture);
    expect(texto(fixture)).not.toContain('Código inválido');
    expect(achar(fixture, 'input[name=senha]')).not.toBeNull();
  });

  it('senha fraca mantém o passo da senha e permite alternar a visibilidade', async () => {
    auth.redefinir.mockResolvedValueOnce('Senha muito curta');
    const fixture = await iniciar();
    await digitar(fixture, 'input[name=email]', 'a@a.com');
    await enviarFormulario(fixture);
    await digitar(fixture, 'input[name=codigo]', '1234');
    await enviarFormulario(fixture);
    await digitar(fixture, 'input[name=senha]', '123');
    await enviarFormulario(fixture);
    expect(texto(fixture)).toContain('Senha muito curta');

    const campo = () => achar<HTMLInputElement>(fixture, 'input[name=senha]')!;
    const olho = () => achar<HTMLButtonElement>(fixture, 'form button[type=button]')!;
    expect(campo().type).toBe('password');
    await clicar(fixture, olho());
    expect(campo().type).toBe('text');
    expect(olho().getAttribute('aria-label')).toBe('Ocultar senha');
  });

  it('depois de concluído, enviar de novo não chama a API nem muda o passo', async () => {
    const fixture = await iniciar();
    const pagina = fixture.componentInstance;
    pagina.passo = 'feito';
    await pagina.enviar();
    expect(pagina.passo).toBe('feito');
    expect(auth.pedirCodigo).not.toHaveBeenCalled();
    expect(auth.confirmarCodigo).not.toHaveBeenCalled();
    expect(auth.redefinir).not.toHaveBeenCalled();
  });
});
