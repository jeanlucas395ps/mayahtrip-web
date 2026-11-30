import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { AuthService } from '../core/auth.service';
import { IdiomaService } from '../core/sessao.service';

@Component({
  selector: 'app-entrar',
  imports: [FormsModule, RouterLink, HlmButton, HlmInput, HlmLabel],
  template: `
    <section class="grid min-h-screen grid-cols-1 md:grid-cols-[1.1fr_0.9fr]">
      <div class="relative flex flex-col justify-between overflow-hidden bg-[linear-gradient(160deg,#2b207f,#120f2a_70%)] p-8 text-white md:p-12">
        <svg class="pointer-events-none absolute inset-0 size-full" viewBox="0 0 600 800" fill="none" aria-hidden="true">
          <path d="M40 760 C 180 560, 160 360, 380 220 S 560 60, 560 40" stroke="white" stroke-opacity="0.14" stroke-width="2" stroke-dasharray="1 14" stroke-linecap="round" />
          <g transform="translate(528, 36) rotate(128) scale(1.3)">
            <path d="M28 1 2 14l9.6 3.4L16 28l3.4-9.6L28 1Z" fill="var(--lime)" fill-opacity="0.85" />
          </g>
        </svg>
        <div class="relative z-10 inline-flex w-fit items-center rounded-pill bg-lime px-[22px] py-3">
          <img src="/brand/mayahtrip-logo-oficial.svg" alt="mayahtrip" class="h-[34px] w-auto" />
        </div>
        <div class="relative z-10 max-w-[24ch]">
          <h1 class="display-xl text-lime">{{ idioma.t('slogan') }}</h1>
          <p class="body-lg mt-4 max-w-[32ch] text-[#d4cefc]">{{ idioma.t('acessoTexto') }}</p>
        </div>
      </div>
      <form class="grid content-center gap-5 bg-ground p-8 md:p-12" (ngSubmit)="enviar()">
        <h2 class="title-lg">{{ idioma.t('entrar') }}</h2>
        <label hlmLabel class="grid gap-1.5">
          <span>{{ idioma.t('email') }}</span>
          <input hlmInput name="email" type="email" [(ngModel)]="email" autocomplete="username" required />
        </label>
        <label hlmLabel class="grid gap-1.5">
          <span>{{ idioma.t('senha') }}</span>
          <input hlmInput name="senha" type="password" [(ngModel)]="senha" autocomplete="current-password" required />
        </label>
        @if (erro) {
          <p class="rounded-sm bg-danger-tint px-3 py-2.5 text-on-danger-tint">{{ erro }}</p>
        }
        <button hlmBtn type="submit" size="block" [disabled]="enviando">{{ idioma.t('entrar') }}</button>
        <a routerLink="/senha" class="body-sm text-brand-text">{{ idioma.t('esqueci') }}</a>
        <p class="caption text-ink-muted">{{ idioma.t('contaGoogle') }}</p>
      </form>
    </section>
  `,
})
export class EntrarPage {
  private readonly auth = inject(AuthService);
  private readonly cd = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly idioma = inject(IdiomaService);
  email = '';
  senha = '';
  erro = '';
  enviando = false;

  constructor() {
    const codigo = this.route.snapshot.queryParamMap.get('codigo');
    if (codigo) void this.assumir(codigo);
  }

  async enviar(): Promise<void> {
    await this.concluir(this.auth.entrar(this.email, this.senha));
  }

  async assumir(codigo: string): Promise<void> {
    await this.concluir(this.auth.assumir(codigo));
  }

  private async concluir(pedido: Promise<string | null>): Promise<void> {
    this.enviando = true;
    this.erro = '';
    const falha = await pedido;
    this.enviando = false;
    if (falha) this.erro = falha;
    this.cd.markForCheck();
    if (!falha) await this.router.navigateByUrl('/');
  }
}
