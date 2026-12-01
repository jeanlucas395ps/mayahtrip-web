import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { acharTodos, clicar, configurar, digitar, enviarFormulario, montar, porTexto, texto } from '../../testing/ambiente';
import { AssinaturaService, PlanoAtual, PlanoOferta } from '../core/conta.service';
import { PlanoPage } from './plano.page';

@Component({ template: '' })
class Vazia {}

const atual = (parcial: Partial<PlanoAtual> = {}): PlanoAtual => ({
  id: 'sub-1', code: 'free', name: 'Free', status: 'active', source: 'free', renewsAt: null, cancelAtPeriodEnd: false,
  amount: null, currency: null, billingPeriod: null, card: null, checkout: null, ...parcial,
});

const pro = (parcial: Partial<PlanoOferta> = {}): PlanoOferta => ({
  id: 'o-pro', code: 'pro', name: 'Pro', description: 'Tudo liberado', priceId: 'price-pro', currency: 'BRL', amount: '20',
  billingPeriod: 'monthly', features: [{ key: 'Maya ilimitada', value: 'true' }, { key: 'Viagens', value: '50 viagens' }], ...parcial,
});
const gratis = pro({ id: 'o-free', code: 'free', name: 'Free', description: null, priceId: 'price-free', amount: '0', features: [{ key: 'Maya', value: '5/dia' }] });

describe('PlanoPage', () => {
  const api = { atual: vi.fn(), planos: vi.fn(), trocar: vi.fn(), cancelar: vi.fn(), cupom: vi.fn() };

  function iniciar() {
    configurar([provideRouter([{ path: 'pagamento', component: Vazia }]), { provide: AssinaturaService, useValue: api }]);
    return montar(PlanoPage);
  }

  beforeEach(() => {
    api.atual.mockReset().mockResolvedValue(atual());
    api.planos.mockReset().mockResolvedValue([gratis, pro()]);
    api.trocar.mockReset();
    api.cancelar.mockReset();
    api.cupom.mockReset();
  });

  it('plano gratuito: mostra "Grátis", origem, e a comparação Free × Pro com selo Recomendado', async () => {
    const fixture = await iniciar();
    const t = texto(fixture);
    expect(t).toContain('Seu plano · Conta gratuita');
    expect(t).toContain('Grátis');
    expect(t).not.toContain('A renovação está cancelada');
    expect(acharTodos(fixture, 'article')).toHaveLength(2);
    expect(t).toContain('Recomendado');
    expect(t).toMatch(/R\$\s?20,00/);
    expect(t).toContain('por mês');
    expect(t).toContain('Tudo liberado');
    // feature "true" mostra a chave; valor textual mostra o valor
    expect(t).toContain('Maya ilimitada');
    expect(t).toContain('50 viagens');
    expect(t).toContain('5/dia');
    expect(acharTodos(fixture, 'article button').map((b) => b.textContent?.trim())).toEqual(['Assinar', 'Assinar']);
    expect(porTexto(fixture, 'Cancelar renovação')).toBeNull();
  });

  it('assinar leva para /pagamento com o price escolhido', async () => {
    const fixture = await iniciar();
    await clicar(fixture, acharTodos(fixture, 'article button')[1]);
    await fixture.whenStable();

    const router = TestBed.inject(Router);
    expect(router.url).toBe('/pagamento?price=price-pro');
    expect(api.trocar).not.toHaveBeenCalled();
  });

  it('assinante pago: mostra valor/ciclo/renovação, oferece "Trocar de plano" e troca sem sair da tela', async () => {
    api.atual.mockResolvedValue(atual({ source: 'paid', code: 'pro', name: 'Pro', amount: '20', currency: 'BRL', billingPeriod: 'monthly', renewsAt: '2026-06-15T12:00:00.000Z' }));
    api.trocar.mockResolvedValue(atual({ source: 'paid', code: 'pro', name: 'Pro Anual', amount: '200', currency: 'BRL', billingPeriod: 'yearly' }));
    const fixture = await iniciar();

    expect(texto(fixture)).toContain('Seu plano · Assinatura paga');
    expect(texto(fixture)).toContain('Renova em');
    expect(porTexto(fixture, 'Cancelar renovação')).not.toBeNull();
    const botoes = acharTodos(fixture, 'article button');
    expect(botoes.map((b) => b.textContent?.trim())).toEqual(['Trocar de plano', 'Trocar de plano']);

    await clicar(fixture, botoes[1]);
    expect(api.trocar).toHaveBeenCalledExactlyOnceWith('sub-1', 'price-pro');
    expect(texto(fixture)).toContain('Pro Anual');
    expect(texto(fixture)).toMatch(/R\$\s?200,00 por ano/);
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('cancelar renovação chama a API, avisa o fim do ciclo e esconde o botão e as ações de troca', async () => {
    api.atual.mockResolvedValue(atual({ source: 'paid', amount: '20', currency: 'BRL', billingPeriod: 'monthly' }));
    api.cancelar.mockResolvedValue(atual({ source: 'paid', amount: '20', currency: 'BRL', billingPeriod: 'monthly', cancelAtPeriodEnd: true }));
    const fixture = await iniciar();

    await clicar(fixture, porTexto(fixture, 'Cancelar renovação'));

    expect(api.cancelar).toHaveBeenCalledExactlyOnceWith('sub-1');
    expect(texto(fixture)).toContain('A renovação está cancelada');
    expect(porTexto(fixture, 'Cancelar renovação')).toBeNull();
    expect(acharTodos(fixture, 'article button')).toHaveLength(0);
  });

  it('plano sem id (ex.: promo) não oferece cancelamento e cancelar() é no-op', async () => {
    api.atual.mockResolvedValue(atual({ id: undefined, source: 'paid', amount: '20' }));
    const fixture = await iniciar();
    expect(porTexto(fixture, 'Cancelar renovação')).toBeNull();
    await fixture.componentInstance.cancelar();
    expect(api.cancelar).not.toHaveBeenCalled();
  });

  it('plano sem id e assinante pago cai no fluxo de pagamento em vez de trocar', async () => {
    api.atual.mockResolvedValue(atual({ id: undefined, source: 'paid', amount: '20' }));
    const fixture = await iniciar();
    await clicar(fixture, acharTodos(fixture, 'article button')[0]);
    await fixture.whenStable();
    expect(api.trocar).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toContain('/pagamento?price=');
  });

  it('cupom em branco não chama a API; cupom válido atualiza o plano com o código sem espaços', async () => {
    api.cupom.mockResolvedValue(atual({ source: 'coupon', code: 'pro', name: 'Pro' }));
    const fixture = await iniciar();

    await digitar(fixture, 'input[name=cupom]', '   ');
    await enviarFormulario(fixture);
    expect(api.cupom).not.toHaveBeenCalled();

    await digitar(fixture, 'input[name=cupom]', '  BEMVINDO  ');
    await enviarFormulario(fixture);
    expect(api.cupom).toHaveBeenCalledExactlyOnceWith('BEMVINDO');
    expect(texto(fixture)).toContain('Seu plano · PRO por cupom');
  });

  it('cupom inválido mostra a mensagem da API e mantém o plano atual', async () => {
    api.cupom.mockRejectedValue({ error: { message: 'Cupom expirado' } });
    const fixture = await iniciar();
    await digitar(fixture, 'input[name=cupom]', 'VELHO');
    await enviarFormulario(fixture);

    expect(texto(fixture)).toContain('Cupom expirado');
    expect(texto(fixture)).toContain('Seu plano · Conta gratuita');
  });

  it('falha ao carregar mostra o erro (texto genérico se a API não explica) e nenhum plano', async () => {
    api.atual.mockRejectedValue(new Error('rede'));
    const fixture = await iniciar();
    expect(texto(fixture)).toContain('Não foi possível carregar seus dados.');
    expect(acharTodos(fixture, 'article')).toHaveLength(0);
  });

  it('com número de planos diferente de dois, usa a lista simples com ciclo e título "Inclui"', async () => {
    api.planos.mockResolvedValue([pro(), gratis, pro({ id: 'o-y', priceId: 'price-y', name: 'Pro Anual', amount: '200', billingPeriod: 'yearly', description: null })]);
    const fixture = await iniciar();
    const t = texto(fixture);
    expect(acharTodos(fixture, 'article')).toHaveLength(3);
    expect(t).toContain('Inclui');
    expect(t).not.toContain('Recomendado');
    expect(t).toMatch(/R\$\s?200,00 por ano/);
  });

  it('sem planos pagos disponíveis mostra o aviso vazio', async () => {
    api.planos.mockResolvedValue([]);
    const fixture = await iniciar();
    expect(texto(fixture)).toContain('Nenhum plano pago está disponível agora.');
  });

  it('escolher() é ignorado enquanto não há plano atual', async () => {
    api.atual.mockRejectedValue(new Error('x'));
    const fixture = await iniciar();
    await fixture.componentInstance.escolher(pro());
    expect(api.trocar).not.toHaveBeenCalled();
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('ehGratis só considera preço zero', async () => {
    const fixture = await iniciar();
    expect(fixture.componentInstance.ehGratis(gratis)).toBe(true);
    expect(fixture.componentInstance.ehGratis(pro())).toBe(false);
  });
});
