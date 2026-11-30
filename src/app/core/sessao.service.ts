import { InjectionToken, Injectable, inject, signal } from '@angular/core';
import { Locale, localeDe, traduzir } from '../dominio/textos';
import { SessaoGravada, gravarSessao, lerSessao, limparSessao } from '../dominio/painel';

export const ARMAZENAMENTO = new InjectionToken<Storage>('ARMAZENAMENTO', {
  providedIn: 'root',
  factory: () => localStorage,
});

const IDIOMA = 'mayahtrip.web.idioma';

@Injectable({ providedIn: 'root' })
export class SessaoService {
  private readonly storage = inject(ARMAZENAMENTO);
  readonly versao = signal(0);

  ler(): SessaoGravada | null {
    this.versao();
    return lerSessao(this.storage);
  }

  gravar(sessao: SessaoGravada): void {
    gravarSessao(this.storage, sessao);
    this.versao.update((valor) => valor + 1);
  }

  limpar(): void {
    limparSessao(this.storage);
    this.versao.update((valor) => valor + 1);
  }

  tem(): boolean {
    return this.ler() !== null;
  }
}

@Injectable({ providedIn: 'root' })
export class IdiomaService {
  private readonly storage = inject(ARMAZENAMENTO);
  readonly locale = signal<Locale>(localeDe(this.storage.getItem(IDIOMA) ?? (typeof navigator === 'undefined' ? null : navigator.language)));

  t(chave: string): string {
    return traduzir(this.locale(), chave);
  }

  definir(locale: Locale): void {
    this.locale.set(locale);
    this.storage.setItem(IDIOMA, locale);
  }
}
