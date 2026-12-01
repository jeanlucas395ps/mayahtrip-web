import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { achar, acharTodos, clicar, configurar, montar, porTexto, texto } from '../../testing/ambiente';
import { ContaService } from '../core/conta.service';
import { ResumoPainel } from '../dominio/painel';
import { InicioPage } from './inicio.page';

const resumo = (parcial: Partial<ResumoPainel> = {}): ResumoPainel => ({
  nome: 'ana souza', usuario: 'ana', cidade: 'São Paulo', temAvatar: false, viagens: 4, paises: 3, cidades: 5, percentual: 1.6,
  lugares: ['Brasil', 'Portugal'], visitados: ['BR', 'PT'], proximasViagens: 2, rascunhos: 1, diasViajados: 21,
  proximaViagem: { titulo: 'Lisboa', diasAte: 5 }, porStatus: [{ status: 'upcoming', total: 2 }, { status: 'finished', total: 2 }], ...parcial,
});

describe('InicioPage', () => {
  const conta = { resumo: vi.fn(), avatar: vi.fn() };

  async function iniciar() {
    configurar([provideRouter([]), provideHttpClient(), provideHttpClientTesting(), { provide: ContaService, useValue: conta }]);
    return montar(InicioPage);
  }

  beforeEach(() => {
    conta.resumo.mockReset().mockResolvedValue(resumo());
    conta.avatar.mockReset().mockResolvedValue('blob:foto');
  });

  it('mostra saudação, @usuário, cidade, métricas e link para gerenciar o plano', async () => {
    const fixture = await iniciar();
    const t = texto(fixture);
    expect(t).toContain('Olá, ana souza');
    expect(t).toContain('@ana · São Paulo');
    const metricas = acharTodos(fixture, 'article strong').map((s) => s.textContent?.trim());
    expect(metricas.slice(0, 4)).toEqual(['4', '3', '5', '2%']); // 1.6 arredonda para 2%
    expect(metricas.slice(4, 7)).toEqual(['2', '1', '21']); // próximas, rascunhos, dias viajados
    expect(achar<HTMLAnchorElement>(fixture, 'a[href="/plano"]')?.textContent).toContain('Gerenciar plano');
  });

  it('próxima viagem mostra o título e a contagem regressiva; sem data só o título', async () => {
    let fixture = await iniciar();
    expect(texto(fixture)).toMatch(/Lisboa.*Faltam 5 dias/);
    fixture.destroy();

    conta.resumo.mockResolvedValue(resumo({ proximaViagem: { titulo: 'Roma', diasAte: null } }));
    fixture = await iniciar();
    expect(texto(fixture)).toContain('Roma');
    expect(texto(fixture)).not.toMatch(/Faltam/i);
  });

  it('sem próxima viagem não renderiza o cartão', async () => {
    conta.resumo.mockResolvedValue(resumo({ proximaViagem: null }));
    const fixture = await iniciar();
    expect(achar(fixture, 'h2')).toBeNull();
  });

  it('gráfico de status aparece com os totais por status e some quando não há viagens', async () => {
    let fixture = await iniciar();
    expect(achar(fixture, 'app-grafico-status')).not.toBeNull();
    expect(texto(fixture)).toContain('Viagens');
    fixture.destroy();

    conta.resumo.mockResolvedValue(resumo({ porStatus: [] }));
    fixture = await iniciar();
    expect(achar(fixture, 'app-grafico-status')).toBeNull();
  });

  it('com foto carrega o avatar; sem foto usa a inicial maiúscula do nome e não pede a imagem', async () => {
    let fixture = await iniciar();
    expect(conta.avatar).not.toHaveBeenCalled();
    expect(fixture.componentInstance.avatar).toBeNull();
    expect(achar(fixture, '[hlmAvatarFallback]')?.textContent?.trim()).toBe('A');
    fixture.destroy();

    conta.resumo.mockResolvedValue(resumo({ temAvatar: true }));
    fixture = await iniciar();
    expect(conta.avatar).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.avatar).toBe('blob:foto');
    expect(achar<HTMLImageElement>(fixture, 'img[hlmAvatarImage]')?.getAttribute('src')).toBe('blob:foto');
  });

  it('lugares visitados viram chips; sem nenhum mostra a orientação', async () => {
    let fixture = await iniciar();
    const chips = acharTodos(fixture, '.rounded-pill.bg-surface-sunken').map((c) => c.textContent?.trim());
    expect(chips).toEqual(['Brasil', 'Portugal']);
    fixture.destroy();

    conta.resumo.mockResolvedValue(resumo({ lugares: [], visitados: [] }));
    fixture = await iniciar();
    expect(texto(fixture)).toContain('Quando você marcar um lugar no app, ele aparece neste mapa.');
  });

  it('cidade ausente cai no rótulo "Cidade"', async () => {
    conta.resumo.mockResolvedValue(resumo({ cidade: null }));
    const fixture = await iniciar();
    expect(texto(fixture)).toContain('@ana · Cidade');
  });

  it('falha ao carregar mostra o erro e "Tentar de novo" recarrega e exibe o painel', async () => {
    conta.resumo.mockRejectedValueOnce(new Error('rede'));
    const fixture = await iniciar();
    expect(texto(fixture)).toContain('Não foi possível carregar seus dados.');
    expect(achar(fixture, 'h1')).toBeNull();

    await clicar(fixture, porTexto(fixture, 'Tentar de novo'));
    expect(conta.resumo).toHaveBeenCalledTimes(2);
    expect(texto(fixture)).toContain('Olá, ana souza');
    expect(texto(fixture)).not.toContain('Não foi possível carregar');
  });
});
