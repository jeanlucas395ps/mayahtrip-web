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
  { path: 'entrar', component: EntrarPage, title: 'tituloEntrar' },
  { path: 'senha', component: SenhaPage, title: 'tituloSenha' },
  {
    path: '',
    component: CascaPage,
    canActivate: [authGuard],
    children: [
      { path: '', component: InicioPage, title: 'tituloInicio' },
      { path: 'plano', component: PlanoPage, title: 'tituloPlano' },
      { path: 'pagamento', component: PagamentoPage, title: 'tituloPagamento' },
      { path: 'faturas', component: FaturasPage, title: 'tituloFaturas' },
      { path: 'faturas/:id', component: FaturaPage, title: 'tituloFatura' },
    ],
  },
  { path: '**', redirectTo: '' },
];
