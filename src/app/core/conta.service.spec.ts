import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ARMAZENAMENTO } from './sessao.service';
import { AuthService } from './auth.service';
import { AssinaturaService, ContaService, meiosLigados } from './conta.service';

function memoria(): Storage {
  const dados = new Map<string, string>();
  return {
    get length() {
      return dados.size;
    },
    clear: () => dados.clear(),
    getItem: (chave) => dados.get(chave) ?? null,
    key: (indice) => [...dados.keys()][indice] ?? null,
    removeItem: (chave) => dados.delete(chave),
    setItem: (chave, valor) => dados.set(chave, valor),
  };
}

describe('AuthService', () => {
  let http: HttpTestingController;
  let auth: AuthService;
  let storage: Storage;

  beforeEach(() => {
    storage = memoria();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: ARMAZENAMENTO, useValue: storage }],
    });
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => http.verify());

  it('entra, assume o handoff e recusa a senha errada', async () => {
    const ok = auth.entrar('ana@example.com', 'senha1234');
    http.expectOne('http://127.0.0.1:3000/v1/auth/sign-in').flush({ accessToken: 'a', refreshToken: 'r', expiraEmSegundos: 10 });
    expect(await ok).toBeNull();
    expect(storage.getItem('mayahtrip.web.sessao')).toContain('accessToken');

    const handoff = auth.assumir('codigo');
    http.expectOne('http://127.0.0.1:3000/v1/auth/handoff/exchange').flush({ message: 'Não foi possível entrar.' }, { status: 401, statusText: 'Unauthorized' });
    expect(await handoff).toBe('Não foi possível entrar.');
  });

  it('renova a sessão e esquece quando a renovação falha', async () => {
    expect(await auth.renovar()).toBe(false);
    storage.setItem('mayahtrip.web.sessao', JSON.stringify({ accessToken: 'a', refreshToken: 'r', expiraEmSegundos: 1 }));
    const renovou = auth.renovar();
    http.expectOne('http://127.0.0.1:3000/v1/auth/refresh').flush({ accessToken: 'b', refreshToken: 's', expiraEmSegundos: 2 });
    expect(await renovou).toBe(true);
    const falhou = auth.renovar();
    http.expectOne('http://127.0.0.1:3000/v1/auth/refresh').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(await falhou).toBe(false);
    expect(storage.getItem('mayahtrip.web.sessao')).toBeNull();
  });

  it('sai com e sem sessão, e percorre a senha', async () => {
    await auth.sair();
    storage.setItem('mayahtrip.web.sessao', JSON.stringify({ accessToken: 'a', refreshToken: 'r', expiraEmSegundos: 1 }));
    const saindo = auth.sair();
    http.expectOne('http://127.0.0.1:3000/v1/auth/logout').flush({}, { status: 500, statusText: 'Erro' });
    await saindo;
    expect(storage.getItem('mayahtrip.web.sessao')).toBeNull();

    const pedido = auth.pedirCodigo('ana@example.com');
    http.expectOne('http://127.0.0.1:3000/v1/auth/forgot-password').flush({ mensagem: 'ok' });
    expect(await pedido).toBeNull();
    const codigo = auth.confirmarCodigo('ana@example.com', '1234');
    http.expectOne('http://127.0.0.1:3000/v1/auth/forgot-password/confirm').flush(null, { status: 204, statusText: 'No Content' });
    expect(await codigo).toBeNull();
    const senha = auth.redefinir('ana@example.com', '1234', 'senha1234');
    http.expectOne('http://127.0.0.1:3000/v1/auth/reset-password').flush({ message: 'curta' }, { status: 400, statusText: 'Bad Request' });
    expect(await senha).toBe('curta');
  });
});

describe('ContaService e AssinaturaService', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: ARMAZENAMENTO, useValue: memoria() }],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('monta o resumo e o avatar', async () => {
    const conta = TestBed.inject(ContaService);
    const criado = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:foto');
    const pedido = conta.resumo();
    http.expectOne((req) => req.url === 'http://127.0.0.1:3000/v1/me/profile').flush({ nome: 'Ana', usuario: 'ana', cidade: null, temAvatar: true });
    http.expectOne((req) => req.url === 'http://127.0.0.1:3000/v1/me/visits').flush({ paises: [], cidades: [], paisesVisitados: 0, percentualMundo: 0 });
    http.expectOne('http://127.0.0.1:3000/v1/trips').flush({ counts: { all: 1 } });
    http.expectOne('http://127.0.0.1:3000/v1/me/preferences').flush({ idioma: 'en' });
    expect((await pedido).nome).toBe('Ana');
    const avatar = conta.avatar();
    http.expectOne('http://127.0.0.1:3000/v1/me/profile/avatar').flush(new Blob(['x']));
    expect(await avatar).toBe('blob:foto');
    const ausente = conta.avatar();
    http.expectOne('http://127.0.0.1:3000/v1/me/profile/avatar').error(new ProgressEvent('error'));
    expect(await ausente).toBeNull();
    criado.mockRestore();
    const original = URL.createObjectURL;
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: undefined });
    const semUrl = conta.avatar();
    http.expectOne('http://127.0.0.1:3000/v1/me/profile/avatar').flush(new Blob(['x']));
    expect(await semUrl).toBeNull();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: original });
  });

  it('fala com todas as rotas de assinatura', async () => {
    const api = TestBed.inject(AssinaturaService);
    const plano = { code: 'pro', name: 'Pro', status: 'active', source: 'paid', renewsAt: null, cancelAtPeriodEnd: false, amount: '10', currency: 'BRL', billingPeriod: 'monthly', card: null, checkout: null };
    const atual = api.atual();
    http.expectOne('http://127.0.0.1:3000/v1/billing').flush(plano);
    expect(await atual).toMatchObject({ code: 'pro' });
    const planos = api.planos();
    http.expectOne((req) => req.url === 'http://127.0.0.1:3000/v1/billing/plans').flush([]);
    expect(await planos).toEqual([]);
    const metodos = api.metodos();
    http.expectOne('http://127.0.0.1:3000/v1/billing/methods').flush([{ method: 'pix', isEnabled: true }, { method: 'boleto', isEnabled: false }, { method: 'credit_card', isEnabled: true }]);
    expect(meiosLigados(await metodos)).toEqual(['credit_card', 'pix']);
    const faturas = api.faturas();
    http.expectOne('http://127.0.0.1:3000/v1/billing/invoices').flush([]);
    expect(await faturas).toEqual([]);
    const fatura = api.fatura('1');
    http.expectOne('http://127.0.0.1:3000/v1/billing/invoices/1').flush({ id: '1' });
    expect((await fatura).id).toBe('1');
    const assinada = api.assinar({ planPriceId: 'p', method: 'pix' });
    http.expectOne('http://127.0.0.1:3000/v1/billing/subscriptions').flush(plano);
    expect(await assinada).toMatchObject(plano);
    const trocada = api.trocar('s', 'p2');
    http.expectOne('http://127.0.0.1:3000/v1/billing/subscriptions/s/plan').flush(plano);
    expect(await trocada).toBeTruthy();
    const cancelada = api.cancelar('s');
    http.expectOne('http://127.0.0.1:3000/v1/billing/subscriptions/s/cancel').flush(plano);
    expect(await cancelada).toBeTruthy();
    const meio = api.meio('s', 'boleto');
    http.expectOne('http://127.0.0.1:3000/v1/billing/subscriptions/s/method').flush(plano);
    expect(await meio).toBeTruthy();
    const cartao = api.cartao('s', { cpfCnpj: '1' });
    http.expectOne('http://127.0.0.1:3000/v1/billing/subscriptions/s/card').flush(plano);
    expect(await cartao).toBeTruthy();
    const cupom = api.cupom('PRO');
    http.expectOne('http://127.0.0.1:3000/v1/billing/coupons').flush(plano);
    expect(await cupom).toBeTruthy();
    expect(meiosLigados([])).toEqual([]);
  });
});
