import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { configurar, estabilizar, texto } from '../testing/ambiente';
import { App } from './app';
import { routes } from './app.routes';
import { SessaoService } from './core/sessao.service';
import { urlApi } from './dominio/painel';
import { CascaPage } from './pages/casca.page';
import { EntrarPage } from './pages/entrar.page';
import { SenhaPage } from './pages/senha.page';

describe('rotas do site do viajante', () => {
  let http: HttpTestingController;

  function iniciar(logado: boolean) {
    configurar([provideRouter(routes), provideHttpClient(), provideHttpClientTesting()]);
    if (logado) TestBed.inject(SessaoService).gravar({ accessToken: 'a', refreshToken: 'r', expiraEmSegundos: 900 });
    http = TestBed.inject(HttpTestingController);
    return RouterTestingHarness.create();
  }

  const flushPendentes = () => http.match(() => true).forEach((req) => req.flush(req.request.url.endsWith('/billing/plans') || req.request.url.endsWith('/invoices') ? [] : {}));

  it('rotas públicas (entrar e senha) abrem sem sessão', async () => {
    const harness = await iniciar(false);
    await harness.navigateByUrl('/entrar', EntrarPage);
    await harness.navigateByUrl('/senha', SenhaPage);
    expect(TestBed.inject(Router).url).toBe('/senha');
  });

  it('sem sessão, qualquer tela interna redireciona para /entrar', async () => {
    const harness = await iniciar(false);
    await harness.navigateByUrl('/faturas', EntrarPage);
    expect(TestBed.inject(Router).url).toBe('/entrar');
    http.verify();
  });

  it('?codigo= (handoff do app) é preservado no redirecionamento e trocado por sessão na tela de entrada', async () => {
    const harness = await iniciar(false);
    await harness.navigateByUrl('/plano?codigo=abc123', EntrarPage);
    expect(TestBed.inject(Router).url).toBe('/entrar?codigo=abc123');

    const troca = http.expectOne(urlApi('/auth/handoff/exchange'));
    expect(troca.request.method).toBe('POST');
    expect(troca.request.body).toEqual({ codigo: 'abc123' });
    troca.flush({ accessToken: 'novo', refreshToken: 'r2', expiraEmSegundos: 900 });
    await harness.fixture.whenStable();

    expect(TestBed.inject(SessaoService).ler()?.accessToken).toBe('novo');
    expect(TestBed.inject(Router).url).toBe('/');
    flushPendentes();
  });

  it('com sessão, as telas internas abrem dentro da casca', async () => {
    const harness = await iniciar(true);
    const interna = async (url: string, seletor: string) => {
      await harness.navigateByUrl(url, CascaPage);
      expect(harness.fixture.nativeElement.querySelector(`app-casca ${seletor}`)).not.toBeNull();
    };
    await interna('/plano', 'app-plano');
    flushPendentes();
    await interna('/pagamento', 'app-pagamento');
    flushPendentes();
    await interna('/faturas', 'app-faturas');
    flushPendentes();
    await interna('/faturas/f9', 'app-fatura');
    expect(http.expectOne(urlApi('/billing/invoices/f9')).request.method).toBe('GET');
  });

  it('rota desconhecida cai no início', async () => {
    const harness = await iniciar(true);
    await harness.navigateByUrl('/nao-existe');
    expect(TestBed.inject(Router).url).toBe('/');
    expect(harness.fixture.nativeElement.querySelector('app-casca app-inicio')).not.toBeNull();
    flushPendentes();
  });

  it('a raiz da aplicação só hospeda o router-outlet', async () => {
    configurar([provideRouter(routes), provideHttpClient(), provideHttpClientTesting()]);
    const fixture = TestBed.createComponent(App);
    await estabilizar(fixture);
    expect(fixture.nativeElement.querySelector('router-outlet')).not.toBeNull();
    expect(texto(fixture)).toBe('');
  });

  it('declara exatamente as rotas esperadas e protege a casca', () => {
    expect(routes.map((rota) => rota.path)).toEqual([
      'entrar',
      'senha',
      'support',
      'suporte',
      'termos',
      'privacidade',
      'excluir-conta',
      '',
      '**',
    ]);
    for (const caminho of ['support', 'suporte', 'termos', 'privacidade', 'excluir-conta']) {
      expect(routes.find((rota) => rota.path === caminho)?.canActivate).toBeUndefined();
    }
    const casca = routes.find((rota) => rota.path === '');
    expect(casca?.component).toBe(CascaPage);
    expect(casca?.canActivate).toHaveLength(1);
    expect(casca?.children?.map((rota) => rota.path)).toEqual(['', 'plano', 'pagamento', 'faturas', 'faturas/:id']);
  });
});
