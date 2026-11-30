import { Locale } from './textos';

export function formatarValor(amount: string | number | null | undefined, currency: string | null | undefined, locale: Locale): string {
  if (amount === null || amount === undefined || amount === '') return '';
  const numero = typeof amount === 'number' ? amount : Number(amount);
  if (Number.isNaN(numero)) return '';
  return new Intl.NumberFormat(locale, { style: 'currency', currency: currency || 'BRL' }).format(numero);
}

export function formatarData(iso: string | null | undefined, locale: Locale): string {
  if (!iso) return '';
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '';
  return new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' }).format(data);
}

export function rotuloCiclo(periodo: string | null | undefined): 'mensal' | 'anual' | '' {
  if (periodo === 'yearly') return 'anual';
  if (periodo === 'monthly') return 'mensal';
  return '';
}

export function chaveOrigem(source: string | null | undefined): 'origemFree' | 'origemPago' | 'origemPromo' | 'origemCupom' {
  if (source === 'paid') return 'origemPago';
  if (source === 'promo') return 'origemPromo';
  if (source === 'coupon') return 'origemCupom';
  return 'origemFree';
}

export function acaoDoPlano(source: string, cancelAtPeriodEnd: boolean): 'assinar' | 'trocar' | 'aguardar' {
  if (source === 'paid' && cancelAtPeriodEnd) return 'aguardar';
  if (source === 'paid') return 'trocar';
  return 'assinar';
}

export function chaveStatus(status: string | null | undefined): 'statusPago' | 'statusPendente' | 'statusFalho' | 'statusEstornado' {
  if (status === 'paid' || status === 'active' || status === 'RECEIVED' || status === 'CONFIRMED') return 'statusPago';
  if (status === 'refunded') return 'statusEstornado';
  if (status === 'failed' || status === 'cancelled' || status === 'expired') return 'statusFalho';
  return 'statusPendente';
}

export function tomDoStatus(status: string | null | undefined): 'ok' | 'espera' | 'erro' {
  const chave = chaveStatus(status);
  if (chave === 'statusPago') return 'ok';
  if (chave === 'statusFalho' || chave === 'statusEstornado') return 'erro';
  return 'espera';
}

export function textoFeature(feature: { key: string; value: string | null }): string {
  const valor = feature.value?.trim() ?? '';
  if (!valor || valor === 'true') return feature.key;
  return valor;
}

export function fontePix(imagem: string | null | undefined): string | null {
  if (!imagem) return null;
  if (imagem.startsWith('data:')) return imagem;
  return `data:image/png;base64,${imagem}`;
}

export type PassoSenha = 'email' | 'codigo' | 'senha' | 'feito';

export function proximoPasso(atual: PassoSenha): PassoSenha {
  if (atual === 'email') return 'codigo';
  if (atual === 'codigo') return 'senha';
  return 'feito';
}

export function percentual(valor: number): number {
  if (!Number.isFinite(valor)) return 0;
  return Math.round(valor);
}

export function inicial(nome: string | null | undefined): string {
  const letra = (nome ?? '').trim().charAt(0);
  return letra ? letra.toLocaleUpperCase() : '?';
}

export function mensagemHttp(erro: unknown, fallback: string): string {
  if (erro && typeof erro === 'object' && 'error' in erro) {
    const corpo = (erro as { error?: unknown }).error;
    if (corpo && typeof corpo === 'object' && 'message' in corpo && typeof (corpo as { message: unknown }).message === 'string') {
      return (corpo as { message: string }).message;
    }
    if (typeof corpo === 'string' && corpo.trim()) return corpo;
  }
  return fallback;
}
