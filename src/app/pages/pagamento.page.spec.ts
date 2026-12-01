import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { achar, acharTodos, clicar, configurar, digitar, enviarFormulario, montar, porTexto, texto } from '../../testing/ambiente';
import { AssinaturaService, Checkout, MetodoPagamento, PlanoAtual, PlanoOferta } from '../core/conta.service';
import { PagamentoPage } from './pagamento.page';

const checkoutVazio: Checkout = { invoiceUrl: null, bankSlipUrl: null, pixPayload: null, pixImage: null, cardBrand: null, cardLast4: null };

const plano = (parcial: Partial<PlanoAtual> = {}): PlanoAtual => ({
  code: 'free', name: 'Free', status: 'active', source: 'free', renewsAt: null, cancelAtPeriodEnd: false,
  amount: null, currency: null, billingPeriod: null, card: null, checkout: null, ...parcial,
});

const oferta = (parcial: Partial<PlanoOferta> = {}): PlanoOferta => ({
  id: 'o1', code: 'pro', name: 'Pro', description: null, priceId: 'price-mensal', currency: 'BRL', amount: '20',
  billingPeriod: 'monthly', features: [], ...parcial,
});

const todosLigados: MetodoPagamento[] = [
  { method: 'boleto', isEnabled: true },
  { method: 'pix', isEnabled: true },
  { method: 'credit_card', isEnabled: true },
];

describe('PagamentoPage', () => {
  const api = { atual: vi.fn(), planos: vi.fn(), metodos: vi.fn(), assinar: vi.fn(), meio: vi.fn(), cartao: vi.fn() };
  let preco: string | null;

  function iniciar() {
    configurar([
      provideRouter([]),
      { provide: AssinaturaService, useValue: api },
      { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(preco ? { price: preco } : {}) } } },
    ]);
    return montar(PagamentoPage);
  }

  beforeEach(() => {
    preco = 'price-anual';
    api.atual.mockReset().mockResolvedValue(plano());
    api.planos.mockReset().mockResolvedValue([oferta(), oferta({ id: 'o2', priceId: 'price-anual', name: 'Pro Anual', amount: '200', billingPeriod: 'yearly' })]);
    api.metodos.mockReset().mockResolvedValue(todosLigados);
    api.assinar.mockReset();
    api.meio.mockReset();
    api.cartao.mockReset();
  });

  it('seleciona a oferta do ?price, lista só os meios ligados na ordem do produto e abre no primeiro', async () => {
    api.metodos.mockResolvedValue([{ method: 'credit_card', isEnabled: false }, { method: 'pix', isEnabled: true }, { method: 'boleto', isEnabled: false }]);
    const fixture = await iniciar();

    expect(texto(fixture)).toContain('Pro Anual');
    expect(texto(fixture)).toMatch(/R\$\s?200,00 por ano/);
    const meios = acharTodos(fixture, '.mt-atraso-1 button').map((b) => b.textContent?.trim());
    expect(meios).toEqual(['Pix']);
    expect(achar(fixture, 'input[name=holder]')).toBeNull();
  });

  it('cai na primeira oferta quando o ?price não existe e sem ?price', async () => {
    preco = 'inexistente';
    let fixture = await iniciar();
    expect(texto(fixture)).toContain('Pro');
    expect(texto(fixture)).toMatch(/R\$\s?20,00 por mês/);

    preco = null;
    fixture = await iniciar();
    expect(texto(fixture)).toMatch(/R\$\s?20,00 por mês/);
  });

  it('ordena os meios (cartão, Pix, boleto), abre no cartão e mostra os campos de cartão', async () => {
    const fixture = await iniciar();
    expect(acharTodos(fixture, '.mt-atraso-1 button').map((b) => b.textContent?.trim())).toEqual(['Cartão', 'Pix', 'Boleto']);
    expect(achar(fixture, 'input[name=holder]')).not.toBeNull();
    expect(achar(fixture, 'input[name=ccv]')).not.toBeNull();

    await clicar(fixture, porTexto(fixture, 'Pix'));
    expect(achar(fixture, 'input[name=holder]')).toBeNull();
    await clicar(fixture, porTexto(fixture, 'Cartão'));
    expect(achar(fixture, 'input[name=holder]')).not.toBeNull();
  });

  it('assina por Pix com os dados preenchidos (sem cartão) e mostra QR, copia-e-cola e links', async () => {
    api.assinar.mockResolvedValue(plano({
      status: 'past_due',
      checkout: { ...checkoutVazio, pixPayload: '000201', pixImage: 'AAAA', bankSlipUrl: 'https://asaas/boleto', invoiceUrl: 'https://asaas/fatura' },
    }));
    const fixture = await iniciar();
    await clicar(fixture, porTexto(fixture, 'Pix'));
    await digitar(fixture, 'input[name=cpf]', '123.456.789-09');
    await digitar(fixture, 'input[name=phone]', '11999990000');
    await digitar(fixture, 'input[name=cep]', '01310100');
    await digitar(fixture, 'input[name=numero]', '10');

    await enviarFormulario(fixture);

    expect(api.assinar).toHaveBeenCalledExactlyOnceWith({
      planPriceId: 'price-anual', method: 'pix', cpfCnpj: '123.456.789-09', phone: '11999990000',
      postalCode: '01310100', addressNumber: '10', card: undefined,
    });
    expect(texto(fixture)).toContain('Aguardando o pagamento');
    expect(achar<HTMLImageElement>(fixture, 'img[alt=Pix]')?.getAttribute('src')).toBe('data:image/png;base64,AAAA');
    expect(porTexto(fixture, 'Copiar código Pix')).not.toBeNull();
    expect(porTexto(fixture, 'Abrir boleto')?.getAttribute('href')).toBe('https://asaas/boleto');
    expect(porTexto(fixture, 'Abrir comprovante')?.getAttribute('href')).toBe('https://asaas/fatura');
  });

  it('assina com cartão enviando titular, número, validade e CVV', async () => {
    api.assinar.mockResolvedValue(plano({ status: 'active', source: 'paid', checkout: checkoutVazio }));
    const fixture = await iniciar();
    await digitar(fixture, 'input[name=holder]', 'ANA SILVA');
    await digitar(fixture, 'input[name=card]', '4111111111111111');
    await digitar(fixture, 'input[name=month]', '12');
    await digitar(fixture, 'input[name=year]', '2030');
    await digitar(fixture, 'input[name=ccv]', '123');

    await enviarFormulario(fixture);

    expect(api.assinar).toHaveBeenCalledWith(expect.objectContaining({
      method: 'credit_card',
      card: { holderName: 'ANA SILVA', number: '4111111111111111', expiryMonth: '12', expiryYear: '2030', ccv: '123' },
    }));
    expect(texto(fixture)).toContain('Pagamento confirmado');
    expect(porTexto(fixture, 'Copiar código Pix')).toBeNull();
    expect(achar(fixture, 'img[alt=Pix]')).toBeNull();
  });

  it('mostra a mensagem da API quando a assinatura falha e reabilita o envio', async () => {
    api.assinar.mockRejectedValue({ error: { message: 'CPF inválido' } });
    const fixture = await iniciar();
    await enviarFormulario(fixture);

    expect(texto(fixture)).toContain('CPF inválido');
    expect(achar(fixture, '.bg-danger-tint')).not.toBeNull();
    expect(achar<HTMLButtonElement>(fixture, 'button[type=submit]')?.disabled).toBe(false);
    expect(achar(fixture, 'img[alt=Pix]')).toBeNull();
  });

  it('usa o texto genérico quando a falha não traz mensagem e limpa o erro no reenvio', async () => {
    api.assinar.mockRejectedValueOnce(new Error('rede')).mockResolvedValueOnce(plano({ checkout: checkoutVazio }));
    const fixture = await iniciar();
    await enviarFormulario(fixture);
    expect(texto(fixture)).toContain('Não foi possível carregar seus dados.');

    await enviarFormulario(fixture);
    expect(achar(fixture, '.bg-danger-tint')).toBeNull();
  });

  it('sem plano disponível não deixa confirmar', async () => {
    api.planos.mockResolvedValue([]);
    const fixture = await iniciar();
    expect(achar<HTMLButtonElement>(fixture, 'button[type=submit]')?.disabled).toBe(true);
    await enviarFormulario(fixture);
    expect(api.assinar).not.toHaveBeenCalled();
  });

  it('assinante com cartão salvo vê o cartão e pode salvar o meio ou substituir o cartão', async () => {
    api.atual.mockResolvedValue(plano({ id: 'sub-1', source: 'paid', card: { brand: 'VISA', last4: '1111' } }));
    api.meio.mockResolvedValue(plano({ id: 'sub-1', source: 'paid', checkout: checkoutVazio }));
    api.cartao.mockResolvedValue(plano({ id: 'sub-1', source: 'paid', checkout: checkoutVazio }));
    const fixture = await iniciar();
    expect(texto(fixture)).toContain('Cartão atual VISA ···· 1111');

    await clicar(fixture, porTexto(fixture, 'Pix'));
    expect(porTexto(fixture, 'Substituir cartão')).toBeNull();
    await clicar(fixture, porTexto(fixture, 'Salvar meio'));
    expect(api.meio).toHaveBeenCalledExactlyOnceWith('sub-1', 'pix');

    await clicar(fixture, porTexto(fixture, 'Cartão'));
    await digitar(fixture, 'input[name=cpf]', '11122233344');
    await digitar(fixture, 'input[name=holder]', 'ANA');
    await clicar(fixture, porTexto(fixture, 'Substituir cartão'));
    expect(api.cartao).toHaveBeenCalledExactlyOnceWith('sub-1', {
      cpfCnpj: '11122233344', phone: '', postalCode: '', addressNumber: '',
      card: { holderName: 'ANA', number: '', expiryMonth: '', expiryYear: '', ccv: '' },
    });
  });

  it('falha ao salvar meio ou trocar cartão aparece como erro', async () => {
    api.atual.mockResolvedValue(plano({ id: 'sub-1', source: 'paid' }));
    api.meio.mockRejectedValue({ error: { message: 'meio indisponível' } });
    api.cartao.mockRejectedValue({ error: 'cartão recusado' });
    const fixture = await iniciar();

    await clicar(fixture, porTexto(fixture, 'Salvar meio'));
    expect(texto(fixture)).toContain('meio indisponível');
    await clicar(fixture, porTexto(fixture, 'Substituir cartão'));
    expect(texto(fixture)).toContain('cartão recusado');
  });

  it('sem assinatura existente não oferece salvar meio nem trocar cartão', async () => {
    const fixture = await iniciar();
    expect(porTexto(fixture, 'Salvar meio')).toBeNull();
    expect(porTexto(fixture, 'Substituir cartão')).toBeNull();
  });

  it('copia o código Pix para a área de transferência e troca o rótulo do botão', async () => {
    const escrever = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: escrever } });
    api.assinar.mockResolvedValue(plano({ checkout: { ...checkoutVazio, pixPayload: '000201PIX' } }));
    const fixture = await iniciar();
    await enviarFormulario(fixture);

    await clicar(fixture, porTexto(fixture, 'Copiar código Pix'));
    expect(escrever).toHaveBeenCalledExactlyOnceWith('000201PIX');
    expect(porTexto(fixture, 'Código copiado')).not.toBeNull();
  });

  it('sem Clipboard API o botão de copiar não quebra nem marca como copiado', async () => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    api.assinar.mockResolvedValue(plano({ checkout: { ...checkoutVazio, pixPayload: '000201PIX' } }));
    const fixture = await iniciar();
    await enviarFormulario(fixture);

    await clicar(fixture, porTexto(fixture, 'Copiar código Pix'));
    expect(porTexto(fixture, 'Código copiado')).toBeNull();
  });

  it('falha ao carregar dados mostra a mensagem e mantém a página utilizável', async () => {
    api.metodos.mockRejectedValue({ error: { message: 'billing fora do ar' } });
    const fixture = await iniciar();
    expect(texto(fixture)).toContain('billing fora do ar');
    expect(achar(fixture, 'input[name=cpf]')).not.toBeNull();
  });

  it('sem nenhum meio ligado cai em Pix como padrão', async () => {
    api.metodos.mockResolvedValue([]);
    api.assinar.mockResolvedValue(plano({ checkout: checkoutVazio }));
    const fixture = await iniciar();
    expect(acharTodos(fixture, '.mt-atraso-1 button')).toHaveLength(0);
    await enviarFormulario(fixture);
    expect(api.assinar).toHaveBeenCalledWith(expect.objectContaining({ method: 'pix' }));
  });
});
