import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { App } from './app/app';
import { routes } from './app/app.routes';
import { authInterceptor } from './app/core/auth.interceptor';
import { provideMetadados } from './app/core/metadados';

// DESIGN.md §Dark Mode: "Automático, segue o sistema" — o spartan/shadcn usa a
// classe `.dark` (variant `&:is(.dark *)`), então sincronizamos essa classe
// com `prefers-color-scheme` em vez de exigir uma troca manual.
const consultaEscura = matchMedia('(prefers-color-scheme: dark)');
const sincronizarTema = (): void => void document.documentElement.classList.toggle('dark', consultaEscura.matches);
sincronizarTema();
consultaEscura.addEventListener('change', sincronizarTema);

bootstrapApplication(App, {
  providers: [provideZonelessChangeDetection(), provideHttpClient(withInterceptors([authInterceptor])), provideRouter(routes), provideMetadados()],
}).catch((erro: unknown) => {
  console.error(erro);
});
