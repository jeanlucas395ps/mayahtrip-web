import { afterNextRender, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IdiomaService } from '../core/sessao.service';

const URL_TERMOS = 'https://mayahtrip.com/terms';
const URL_PRIVACIDADE = 'https://mayahtrip.com/policy';

type ItemFaq = {
  id: string;
  titulo: string;
  texto: string;
  href?: string;
  rotulo?: string;
};

/** FAQ público de suporte. Termos e política apontam para as páginas publicadas. */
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
          <a [href]="urlTermos" target="_blank" rel="noopener noreferrer" class="body-sm font-semibold">{{ idioma.t('suporteTermos') }}</a>
          <a [href]="urlPrivacidade" target="_blank" rel="noopener noreferrer" class="body-sm font-semibold">{{ idioma.t('suportePrivacidade') }}</a>
          <a routerLink="/excluir-conta" class="body-sm font-semibold">{{ idioma.t('suporteExcluir') }}</a>
        </nav>

        <h2 id="faq" class="mt-10 text-xl font-semibold">{{ idioma.t('suporteFaq') }}</h2>
        @for (item of itens; track item.id) {
          <section [id]="item.id" class="mt-8">
            <h3 class="font-semibold">{{ idioma.t(item.titulo) }}</h3>
            <p class="body-sm mt-1 text-ink-muted">{{ idioma.t(item.texto) }}</p>
            @if (item.href && item.rotulo) {
              <p class="mt-2">
                <a [href]="item.href" target="_blank" rel="noopener noreferrer" class="body-sm font-semibold">{{ idioma.t(item.rotulo) }}</a>
              </p>
            }
          </section>
        }
      </main>
    </div>
  `,
})
export class SuportePage {
  readonly idioma = inject(IdiomaService);
  private readonly router = inject(Router);
  readonly urlTermos = URL_TERMOS;
  readonly urlPrivacidade = URL_PRIVACIDADE;
  readonly itens: ItemFaq[] = [
    { id: 'denuncia', titulo: 'suporteFaq1', texto: 'suporteFaq1Texto' },
    { id: 'bloqueio', titulo: 'suporteFaq3', texto: 'suporteFaq3Texto' },
    { id: 'texto-recusado', titulo: 'suporteFaq10', texto: 'suporteFaq10Texto' },
    { id: 'excluir-conta', titulo: 'suporteFaq2', texto: 'suporteFaq2Texto' },
    { id: 'termos', titulo: 'suporteFaq4', texto: 'suporteTermosTexto', href: URL_TERMOS, rotulo: 'suporteTermos' },
    { id: 'privacidade', titulo: 'suporteFaq5', texto: 'suportePrivacidadeTexto', href: URL_PRIVACIDADE, rotulo: 'suportePrivacidade' },
    { id: 'senha', titulo: 'suporteFaq6', texto: 'suporteFaq6Texto' },
    { id: 'idioma', titulo: 'suporteFaq7', texto: 'suporteFaq7Texto' },
    { id: 'maya', titulo: 'suporteFaq8', texto: 'suporteFaq8Texto' },
    { id: 'documentos', titulo: 'suporteFaq9', texto: 'suporteFaq9Texto' },
    { id: 'aparencia', titulo: 'suporteFaq11', texto: 'suporteFaq11Texto' },
  ];

  constructor() {
    afterNextRender(() => {
      const url = this.router.url;
      const id = url.includes('excluir-conta') ? 'excluir-conta' : url.includes('privacidade') ? 'privacidade' : url.includes('termos') ? 'termos' : '';
      if (!id) return;
      document.getElementById(id)?.scrollIntoView?.();
    });
  }
}
