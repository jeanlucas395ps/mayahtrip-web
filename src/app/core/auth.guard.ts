import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { SessaoService } from './sessao.service';

export const authGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const codigo = route.queryParamMap.get('codigo');
  const router = inject(Router);
  if (codigo) return router.createUrlTree(['/entrar'], { queryParams: { codigo } });
  return inject(SessaoService).tem() ? true : router.createUrlTree(['/entrar']);
};
