import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { AuthService } from './core/auth.service';
import { AssinaturaService, PlanoAtual } from './core/conta.service';
import { ContaService } from './core/conta.service';
import { ARMAZENAMENTO } from './core/sessao.service';
import { CascaPage } from './pages/casca.page';
import { EntrarPage } from './pages/entrar.page';
import { FaturaPage } from './pages/fatura.page';
import { FaturasPage } from './pages/faturas.page';
import { InicioPage } from './pages/inicio.page';
import { MapaComponent } from './pages/mapa.component';
import { PagamentoPage, metodosAtivos } from './pages/pagamento.page';
import { PlanoPage } from './pages/plano.page';
import { SenhaPage } from './pages/senha.page';

function memoria(): Storage {
  const dados = new Map<string, string>();
  return {
    get length() { return dados.size; },
    clear: () => dados.clear(),
    getItem: (chave) => dados.get(chave) ?? null,
    key: (indice) => [...dados.keys()][indice] ?? null,
    removeItem: (chave) => dados.delete(chave),
    setItem: (chave, valor) => dados.set(chave, valor),
  };
}

function rota(params: Record<string, string>, query: Record<string, string> = {}) {
  return { snapshot: { paramMap: convertToParamMap(params), queryParamMap: convertToParamMap(query) } };
}

const plano = (parcial: Partial<PlanoAtual> = {}): PlanoAtual => ({
  id: 'sub',
  code: 'pro',
  name: 'Pro',
  status: 'active',
  source: 'free',
  renewsAt: '2026-04-01T00:00:00.000Z',
  cancelAtPeriodEnd: false,
  amount: null,
  currency: 'BRL',
  billingPeriod: null,
  card: null,
  checkout: null,
  ...parcial,
});

describe('rotas e casca', () => {
  it('registra as telas do viajante', () => {
    expect(routes.map((item) => item.path)).toEqual(['entrar', 'senha', '', '**']);
  });

  it('abre a raiz e a casca sai da conta', async () => {
    const auth = { sair: vi.fn().mockResolvedValue(undefined) };
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), provideRouter(routes), { provide: AuthService, useValue: auth }, { provide: ARMAZENAMENTO, useValue: memoria() }],
    });
    const raiz = TestBed.createComponent(App);
    raiz.detectChanges();
    await raiz.whenStable();
    expect(raiz.nativeElement.querySelector('router-outlet')).toBeTruthy();
    const casca = TestBed.createComponent(CascaPage);
    casca.detectChanges();
    casca.componentInstance.definir('en');
    casca.detectChanges();
    await casca.componentInstance.sair();
    expect(auth.sair).toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/entrar');
  });
});

describe('entrar e senha', () => {
  const auth = {
    entrar: vi.fn(),
    assumir: vi.fn(),
    pedirCodigo: vi.fn(),
    confirmarCodigo: vi.fn(),
    redefinir: vi.fn(),
  };

  beforeEach(() => {
    auth.entrar.mockReset().mockResolvedValue(null);
    auth.assumir.mockReset().mockResolvedValue('expirado');
    auth.pedirCodigo.mockReset().mockResolvedValue(null);
    auth.confirmarCodigo.mockReset().mockResolvedValue(null);
    auth.redefinir.mockReset().mockResolvedValue('curta');
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: ARMAZENAMENTO, useValue: memoria() },
        { provide: ActivatedRoute, useValue: rota({}, { codigo: 'handoff' }) },
      ],
    });
  });

  it('troca o handoff, entra e mostra o erro', async () => {
    const pagina = TestBed.createComponent(EntrarPage);
    pagina.detectChanges();
    await pagina.whenStable();
    pagina.detectChanges();
    expect(auth.assumir).toHaveBeenCalledWith('handoff');
    expect(pagina.componentInstance.erro).toBe('expirado');
    auth.entrar.mockResolvedValue('senha');
    pagina.componentInstance.email = 'a@a.com';
    await pagina.componentInstance.enviar();
    expect(pagina.componentInstance.erro).toBe('senha');
    auth.entrar.mockResolvedValue(null);
    await pagina.componentInstance.enviar();
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('avança a recuperação até a falha da senha nova', async () => {
    const pagina = TestBed.createComponent(SenhaPage);
    pagina.detectChanges();
    await pagina.componentInstance.enviar();
    pagina.detectChanges();
    await pagina.componentInstance.enviar();
    pagina.detectChanges();
    await pagina.componentInstance.enviar();
    pagina.detectChanges();
    expect(pagina.componentInstance.erro).toBe('curta');
    expect(pagina.componentInstance.passo).toBe('senha');
    auth.redefinir.mockResolvedValue(null);
    await pagina.componentInstance.enviar();
    pagina.detectChanges();
    expect(pagina.componentInstance.passo).toBe('feito');
    await pagina.componentInstance.enviar();
    expect(pagina.componentInstance.passo).toBe('feito');
  });
});

describe('início, plano, pagamento e faturas', () => {
  const conta = { resumo: vi.fn(), avatar: vi.fn() };
  const assinatura = {
    atual: vi.fn(),
    planos: vi.fn(),
    metodos: vi.fn(),
    faturas: vi.fn(),
    fatura: vi.fn(),
    assinar: vi.fn(),
    trocar: vi.fn(),
    cancelar: vi.fn(),
    meio: vi.fn(),
    cartao: vi.fn(),
    cupom: vi.fn(),
  };
  const oferta = { id: '1', code: 'pro', name: 'Pro', description: 'Tudo', priceId: 'preco', currency: 'BRL', amount: '20', billingPeriod: 'monthly', features: [{ key: 'Maya', value: 'true' }] };
  const rotaAtual = { paramMap: convertToParamMap({ id: 'f1' }), queryParamMap: convertToParamMap({ price: 'preco' }) };

  beforeEach(() => {
    rotaAtual.paramMap = convertToParamMap({ id: 'f1' });
    rotaAtual.queryParamMap = convertToParamMap({ price: 'preco' });
    conta.resumo.mockReset().mockResolvedValue({
      nome: 'Ana',
      usuario: 'ana',
      cidade: null,
      temAvatar: true,
      viagens: 2,
      paises: 1,
      cidades: 1,
      percentual: 1.4,
      lugares: ['Brasil'],
      visitados: ['BR'],
      proximasViagens: 1,
      rascunhos: 0,
      diasViajados: 7,
      proximaViagem: { titulo: 'Lisboa', diasAte: 5 },
      porStatus: [{ status: 'upcoming', total: 1 }],
    });
    conta.avatar.mockReset().mockResolvedValue('blob:ana');
    assinatura.atual.mockReset().mockResolvedValue(plano());
    assinatura.planos.mockReset().mockResolvedValue([oferta]);
    assinatura.metodos.mockReset().mockResolvedValue([{ method: 'pix', isEnabled: true }, { method: 'credit_card', isEnabled: false }]);
    assinatura.faturas.mockReset().mockResolvedValue([{ id: 'f1', amount: '20', currency: 'BRL', status: 'paid', paidAt: '2026-01-01', code: 'pro', name: 'Pro', method: 'pix', invoiceUrl: null, bankSlipUrl: null, pixPayload: null, cardBrand: null, cardLast4: null }]);
    assinatura.fatura.mockReset().mockResolvedValue({ id: 'f1', amount: '20', currency: 'BRL', status: 'pending', paidAt: null, createdAt: '2026-01-01', code: 'pro', invoiceUrl: 'https://fatura', bankSlipUrl: null, pixPayload: null, cardBrand: 'VISA', cardLast4: '1111', checkout: { invoiceUrl: null, bankSlipUrl: 'https://boleto', pixPayload: null, pixImage: 'abcd', cardBrand: null, cardLast4: null }, aoVivo: null });
    assinatura.assinar.mockReset().mockResolvedValue(plano({ status: 'past_due', checkout: { invoiceUrl: null, bankSlipUrl: null, pixPayload: '000', pixImage: 'abcd', cardBrand: null, cardLast4: null } }));
    assinatura.trocar.mockReset().mockResolvedValue(plano({ source: 'paid', amount: '30' }));
    assinatura.cancelar.mockReset().mockResolvedValue(plano({ cancelAtPeriodEnd: true }));
    assinatura.meio.mockReset().mockResolvedValue(plano({ source: 'paid' }));
    assinatura.cartao.mockReset().mockRejectedValue({ error: { message: 'cartão' } });
    assinatura.cupom.mockReset().mockResolvedValue(plano({ source: 'coupon' }));
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'pagamento', component: PagamentoPage }, { path: 'faturas/:id', component: FaturaPage }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ContaService, useValue: conta },
        { provide: AssinaturaService, useValue: assinatura },
        { provide: ARMAZENAMENTO, useValue: memoria() },
        { provide: ActivatedRoute, useValue: { snapshot: rotaAtual } },
      ],
    });
  });

  it('mostra o perfil, o erro e a foto', async () => {
    const pagina = TestBed.createComponent(InicioPage);
    await pagina.whenStable();
    pagina.detectChanges();
    expect(pagina.componentInstance.estado).toBe('pronto');
    expect(pagina.componentInstance.avatar).toBe('blob:ana');
    conta.resumo.mockRejectedValueOnce(new Error('rede'));
    await pagina.componentInstance.carregar();
    pagina.detectChanges();
    expect(pagina.componentInstance.estado).toBe('erro');
    conta.resumo.mockResolvedValueOnce({
      nome: 'Ana',
      usuario: 'ana',
      cidade: 'SP',
      temAvatar: false,
      viagens: 0,
      paises: 0,
      cidades: 0,
      percentual: 0,
      lugares: [],
      visitados: [],
      proximasViagens: 0,
      rascunhos: 0,
      diasViajados: 0,
      proximaViagem: null,
      porStatus: [],
    });
    await pagina.componentInstance.carregar();
    pagina.detectChanges();
    expect(pagina.componentInstance.avatar).toBeNull();
  });

  it('desenha o mapa e ignora a falha do arquivo', async () => {
    const http = TestBed.inject(HttpTestingController);
    const mapa = TestBed.createComponent(MapaComponent);
    mapa.componentRef.setInput('visitados', ['BR']);
    http.expectOne('/world.json').flush({ w: 10, h: 5, c: [{ a2: 'br', n: 'Brasil', d: 'M0,0' }] });
    await mapa.whenStable();
    mapa.detectChanges();
    expect(mapa.componentInstance.ativos().has('br')).toBe(true);
    mapa.componentRef.setInput('visitados', ['BR']);
    mapa.detectChanges();
    expect(mapa.componentInstance.ativos().has('br')).toBe(true);
    const deNovo = mapa.componentInstance.carregar();
    http.expectOne('/world.json').flush({}, { status: 404, statusText: 'Not Found' });
    await deNovo;
    expect(mapa.componentInstance.mundo()).toBeNull();
  });

  it('assina, troca, cancela, aplica cupom e trata falha', async () => {
    const pagina = TestBed.createComponent(PlanoPage);
    await pagina.whenStable();
    pagina.detectChanges();
    expect(pagina.componentInstance.planos).toHaveLength(1);
    await pagina.componentInstance.escolher(oferta);
    expect(TestBed.inject(Router).url).toContain('/pagamento');
    pagina.componentInstance.atual = plano({ source: 'paid', amount: '20', billingPeriod: 'monthly' });
    await pagina.componentInstance.escolher(oferta);
    expect(assinatura.trocar).toHaveBeenCalled();
    pagina.componentInstance.atual = plano({ source: 'paid', amount: '20', billingPeriod: 'monthly', cancelAtPeriodEnd: true });
    pagina.componentInstance.planos = [];
    pagina.detectChanges();
    await pagina.componentInstance.escolher(oferta);
    await pagina.componentInstance.cancelar();
    expect(assinatura.cancelar).toHaveBeenCalled();
    pagina.componentInstance.cupom = '  ';
    await pagina.componentInstance.aplicarCupom();
    pagina.componentInstance.cupom = 'PRO';
    await pagina.componentInstance.aplicarCupom();
    expect(pagina.componentInstance.atual?.source).toBe('coupon');
    assinatura.cupom.mockRejectedValueOnce({ error: 'falhou' });
    await pagina.componentInstance.aplicarCupom();
    expect(pagina.componentInstance.erro).toBe('falhou');
    assinatura.atual.mockRejectedValueOnce(new Error('x'));
    await pagina.componentInstance.carregar();
    expect(pagina.componentInstance.erro.length).toBeGreaterThan(0);
    pagina.componentInstance.atual = plano({ id: undefined });
    await pagina.componentInstance.cancelar();
  });

  it('com Free e Pro, mostra a composição de dois cartões e o selo Recomendado', async () => {
    const gratis = { ...oferta, id: '0', code: 'free', name: 'Free', amount: '0', priceId: 'free' };
    assinatura.planos.mockReset().mockResolvedValue([gratis, oferta]);
    const pagina = TestBed.createComponent(PlanoPage);
    await pagina.whenStable();
    pagina.detectChanges();
    expect(pagina.componentInstance.ehGratis(gratis)).toBe(true);
    expect(pagina.componentInstance.ehGratis(oferta)).toBe(false);
    const texto = (pagina.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain(pagina.componentInstance.idioma.t('recomendado'));
  });

  it('cobra, troca o meio e o cartão, e copia o Pix', async () => {
    expect(metodosAtivos([{ method: 'pix', isEnabled: true }, { method: 'boleto', isEnabled: false }])).toHaveLength(1);
    const pagina = TestBed.createComponent(PagamentoPage);
    await pagina.whenStable();
    pagina.detectChanges();
    expect(pagina.componentInstance.oferta?.priceId).toBe('preco');
    expect(pagina.componentInstance.rotuloMeio('credit_card')).toBe('cartao');
    expect(pagina.componentInstance.rotuloMeio('boleto')).toBe('boleto');
    pagina.componentInstance.atual = plano({ card: { brand: 'VISA', last4: '1111' }, source: 'paid' });
    pagina.componentInstance.escolhido = 'credit_card';
    pagina.componentInstance.holder = 'Ana';
    pagina.detectChanges();
    await pagina.componentInstance.enviar();
    pagina.detectChanges();
    expect(pagina.componentInstance.resultado?.checkout?.pixPayload).toBe('000');
    await pagina.componentInstance.salvarMeio();
    expect(assinatura.meio).toHaveBeenCalled();
    await pagina.componentInstance.substituirCartao();
    expect(pagina.componentInstance.erro).toBe('cartão');
    const escrever = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: escrever } });
    pagina.componentInstance.resultado = plano({
      status: 'past_due',
      checkout: { invoiceUrl: 'https://fatura', bankSlipUrl: 'https://boleto', pixPayload: '000', pixImage: 'abcd', cardBrand: null, cardLast4: null },
    });
    pagina.componentInstance.copiado = true;
    pagina.detectChanges();
    await pagina.componentInstance.copiar();
    expect(escrever).toHaveBeenCalledWith('000');
    pagina.componentInstance.resultado = plano();
    await pagina.componentInstance.copiar();
    pagina.componentInstance.oferta = null;
    await pagina.componentInstance.enviar();
    pagina.componentInstance.atual = plano({ id: undefined });
    await pagina.componentInstance.salvarMeio();
    await pagina.componentInstance.substituirCartao();
    assinatura.metodos.mockRejectedValueOnce(new Error('rede'));
    await pagina.componentInstance.carregar();
    expect(pagina.componentInstance.erro.length).toBeGreaterThan(0);
  });

  it('lista faturas e abre o detalhe', async () => {
    const lista = TestBed.createComponent(FaturasPage);
    await lista.whenStable();
    lista.detectChanges();
    expect(lista.componentInstance.faturas).toHaveLength(1);
    expect(lista.componentInstance.data('2026-01-01').length).toBeGreaterThan(0);
    expect(lista.componentInstance.tom('paid')).toBe('ok');
    assinatura.faturas.mockRejectedValueOnce({ error: { message: 'lista' } });
    await lista.componentInstance.carregar();
    lista.componentInstance.faturas = [];
    lista.detectChanges();
    expect(lista.componentInstance.erro).toBe('lista');

    const detalhe = TestBed.createComponent(FaturaPage);
    await detalhe.whenStable();
    detalhe.detectChanges();
    expect(detalhe.componentInstance.imagem()).toBe('abcd');
    expect(detalhe.componentInstance.linkBoleto()).toBe('https://boleto');
    expect(detalhe.componentInstance.linkComprovante()).toBe('https://fatura');
    detalhe.componentInstance.fatura = { ...detalhe.componentInstance.fatura!, checkout: null, aoVivo: { invoiceUrl: 'https://vivo', bankSlipUrl: 'https://vivo-boleto', pixPayload: null, pixImage: 'vivo', cardBrand: null, cardLast4: null }, invoiceUrl: null, bankSlipUrl: null, pixImage: null };
    expect(detalhe.componentInstance.imagem()).toBe('vivo');
    expect(detalhe.componentInstance.linkBoleto()).toBe('https://vivo-boleto');
    expect(detalhe.componentInstance.linkComprovante()).toBe('https://vivo');
    detalhe.componentInstance.fatura = null;
    expect(detalhe.componentInstance.imagem()).toBeNull();
    expect(detalhe.componentInstance.linkBoleto()).toBeNull();
    expect(detalhe.componentInstance.linkComprovante()).toBeNull();
    assinatura.fatura.mockRejectedValueOnce(new Error('ausente'));
    await detalhe.componentInstance.carregar();
    expect(detalhe.componentInstance.erro.length).toBeGreaterThan(0);
    rotaAtual.paramMap = convertToParamMap({});
    await detalhe.componentInstance.carregar();
    expect(detalhe.componentInstance.erro).toBe(detalhe.componentInstance.idioma.t('faturaAusente'));
  });
});
