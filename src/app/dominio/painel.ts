export interface SessaoGravada {
  accessToken: string;
  refreshToken: string;
  expiraEmSegundos: number;
}

const CHAVE = 'mayahtrip.web.sessao';

export function lerSessao(storage: Storage): SessaoGravada | null {
  const bruto = storage.getItem(CHAVE);
  if (!bruto) return null;
  try {
    const lido = JSON.parse(bruto) as Partial<SessaoGravada>;
    if (!lido.accessToken || !lido.refreshToken) return null;
    return { accessToken: lido.accessToken, refreshToken: lido.refreshToken, expiraEmSegundos: lido.expiraEmSegundos ?? 0 };
  } catch {
    return null;
  }
}

export function gravarSessao(storage: Storage, sessao: SessaoGravada): void {
  storage.setItem(CHAVE, JSON.stringify(sessao));
}

export function limparSessao(storage: Storage): void {
  storage.removeItem(CHAVE);
}

export interface PaisDoMapa {
  a2: string;
  n: string;
  d: string;
}

export interface Mundo {
  w: number;
  h: number;
  c: { a2: string; n: string; d: string }[];
}

export function caminhosDoMapa(mundo: Mundo | null, visitados: string[]): PaisDoMapa[] {
  if (!mundo) return [];
  const ativos = new Set(visitados.map((iso) => iso.toLowerCase()));
  return mundo.c
    .filter((pais) => ativos.has(pais.a2.toLowerCase()))
    .map((pais) => ({ a2: pais.a2, n: pais.n, d: pais.d }));
}

export function tracosDoMapa(mundo: Mundo | null): PaisDoMapa[] {
  if (!mundo) return [];
  return mundo.c.map((pais) => ({ a2: pais.a2, n: pais.n, d: pais.d }));
}

export interface PerfilApi {
  nome: string;
  usuario: string;
  cidade: string | null;
  temAvatar: boolean;
}

export interface VisitasApi {
  paises: { nome: string; iso2: string | null }[];
  cidades: { nome: string }[];
  paisesVisitados: number;
  percentualMundo: number;
}

export interface ViagemDaCarteira {
  title: string;
  status: 'draft' | 'upcoming' | 'happening' | 'finished';
  daysUntil: number | null;
  dayCount: number;
}

export interface CarteiraApi {
  counts: { all: number; upcoming: number; drafts: number };
  trips: ViagemDaCarteira[];
}

export interface ProximaViagem {
  titulo: string;
  diasAte: number | null;
}

export interface PontoDeStatus {
  status: ViagemDaCarteira['status'];
  total: number;
}

export interface ResumoPainel {
  nome: string;
  usuario: string;
  cidade: string | null;
  temAvatar: boolean;
  viagens: number;
  paises: number;
  cidades: number;
  percentual: number;
  lugares: string[];
  visitados: string[];
  proximasViagens: number;
  rascunhos: number;
  diasViajados: number;
  proximaViagem: ProximaViagem | null;
  porStatus: PontoDeStatus[];
}

const ORDEM_STATUS: ViagemDaCarteira['status'][] = ['draft', 'upcoming', 'happening', 'finished'];

export function montarResumo(perfil: PerfilApi, visitas: VisitasApi, carteira: CarteiraApi): ResumoPainel {
  const lugares = [...visitas.paises.map((pais) => pais.nome), ...visitas.cidades.map((cidade) => cidade.nome)].filter((nome) => nome.trim().length > 0).slice(0, 8);
  const viagens = carteira.trips ?? [];
  const diasViajados = viagens.reduce((soma, viagem) => soma + (viagem.dayCount || 0), 0);
  const proximas = viagens.filter((viagem) => viagem.status === 'upcoming').sort((a, b) => (a.daysUntil ?? Infinity) - (b.daysUntil ?? Infinity));
  const porStatus = ORDEM_STATUS.map((status) => ({ status, total: viagens.filter((viagem) => viagem.status === status).length })).filter((ponto) => ponto.total > 0);
  return {
    nome: perfil.nome,
    usuario: perfil.usuario,
    cidade: perfil.cidade,
    temAvatar: perfil.temAvatar,
    viagens: carteira.counts.all,
    paises: visitas.paisesVisitados,
    cidades: visitas.cidades.length,
    percentual: visitas.percentualMundo,
    lugares,
    visitados: visitas.paises.map((pais) => pais.iso2).filter((iso): iso is string => Boolean(iso)),
    proximasViagens: carteira.counts.upcoming ?? 0,
    rascunhos: carteira.counts.drafts ?? 0,
    diasViajados,
    proximaViagem: proximas[0] ? { titulo: proximas[0].title, diasAte: proximas[0].daysUntil } : null,
    porStatus,
  };
}

export function urlApi(caminho: string): string {
  const global = globalThis as { __MAYAHTRIP_API_BASE__?: string; window?: { __MAYAHTRIP_API_BASE__?: string } };
  const base = global.window?.__MAYAHTRIP_API_BASE__ || global.__MAYAHTRIP_API_BASE__ || 'http://127.0.0.1:3000';
  return `${base.replace(/\/$/, '')}/v1${caminho}`;
}

export function rotaPublica(url: string): boolean {
  return ['/auth/sign-in', '/auth/refresh', '/auth/forgot-password', '/auth/handoff/exchange'].some((trecho) => url.includes(trecho));
}
