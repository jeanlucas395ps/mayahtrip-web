import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeOff, lucideGlobe, lucideLockKeyhole, lucideMail, lucideMessageCircle, lucideSparkles } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmInput } from '@spartan-ng/helm/input';
import { RevelarDirective } from '../core/revelar.directive';
import { AuthService } from '../core/auth.service';
import { IdiomaService } from '../core/sessao.service';

/**
 * Tela de entrada — agora no espírito da landing `mayahtrip.com`: herói com
 * manchete em serifa, foto editorial e o formulário dentro de um cartão;
 * rolagem revela a seção da Maya (foto real, cartões com ícone). Cores e
 * tipografia continuam as do nosso design system v2, não as da landing.
 */
@Component({
  selector: 'app-entrar',
  imports: [FormsModule, RouterLink, HlmButton, HlmInput, NgIcon, RevelarDirective],
  viewProviders: [provideIcons({ lucideEye, lucideEyeOff, lucideGlobe, lucideLockKeyhole, lucideMail, lucideMessageCircle, lucideSparkles })],
  template: `
    <div class="bg-ground">
      <header class="mt-subir flex items-center justify-between px-6 py-5 md:px-10">
        <img src="/brand/mayahtrip-logo-oficial.svg" alt="mayahtrip" class="h-7 w-auto dark:hidden" />
        <img src="/brand/mayahtrip-logo-oficial-reverso.svg" alt="mayahtrip" class="hidden h-7 w-auto dark:block" />
        <a href="https://mayahtrip.com" class="body-sm text-ink-muted transition-colors hover:text-ink">{{ idioma.t('voltarSite') }}</a>
      </header>

      <section class="relative overflow-hidden px-6 pt-6 pb-20 md:px-10 md:pt-10">
        <div class="pointer-events-none absolute -top-28 -left-28 size-80 rounded-full opacity-40 blur-3xl" style="background: var(--grad-lagoon)" aria-hidden="true"></div>
        <div class="pointer-events-none absolute top-40 -right-24 size-72 rounded-full opacity-30 blur-3xl" style="background: var(--grad-sunrise)" aria-hidden="true"></div>

        <div class="relative z-10 mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <h1 class="mt-subir display-lg max-w-[14ch]">{{ idioma.t('heroTitulo') }}</h1>
            <p class="mt-subir mt-atraso-1 body-lg mt-4 max-w-[42ch] text-ink-muted">{{ idioma.t('acessoTexto') }}</p>

            <form class="mt-subir mt-atraso-2 mt-hover-elevar mt-8 max-w-[420px] rounded-lg bg-card p-6 shadow-card" (ngSubmit)="enviar()">
              <p class="kicker text-ink-muted">{{ idioma.t('entrar') }}</p>

              <label class="relative mt-4 mb-3 block">
                <span class="sr-only">{{ idioma.t('email') }}</span>
                <ng-icon name="lucideMail" size="18" class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted" />
                <input
                  hlmInput
                  name="email"
                  type="email"
                  [(ngModel)]="email"
                  autocomplete="username"
                  required
                  [placeholder]="idioma.t('email')"
                  class="w-full pl-11"
                />
              </label>

              <label class="relative mb-1 block">
                <span class="sr-only">{{ idioma.t('senha') }}</span>
                <ng-icon name="lucideLockKeyhole" size="18" class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-muted" />
                <input
                  hlmInput
                  name="senha"
                  [type]="mostrarSenha ? 'text' : 'password'"
                  [(ngModel)]="senha"
                  autocomplete="current-password"
                  required
                  [placeholder]="idioma.t('senha')"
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

              @if (erro) {
                <p class="mt-3 rounded-sm bg-danger-tint px-3 py-2.5 text-on-danger-tint">{{ erro }}</p>
              }

              <button hlmBtn type="submit" size="block" class="mt-hover-elevar mt-5" [disabled]="enviando || !formValido()">
                {{ idioma.t('entrar') }}
              </button>

              <div class="mt-4 flex flex-col items-center gap-2 text-center">
                <a routerLink="/senha" class="body-sm text-brand-text underline">{{ idioma.t('esqueci') }}</a>
                <p class="caption text-ink-muted">{{ idioma.t('contaGoogle') }}</p>
              </div>
            </form>
          </div>

          <div class="mt-subir mt-atraso-2 relative hidden md:block">
            <img src="/photos/coliseu.jpg" alt="" class="aspect-4/5 w-full rounded-lg object-cover shadow-card" />
            <div class="absolute bottom-5 left-5 rounded-pill bg-card px-4 py-2 shadow-card">
              <p class="caption font-bold">{{ idioma.t('fotoRoma') }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Maya — fundo escuro fixo (não troca com o tema), como o balão da
           Maya no app: contraste sempre alto, igual à seção da landing. -->
      <section class="relative overflow-hidden px-6 py-20 md:px-10" style="background: #15122e">
        <div appRevelar class="relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center">
          <img src="/maya/maya.png" alt="Maya" class="size-24 rounded-full" />
          <p class="kicker mt-5 text-lime">{{ idioma.t('mayaKicker') }}</p>
          <h2 class="display-md mt-2 text-white">{{ idioma.t('mayaTitulo') }}</h2>
          <p class="body-lg mt-3 max-w-[48ch]" style="color: #c9c3e6">{{ idioma.t('mayaTexto') }}</p>
        </div>

        <div class="relative z-10 mx-auto mt-14 grid max-w-4xl gap-5 sm:grid-cols-3">
          <div appRevelar class="mt-hover-elevar rounded-lg p-5 text-center" style="background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.08)">
            <ng-icon name="lucideMessageCircle" size="22" class="text-lime" />
            <p class="title-sm mt-3 text-white">{{ idioma.t('mayaItem1Titulo') }}</p>
            <p class="body-sm mt-1" style="color: #a79fc9">{{ idioma.t('mayaItem1Texto') }}</p>
          </div>
          <div appRevelar class="mt-atraso-1 mt-hover-elevar rounded-lg p-5 text-center" style="background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.08)">
            <ng-icon name="lucideSparkles" size="22" class="text-lime" />
            <p class="title-sm mt-3 text-white">{{ idioma.t('mayaItem2Titulo') }}</p>
            <p class="body-sm mt-1" style="color: #a79fc9">{{ idioma.t('mayaItem2Texto') }}</p>
          </div>
          <div appRevelar class="mt-atraso-2 mt-hover-elevar rounded-lg p-5 text-center" style="background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.08)">
            <ng-icon name="lucideGlobe" size="22" class="text-lime" />
            <p class="title-sm mt-3 text-white">{{ idioma.t('mayaItem3Titulo') }}</p>
            <p class="body-sm mt-1" style="color: #a79fc9">{{ idioma.t('mayaItem3Texto') }}</p>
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
export class EntrarPage {
  private readonly auth = inject(AuthService);
  private readonly cd = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly idioma = inject(IdiomaService);
  email = '';
  senha = '';
  mostrarSenha = false;
  erro = '';
  enviando = false;

  constructor() {
    const codigo = this.route.snapshot.queryParamMap.get('codigo');
    if (codigo) void this.assumir(codigo);
  }

  formValido(): boolean {
    return this.email.trim().length > 0 && this.senha.length > 0;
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
