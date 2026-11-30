import { caminhosDoMapa, gravarSessao, lerSessao, limparSessao, montarResumo, rotaPublica, tracosDoMapa, urlApi } from './painel';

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

describe('sessão e mapa', () => {
  it('grava, lê e descarta a sessão', () => {
    const storage = memoria();
    expect(lerSessao(storage)).toBeNull();
    storage.setItem('mayahtrip.web.sessao', '{');
    expect(lerSessao(storage)).toBeNull();
    storage.setItem('mayahtrip.web.sessao', '{"accessToken":""}');
    expect(lerSessao(storage)).toBeNull();
    gravarSessao(storage, { accessToken: 'a', refreshToken: 'r', expiraEmSegundos: 10 });
    expect(lerSessao(storage)).toEqual({ accessToken: 'a', refreshToken: 'r', expiraEmSegundos: 10 });
    storage.setItem('mayahtrip.web.sessao', '{"accessToken":"a","refreshToken":"r"}');
    expect(lerSessao(storage)?.expiraEmSegundos).toBe(0);
    limparSessao(storage);
    expect(lerSessao(storage)).toBeNull();
  });

  it('monta o resumo e os caminhos visitados', () => {
    const resumo = montarResumo(
      { nome: 'Ana', usuario: 'ana', cidade: 'SP', temAvatar: true },
      {
        paisesVisitados: 2,
        percentualMundo: 1,
        paises: [
          { nome: 'Brasil', iso2: 'BR' },
          { nome: ' ', iso2: null },
        ],
        cidades: [{ nome: 'Lisboa' }, { nome: ' ' }],
      },
      {
        counts: { all: 3, upcoming: 1, drafts: 1 },
        trips: [
          { title: 'Lisboa', status: 'upcoming', daysUntil: 5, dayCount: 7 },
          { title: 'Rascunho', status: 'draft', daysUntil: null, dayCount: 0 },
          { title: 'Paris', status: 'finished', daysUntil: null, dayCount: 10 },
        ],
      },
    );
    expect(resumo).toMatchObject({
      nome: 'Ana',
      viagens: 3,
      paises: 2,
      cidades: 2,
      percentual: 1,
      lugares: ['Brasil', 'Lisboa'],
      visitados: ['BR'],
      proximasViagens: 1,
      rascunhos: 1,
      diasViajados: 17,
      proximaViagem: { titulo: 'Lisboa', diasAte: 5 },
      porStatus: [
        { status: 'draft', total: 1 },
        { status: 'upcoming', total: 1 },
        { status: 'finished', total: 1 },
      ],
    });
    const mundo = { w: 10, h: 5, c: [{ a2: 'br', n: 'Brasil', d: 'M0,0' }, { a2: 'pt', n: 'Portugal', d: 'M1,1' }] };
    expect(caminhosDoMapa(mundo, ['BR'])).toEqual([{ a2: 'br', n: 'Brasil', d: 'M0,0' }]);
    expect(caminhosDoMapa(null, ['BR'])).toEqual([]);
    expect(tracosDoMapa(mundo)).toHaveLength(2);
    expect(tracosDoMapa(null)).toEqual([]);
  });

  it('resolve a URL da API e as rotas públicas', () => {
    expect(urlApi('/me/profile')).toBe('http://127.0.0.1:3000/v1/me/profile');
    const anterior = window.__MAYAHTRIP_API_BASE__;
    window.__MAYAHTRIP_API_BASE__ = 'https://api-v2.mayahtrip.com/';
    expect(urlApi('/billing')).toBe('https://api-v2.mayahtrip.com/v1/billing');
    window.__MAYAHTRIP_API_BASE__ = anterior;
    expect(rotaPublica('http://127.0.0.1:3000/v1/auth/sign-in')).toBe(true);
    expect(rotaPublica('http://127.0.0.1:3000/v1/auth/refresh')).toBe(true);
    expect(rotaPublica('http://127.0.0.1:3000/v1/auth/forgot-password')).toBe(true);
    expect(rotaPublica('http://127.0.0.1:3000/v1/auth/handoff/exchange')).toBe(true);
    expect(rotaPublica('http://127.0.0.1:3000/v1/billing')).toBe(false);
  });
});

declare global {
  interface Window {
    __MAYAHTRIP_API_BASE__?: string;
  }
}
