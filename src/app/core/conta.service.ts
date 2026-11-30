import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CarteiraApi, PerfilApi, ResumoPainel, VisitasApi, montarResumo, urlApi } from '../dominio/painel';
import { Locale } from '../dominio/textos';
import { IdiomaService } from './sessao.service';

export interface PlanoAtual {
  id?: string;
  code: string;
  name: string;
  status: string;
  source: string;
  renewsAt: string | null;
  cancelAtPeriodEnd: boolean;
  amount: string | null;
  currency: string | null;
  billingPeriod: string | null;
  card: { brand: string | null; last4: string | null } | null;
  checkout: Checkout | null;
}

export interface Checkout {
  method?: string | null;
  invoiceUrl: string | null;
  bankSlipUrl: string | null;
  pixPayload: string | null;
  pixImage: string | null;
  cardBrand: string | null;
  cardLast4: string | null;
}

export interface PlanoOferta {
  id: string;
  code: string;
  name: string;
  description: string | null;
  priceId: string;
  currency: string;
  amount: string;
  billingPeriod: string;
  features: { key: string; value: string }[];
}

export interface MetodoPagamento {
  method: 'credit_card' | 'boleto' | 'pix';
  isEnabled: boolean;
}

export interface Fatura {
  id: string;
  amount: string;
  currency: string;
  status: string;
  paidAt: string | null;
  code: string;
  name?: string;
  method: string | null;
  invoiceUrl: string | null;
  bankSlipUrl: string | null;
  pixPayload: string | null;
  pixImage?: string | null;
  cardBrand: string | null;
  cardLast4: string | null;
  createdAt?: string;
  checkout?: Checkout | null;
  aoVivo?: Checkout | null;
}

export interface PedidoAssinatura {
  planPriceId: string;
  method: 'credit_card' | 'boleto' | 'pix';
  cpfCnpj?: string;
  phone?: string;
  postalCode?: string;
  addressNumber?: string;
  card?: { holderName: string; number: string; expiryMonth: string; expiryYear: string; ccv: string };
}

@Injectable({ providedIn: 'root' })
export class ContaService {
  private readonly http = inject(HttpClient);
  private readonly idioma = inject(IdiomaService);

  async resumo(): Promise<ResumoPainel> {
    const [perfil, visitas, carteira, preferencia] = await Promise.all([
      firstValueFrom(this.http.get<PerfilApi>(urlApi('/me/profile'), { params: { idioma: this.idioma.locale() } })),
      firstValueFrom(this.http.get<VisitasApi>(urlApi('/me/visits'), { params: { idioma: this.idioma.locale() } })),
      firstValueFrom(this.http.get<CarteiraApi>(urlApi('/trips'))),
      firstValueFrom(this.http.get<{ idioma: Locale }>(urlApi('/me/preferences'))),
    ]);
    this.idioma.definir(preferencia.idioma);
    return montarResumo(perfil, visitas, carteira);
  }

  async avatar(): Promise<string | null> {
    try {
      const blob = await firstValueFrom(this.http.get(urlApi('/me/profile/avatar'), { responseType: 'blob' }));
      if (typeof URL.createObjectURL !== 'function') return null;
      return URL.createObjectURL(blob);
    } catch {
      return null;
    }
  }
}

@Injectable({ providedIn: 'root' })
export class AssinaturaService {
  private readonly http = inject(HttpClient);
  private readonly idioma = inject(IdiomaService);

  atual(): Promise<PlanoAtual> {
    return firstValueFrom(this.http.get<PlanoAtual>(urlApi('/billing')));
  }

  planos(): Promise<PlanoOferta[]> {
    return firstValueFrom(this.http.get<PlanoOferta[]>(urlApi('/billing/plans'), { params: { idioma: this.idioma.locale() } }));
  }

  metodos(): Promise<MetodoPagamento[]> {
    return firstValueFrom(this.http.get<MetodoPagamento[]>(urlApi('/billing/methods')));
  }

  faturas(): Promise<Fatura[]> {
    return firstValueFrom(this.http.get<Fatura[]>(urlApi('/billing/invoices')));
  }

  fatura(id: string): Promise<Fatura> {
    return firstValueFrom(this.http.get<Fatura>(urlApi(`/billing/invoices/${id}`)));
  }

  assinar(pedido: PedidoAssinatura): Promise<PlanoAtual> {
    return firstValueFrom(this.http.post<PlanoAtual>(urlApi('/billing/subscriptions'), pedido));
  }

  trocar(id: string, planPriceId: string): Promise<PlanoAtual> {
    return firstValueFrom(this.http.post<PlanoAtual>(urlApi(`/billing/subscriptions/${id}/plan`), { planPriceId }));
  }

  cancelar(id: string): Promise<PlanoAtual> {
    return firstValueFrom(this.http.post<PlanoAtual>(urlApi(`/billing/subscriptions/${id}/cancel`), {}));
  }

  meio(id: string, method: PedidoAssinatura['method']): Promise<PlanoAtual> {
    return firstValueFrom(this.http.post<PlanoAtual>(urlApi(`/billing/subscriptions/${id}/method`), { method }));
  }

  cartao(id: string, pedido: Omit<PedidoAssinatura, 'planPriceId' | 'method'>): Promise<PlanoAtual> {
    return firstValueFrom(this.http.post<PlanoAtual>(urlApi(`/billing/subscriptions/${id}/card`), pedido));
  }

  cupom(code: string): Promise<PlanoAtual> {
    return firstValueFrom(this.http.post<PlanoAtual>(urlApi('/billing/coupons'), { code }));
  }
}

export function meiosLigados(metodos: MetodoPagamento[]): PedidoAssinatura['method'][] {
  return (['credit_card', 'pix', 'boleto'] as const).filter((meio) => metodos.some((item) => item.method === meio && item.isEnabled));
}
