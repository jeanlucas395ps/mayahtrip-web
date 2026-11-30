import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { CascaPage } from './pages/casca.page';
import { EntrarPage } from './pages/entrar.page';
import { FaturaPage } from './pages/fatura.page';
import { FaturasPage } from './pages/faturas.page';
import { InicioPage } from './pages/inicio.page';
import { PagamentoPage } from './pages/pagamento.page';
import { PlanoPage } from './pages/plano.page';
import { SenhaPage } from './pages/senha.page';

export const routes: Routes = [
  { path: 'entrar', component: EntrarPage },
  { path: 'senha', component: SenhaPage },
  {
    path: '',
    component: CascaPage,
    canActivate: [authGuard],
    children: [
      { path: '', component: InicioPage },
      { path: 'plano', component: PlanoPage },
      { path: 'pagamento', component: PagamentoPage },
      { path: 'faturas', component: FaturasPage },
      { path: 'faturas/:id', component: FaturaPage },
    ],
  },
  { path: '**', redirectTo: '' },
];
