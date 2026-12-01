import { Component } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { achar, acharTodos, configurar, estabilizar, texto } from '../../testing/ambiente';
import { RevelarDirective } from '../core/revelar.directive';
import { EstadoComponent } from './estado.component';
import { GraficoBarrasComponent } from './grafico-barras.component';
import { GraficoStatusComponent } from './grafico-status.component';
import { MapaComponent } from './mapa.component';

describe('EstadoComponent', () => {
  it('mostra a ilustração do tema, o título e a descrição só quando informada', async () => {
    configurar();
    const fixture = TestBed.createComponent(EstadoComponent);
    fixture.componentRef.setInput('titulo', 'Nada por aqui');
    fixture.componentRef.setInput('tema', 'viagem');
    await estabilizar(fixture);
    expect(achar<HTMLImageElement>(fixture, 'img')?.getAttribute('src')).toBe('/illustrations/viagem.svg');
    expect(texto(fixture)).toBe('Nada por aqui');

    fixture.componentRef.setInput('descricao', 'Tente de novo mais tarde');
    await estabilizar(fixture);
    expect(texto(fixture)).toContain('Tente de novo mais tarde');
  });

  it('usa o tema genérico por padrão', async () => {
    configurar();
    const fixture = TestBed.createComponent(EstadoComponent);
    fixture.componentRef.setInput('titulo', 'x');
    await estabilizar(fixture);
    expect(achar<HTMLImageElement>(fixture, 'img')?.getAttribute('src')).toBe('/illustrations/generico.svg');
  });
});

describe('GraficoBarrasComponent', () => {
  async function montar(dados: { rotulo: string; valor: number; exibicao: string }[]) {
    configurar();
    const fixture = TestBed.createComponent(GraficoBarrasComponent);
    fixture.componentRef.setInput('dados', dados);
    await estabilizar(fixture);
    return fixture;
  }

  it('escala as barras pelo maior valor, com piso de 6% e 2% para zero', async () => {
    const fixture = await montar([
      { rotulo: 'jan', valor: 100, exibicao: 'R$ 100' },
      { rotulo: 'fev', valor: 50, exibicao: 'R$ 50' },
      { rotulo: 'mar', valor: 1, exibicao: 'R$ 1' },
      { rotulo: 'abr', valor: 0, exibicao: 'R$ 0' },
    ]);
    const alturas = acharTodos(fixture, '.rounded-t-xs').map((barra) => barra.style.height);
    expect(alturas).toEqual(['100%', '50%', '6%', '2%']);
    expect(texto(fixture)).toContain('jan');
    expect(texto(fixture)).toContain('R$ 100');
  });

  it('sem dados não desenha barras', async () => {
    const fixture = await montar([]);
    expect(acharTodos(fixture, '.rounded-t-xs')).toHaveLength(0);
  });
});

describe('GraficoStatusComponent', () => {
  async function montar(dados: { status: 'draft' | 'upcoming' | 'happening' | 'finished'; total: number }[]) {
    configurar();
    const fixture = TestBed.createComponent(GraficoStatusComponent);
    fixture.componentRef.setInput('dados', dados);
    await estabilizar(fixture);
    return fixture;
  }

  it('soma o total, divide a barra proporcionalmente e rotula cada status', async () => {
    const fixture = await montar([
      { status: 'draft', total: 1 },
      { status: 'upcoming', total: 2 },
      { status: 'happening', total: 1 },
      { status: 'finished', total: 4 },
    ]);
    expect(fixture.componentInstance.total()).toBe(8);
    expect(fixture.componentInstance.fatias().map((f) => f.percentual)).toEqual([12.5, 25, 12.5, 50]);
    const t = texto(fixture);
    expect(t).toContain('Rascunho · 1');
    expect(t).toContain('A caminho · 2');
    expect(t).toContain('Acontecendo · 1');
    expect(t).toContain('Concluída · 4');
    expect(acharTodos(fixture, '[role=img] > div')).toHaveLength(4);
    expect(achar(fixture, 'li .mt-live')?.textContent).toContain('Acontecendo');
  });

  it('status com total zero fica fora da barra mas continua na legenda; total zero esconde a barra', async () => {
    let fixture = await montar([{ status: 'draft', total: 0 }, { status: 'finished', total: 3 }]);
    expect(fixture.componentInstance.fatias().map((f) => f.status)).toEqual(['finished']);
    expect(acharTodos(fixture, 'li')).toHaveLength(2);

    fixture = await montar([{ status: 'draft', total: 0 }]);
    expect(fixture.componentInstance.fatias()).toEqual([]);
    expect(achar(fixture, '[role=img]')).toBeNull();
  });
});

describe('MapaComponent', () => {
  const mundo = { w: 800, h: 400, c: [{ a2: 'BR', n: 'Brasil', d: 'M0,0L1,1' }, { a2: 'PT', n: 'Portugal', d: 'M2,2L3,3' }] };

  async function iniciar(visitados: string[]) {
    configurar([provideHttpClient(), provideHttpClientTesting()]);
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(MapaComponent);
    fixture.componentRef.setInput('visitados', visitados);
    fixture.detectChanges();
    return { fixture, http };
  }

  it('baixa /world.json, usa o tamanho do mapa e pinta só os países visitados (sem diferenciar maiúsculas)', async () => {
    const { fixture, http } = await iniciar(['br']);
    http.expectOne('/world.json').flush(mundo);
    await estabilizar(fixture);

    expect(achar(fixture, 'svg')?.getAttribute('viewBox')).toBe('0 0 800 400');
    const cores = acharTodos(fixture, 'path').map((p) => [p.querySelector('title')?.textContent, p.getAttribute('fill')]);
    expect(cores).toEqual([['Brasil', 'var(--brand)'], ['Portugal', 'var(--sage)']]);
  });

  it('atualiza as cores quando a lista de visitados muda', async () => {
    const { fixture, http } = await iniciar([]);
    http.expectOne('/world.json').flush(mundo);
    await estabilizar(fixture);
    expect(acharTodos(fixture, 'path').every((p) => p.getAttribute('fill') === 'var(--sage)')).toBe(true);

    fixture.componentRef.setInput('visitados', ['PT']);
    await estabilizar(fixture);
    expect(acharTodos(fixture, 'path').map((p) => p.getAttribute('fill'))).toEqual(['var(--sage)', 'var(--brand)']);
  });

  it('se o arquivo do mapa falha, mantém o quadro padrão sem países', async () => {
    const { fixture, http } = await iniciar(['BR']);
    http.expectOne('/world.json').flush('x', { status: 404, statusText: 'Not Found' });
    await estabilizar(fixture);

    expect(fixture.componentInstance.mundo()).toBeNull();
    expect(achar(fixture, 'svg')?.getAttribute('viewBox')).toBe('0 0 1000 500');
    expect(acharTodos(fixture, 'path')).toHaveLength(0);
  });
});

describe('RevelarDirective', () => {
  @Component({ imports: [RevelarDirective], template: '<div appRevelar id="alvo"></div>' })
  class Hospedeiro {}

  const original = { io: globalThis.IntersectionObserver, mm: window.matchMedia };
  afterEach(() => {
    globalThis.IntersectionObserver = original.io;
    window.matchMedia = original.mm;
  });

  function observadorFalso() {
    const instancias: { callback: IntersectionObserverCallback; observe: ReturnType<typeof vi.fn>; unobserve: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn> }[] = [];
    globalThis.IntersectionObserver = class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      constructor(public callback: IntersectionObserverCallback) {
        instancias.push(this as never);
      }
    } as never;
    return instancias;
  }

  it('só revela o elemento quando ele entra na tela e para de observar depois', async () => {
    const instancias = observadorFalso();
    window.matchMedia = vi.fn().mockReturnValue({ matches: false });
    configurar();
    const fixture = TestBed.createComponent(Hospedeiro);
    await estabilizar(fixture);
    const alvo = achar(fixture, '#alvo')!;

    expect(alvo.classList.contains('revelar')).toBe(true);
    expect(alvo.classList.contains('revelado')).toBe(false);
    expect(instancias[0].observe).toHaveBeenCalledWith(alvo);

    instancias[0].callback([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver);
    expect(alvo.classList.contains('revelado')).toBe(false);

    instancias[0].callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    expect(alvo.classList.contains('revelado')).toBe(true);
    expect(instancias[0].unobserve).toHaveBeenCalledWith(alvo);

    fixture.destroy();
    expect(instancias[0].disconnect).toHaveBeenCalled();
  });

  it('com prefers-reduced-motion revela tudo de uma vez, sem observar', async () => {
    const instancias = observadorFalso();
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    configurar();
    const fixture = TestBed.createComponent(Hospedeiro);
    await estabilizar(fixture);

    expect(achar(fixture, '#alvo')?.classList.contains('revelado')).toBe(true);
    expect(instancias).toHaveLength(0);
  });

  it('sem IntersectionObserver revela imediatamente', async () => {
    (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver = undefined;
    configurar();
    const fixture = TestBed.createComponent(Hospedeiro);
    await estabilizar(fixture);
    expect(achar(fixture, '#alvo')?.classList.contains('revelado')).toBe(true);
    fixture.destroy();
  });
});
