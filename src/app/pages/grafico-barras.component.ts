import { Component, computed, input } from '@angular/core';

export interface BarraDado {
  rotulo: string;
  valor: number;
  exibicao: string;
}

/** Barras simples (sem lib de gráfico) — usado nas faturas pra mostrar o valor pago ao longo do tempo. */
@Component({
  selector: 'app-grafico-barras',
  template: `
    <div class="flex h-40 items-end gap-3">
      @for (barra of normalizadas(); track barra.rotulo + barra.valor) {
        <div class="flex flex-1 flex-col items-center gap-1.5">
          <span class="caption text-ink-muted">{{ barra.exibicao }}</span>
          <div class="w-full min-w-2.5 rounded-t-xs bg-brand" [style.height.%]="barra.altura"></div>
          <span class="caption text-ink-muted">{{ barra.rotulo }}</span>
        </div>
      }
    </div>
  `,
})
export class GraficoBarrasComponent {
  readonly dados = input.required<BarraDado[]>();

  readonly normalizadas = computed(() => {
    const pontos = this.dados();
    const maximo = Math.max(1, ...pontos.map((ponto) => ponto.valor));
    return pontos.map((ponto) => ({ ...ponto, altura: ponto.valor > 0 ? Math.max(6, (ponto.valor / maximo) * 100) : 2 }));
  });
}
