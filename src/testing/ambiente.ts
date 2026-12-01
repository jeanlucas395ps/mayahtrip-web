import { provideZonelessChangeDetection, type EnvironmentProviders, type Provider, type Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ARMAZENAMENTO } from '../app/core/sessao.service';

const CHAVE_IDIOMA = 'mayahtrip.web.idioma';

/** `Storage` em memória, já com o idioma da interface fixado (pt-BR por padrão). */
export function memoria(idioma: string | null = 'pt-BR'): Storage {
  const dados = new Map<string, string>();
  if (idioma) dados.set(CHAVE_IDIOMA, idioma);
  return {
    get length() { return dados.size; },
    clear: () => dados.clear(),
    getItem: (chave) => dados.get(chave) ?? null,
    key: (indice) => [...dados.keys()][indice] ?? null,
    removeItem: (chave) => { dados.delete(chave); },
    setItem: (chave, valor) => { dados.set(chave, valor); },
  };
}

export function configurar(providers: (Provider | EnvironmentProviders)[] = [], armazenamento: Storage = memoria()): void {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    providers: [provideZonelessChangeDetection(), { provide: ARMAZENAMENTO, useValue: armazenamento }, ...providers],
  });
}

/** Cria o componente, espera as promessas do construtor e pinta o DOM. */
export async function montar<T>(tipo: Type<T>): Promise<ComponentFixture<T>> {
  const fixture = TestBed.createComponent(tipo);
  await estabilizar(fixture);
  return fixture;
}

/** Deixa as promessas dos serviços simulados resolverem (macrotarefa) e repinta o DOM. */
export async function estabilizar(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await new Promise((resolver) => setTimeout(resolver));
  await fixture.whenStable();
  fixture.detectChanges();
}

export function el(fixture: ComponentFixture<unknown>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

export function texto(fixture: ComponentFixture<unknown>): string {
  return (el(fixture).textContent ?? '').replace(/\s+/g, ' ').trim();
}

export function achar<E extends Element = HTMLElement>(fixture: ComponentFixture<unknown>, seletor: string): E | null {
  return el(fixture).querySelector<E>(seletor);
}

export function acharTodos<E extends Element = HTMLElement>(fixture: ComponentFixture<unknown>, seletor: string): E[] {
  return Array.from(el(fixture).querySelectorAll<E>(seletor));
}

/** Botão ou link pelo texto visível. */
export function porTexto(fixture: ComponentFixture<unknown>, rotulo: string, seletor = 'button, a'): HTMLElement | null {
  return acharTodos(fixture, seletor).find((item) => (item.textContent ?? '').trim() === rotulo) ?? null;
}

export async function clicar(fixture: ComponentFixture<unknown>, alvo: HTMLElement | null): Promise<void> {
  if (!alvo) throw new Error('elemento para clicar não encontrado');
  alvo.click();
  await estabilizar(fixture);
}

export async function digitar(fixture: ComponentFixture<unknown>, seletor: string, valor: string): Promise<void> {
  const campo = achar<HTMLInputElement>(fixture, seletor);
  if (!campo) throw new Error(`campo ${seletor} não encontrado`);
  campo.value = valor;
  campo.dispatchEvent(new Event('input', { bubbles: true }));
  await estabilizar(fixture);
}

export async function enviarFormulario(fixture: ComponentFixture<unknown>, seletor = 'form'): Promise<void> {
  const form = achar<HTMLFormElement>(fixture, seletor);
  if (!form) throw new Error('formulário não encontrado');
  form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await estabilizar(fixture);
}
