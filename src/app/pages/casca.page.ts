import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { IdiomaService } from '../core/sessao.service';
import { Locale } from '../dominio/textos';

/**
 * Barra lateral fixa (console), estilo shadcn/spartan — item ativo em fundo
 * `brand` sólido, colapsa pra só ícone em telas estreitas. Ícones traçados na
 * mão (linha 2px, 24×24); o pacote de ícones do design system (67 do app +
 * Hugeicons) fica pra quando o app embarcar um conjunto SVG completo.
 */
@Component({
  selector: 'app-casca',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="grid min-h-screen grid-cols-[240px_1fr] max-lg:grid-cols-[76px_1fr]">
      <aside class="sticky top-0 flex h-screen flex-col border-r border-line bg-surface p-3 pt-6">
        <a routerLink="/" class="mb-8 flex items-center px-2 max-lg:justify-center">
          <svg class="hidden size-6 shrink-0 max-lg:block" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="var(--brand)" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="var(--lime)"/></svg>
          <img src="/brand/mayahtrip-logo-oficial.svg" alt="mayahtrip" class="h-7 w-auto max-lg:hidden dark:hidden" />
          <img src="/brand/mayahtrip-logo-oficial-reverso.svg" alt="mayahtrip" class="hidden h-7 w-auto max-lg:hidden dark:block" />
        </a>
        <nav class="mt-subir flex flex-1 flex-col gap-1">
          <a
            routerLink="/"
            [routerLinkActiveOptions]="{ exact: true }"
            routerLinkActive="bg-primary! text-primary-foreground! hover:bg-primary! hover:text-primary-foreground!"
            class="relative flex h-11 items-center gap-2.5 rounded-sm px-3 font-sans font-semibold text-ink-muted transition-colors duration-150 hover:bg-brand-tint hover:text-ink max-lg:justify-center"
          >
            <svg class="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11.5 12 4l8 7.5" /><path d="M6 10v9a1 1 0 0 0 1 1h3v-6h4v6h3a1 1 0 0 0 1-1v-9" /></svg>
            <span class="max-lg:hidden">{{ idioma.t('inicio') }}</span>
          </a>
          <a
            routerLink="/plano"
            routerLinkActive="bg-primary! text-primary-foreground! hover:bg-primary! hover:text-primary-foreground!"
            class="relative flex h-11 items-center gap-2.5 rounded-sm px-3 font-sans font-semibold text-ink-muted transition-colors duration-150 hover:bg-brand-tint hover:text-ink max-lg:justify-center"
          >
            <svg class="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5 14.4 9l6 .7-4.4 4 1.2 5.8L12 16.6l-5.2 2.9L8 13.7 3.6 9.7l6-.7Z" /></svg>
            <span class="max-lg:hidden">{{ idioma.t('plano') }}</span>
          </a>
          <a
            routerLink="/faturas"
            routerLinkActive="bg-primary! text-primary-foreground! hover:bg-primary! hover:text-primary-foreground!"
            class="relative flex h-11 items-center gap-2.5 rounded-sm px-3 font-sans font-semibold text-ink-muted transition-colors duration-150 hover:bg-brand-tint hover:text-ink max-lg:justify-center"
          >
            <svg class="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21Z" /><path d="M9.5 8h5M9.5 11.5h5M9.5 15h3" /></svg>
            <span class="max-lg:hidden">{{ idioma.t('faturas') }}</span>
          </a>
        </nav>
        <div class="flex flex-col gap-1 border-t border-line pt-4">
          <div class="flex gap-1 px-2 max-lg:hidden">
            @for (item of idiomas; track item) {
              <button
                type="button"
                class="h-8 rounded-pill px-2.5 text-xs font-bold text-ink-muted"
                [class.bg-brand-tint]="idioma.locale() === item"
                [class.text-brand-text]="idioma.locale() === item"
                (click)="definir(item)"
              >
                {{ item }}
              </button>
            }
          </div>
          <button
            type="button"
            class="flex h-11 items-center gap-2.5 rounded-sm px-3 font-sans font-semibold text-ink-muted hover:bg-danger-tint hover:text-danger max-lg:justify-center"
            (click)="sair()"
          >
            <svg class="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></svg>
            <span class="max-lg:hidden">{{ idioma.t('sair') }}</span>
          </button>
        </div>
      </aside>
      <main class="mx-auto my-8 w-full max-w-3xl px-5">
        <router-outlet />
      </main>
    </div>
  `,
})
export class CascaPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly idioma = inject(IdiomaService);
  readonly idiomas: Locale[] = ['pt-BR', 'en', 'es'];

  definir(locale: Locale): void {
    this.idioma.definir(locale);
  }

  async sair(): Promise<void> {
    await this.auth.sair();
    await this.router.navigateByUrl('/entrar');
  }
}
