import { Component, input } from '@angular/core';

export type TemaEstado = 'viagem' | 'pessoas' | 'conteudo' | 'atividade' | 'generico';

/**
 * Estado vazio/erro com ilustração — mesma arte da paleta da marca usada no
 * painel admin (`mayahtrip-panel/public/illustrations`), copiada aqui em
 * `public/illustrations/`.
 */
@Component({
  selector: 'app-estado',
  template: `
    <div class="grid justify-items-center gap-1 px-4 py-7 text-center">
      <img class="mb-2 w-[120px]" [src]="'/illustrations/' + tema() + '.svg'" alt="" />
      <p class="title-md">{{ titulo() }}</p>
      @if (descricao()) {
        <p class="body-sm max-w-[34ch] text-ink-muted">{{ descricao() }}</p>
      }
      <ng-content />
    </div>
  `,
})
export class EstadoComponent {
  readonly tema = input<TemaEstado>('generico');
  readonly titulo = input.required<string>();
  readonly descricao = input<string | null>(null);
}
