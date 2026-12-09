import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IdiomaService } from '../core/sessao.service';

/** Página pública de suporte. O e-mail é o mesmo padrão de SUPPORT_EMAIL na API. */
@Component({
  selector: 'app-suporte',
  imports: [RouterLink],
  template: `
    <div class="bg-ground min-h-screen">
      <header class="flex items-center justify-between px-6 py-5 md:px-10">
        <img src="/brand/mayahtrip-logo-oficial.svg" alt="mayahtrip" class="h-7 w-auto dark:hidden" />
        <img src="/brand/mayahtrip-logo-oficial-reverso.svg" alt="mayahtrip" class="hidden h-7 w-auto dark:block" />
        <a href="https://mayahtrip.com" class="body-sm text-ink-muted">{{ idioma.t('voltarSite') }}</a>
      </header>
      <main class="mx-auto max-w-2xl px-6 pb-20">
        <h1 class="display-lg">{{ idioma.t('suporteTitulo') }}</h1>
        <p class="body-lg mt-4 text-ink-muted">{{ idioma.t('suporteTexto') }}</p>
        <p class="mt-6 text-lg font-semibold">
          <a [href]="'mailto:' + idioma.t('suporteEmail')">{{ idioma.t('suporteEmail') }}</a>
        </p>
        <p class="body-sm mt-3 text-ink-muted">{{ idioma.t('suporteSla') }}</p>

        <nav class="mt-8 flex flex-wrap gap-4">
          <a routerLink="/termos" class="body-sm font-semibold">{{ idioma.t('suporteTermos') }}</a>
          <a routerLink="/privacidade" class="body-sm font-semibold">{{ idioma.t('suportePrivacidade') }}</a>
          <a routerLink="/excluir-conta" class="body-sm font-semibold">{{ idioma.t('suporteExcluir') }}</a>
        </nav>

        <h2 class="mt-10 text-xl font-semibold">{{ idioma.t('suporteFaq') }}</h2>
        <h3 class="mt-4 font-semibold">{{ idioma.t('suporteFaq1') }}</h3>
        <p class="body-sm mt-1 text-ink-muted">{{ idioma.t('suporteFaq1Texto') }}</p>
        <h3 class="mt-4 font-semibold">{{ idioma.t('suporteFaq2') }}</h3>
        <p class="body-sm mt-1 text-ink-muted">{{ idioma.t('suporteFaq2Texto') }}</p>

        <section id="termos" class="mt-10">
          <h2 class="text-xl font-semibold">{{ idioma.t('suporteTermos') }}</h2>
          <p class="body-sm mt-2 text-ink-muted">{{ idioma.t('suporteTermosTexto') }}</p>
        </section>
        <section id="privacidade" class="mt-8">
          <h2 class="text-xl font-semibold">{{ idioma.t('suportePrivacidade') }}</h2>
          <p class="body-sm mt-2 text-ink-muted">{{ idioma.t('suportePrivacidadeTexto') }}</p>
        </section>
        <section id="excluir-conta" class="mt-8">
          <h2 class="text-xl font-semibold">{{ idioma.t('suporteExcluir') }}</h2>
          <p class="body-sm mt-2 text-ink-muted">{{ idioma.t('suporteFaq2Texto') }}</p>
        </section>
      </main>
    </div>
  `,
})
export class SuportePage {
  readonly idioma = inject(IdiomaService);
}
