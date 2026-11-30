import { TestBed } from '@angular/core/testing';
import { ARMAZENAMENTO, IdiomaService, SessaoService } from './sessao.service';

function memoria(): Storage {
  const dados = new Map<string, string>();
  return {
    get length() {
      return dados.size;
    },
    clear: () => dados.clear(),
    getItem: (chave) => dados.get(chave) ?? null,
    key: (indice) => [...dados.keys()][indice] ?? null,
    removeItem: (chave) => dados.delete(chave),
    setItem: (chave, valor) => dados.set(chave, valor),
  };
}

describe('SessaoService e IdiomaService', () => {
  let storage: Storage;

  beforeEach(() => {
    storage = memoria();
    TestBed.configureTestingModule({ providers: [{ provide: ARMAZENAMENTO, useValue: storage }] });
  });

  it('guarda e esquece o token', () => {
    const sessao = TestBed.inject(SessaoService);
    expect(sessao.tem()).toBe(false);
    sessao.gravar({ accessToken: 'a', refreshToken: 'r', expiraEmSegundos: 9 });
    expect(sessao.ler()?.accessToken).toBe('a');
    expect(sessao.tem()).toBe(true);
    sessao.limpar();
    expect(sessao.tem()).toBe(false);
  });

  it('usa o armazenamento do navegador quando ninguém substitui', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const idioma = TestBed.inject(IdiomaService);
    idioma.definir('en');
    expect(idioma.t('sair')).toBe('Sign out');
    localStorage.removeItem('mayahtrip.web.idioma');
  });

  it('traduz no idioma escolhido e lembra a escolha', () => {
    storage.setItem('mayahtrip.web.idioma', 'en');
    const idioma = TestBed.inject(IdiomaService);
    expect(idioma.t('entrar')).toBe('Sign in');
    idioma.definir('es');
    expect(idioma.t('entrar')).toBe('Entrar');
    expect(storage.getItem('mayahtrip.web.idioma')).toBe('es');
    expect(idioma.t('chave.nova')).toBe('chave.nova');
  });
});
