import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { AssinaturaService, MetodoPagamento, PedidoAssinatura, PlanoAtual, PlanoOferta, meiosLigados } from '../core/conta.service';
import { IdiomaService } from '../core/sessao.service';
import { fontePix, formatarValor, mensagemHttp, rotuloCiclo } from '../dominio/formato';

@Component({
  selector: 'app-pagamento',
  imports: [FormsModule, HlmButton, HlmInput, HlmLabel],
  template: `
    @if (erro) {
      <p class="mb-4 rounded-sm bg-danger-tint px-3 py-2.5 text-on-danger-tint">{{ erro }}</p>
    }
    @if (atual?.card?.last4) {
      <p class="body-sm mb-4 text-ink-muted">{{ idioma.t('cartaoAtual') }} {{ atual?.card?.brand }} ···· {{ atual?.card?.last4 }}</p>
    }
    @if (oferta) {
      <section class="mt-subir mb-6 rounded-lg bg-card p-6">
        <p class="kicker text-ink-muted">{{ idioma.t('escolhido') }}</p>
        <h1 class="title-lg mt-1">{{ oferta.name }}</h1>
        <p class="body-sm mt-1 text-ink-muted">{{ formatarValor(oferta.amount, oferta.currency, idioma.locale()) }} {{ idioma.t(rotuloCiclo(oferta.billingPeriod)) }}</p>
      </section>
    }
    <div class="mt-subir mt-atraso-1 mb-5 flex gap-2">
      @for (meio of ligados; track meio) {
        <button hlmBtn [variant]="escolhido === meio ? 'default' : 'ghost'" size="sm" type="button" class="mt-hover-elevar" (click)="escolhido = meio">{{ idioma.t(rotuloMeio(meio)) }}</button>
      }
    </div>
    <form class="mt-subir mt-atraso-2 rounded-lg bg-card p-6" (ngSubmit)="enviar()">
      <div class="grid grid-cols-2 gap-4">
        <label hlmLabel class="grid gap-1.5"><span>{{ idioma.t('documento') }}</span><input hlmInput name="cpf" [(ngModel)]="cpf" /></label>
        <label hlmLabel class="grid gap-1.5"><span>{{ idioma.t('telefone') }}</span><input hlmInput name="phone" [(ngModel)]="phone" /></label>
        <label hlmLabel class="grid gap-1.5"><span>{{ idioma.t('cep') }}</span><input hlmInput name="cep" [(ngModel)]="cep" /></label>
        <label hlmLabel class="grid gap-1.5"><span>{{ idioma.t('numero') }}</span><input hlmInput name="numero" [(ngModel)]="numero" /></label>
      </div>
      @if (escolhido === 'credit_card') {
        <div class="mt-4 grid grid-cols-2 gap-4">
          <label hlmLabel class="col-span-2 grid gap-1.5"><span>{{ idioma.t('titular') }}</span><input hlmInput name="holder" [(ngModel)]="holder" /></label>
          <label hlmLabel class="col-span-2 grid gap-1.5"><span>{{ idioma.t('numeroCartao') }}</span><input hlmInput name="card" [(ngModel)]="cardNumber" inputmode="numeric" /></label>
          <label hlmLabel class="grid gap-1.5"><span>{{ idioma.t('mes') }}</span><input hlmInput name="month" [(ngModel)]="month" maxlength="2" /></label>
          <label hlmLabel class="grid gap-1.5"><span>{{ idioma.t('ano') }}</span><input hlmInput name="year" [(ngModel)]="year" maxlength="4" /></label>
          <label hlmLabel class="grid gap-1.5"><span>{{ idioma.t('ccv') }}</span><input hlmInput name="ccv" [(ngModel)]="ccv" maxlength="4" /></label>
        </div>
      }
      <div class="mt-5 flex flex-wrap gap-3">
        <button hlmBtn variant="lime" type="submit" class="mt-hover-elevar" [disabled]="enviando || !oferta">{{ idioma.t('confirmar') }}</button>
        @if (atual?.id) { <button hlmBtn variant="ghost" type="button" class="mt-hover-elevar" (click)="salvarMeio()">{{ idioma.t('salvarMeio') }}</button> }
        @if (atual?.id && escolhido === 'credit_card') { <button hlmBtn variant="ghost" type="button" class="mt-hover-elevar" (click)="substituirCartao()">{{ idioma.t('trocarCartao') }}</button> }
      </div>
    </form>
    @if (resultado) {
      <section class="mt-subir mt-6 grid justify-items-center gap-3 rounded-lg bg-card p-6 text-center">
        <h2 class="title-md">{{ idioma.t(resultado.status === 'active' ? 'pagoAgora' : 'aguardando') }}</h2>
        @if (fontePix(resultado.checkout?.pixImage); as imagem) { <img class="w-[200px]" [src]="imagem" alt="Pix" /> }
        @if (resultado.checkout?.pixPayload) { <button hlmBtn type="button" (click)="copiar()">{{ idioma.t(copiado ? 'copiado' : 'copiar') }}</button> }
        @if (resultado.checkout?.bankSlipUrl) { <a hlmBtn [href]="resultado.checkout?.bankSlipUrl" target="_blank" rel="noopener">{{ idioma.t('boletoLink') }}</a> }
        @if (resultado.checkout?.invoiceUrl) { <a hlmBtn variant="ghost" [href]="resultado.checkout?.invoiceUrl" target="_blank" rel="noopener">{{ idioma.t('comprovante') }}</a> }
      </section>
    }
  `,
})
export class PagamentoPage {
  private readonly assinatura = inject(AssinaturaService);
  private readonly cd = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);
  readonly idioma = inject(IdiomaService);
  readonly formatarValor = formatarValor;
  readonly rotuloCiclo = rotuloCiclo;
  readonly fontePix = fontePix;
  atual: PlanoAtual | null = null;
  oferta: PlanoOferta | null = null;
  ligados: PedidoAssinatura['method'][] = [];
  escolhido: PedidoAssinatura['method'] = 'pix';
  cpf = '';
  phone = '';
  cep = '';
  numero = '';
  holder = '';
  cardNumber = '';
  month = '';
  year = '';
  ccv = '';
  resultado: PlanoAtual | null = null;
  erro = '';
  enviando = false;
  copiado = false;

  constructor() {
    void this.carregar();
  }

  rotuloMeio(meio: PedidoAssinatura['method']): 'cartao' | 'pix' | 'boleto' {
    if (meio === 'credit_card') return 'cartao';
    return meio;
  }

  async carregar(): Promise<void> {
    try {
      const [atual, planos, metodos] = await Promise.all([this.assinatura.atual(), this.assinatura.planos(), this.assinatura.metodos()]);
      this.atual = atual;
      this.ligados = meiosLigados(metodos);
      this.escolhido = this.ligados[0] ?? 'pix';
      const price = this.route.snapshot.queryParamMap.get('price');
      this.oferta = planos.find((item) => item.priceId === price) ?? planos[0] ?? null;
    } catch (falha) {
      this.erro = mensagemHttp(falha, this.idioma.t('semDados'));
    }
    this.cd.markForCheck();
  }

  async enviar(): Promise<void> {
    if (!this.oferta) return;
    await this.rodar(() => this.assinatura.assinar(this.corpo()));
  }

  async salvarMeio(): Promise<void> {
    if (!this.atual?.id) return;
    await this.rodar(() => this.assinatura.meio(this.atual!.id!, this.escolhido));
  }

  async substituirCartao(): Promise<void> {
    if (!this.atual?.id) return;
    const corpo = this.corpo();
    await this.rodar(() => this.assinatura.cartao(this.atual!.id!, {
      cpfCnpj: corpo.cpfCnpj,
      phone: corpo.phone,
      postalCode: corpo.postalCode,
      addressNumber: corpo.addressNumber,
      card: corpo.card,
    }));
  }

  async copiar(): Promise<void> {
    const codigo = this.resultado?.checkout?.pixPayload;
    if (!codigo || typeof navigator.clipboard?.writeText !== 'function') return;
    await navigator.clipboard.writeText(codigo);
    this.copiado = true;
    this.cd.markForCheck();
  }

  private corpo(): PedidoAssinatura {
    return {
      planPriceId: this.oferta?.priceId ?? '',
      method: this.escolhido,
      cpfCnpj: this.cpf,
      phone: this.phone,
      postalCode: this.cep,
      addressNumber: this.numero,
      card: this.escolhido === 'credit_card'
        ? { holderName: this.holder, number: this.cardNumber, expiryMonth: this.month, expiryYear: this.year, ccv: this.ccv }
        : undefined,
    };
  }

  private async rodar(acao: () => Promise<PlanoAtual>): Promise<void> {
    this.enviando = true;
    this.erro = '';
    this.copiado = false;
    try {
      this.resultado = await acao();
      this.atual = this.resultado;
    } catch (falha) {
      this.erro = mensagemHttp(falha, this.idioma.t('semDados'));
    } finally {
      this.enviando = false;
      this.cd.markForCheck();
    }
  }
}

export function metodosAtivos(metodos: MetodoPagamento[]): MetodoPagamento[] {
  return metodos.filter((item) => item.isEnabled);
}
