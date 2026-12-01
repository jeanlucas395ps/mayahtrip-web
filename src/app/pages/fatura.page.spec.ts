import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { achar, configurar, montar, texto } from '../../testing/ambiente';
import { AssinaturaService, Checkout, Fatura } from '../core/conta.service';
import { FaturaPage } from './fatura.page';

const vazio: Checkout = { invoiceUrl: null, bankSlipUrl: null, pixPayload: null, pixImage: null, cardBrand: null, cardLast4: null };

const fatura = (parcial: Partial<Fatura> = {}): Fatura => ({
  id: 'f1', amount: '20', currency: 'BRL', status: 'pending', paidAt: null, code: 'pro', name: 'Pro mensal', method: 'pix',
  invoiceUrl: null, bankSlipUrl: null, pixPayload: null, cardBrand: null, cardLast4: null, createdAt: '2026-03-10T12:00:00.000Z', ...parcial,
});

describe('FaturaPage', () => {
  const api = { fatura: vi.fn() };

  function iniciar(id: string | null = 'f1') {
    configurar([
      provideRouter([]),
      { provide: AssinaturaService, useValue: api },
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } } },
    ]);
    return montar(FaturaPage);
  }

  beforeEach(() => api.fatura.mockReset().mockResolvedValue(fatura()));

  it('busca a fatura da rota e mostra nome, valor, status e a data de criação quando não paga', async () => {
    const fixture = await iniciar('f1');
    expect(api.fatura).toHaveBeenCalledExactlyOnceWith('f1');
    const t = texto(fixture);
    expect(t).toContain('Pro mensal');
    expect(t).toMatch(/R\$\s?20,00/);
    expect(t).toContain('Pendente');
    expect(t).toMatch(/10 de? mar\.? de? 2026|10 mar\.? 2026/i);
    expect(achar(fixture, 'a[href="/faturas"]')?.textContent).toContain('Voltar');
  });

  it('usa o código quando a fatura não tem nome e a data de pagamento quando paga; mostra o cartão', async () => {
    api.fatura.mockResolvedValue(fatura({ name: undefined, status: 'paid', paidAt: '2026-04-02T12:00:00.000Z', cardBrand: 'VISA', cardLast4: '4242' }));
    const fixture = await iniciar();
    const t = texto(fixture);
    expect(t).toContain('pro');
    expect(t).toContain('Pago');
    expect(t).toMatch(/2 de? abr\.? de? 2026|2 abr\.? 2026/i);
    expect(t).toContain('VISA ···· 4242');
  });

  it('sem datas não renderiza linha de data', async () => {
    api.fatura.mockResolvedValue(fatura({ createdAt: undefined, paidAt: null }));
    const fixture = await iniciar();
    expect(achar(fixture, '.caption')).toBeNull();
  });

  it('prioriza o checkout ao vivo, depois o gravado e por fim os campos da própria fatura', async () => {
    api.fatura.mockResolvedValue(fatura({
      pixImage: 'RAIZ', bankSlipUrl: 'https://raiz/boleto', invoiceUrl: 'https://raiz/fatura',
      checkout: { ...vazio, pixImage: 'GRAVADO', bankSlipUrl: 'https://gravado/boleto', invoiceUrl: 'https://gravado/fatura' },
      aoVivo: { ...vazio, pixImage: 'VIVO', bankSlipUrl: 'https://vivo/boleto', invoiceUrl: 'https://vivo/fatura' },
    }));
    const fixture = await iniciar();
    expect(achar<HTMLImageElement>(fixture, 'img[alt=Pix]')?.getAttribute('src')).toBe('data:image/png;base64,VIVO');
    expect(achar<HTMLAnchorElement>(fixture, 'a[href="https://vivo/boleto"]')?.textContent).toContain('Abrir boleto');
    expect(achar<HTMLAnchorElement>(fixture, 'a[href="https://vivo/fatura"]')?.textContent).toContain('Abrir comprovante');

    const instancia = fixture.componentInstance;
    instancia.fatura = { ...instancia.fatura!, aoVivo: null };
    expect(instancia.imagem()).toBe('GRAVADO');
    expect(instancia.linkBoleto()).toBe('https://gravado/boleto');
    expect(instancia.linkComprovante()).toBe('https://gravado/fatura');

    instancia.fatura = { ...instancia.fatura!, checkout: null };
    expect(instancia.imagem()).toBe('RAIZ');
    expect(instancia.linkBoleto()).toBe('https://raiz/boleto');
    expect(instancia.linkComprovante()).toBe('https://raiz/fatura');

    instancia.fatura = null;
    expect(instancia.imagem()).toBeNull();
    expect(instancia.linkBoleto()).toBeNull();
    expect(instancia.linkComprovante()).toBeNull();
  });

  it('sem imagem nem links não mostra QR nem botões', async () => {
    const fixture = await iniciar();
    expect(achar(fixture, 'img[alt=Pix]')).toBeNull();
    expect(achar(fixture, 'a[target=_blank]')).toBeNull();
  });

  it('sem id na rota mostra "Fatura não encontrada" sem chamar a API', async () => {
    const fixture = await iniciar(null);
    expect(api.fatura).not.toHaveBeenCalled();
    expect(texto(fixture)).toContain('Fatura não encontrada.');
    expect(achar(fixture, 'article')).toBeNull();
  });

  it('erro da API mostra a mensagem do backend; sem mensagem usa "Fatura não encontrada"', async () => {
    api.fatura.mockRejectedValueOnce({ error: { message: 'Fatura de outro usuário' } });
    let fixture = await iniciar();
    expect(texto(fixture)).toContain('Fatura de outro usuário');
    expect(achar(fixture, 'article')).toBeNull();

    api.fatura.mockRejectedValueOnce(new Error('rede'));
    fixture = await montar(FaturaPage);
    expect(texto(fixture)).toContain('Fatura não encontrada.');
  });
});
