import { NgTemplateOutlet } from '@angular/common';
import { afterNextRender, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IdiomaService } from '../core/sessao.service';
import { documentosLegais, DocumentoLegal } from '../dominio/legal';

/** Termos e política publicados em mayahtrip.com, com o suporte do app. */
@Component({
  selector: 'app-termos',
  imports: [RouterLink, NgTemplateOutlet],
  template: `
    <div class="bg-ground min-h-screen">
      <header class="flex items-center justify-between px-6 py-5 md:px-10">
        <img src="/brand/mayahtrip-logo-oficial.svg" alt="mayahtrip" class="h-7 w-auto dark:hidden" />
        <img src="/brand/mayahtrip-logo-oficial-reverso.svg" alt="mayahtrip" class="hidden h-7 w-auto dark:block" />
        <a href="https://mayahtrip.com" class="body-sm text-ink-muted">{{ idioma.t('voltarSite') }}</a>
      </header>
      <main class="mx-auto max-w-2xl px-6 pb-20">
        <h1 class="display-lg">{{ idioma.t('tituloTermos') }}</h1>
        <nav class="mt-6 flex flex-wrap gap-4">
          <a href="#suporte" class="body-sm font-semibold">{{ idioma.t('suporteTitulo') }}</a>
          <a href="#termos-de-uso" class="body-sm font-semibold">{{ termos.titulo }}</a>
          <a href="#privacidade" class="body-sm font-semibold">{{ privacidade.titulo }}</a>
          <a routerLink="/excluir-conta" class="body-sm font-semibold">{{ idioma.t('suporteExcluir') }}</a>
        </nav>

        <section id="suporte" class="mt-10 rounded-3xl border border-line bg-surface px-5 py-5">
          <h2 class="text-xl font-semibold">{{ idioma.t('suporteTitulo') }}</h2>
          <p class="body-lg mt-3 text-ink-muted">{{ idioma.t('suporteTexto') }}</p>
          <p class="mt-4 text-lg font-semibold">
            <a href="mailto:suporte@mayahtrip.com">suporte&#64;mayahtrip.com</a>
          </p>
          <p class="body-sm mt-3 text-ink-muted">{{ idioma.t('suporteSla') }}</p>
          <h3 class="mt-6 font-semibold">{{ idioma.t('suporteFaq') }}</h3>
          <h4 class="mt-3 font-semibold">{{ idioma.t('suporteFaq1') }}</h4>
          <p class="body-sm mt-1 text-ink-muted">{{ idioma.t('suporteFaq1Texto') }}</p>
          <h4 class="mt-3 font-semibold">{{ idioma.t('suporteFaq2') }}</h4>
          <p class="body-sm mt-1 text-ink-muted">{{ idioma.t('suporteFaq2Texto') }}</p>
        </section>

        <article id="termos-de-uso" class="mt-12">
          <ng-container *ngTemplateOutlet="documento; context: { $implicit: termos }" />
        </article>
        <article id="privacidade" class="mt-12">
          <ng-container *ngTemplateOutlet="documento; context: { $implicit: privacidade }" />
        </article>
      </main>
    </div>

    <ng-template #documento let-doc>
      <h2 class="text-2xl font-semibold">{{ doc.titulo }}</h2>
      <p class="body-sm mt-2 text-ink-muted">{{ doc.atualizado }}</p>
      @for (secao of doc.secoes; track secao.titulo) {
        <h3 class="mt-6 font-semibold">{{ secao.titulo }}</h3>
        @for (paragrafo of secao.paragrafos; track paragrafo) {
          <p class="body-sm mt-2 text-ink-muted">{{ paragrafo }}</p>
        }
        @if (secao.itens.length) {
          <ul class="body-sm mt-2 list-disc space-y-1 pl-5 text-ink-muted">
            @for (item of secao.itens; track item) {
              <li>{{ item }}</li>
            }
          </ul>
        }
      }
    </ng-template>
  `,
})
export class TermosPage {
  readonly idioma = inject(IdiomaService);
  private readonly router = inject(Router);

  get termos(): DocumentoLegal {
    return documentosLegais(this.idioma.locale()).termos;
  }

  get privacidade(): DocumentoLegal {
    return documentosLegais(this.idioma.locale()).privacidade;
  }

  constructor() {
    afterNextRender(() => {
      if (!this.router.url.includes('privacidade')) return;
      document.getElementById('privacidade')?.scrollIntoView?.();
    });
  }
}
