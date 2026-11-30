import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { AuthService } from '../core/auth.service';
import { IdiomaService } from '../core/sessao.service';
import { PassoSenha, proximoPasso } from '../dominio/formato';

@Component({
  selector: 'app-senha',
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
        <a routerLink="/entrar" class="relative z-10 inline-flex w-fit items-center rounded-pill bg-lime px-[22px] py-3">
          <img src="/brand/mayahtrip-logo-oficial.svg" alt="mayahtrip" class="h-[34px] w-auto" />
        </a>
        <h1 class="display-xl text-lime relative z-10 max-w-[16ch]">{{ idioma.t('esqueci') }}</h1>
      </div>
      <form class="grid content-center gap-5 bg-ground p-8 md:p-12" (ngSubmit)="enviar()">
        @if (passo === 'email') {
          <label hlmLabel class="grid gap-1.5"><span>{{ idioma.t('email') }}</span><input hlmInput name="email" type="email" [(ngModel)]="email" required /></label>
          <button hlmBtn size="block" type="submit" [disabled]="enviando">{{ idioma.t('enviarCodigo') }}</button>
        }
        @if (passo === 'codigo') {
          <label hlmLabel class="grid gap-1.5"><span>{{ idioma.t('codigo') }}</span><input hlmInput name="codigo" [(ngModel)]="codigo" maxlength="4" required /></label>
          <button hlmBtn size="block" type="submit" [disabled]="enviando">{{ idioma.t('continuar') }}</button>
        }
        @if (passo === 'senha') {
          <label hlmLabel class="grid gap-1.5"><span>{{ idioma.t('novaSenha') }}</span><input hlmInput name="senha" type="password" [(ngModel)]="senha" required /></label>
          <button hlmBtn size="block" type="submit" [disabled]="enviando">{{ idioma.t('salvarSenha') }}</button>
        }
        @if (passo === 'feito') {
          <p class="body-sm text-ink">{{ idioma.t('senhaPronta') }}</p>
          <a hlmBtn size="block" routerLink="/entrar">{{ idioma.t('irEntrar') }}</a>
        }
        @if (erro) {
          <p class="rounded-sm bg-danger-tint px-3 py-2.5 text-on-danger-tint">{{ erro }}</p>
        }
      </form>
    </section>
  `,
})
export class SenhaPage {
  private readonly auth = inject(AuthService);
  private readonly cd = inject(ChangeDetectorRef);
  readonly idioma = inject(IdiomaService);
  passo: PassoSenha = 'email';
  email = '';
  codigo = '';
  senha = '';
  erro = '';
  enviando = false;

  async enviar(): Promise<void> {
    this.enviando = true;
    this.erro = '';
    const falha = await this.acao();
    this.enviando = false;
    if (falha) this.erro = falha;
    else this.passo = proximoPasso(this.passo);
    this.cd.markForCheck();
  }

  private acao(): Promise<string | null> {
    if (this.passo === 'email') return this.auth.pedirCodigo(this.email);
    if (this.passo === 'codigo') return this.auth.confirmarCodigo(this.email, this.codigo);
    if (this.passo === 'senha') return this.auth.redefinir(this.email, this.codigo, this.senha);
    return Promise.resolve(null);
  }
}
