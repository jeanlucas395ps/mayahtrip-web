import { DOCUMENT } from '@angular/common';
import { Injectable, effect, inject, signal, type EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { TitleStrategy, type RouterStateSnapshot } from '@angular/router';
import { type Locale, traduzir } from '../dominio/textos';
import { IdiomaService } from './sessao.service';

const MARCA = 'MayahTrip';

/**
 * KAN-106: o `title` de cada rota é uma chave de `textos.ts`. Vira
 * «<Página> | MayahTrip» no idioma ativo; a meta description e o
 * `<html lang>` seguem o mesmo idioma e mudam quando a conta troca de idioma.
 */
@Injectable({ providedIn: 'root' })
export class TituloTraduzido extends TitleStrategy {
  private readonly idioma = inject(IdiomaService);
  private readonly titulo = inject(Title);
  private readonly meta = inject(Meta);
  private readonly documento = inject(DOCUMENT);
  private readonly chave = signal<string | undefined>(undefined);

  constructor() {
    super();
    effect(() => this.aplicar(this.idioma.locale(), this.chave()));
  }

  override updateTitle(snapshot: RouterStateSnapshot): void {
    this.chave.set(this.buildTitle(snapshot));
    this.aplicar(this.idioma.locale(), this.chave());
  }

  private aplicar(locale: Locale, chave: string | undefined): void {
    this.titulo.setTitle(chave ? `${traduzir(locale, chave)} | ${MARCA}` : MARCA);
    this.meta.updateTag({ name: 'description', content: traduzir(locale, 'metaDescricao') });
    this.documento.documentElement.lang = locale;
  }
}

export function provideMetadados(): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: TitleStrategy, useExisting: TituloTraduzido }]);
}
