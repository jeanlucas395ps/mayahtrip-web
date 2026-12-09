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
import { SuportePage } from './pages/suporte.page';
import { TermosPage } from './pages/termos.page';

export const routes: Routes = [
  { path: 'entrar', component: EntrarPage, title: 'tituloEntrar' },
  { path: 'senha', component: SenhaPage, title: 'tituloSenha' },
  { path: 'support', component: SuportePage, title: 'tituloSuporte' },
  { path: 'suporte', redirectTo: 'support' },
  { path: 'termos', component: TermosPage, title: 'tituloTermos' },
  { path: 'privacidade', component: TermosPage, title: 'tituloPrivacidade' },
  { path: 'excluir-conta', component: SuportePage, title: 'tituloExcluirConta' },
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
