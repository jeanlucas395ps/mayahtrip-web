import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, input, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Mundo, caminhosDoMapa, tracosDoMapa } from '../dominio/painel';

@Component({
  selector: 'app-mapa',
  template: `
    <svg class="w-full" [attr.viewBox]="'0 0 ' + largura() + ' ' + altura()" role="img">
      @for (pais of tracos(); track pais.a2) {
        <path
          [attr.d]="pais.d"
          [attr.fill]="ativos().has(pais.a2.toLowerCase()) ? 'var(--brand)' : 'var(--sage)'"
          class="stroke-ground transition-colors duration-300"
          stroke-width="0.5"
          [attr.title]="pais.n"
        >
          <title>{{ pais.n }}</title>
        </path>
      }
    </svg>
  `,
})
export class MapaComponent {
  private readonly http = inject(HttpClient);
  readonly visitados = input<string[]>([]);
  readonly mundo = signal<Mundo | null>(null);
  readonly largura = computed(() => this.mundo()?.w ?? 1000);
  readonly altura = computed(() => this.mundo()?.h ?? 500);
  readonly tracos = computed(() => tracosDoMapa(this.mundo()));
  readonly ativos = computed(
    () => new Set(caminhosDoMapa(this.mundo(), this.visitados()).map((pais) => pais.a2.toLowerCase())),
  );

  constructor() {
    void this.carregar();
  }

  async carregar(): Promise<void> {
    try {
      this.mundo.set(await firstValueFrom(this.http.get<Mundo>('/world.json')));
    } catch {
      this.mundo.set(null);
    }
  }
}
