import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';
import { mensagemHttp } from '../dominio/formato';
import { SessaoGravada, urlApi } from '../dominio/painel';
import { IdiomaService, SessaoService } from './sessao.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly cru = new HttpClient(inject(HttpBackend));
  private readonly sessao = inject(SessaoService);
  private readonly idioma = inject(IdiomaService);

  entrar(email: string, senha: string): Promise<string | null> {
    return this.guardar(this.http.post<SessaoGravada>(urlApi('/auth/sign-in'), { email, senha, manterConectado: true }));
  }

  assumir(codigo: string): Promise<string | null> {
    return this.guardar(this.http.post<SessaoGravada>(urlApi('/auth/handoff/exchange'), { codigo }));
  }

  async renovar(): Promise<boolean> {
    const atual = this.sessao.ler();
    if (!atual) return false;
    try {
      const tokens = await firstValueFrom(this.cru.post<SessaoGravada>(urlApi('/auth/refresh'), { refreshToken: atual.refreshToken }));
      this.sessao.gravar(tokens);
      return true;
    } catch {
      this.sessao.limpar();
      return false;
    }
  }

  async sair(): Promise<void> {
    const atual = this.sessao.ler();
    if (atual) {
      try {
        await firstValueFrom(this.http.post(urlApi('/auth/logout'), { refreshToken: atual.refreshToken }));
      } catch {
        // A sessão deste site encerra mesmo quando a API não confirma.
      }
    }
    this.sessao.limpar();
  }

  pedirCodigo(email: string): Promise<string | null> {
    return this.mensagem(this.http.post(urlApi('/auth/forgot-password'), { email, idioma: this.idioma.locale() }));
  }

  confirmarCodigo(email: string, codigo: string): Promise<string | null> {
    return this.mensagem(this.http.post(urlApi('/auth/forgot-password/confirm'), { email, codigo, idioma: this.idioma.locale() }));
  }

  redefinir(email: string, codigo: string, senha: string): Promise<string | null> {
    return this.mensagem(this.http.post(urlApi('/auth/reset-password'), { email, codigo, senha, idioma: this.idioma.locale() }));
  }

  private async guardar(pedido: Observable<SessaoGravada>): Promise<string | null> {
    try {
      this.sessao.gravar(await firstValueFrom(pedido));
      return null;
    } catch (erro) {
      return mensagemHttp(erro, this.idioma.t('erroEntrar'));
    }
  }

  private async mensagem(pedido: Observable<unknown>): Promise<string | null> {
    try {
      await firstValueFrom(pedido);
      return null;
    } catch (erro) {
      return mensagemHttp(erro, this.idioma.t('semDados'));
    }
  }
}
