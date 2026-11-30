import { chavesDe, localeDe, traduzir } from './textos';

describe('textos', () => {
  it('reconhece os três idiomas e cai no português', () => {
    expect(localeDe('en-US')).toBe('en');
    expect(localeDe('es')).toBe('es');
    expect(localeDe('pt-BR')).toBe('pt-BR');
    expect(localeDe(null)).toBe('pt-BR');
    expect(localeDe('fr')).toBe('pt-BR');
  });

  it('traduz, usa o fallback e devolve a chave desconhecida', () => {
    expect(traduzir('en', 'entrar')).toBe('Sign in');
    expect(traduzir('es', 'entrar')).toBe('Entrar');
    expect(traduzir('pt-BR', 'nao.existe')).toBe('nao.existe');
  });

  it('mantém as mesmas chaves nos três idiomas', () => {
    const base = chavesDe('pt-BR').sort();
    expect(chavesDe('en').sort()).toEqual(base);
    expect(chavesDe('es').sort()).toEqual(base);
    for (const chave of base) {
      expect(traduzir('en', chave).length).toBeGreaterThan(0);
      expect(traduzir('es', chave).length).toBeGreaterThan(0);
    }
  });
});
