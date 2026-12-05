import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, type Routes } from '@angular/router';
import { Component } from '@angular/core';
import htaccess from '../../../public/.htaccess' with { loader: 'text' };
import robotsTxt from '../../../public/robots.txt' with { loader: 'text' };
import indexHtml from '../../index.html' with { loader: 'text' };
import { routes } from '../app.routes';
import { configurar, memoria } from '../../testing/ambiente';
import { IdiomaService } from './sessao.service';
import { provideMetadados } from './metadados';
import { traduzir, type Locale } from '../dominio/textos';

// KAN-106: o site de planos é área autenticada: noindex, title por rota
// traduzido, description neutra e <html lang> igual ao idioma ativo.
@Component({ template: '' })
class Vazia {}

const rotasDeTeste: Routes = [
  { path: 'entrar', component: Vazia, title: 'tituloEntrar' },
  { path: 'plano', component: Vazia, title: 'tituloPlano' },
  { path: 'sem-titulo', component: Vazia },
];

function descricao(): string | null {
  return document.head.querySelector('meta[name="description"]')?.getAttribute('content') ?? null;
}

async function navegar(url: string, idioma = 'pt-BR'): Promise<void> {
  configurar([provideRouter(rotasDeTeste), provideMetadados()], memoria(idioma));
  await TestBed.inject(Router).navigateByUrl(url);
}

describe('KAN-106: metadados do site de planos', () => {
  it('title por rota no formato «<Página> | MayahTrip», em pt-BR', async () => {
    await navegar('/entrar');
    expect(document.title).toBe('Entrar | MayahTrip');
    await TestBed.inject(Router).navigateByUrl('/plano');
    expect(document.title).toBe('Seu plano | MayahTrip');
  });

  it('rota sem title fica só «MayahTrip»', async () => {
    await navegar('/sem-titulo');
    expect(document.title).toBe('MayahTrip');
  });

  it('description e lang acompanham o idioma da conta', async () => {
    await navegar('/entrar', 'en');
    expect(document.title).toBe('Sign in | MayahTrip');
    expect(document.documentElement.lang).toBe('en');
    expect(descricao()).toBe('Manage your PRO plan and invoices on MayahTrip.');
  });

  it('trocar o idioma atualiza title, description e lang sem navegar', async () => {
    await navegar('/plano');
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(descricao()).toBe('Gerencie seu plano PRO e suas faturas na MayahTrip.');
    TestBed.inject(IdiomaService).definir('es');
    TestBed.tick();
    expect(document.title).toBe('Tu plan | MayahTrip');
    expect(document.documentElement.lang).toBe('es');
    expect(descricao()).toBe('Gestiona tu plan PRO y tus facturas en MayahTrip.');
  });

  it('/entrar, /senha e /plano têm titles distintos', () => {
    const titulos = new Map<string, unknown>();
    const varrer = (lista: Routes) => lista.forEach((r) => { if (r.path !== undefined && r.title) titulos.set(r.path, r.title); if (r.children) varrer(r.children); });
    varrer(routes);
    const chaves = ['entrar', 'senha', 'plano', 'faturas'].map((p) => titulos.get(p));
    expect(chaves.every(Boolean)).toBe(true);
    expect(new Set(chaves).size).toBe(chaves.length);
  });

  it('index.html tem meta robots noindex,nofollow e description', () => {
    expect(indexHtml).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(indexHtml).toContain('<meta name="description" content="Gerencie seu plano PRO e suas faturas na MayahTrip." />');
  });

  it('robots.txt é válido e não bloqueia o rastreio (Allow + noindex)', () => {
    expect(robotsTxt).toMatch(/^User-agent: \*\nAllow: \/\n$/);
  });

  // QA 10557 (AC-O3): as rotas reais, nos 3 idiomas, com title próprio e traduzido (nunca a chave crua).
  it.each<Locale>(['pt-BR', 'en', 'es'])('rotas reais /entrar, /senha, /plano e /faturas em %s: title distinto, traduzido e com a marca', (locale) => {
    const porCaminho = new Map<string, string>();
    const varrer = (lista: Routes) =>
      lista.forEach((r) => {
        if (r.path !== undefined && typeof r.title === 'string') porCaminho.set(r.path, r.title);
        if (r.children) varrer(r.children);
      });
    varrer(routes);
    const titulos = ['entrar', 'senha', 'plano', 'faturas'].map((p) => traduzir(locale, porCaminho.get(p) ?? ''));
    titulos.forEach((t) => {
      expect(t.startsWith('titulo')).toBe(false);
      expect(t.length).toBeGreaterThan(0);
    });
    expect(new Set(titulos).size).toBe(titulos.length);
  });

  it.each([
    ['en', 'en'],
    ['es', 'es'],
    ['pt-BR', 'pt-BR'],
  ] as const)('idioma %s: <html lang> e title da rota real /senha seguem o idioma', async (idioma, lang) => {
    configurar([provideRouter([{ path: 'senha', component: Vazia, title: 'tituloSenha' }]), provideMetadados()], memoria(idioma));
    await TestBed.inject(Router).navigateByUrl('/senha');
    expect(document.documentElement.lang).toBe(lang);
    expect(document.title).toBe(`${traduzir(lang, 'tituloSenha')} | MayahTrip`);
  });

  // QA 10557 (AC-O1): o header vai no build, sem depender do vhost SSL.
  it('public/.htaccess define X-Robots-Tag noindex, nofollow, noarchive', () => {
    expect(htaccess).toContain('Header always set X-Robots-Tag "noindex, nofollow, noarchive"');
    expect(htaccess).toContain('<IfModule mod_headers.c>');
  });
});
