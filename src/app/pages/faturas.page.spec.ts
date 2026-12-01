import { provideRouter } from '@angular/router';
import { achar, acharTodos, configurar, montar, texto } from '../../testing/ambiente';
import { AssinaturaService, Fatura } from '../core/conta.service';
import { FaturasPage } from './faturas.page';

const fatura = (parcial: Partial<Fatura> = {}): Fatura => ({
  id: 'f1', amount: '20', currency: 'BRL', status: 'paid', paidAt: '2026-01-10T12:00:00.000Z', code: 'pro', name: 'Pro', method: 'pix',
  invoiceUrl: null, bankSlipUrl: null, pixPayload: null, cardBrand: null, cardLast4: null, ...parcial,
});

describe('FaturasPage', () => {
  const api = { faturas: vi.fn() };

  function iniciar() {
    configurar([provideRouter([]), { provide: AssinaturaService, useValue: api }]);
    return montar(FaturasPage);
  }

  beforeEach(() => api.faturas.mockReset().mockResolvedValue([]));

  it('sem faturas mostra o estado vazio e nenhuma tabela', async () => {
    const fixture = await iniciar();
    expect(texto(fixture)).toContain('Nenhuma fatura ainda.');
    expect(achar(fixture, 'table')).toBeNull();
  });

  it('lista as faturas com valor, status, data e link de detalhe por id', async () => {
    api.faturas.mockResolvedValue([
      fatura({ id: 'a1', name: 'Pro', amount: '20', status: 'paid' }),
      fatura({ id: 'b2', name: undefined, code: 'pro-anual', amount: '200', status: 'pending', paidAt: null }),
      fatura({ id: 'c3', name: 'Pro', amount: '20', status: 'failed' }),
      fatura({ id: 'd4', name: 'Pro', amount: '20', status: 'refunded' }),
    ]);
    const fixture = await iniciar();
    const linhas = acharTodos(fixture, 'tbody tr');
    expect(linhas).toHaveLength(4);
    expect(linhas[0].textContent).toContain('Pro');
    expect(linhas[0].textContent).toContain('Pago');
    expect(linhas[1].textContent).toContain('pro-anual');
    expect(linhas[1].textContent).toContain('Pendente');
    expect(linhas[2].textContent).toContain('Falhou');
    expect(linhas[3].textContent).toContain('Estornado');
    expect(linhas.map((l) => l.querySelector('a')?.getAttribute('href'))).toEqual(['/faturas/a1', '/faturas/b2', '/faturas/c3', '/faturas/d4']);
    // fatura sem data de pagamento não inventa data
    expect(linhas[1].querySelectorAll('td')[3].textContent?.trim()).toBe('');
  });

  it('soma só as faturas pagas e conta quantas foram pagas', async () => {
    api.faturas.mockResolvedValue([
      fatura({ id: '1', amount: '20', status: 'paid' }),
      fatura({ id: '2', amount: '30.50', status: 'CONFIRMED' }),
      fatura({ id: '3', amount: '999', status: 'pending' }),
      fatura({ id: '4', amount: '999', status: 'failed' }),
    ]);
    const fixture = await iniciar();
    const resumos = acharTodos(fixture, 'article strong').map((s) => s.textContent?.replace(/\s/g, ' ').trim());
    expect(resumos[0]).toMatch(/R\$\s?50,50/);
    expect(resumos[1]).toBe('2');
    expect(fixture.componentInstance.totalPagas()).toBe(2);
  });

  it('sem nenhuma paga o total é zero na moeda padrão', async () => {
    api.faturas.mockResolvedValue([fatura({ status: 'pending', paidAt: null })]);
    const fixture = await iniciar();
    expect(fixture.componentInstance.totalPagoFormatado()).toMatch(/R\$\s?0,00/);
    expect(fixture.componentInstance.barras()).toEqual([]);
  });

  it('gráfico: barras só das pagas, em ordem cronológica, limitadas às 8 mais recentes', async () => {
    const meses = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'];
    const pagas = meses.map((m, i) => fatura({ id: `p${m}`, amount: String(10 * (i + 1)), paidAt: `2026-${m}-15T12:00:00.000Z` }));
    api.faturas.mockResolvedValue([fatura({ id: 'pend', status: 'pending', amount: '5', paidAt: null, createdAt: '2026-11-01T00:00:00.000Z' }), ...pagas.reverse()]);
    const fixture = await iniciar();
    const barras = fixture.componentInstance.barras();
    expect(barras).toHaveLength(8);
    expect(barras.map((b) => b.valor)).toEqual([30, 40, 50, 60, 70, 80, 90, 100]);
    expect(barras[0].exibicao).toMatch(/R\$\s?30,00/);
    expect(acharTodos(fixture, '.rounded-t-xs')).toHaveLength(8);
  });

  it('fatura paga sem data usa createdAt no gráfico e rótulo vazio quando a data é inválida', async () => {
    api.faturas.mockResolvedValue([
      fatura({ id: 'x', paidAt: null, createdAt: '2026-05-05T12:00:00.000Z', amount: '10' }),
      fatura({ id: 'y', paidAt: 'não-é-data', amount: '10' }),
    ]);
    const fixture = await iniciar();
    const barras = fixture.componentInstance.barras();
    expect(barras.map((b) => b.rotulo).filter(Boolean)).toHaveLength(1);
    expect(barras.some((b) => b.rotulo === '')).toBe(true);
  });

  it('erro da API mostra a mensagem e nenhuma lista', async () => {
    const fixture = await iniciar();
    api.faturas.mockRejectedValueOnce({ error: { message: 'Sem permissão' } });
    await fixture.componentInstance.carregar();
    fixture.detectChanges();
    expect(texto(fixture)).toContain('Sem permissão');
    expect(achar(fixture, 'table')).toBeNull();
    expect(texto(fixture)).not.toContain('Nenhuma fatura ainda.');
  });

  it('erro sem mensagem usa o texto genérico', async () => {
    const fixture = await iniciar();
    api.faturas.mockRejectedValueOnce(new Error('rede'));
    await fixture.componentInstance.carregar();
    fixture.detectChanges();
    expect(texto(fixture)).toContain('Não foi possível carregar seus dados.');
  });

  it('badge por tom do status', async () => {
    const fixture = await iniciar();
    const p = fixture.componentInstance;
    expect(p.tom('paid')).toBe('ok');
    expect(p.tom('pending')).toBe('espera');
    expect(p.tom('failed')).toBe('erro');
    expect(p.badge('paid')).toBe('success');
    expect(p.badge('pending')).toBe('warning');
    expect(p.badge('failed')).toBe('danger');
  });
});
