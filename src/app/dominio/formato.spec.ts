import { acaoDoPlano, chaveOrigem, chaveStatus, formatarData, formatarValor, fontePix, inicial, mensagemHttp, percentual, proximoPasso, rotuloCiclo, textoFeature, tomDoStatus } from './formato';

describe('formato', () => {
  it('formata dinheiro e data, e recusa valor inválido', () => {
    expect(formatarValor(null, 'BRL', 'pt-BR')).toBe('');
    expect(formatarValor('', 'BRL', 'pt-BR')).toBe('');
    expect(formatarValor('abc', 'BRL', 'pt-BR')).toBe('');
    expect(formatarValor('10.5', null, 'pt-BR')).toContain('10,50');
    expect(formatarValor(10, 'USD', 'en')).toContain('10');
    expect(formatarData(null, 'pt-BR')).toBe('');
    expect(formatarData('nao-data', 'pt-BR')).toBe('');
    expect(formatarData('2026-03-01T00:00:00.000Z', 'en').length).toBeGreaterThan(4);
  });

  it('nomeia ciclo, origem, ação e status', () => {
    expect(rotuloCiclo('yearly')).toBe('anual');
    expect(rotuloCiclo('monthly')).toBe('mensal');
    expect(rotuloCiclo('free')).toBe('');
    expect(rotuloCiclo(undefined)).toBe('');
    expect(chaveOrigem('paid')).toBe('origemPago');
    expect(chaveOrigem('promo')).toBe('origemPromo');
    expect(chaveOrigem('coupon')).toBe('origemCupom');
    expect(chaveOrigem('free')).toBe('origemFree');
    expect(acaoDoPlano('paid', false)).toBe('trocar');
    expect(acaoDoPlano('paid', true)).toBe('aguardar');
    expect(acaoDoPlano('free', false)).toBe('assinar');
    expect(chaveStatus('paid')).toBe('statusPago');
    expect(chaveStatus('active')).toBe('statusPago');
    expect(chaveStatus('refunded')).toBe('statusEstornado');
    expect(chaveStatus('failed')).toBe('statusFalho');
    expect(chaveStatus('expired')).toBe('statusFalho');
    expect(chaveStatus('pending')).toBe('statusPendente');
    expect(chaveStatus(null)).toBe('statusPendente');
    expect(tomDoStatus('paid')).toBe('ok');
    expect(tomDoStatus('refunded')).toBe('erro');
    expect(tomDoStatus('failed')).toBe('erro');
    expect(tomDoStatus('pending')).toBe('espera');
  });

  it('escolhe o texto da feature, a imagem do Pix e a mensagem de erro', () => {
    expect(textoFeature({ key: 'Maya', value: 'true' })).toBe('Maya');
    expect(textoFeature({ key: 'Maya', value: '  ' })).toBe('Maya');
    expect(textoFeature({ key: 'Maya', value: null })).toBe('Maya');
    expect(textoFeature({ key: 'Maya', value: 'Ilimitada' })).toBe('Ilimitada');
    expect(fontePix(null)).toBeNull();
    expect(fontePix('')).toBeNull();
    expect(fontePix('abcd')).toBe('data:image/png;base64,abcd');
    expect(fontePix('data:image/png;base64,abcd')).toBe('data:image/png;base64,abcd');
    expect(proximoPasso('email')).toBe('codigo');
    expect(proximoPasso('codigo')).toBe('senha');
    expect(proximoPasso('senha')).toBe('feito');
    expect(proximoPasso('feito')).toBe('feito');
    expect(mensagemHttp({ error: { message: 'Cupom inválido.' } }, 'falha')).toBe('Cupom inválido.');
    expect(mensagemHttp({ error: 'texto' }, 'falha')).toBe('texto');
    expect(mensagemHttp({ error: '   ' }, 'falha')).toBe('falha');
    expect(mensagemHttp({ error: { message: 1 } }, 'falha')).toBe('falha');
    expect(mensagemHttp(null, 'falha')).toBe('falha');
    expect(mensagemHttp({}, 'falha')).toBe('falha');
    expect(percentual(1.2)).toBe(1);
    expect(percentual(Number.NaN)).toBe(0);
    expect(inicial(' ana')).toBe('A');
    expect(inicial('')).toBe('?');
    expect(inicial(null)).toBe('?');
  });
});
