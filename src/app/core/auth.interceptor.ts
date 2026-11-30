import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { rotaPublica, urlApi } from '../dominio/painel';
import { AuthService } from './auth.service';
import { SessaoService } from './sessao.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const sessao = inject(SessaoService);
  const auth = inject(AuthService);
  const token = sessao.ler()?.accessToken;
  const autenticada = Boolean(token) && req.url.startsWith(urlApi('')) && !rotaPublica(req.url);
  const enviada = autenticada ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(enviada).pipe(
    catchError((erro: unknown) => {
      const status = erro instanceof HttpErrorResponse ? erro.status : 0;
      if (status !== 401 || !autenticada || req.headers.has('X-Retentativa')) return throwError(() => erro);
      return from(auth.renovar()).pipe(
        switchMap((ok) => {
          const novo = sessao.ler()?.accessToken;
          if (!ok || !novo) return throwError(() => erro);
          return next(req.clone({ setHeaders: { Authorization: `Bearer ${novo}`, 'X-Retentativa': '1' } }));
        }),
      );
    }),
  );
};
