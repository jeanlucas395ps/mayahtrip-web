import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleCheck, lucideEye, lucideEyeOff, lucideLockKeyhole, lucideMail, lucideShieldCheck } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { AuthService } from '../core/auth.service';
import { IdiomaService } from '../core/sessao.service';
import { PassoSenha, proximoPasso } from '../dominio/formato';

/**
 * Recuperação de senha — mesmo herói/cartão/rodapé de `entrar.page.ts`
 * (`DESIGN.md` §Motion, tokens do design system v2), sem a seção da Maya:
 * é um fluxo rápido, não a porta de entrada do produto.
 */
@Component({
  selector: 'app-senha',
  imports: [FormsModule, RouterLink, HlmButton, HlmInput, NgIcon],
  viewProviders: [provideIcons({ lucideCircleCheck, lucideEye, lucideEyeOff, lucideLockKeyhole, lucideMail, lucideShieldCheck })],
  template: `
    <div class="bg-ground">
      <header class="mt-subir flex items-center justify-between px-6 py-5 md:px-10">
        <img src="/brand/mayahtrip-logo-oficial.svg" alt="mayahtrip" class="h-7 w-auto dark:hidden" />
        <img src="/brand/mayahtrip-logo-oficial-reverso.svg" alt="mayahtrip" class="hidden h-7 w-auto dark:block" />
        <a routerLink="/entrar" class="body-sm text-ink-muted transition-colors hover:text-ink">{{ idioma.t('irEntrar') }}</a>
      </header>

      <section class="relative overflow-hidden px-6 pt-6 pb-20 md:px-10 md:pt-10">
        <div class="pointer-events-none absolute -top-28 -left-28 size-80 rounded-full opacity-40 blur-3xl" style="background: var(--grad-peach)" aria-hidden="true"></div>
        <div class="pointer-events-none absolute top-40 -right-24 size-72 rounded-full opacity-30 blur-3xl" style="background: var(--grad-lagoon)" aria-hidden="true"></div>

        <div class="relative z-10 mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <h1 class="mt-subir display-lg max-w-[14ch]">{{ idioma.t('esqueci') }}</h1>
            <p class="mt-subir mt-atraso-1 body-lg mt-4 max-w-[42ch] text-ink-muted">{{ idioma.t('recuperarTexto') }}</p>

            <form class="mt-subir mt-atraso-2 mt-hover-elevar mt-8 max-w-[420px] rounded-lg bg-card p-6 shadow-card" (ngSubmit)="enviar()">
              @if (passo === 'email') {
                <label class="relative block">
                  <span class="sr-only">{{ idioma.t('email') }}</span>
                  <ng-icon name="lucideMail" size="18" class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted" />
                  <input hlmInput name="email" type="email" [(ngModel)]="email" required [placeholder]="idioma.t('email')" class="w-full pl-11" />
                </label>
                <button hlmBtn size="block" type="submit" class="mt-hover-elevar mt-4" [disabled]="enviando">{{ idioma.t('enviarCodigo') }}</button>
              }
              @if (passo === 'codigo') {
                <label class="relative block">
                  <span class="sr-only">{{ idioma.t('codigo') }}</span>
                  <ng-icon name="lucideShieldCheck" size="18" class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted" />
                  <input hlmInput name="codigo" [(ngModel)]="codigo" maxlength="4" required [placeholder]="idioma.t('codigo')" class="w-full pl-11" />
                </label>
                <button hlmBtn size="block" type="submit" class="mt-hover-elevar mt-4" [disabled]="enviando">{{ idioma.t('continuar') }}</button>
              }
              @if (passo === 'senha') {
                <label class="relative block">
                  <span class="sr-only">{{ idioma.t('novaSenha') }}</span>
                  <ng-icon name="lucideLockKeyhole" size="18" class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    hlmInput
                    name="senha"
                    [type]="mostrarSenha ? 'text' : 'password'"
                    [(ngModel)]="senha"
                    required
                    [placeholder]="idioma.t('novaSenha')"
                    class="w-full pl-11"
                  />
                  <button
                    type="button"
                    class="absolute top-1/2 right-3 -translate-y-1/2 text-ink-muted transition-colors hover:text-ink"
                    [attr.aria-label]="idioma.t(mostrarSenha ? 'ocultarSenha' : 'exibirSenha')"
                    (click)="mostrarSenha = !mostrarSenha"
                  >
                    <ng-icon [name]="mostrarSenha ? 'lucideEyeOff' : 'lucideEye'" size="18" />
                  </button>
                </label>
                <button hlmBtn size="block" type="submit" class="mt-hover-elevar mt-4" [disabled]="enviando">{{ idioma.t('salvarSenha') }}</button>
              }
              @if (passo === 'feito') {
                <div class="flex flex-col items-center gap-3 text-center">
                  <ng-icon name="lucideCircleCheck" size="36" class="text-brand-text" />
                  <p class="body-sm text-ink">{{ idioma.t('senhaPronta') }}</p>
                  <a hlmBtn size="block" routerLink="/entrar" class="mt-hover-elevar w-full">{{ idioma.t('irEntrar') }}</a>
                </div>
              }
              @if (erro) {
                <p class="mt-3 rounded-sm bg-danger-tint px-3 py-2.5 text-on-danger-tint">{{ erro }}</p>
              }
            </form>
          </div>

          <div class="mt-subir mt-atraso-2 relative hidden md:block">
            <img src="/photos/london_big_ben.jpg" alt="" class="aspect-4/5 w-full rounded-lg object-cover shadow-card" />
            <div class="absolute bottom-5 left-5 rounded-pill bg-card px-4 py-2 shadow-card">
              <p class="caption font-bold">{{ idioma.t('fotoLondres') }}</p>
            </div>
          </div>
        </div>
      </section>

      <footer class="flex flex-col items-center gap-3 px-6 py-10 text-center">
        <img src="/brand/mayahtrip-logo-oficial.svg" alt="mayahtrip" class="h-6 w-auto dark:hidden" />
        <img src="/brand/mayahtrip-logo-oficial-reverso.svg" alt="mayahtrip" class="hidden h-6 w-auto dark:block" />
        <p class="caption text-ink-muted">{{ idioma.t('copyright') }}</p>
      </footer>
    </div>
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
  mostrarSenha = false;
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
