import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { AssinaturaService, Fatura } from '../core/conta.service';
import { IdiomaService } from '../core/sessao.service';
import { chaveStatus, fontePix, formatarData, formatarValor, mensagemHttp } from '../dominio/formato';

@Component({
  selector: 'app-fatura',
  imports: [RouterLink, HlmButton],
  template: `
    <a routerLink="/faturas" class="body-sm mb-4 inline-block text-brand-text">{{ idioma.t('voltar') }}</a>
    @if (erro) {
      <p class="rounded-sm bg-danger-tint px-3 py-2.5 text-on-danger-tint">{{ erro }}</p>
    }
    @if (fatura) {
      <article class="mt-subir grid gap-2 rounded-lg bg-card p-6">
        <p class="kicker text-ink-muted">{{ fatura.name || fatura.code }}</p>
        <h1 class="title-lg">{{ formatarValor(fatura.amount, fatura.currency, idioma.locale()) }}</h1>
        <p class="body-sm text-ink">{{ idioma.t(chaveStatus(fatura.status)) }}</p>
        @if (fatura.paidAt || fatura.createdAt) {
          <p class="caption text-ink-muted">{{ formatarData(fatura.paidAt || fatura.createdAt || null, idioma.locale()) }}</p>
        }
        @if (fatura.cardLast4) {
          <p class="body-sm text-ink">{{ fatura.cardBrand }} ···· {{ fatura.cardLast4 }}</p>
        }
        @if (fontePix(imagem()); as src) { <img class="mt-2 w-[220px]" [src]="src" alt="Pix" width="220" height="220" /> }
        <div class="mt-3 flex flex-wrap gap-3">
          @if (linkBoleto()) { <a hlmBtn class="mt-hover-elevar" [href]="linkBoleto()" target="_blank" rel="noopener">{{ idioma.t('boletoLink') }}</a> }
          @if (linkComprovante()) { <a hlmBtn variant="ghost" class="mt-hover-elevar" [href]="linkComprovante()" target="_blank" rel="noopener">{{ idioma.t('comprovante') }}</a> }
        </div>
      </article>
    }
  `,
})
export class FaturaPage {
  private readonly assinatura = inject(AssinaturaService);
  private readonly cd = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);
  readonly idioma = inject(IdiomaService);
  readonly formatarValor = formatarValor;
  readonly formatarData = formatarData;
  readonly chaveStatus = chaveStatus;
  readonly fontePix = fontePix;
  fatura: Fatura | null = null;
  erro = '';

  constructor() {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.erro = this.idioma.t('faturaAusente');
      this.cd.markForCheck();
      return;
    }
    try {
      this.fatura = await this.assinatura.fatura(id);
    } catch (falha) {
      this.erro = mensagemHttp(falha, this.idioma.t('faturaAusente'));
    }
    this.cd.markForCheck();
  }

  imagem(): string | null {
    return this.fatura?.aoVivo?.pixImage || this.fatura?.checkout?.pixImage || this.fatura?.pixImage || null;
  }

  linkBoleto(): string | null {
    return this.fatura?.aoVivo?.bankSlipUrl || this.fatura?.checkout?.bankSlipUrl || this.fatura?.bankSlipUrl || null;
  }

  linkComprovante(): string | null {
    return this.fatura?.aoVivo?.invoiceUrl || this.fatura?.checkout?.invoiceUrl || this.fatura?.invoiceUrl || null;
  }
}
