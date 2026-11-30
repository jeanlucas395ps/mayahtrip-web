import { Component, computed, inject, input } from '@angular/core';
import { IdiomaService } from '../core/sessao.service';
import { PontoDeStatus } from '../dominio/painel';

const COR_BARRA: Record<PontoDeStatus['status'], string> = {
  draft: 'var(--ink-muted)',
  upcoming: 'var(--brand)',
  happening: 'var(--lime-deep)',
  finished: 'var(--sage)',
};

const CHIP: Record<PontoDeStatus['status'], { fundo: string; texto: string }> = {
  draft: { fundo: 'var(--surface-sunken)', texto: 'var(--ink-muted)' },
  upcoming: { fundo: 'var(--brand-tint)', texto: 'var(--brand-text)' },
  happening: { fundo: 'var(--lime-tint)', texto: 'var(--on-lime-tint)' },
  finished: { fundo: 'var(--sage)', texto: 'var(--ink)' },
};

const ROTULOS: Record<PontoDeStatus['status'], string> = {
  draft: 'statusDraft',
  upcoming: 'statusUpcoming',
  happening: 'statusHappening',
  finished: 'statusFinished',
};

interface Fatia {
  status: PontoDeStatus['status'];
  total: number;
  percentual: number;
  cor: string;
}

/**
 * Viagens por status — barra única segmentada (trilho `surface-sunken`, mesma
 * linguagem do ProgressBar da marca) em vez de donut, pra ler como progresso
 * de uma jornada da esquerda pra direita: rascunho → a caminho → acontecendo
 * → concluída. Chips abaixo levam ícone próprio por status; "acontecendo"
 * usa o ponto pulsante `mt-live` em vez de ícone, pra parecer vivo de verdade.
 */
@Component({
  selector: 'app-grafico-status',
  template: `
    <div class="flex flex-col gap-4">
      <div class="flex items-baseline gap-2">
        <span class="display-sm">{{ total() }}</span>
        <span class="body-sm text-ink-muted">{{ idioma.t('viagens') }}</span>
      </div>

      @if (total() > 0) {
        <div class="flex h-3 w-full gap-0.5" role="img" [attr.aria-label]="idioma.t('statusViagens')">
          @for (fatia of fatias(); track fatia.status) {
            <div
              class="h-full min-w-[3px] rounded-pill transition-[flex] duration-500 ease-out"
              [style.flex]="fatia.percentual + ' 1 0%'"
              [style.background]="fatia.cor"
              [attr.title]="idioma.t(rotulos[fatia.status]) + ' · ' + fatia.total"
            ></div>
          }
        </div>
      }

      <ul class="flex flex-wrap gap-2">
        @for (ponto of dados(); track ponto.status) {
          <li class="flex items-center gap-1.5 rounded-pill py-1.5 pr-3 pl-2.5" [style.background]="chip[ponto.status].fundo">
            @switch (ponto.status) {
              @case ('draft') {
                <svg class="size-3.5 shrink-0" viewBox="0 0 16 16" fill="none" [style.color]="chip[ponto.status].texto" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 13v-2.5L10.5 3 13 5.5 5.5 13H3Z" />
                </svg>
              }
              @case ('upcoming') {
                <svg class="size-3.5 shrink-0" viewBox="0 0 16 16" fill="none" [style.color]="chip[ponto.status].texto" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M14.5 1.5 1.5 7l4.8 1.7L8 14l1.7-4.8 4.8-7.7Z" />
                </svg>
              }
              @case ('finished') {
                <svg class="size-3.5 shrink-0" viewBox="0 0 16 16" fill="none" [style.color]="chip[ponto.status].texto" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="8" cy="8" r="6.3" />
                  <path d="M5.3 8.2 7.1 10l3.6-4" />
                </svg>
              }
            }
            <span class="caption font-semibold" [class.mt-live]="ponto.status === 'happening'" [style.color]="chip[ponto.status].texto">
              {{ idioma.t(rotulos[ponto.status]) }} · {{ ponto.total }}
            </span>
          </li>
        }
      </ul>
    </div>
  `,
})
export class GraficoStatusComponent {
  readonly idioma = inject(IdiomaService);
  readonly dados = input.required<PontoDeStatus[]>();
  readonly rotulos = ROTULOS;
  readonly chip = CHIP;

  readonly total = computed(() => this.dados().reduce((soma, ponto) => soma + ponto.total, 0));

  readonly fatias = computed((): Fatia[] => {
    const totalGeral = this.total();
    if (totalGeral === 0) return [];
    return this.dados()
      .filter((ponto) => ponto.total > 0)
      .map((ponto) => ({ status: ponto.status, total: ponto.total, percentual: (ponto.total / totalGeral) * 100, cor: COR_BARRA[ponto.status] }));
  });
}
