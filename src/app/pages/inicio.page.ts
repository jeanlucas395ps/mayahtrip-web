import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { ContaService } from '../core/conta.service';
import { IdiomaService } from '../core/sessao.service';
import { inicial, percentual } from '../dominio/formato';
import { ResumoPainel } from '../dominio/painel';
import { EstadoComponent } from './estado.component';
import { GraficoStatusComponent } from './grafico-status.component';
import { MapaComponent } from './mapa.component';

@Component({
  selector: 'app-inicio',
  imports: [RouterLink, MapaComponent, EstadoComponent, GraficoStatusComponent, HlmButton, HlmSpinner, HlmAvatarImports],
  template: `
    @if (estado === 'carregando') {
      <div class="flex items-center gap-2.5 py-10 text-ink-muted">
        <hlm-spinner />
        {{ idioma.t('carregando') }}
      </div>
    }
    @if (estado === 'erro') {
      <app-estado tema="generico" [titulo]="idioma.t('semDados')">
        <button hlmBtn type="button" (click)="carregar()">{{ idioma.t('tentar') }}</button>
      </app-estado>
    }
    @if (estado === 'pronto' && resumo) {
      <section class="mt-subir mb-6 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-3">
          <div hlmAvatar size="lg">
            @if (avatar) {
              <img hlmAvatarImage [src]="avatar" alt="" />
            }
            <span hlmAvatarFallback class="display-sm">{{ inicial(resumo.nome) }}</span>
          </div>
          <div>
            <h1 class="display-sm">{{ idioma.t('ola') }}, {{ resumo.nome }}</h1>
            <p class="caption text-ink-muted">&#64;{{ resumo.usuario }} · {{ resumo.cidade || idioma.t('cidade') }}</p>
          </div>
        </div>
        <a hlmBtn variant="lime" routerLink="/plano" class="mt-hover-elevar">{{ idioma.t('gerenciar') }}</a>
      </section>

      <section class="mt-subir mt-atraso-1 mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <article class="mt-hover-elevar rounded-md bg-card p-4">
          <strong class="title-lg block">{{ resumo.viagens }}</strong>
          <span class="caption text-ink-muted">{{ idioma.t('viagens') }}</span>
        </article>
        <article class="mt-hover-elevar rounded-md bg-card p-4">
          <strong class="title-lg block">{{ resumo.paises }}</strong>
          <span class="caption text-ink-muted">{{ idioma.t('paises') }}</span>
        </article>
        <article class="mt-hover-elevar rounded-md bg-card p-4">
          <strong class="title-lg block">{{ resumo.cidades }}</strong>
          <span class="caption text-ink-muted">{{ idioma.t('cidades') }}</span>
        </article>
        <article class="mt-hover-elevar rounded-md bg-card p-4">
          <strong class="title-lg block">{{ percentual(resumo.percentual) }}%</strong>
          <span class="caption text-ink-muted">{{ idioma.t('mundo') }}</span>
        </article>
      </section>

      <section class="mt-subir mt-atraso-2 mb-6 grid grid-cols-3 gap-3">
        <article class="rounded-md bg-surface-sunken p-3.5">
          <strong class="title-md block">{{ resumo.proximasViagens }}</strong>
          <span class="caption text-ink-muted">{{ idioma.t('proximas') }}</span>
        </article>
        <article class="rounded-md bg-surface-sunken p-3.5">
          <strong class="title-md block">{{ resumo.rascunhos }}</strong>
          <span class="caption text-ink-muted">{{ idioma.t('rascunhos') }}</span>
        </article>
        <article class="rounded-md bg-surface-sunken p-3.5">
          <strong class="title-md block">{{ resumo.diasViajados }}</strong>
          <span class="caption text-ink-muted">{{ idioma.t('diasViajados') }}</span>
        </article>
      </section>

      @if (resumo.proximaViagem) {
        <section class="mt-subir mt-atraso-3 mt-hover-elevar mb-6 rounded-lg p-6 text-on-accent" [style.background]="'var(--grad-sunrise)'">
          <h2 class="title-lg">{{ resumo.proximaViagem.titulo }}</h2>
          <p class="body-sm mt-1">
            {{ idioma.t('proximaViagem') }}
            @if (resumo.proximaViagem.diasAte !== null) {
              · {{ idioma.t('faltam') }} {{ resumo.proximaViagem.diasAte }} {{ idioma.t('diasPalavra') }}
            }
          </p>
        </section>
      }

      @if (resumo.porStatus.length > 0) {
        <section class="mt-subir mt-atraso-4 mb-6 rounded-lg bg-card p-6">
          <p class="kicker mb-3 text-ink-muted">{{ idioma.t('statusViagens') }}</p>
          <app-grafico-status [dados]="resumo.porStatus" />
        </section>
      }

      <section class="mt-subir mt-atraso-5 rounded-lg bg-card p-6">
        <p class="kicker mb-3 text-ink-muted">{{ idioma.t('visitados') }}</p>
        <app-mapa [visitados]="resumo.visitados" />
        <div class="body-sm mt-3 flex items-center justify-between text-ink-muted">
          <span>{{ idioma.t('visitados') }} · {{ resumo.paises }}</span>
          <span>{{ percentual(resumo.percentual) }}%</span>
        </div>
        @if (resumo.lugares.length === 0) {
          <app-estado tema="viagem" [titulo]="idioma.t('semLugar')" />
        } @else {
          <div class="mt-3 flex flex-wrap gap-2">
            @for (lugar of resumo.lugares; track lugar) {
              <span class="rounded-pill bg-surface-sunken px-3 py-1 text-sm text-ink">{{ lugar }}</span>
            }
          </div>
        }
      </section>
    }
  `,
})
export class InicioPage {
  private readonly conta = inject(ContaService);
  private readonly cd = inject(ChangeDetectorRef);
  readonly idioma = inject(IdiomaService);
  readonly inicial = inicial;
  readonly percentual = percentual;
  estado: 'carregando' | 'pronto' | 'erro' = 'carregando';
  resumo: ResumoPainel | null = null;
  avatar: string | null = null;

  constructor() {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    this.estado = 'carregando';
    try {
      this.resumo = await this.conta.resumo();
      this.avatar = this.resumo.temAvatar ? await this.conta.avatar() : null;
      this.estado = 'pronto';
    } catch {
      this.estado = 'erro';
      this.resumo = null;
    }
    this.cd.markForCheck();
  }
}
