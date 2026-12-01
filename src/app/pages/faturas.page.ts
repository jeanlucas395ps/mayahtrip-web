import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmBadge, BadgeVariants } from '@spartan-ng/helm/badge';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { AssinaturaService, Fatura } from '../core/conta.service';
import { IdiomaService } from '../core/sessao.service';
import { chaveStatus, formatarData, formatarValor, mensagemHttp, tomDoStatus } from '../dominio/formato';
import { EstadoComponent } from './estado.component';
import { BarraDado, GraficoBarrasComponent } from './grafico-barras.component';

const BADGE_POR_TOM: Record<string, BadgeVariants['variant']> = { ok: 'success', espera: 'warning', erro: 'danger' };

@Component({
  selector: 'app-faturas',
  imports: [RouterLink, EstadoComponent, GraficoBarrasComponent, HlmBadge, HlmTableImports],
  template: `
    <section class="mt-subir rounded-lg bg-card p-6">
      <h1 class="title-lg mb-4">{{ idioma.t('faturas') }}</h1>
      @if (erro) {
        <app-estado tema="generico" [titulo]="erro" />
      }
      @if (!erro && faturas.length === 0) {
        <app-estado tema="conteudo" [titulo]="idioma.t('semFatura')" />
      }
      @if (faturas.length > 0) {
        <div class="mb-5 grid grid-cols-2 gap-3">
          <article class="mt-hover-elevar rounded-md bg-surface-sunken p-3.5">
            <strong class="title-md block">{{ totalPagoFormatado() }}</strong>
            <span class="caption text-ink-muted">{{ idioma.t('totalPago') }}</span>
          </article>
          <article class="mt-hover-elevar rounded-md bg-surface-sunken p-3.5">
            <strong class="title-md block">{{ totalPagas() }}</strong>
            <span class="caption text-ink-muted">{{ idioma.t('statusPago') }}</span>
          </article>
        </div>
        <div class="mb-6">
          <app-grafico-barras [dados]="barras()" />
        </div>
        <div hlmTableContainer>
          <table hlmTable>
            <thead hlmTHead>
              <tr hlmTr>
                <th hlmTh>{{ idioma.t('plano') }}</th>
                <th hlmTh>{{ idioma.t('pagamento') }}</th>
                <th hlmTh></th>
                <th hlmTh></th>
                <th hlmTh></th>
              </tr>
            </thead>
            <tbody hlmTBody>
              @for (fatura of faturas; track fatura.id) {
                <tr hlmTr>
                  <td hlmTd>{{ fatura.name || fatura.code }}</td>
                  <td hlmTd>{{ formatarValor(fatura.amount, fatura.currency, idioma.locale()) }}</td>
                  <td hlmTd><span hlmBadge [variant]="badge(fatura.status)">{{ idioma.t(chaveStatus(fatura.status)) }}</span></td>
                  <td hlmTd>{{ data(fatura.paidAt) }}</td>
                  <td hlmTd><a class="text-brand-text" [routerLink]="['/faturas', fatura.id]">{{ idioma.t('detalhe') }}</a></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
})
export class FaturasPage {
  private readonly assinatura = inject(AssinaturaService);
  private readonly cd = inject(ChangeDetectorRef);
  readonly idioma = inject(IdiomaService);
  readonly formatarValor = formatarValor;
  readonly chaveStatus = chaveStatus;
  faturas: Fatura[] = [];
  erro = '';

  constructor() {
    void this.carregar();
  }

  tom(status: string): string {
    return tomDoStatus(status);
  }

  badge(status: string): BadgeVariants['variant'] {
    return BADGE_POR_TOM[this.tom(status)] ?? 'secondary';
  }

  data(iso: string | null): string {
    return formatarData(iso, this.idioma.locale());
  }

  async carregar(): Promise<void> {
    try {
      this.faturas = await this.assinatura.faturas();
    } catch (falha) {
      this.erro = mensagemHttp(falha, this.idioma.t('semDados'));
    }
    this.cd.markForCheck();
  }

  private pagas(): Fatura[] {
    return this.faturas.filter((fatura) => chaveStatus(fatura.status) === 'statusPago');
  }

  totalPagas(): number {
    return this.pagas().length;
  }

  totalPagoFormatado(): string {
    const pagas = this.pagas();
    const moeda = pagas[0]?.currency ?? 'BRL';
    const soma = pagas.reduce((total, fatura) => total + Number(fatura.amount || 0), 0);
    return formatarValor(soma, moeda, this.idioma.locale());
  }

  barras(): BarraDado[] {
    const pagas = [...this.pagas()]
      .sort((a, b) => new Date(a.paidAt ?? a.createdAt ?? 0).getTime() - new Date(b.paidAt ?? b.createdAt ?? 0).getTime())
      .slice(-8);
    return pagas.map((fatura) => {
      const data = new Date(fatura.paidAt ?? fatura.createdAt ?? 0);
      const rotulo = Number.isNaN(data.getTime()) ? '' : new Intl.DateTimeFormat(this.idioma.locale(), { month: 'short' }).format(data);
      return { rotulo, valor: Number(fatura.amount || 0), exibicao: formatarValor(fatura.amount, fatura.currency, this.idioma.locale()) };
    });
  }
}
