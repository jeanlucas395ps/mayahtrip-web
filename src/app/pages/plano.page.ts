import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { AssinaturaService, PlanoAtual, PlanoOferta } from '../core/conta.service';
import { IdiomaService } from '../core/sessao.service';
import { acaoDoPlano, chaveOrigem, formatarData, formatarValor, mensagemHttp, rotuloCiclo, textoFeature } from '../dominio/formato';
import { EstadoComponent } from './estado.component';

@Component({
  selector: 'app-plano',
  imports: [FormsModule, EstadoComponent, HlmButton, HlmInput, HlmLabel, HlmBadge],
  template: `
    @if (erro) { <app-estado tema="generico" [titulo]="erro" /> }
    @if (atual) {
      <section class="mb-6 rounded-lg bg-card p-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 class="title-lg">{{ atual.name }}</h1>
            <p class="body-sm text-ink-muted">{{ idioma.t('planoAtual') }} · {{ idioma.t(chaveOrigem(atual.source)) }}</p>
          </div>
          @if (atual.cancelAtPeriodEnd) {
            <span hlmBadge variant="warning">{{ idioma.t('cancelado') }}</span>
          }
        </div>
        <p class="title-md mt-4">
          @if (atual.amount) {
            {{ formatarValor(atual.amount, atual.currency, idioma.locale()) }} {{ idioma.t(rotuloCiclo(atual.billingPeriod)) }}
          } @else {
            {{ idioma.t('gratis') }}
          }
        </p>
        @if (atual.renewsAt) {
          <p class="body-sm mt-1 text-ink-muted">{{ idioma.t('renovacao') }} {{ formatarData(atual.renewsAt, idioma.locale()) }}</p>
        }
        @if (atual.id && atual.source === 'paid' && !atual.cancelAtPeriodEnd) {
          <button hlmBtn variant="ghost" size="sm" type="button" class="mt-4" (click)="cancelar()">{{ idioma.t('cancelar') }}</button>
        }
      </section>
      <form class="mb-6 flex items-end gap-3" (ngSubmit)="aplicarCupom()">
        <label hlmLabel class="grid flex-1 gap-1.5">
          <span>{{ idioma.t('cupom') }}</span>
          <input hlmInput name="cupom" [(ngModel)]="cupom" />
        </label>
        <button hlmBtn type="submit">{{ idioma.t('aplicar') }}</button>
      </form>
    }
    @if (planos.length === 0 && atual) { <app-estado tema="conteudo" [titulo]="idioma.t('semPlano')" /> }
    <section class="grid grid-cols-1 gap-4 md:grid-cols-2">
      @for (oferta of planos; track oferta.priceId) {
        <article class="flex flex-col rounded-lg bg-card p-6">
          <h2 class="title-md">{{ oferta.name }}</h2>
          <p class="body-sm mt-1 text-ink">{{ formatarValor(oferta.amount, oferta.currency, idioma.locale()) }} {{ idioma.t(rotuloCiclo(oferta.billingPeriod)) }}</p>
          @if (oferta.description) {
            <p class="caption mt-1 text-ink-muted">{{ oferta.description }}</p>
          }
          <p class="kicker mt-4 text-ink-muted">{{ idioma.t('features') }}</p>
          <ul class="body-sm mt-2 flex flex-1 flex-col gap-1.5 text-ink">
            @for (feature of oferta.features; track feature.key) {
              <li>{{ textoFeature(feature) }}</li>
            }
          </ul>
          @if (atual && acao(atual) !== 'aguardar') {
            <button hlmBtn variant="lime" size="block" type="button" class="mt-5" (click)="escolher(oferta)">
              {{ idioma.t(acao(atual) === 'trocar' ? 'trocar' : 'assinar') }}
            </button>
          }
        </article>
      }
    </section>
  `,
})
export class PlanoPage {
  private readonly assinatura = inject(AssinaturaService);
  private readonly cd = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  readonly idioma = inject(IdiomaService);
  readonly formatarValor = formatarValor;
  readonly formatarData = formatarData;
  readonly rotuloCiclo = rotuloCiclo;
  readonly chaveOrigem = chaveOrigem;
  readonly textoFeature = textoFeature;
  atual: PlanoAtual | null = null;
  planos: PlanoOferta[] = [];
  cupom = '';
  erro = '';

  constructor() {
    void this.carregar();
  }

  acao(plano: PlanoAtual): 'assinar' | 'trocar' | 'aguardar' {
    return acaoDoPlano(plano.source, plano.cancelAtPeriodEnd);
  }

  async carregar(): Promise<void> {
    this.erro = '';
    try {
      [this.atual, this.planos] = await Promise.all([this.assinatura.atual(), this.assinatura.planos()]);
    } catch (falha) {
      this.erro = mensagemHttp(falha, this.idioma.t('semDados'));
    }
    this.cd.markForCheck();
  }

  async escolher(oferta: PlanoOferta): Promise<void> {
    if (!this.atual || this.acao(this.atual) === 'aguardar') return;
    if (this.acao(this.atual) === 'trocar' && this.atual.id) {
      await this.executar(() => this.assinatura.trocar(this.atual!.id!, oferta.priceId));
      return;
    }
    await this.router.navigate(['/pagamento'], { queryParams: { price: oferta.priceId } });
  }

  async cancelar(): Promise<void> {
    if (!this.atual?.id) return;
    await this.executar(() => this.assinatura.cancelar(this.atual!.id!));
  }

  async aplicarCupom(): Promise<void> {
    if (!this.cupom.trim()) return;
    await this.executar(() => this.assinatura.cupom(this.cupom.trim()));
  }

  private async executar(acao: () => Promise<PlanoAtual>): Promise<void> {
    this.erro = '';
    try {
      this.atual = await acao();
    } catch (falha) {
      this.erro = mensagemHttp(falha, this.idioma.t('semDados'));
    }
    this.cd.markForCheck();
  }
}
