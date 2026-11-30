import { HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { ActivatedRouteSnapshot, Router, UrlTree, convertToParamMap, provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { authGuard } from './auth.guard';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';
import { ARMAZENAMENTO, SessaoService } from './sessao.service';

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

describe('authGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ARMAZENAMENTO, useValue: memoria() }],
    });
  });

  function proteger(codigo: string | null): true | UrlTree {
    const route = { queryParamMap: convertToParamMap(codigo ? { codigo } : {}) } as ActivatedRouteSnapshot;
    return TestBed.runInInjectionContext(() => authGuard(route, {} as never)) as true | UrlTree;
  }

  it('manda para o login, preserva o handoff e libera quem já entrou', () => {
    const router = TestBed.inject(Router);
    expect(router.serializeUrl(proteger(null) as UrlTree)).toBe('/entrar');
    expect(router.serializeUrl(proteger('abc') as UrlTree)).toBe('/entrar?codigo=abc');
    TestBed.inject(SessaoService).gravar({ accessToken: 'a', refreshToken: 'r', expiraEmSegundos: 1 });
    expect(proteger(null)).toBe(true);
  });
});

describe('authInterceptor', () => {
  let http: HttpTestingController;
  let storage: Storage;
  const renovar = vi.fn();

  beforeEach(() => {
    storage = memoria();
    renovar.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: ARMAZENAMENTO, useValue: storage },
        { provide: AuthService, useValue: { renovar } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('anexa o token, renova uma vez e não repete a rota pública', async () => {
    const cliente = TestBed.inject(HttpClient);
    const sessao = TestBed.inject(SessaoService);
    sessao.gravar({ accessToken: 'velho', refreshToken: 'r', expiraEmSegundos: 1 });
    renovar.mockImplementation(async () => {
      sessao.gravar({ accessToken: 'novo', refreshToken: 'r', expiraEmSegundos: 1 });
      return true;
    });
    const pedido = firstValueFrom(cliente.get('http://127.0.0.1:3000/v1/billing'));
    http.expectOne((req) => req.headers.get('Authorization') === 'Bearer velho').flush({}, { status: 401, statusText: 'Unauthorized' });
    const renovada = await vi.waitFor(() => http.expectOne((req) => req.headers.get('Authorization') === 'Bearer novo'));
    renovada.flush({}, { status: 401, statusText: 'Unauthorized' });
    await expect(pedido).rejects.toBeInstanceOf(HttpErrorResponse);

    const publico = firstValueFrom(cliente.post('http://127.0.0.1:3000/v1/auth/sign-in', {}));
    const entrada = http.expectOne('http://127.0.0.1:3000/v1/auth/sign-in');
    expect(entrada.request.headers.has('Authorization')).toBe(false);
    entrada.flush({ accessToken: 'a' });
    expect(await publico).toEqual({ accessToken: 'a' });
  });

  it('propaga o erro quando não há como renovar', async () => {
    const cliente = TestBed.inject(HttpClient);
    TestBed.inject(SessaoService).gravar({ accessToken: 'velho', refreshToken: 'r', expiraEmSegundos: 1 });
    renovar.mockResolvedValue(false);
    const pedido = firstValueFrom(cliente.get('http://127.0.0.1:3000/v1/billing'));
    http.expectOne('http://127.0.0.1:3000/v1/billing').flush({}, { status: 401, statusText: 'Unauthorized' });
    await expect(pedido).rejects.toBeInstanceOf(HttpErrorResponse);

    renovar.mockImplementation(async () => {
      TestBed.inject(SessaoService).limpar();
      return true;
    });
    TestBed.inject(SessaoService).gravar({ accessToken: 'velho', refreshToken: 'r', expiraEmSegundos: 1 });
    const semToken = firstValueFrom(cliente.get('http://127.0.0.1:3000/v1/billing'));
    http.expectOne('http://127.0.0.1:3000/v1/billing').flush({}, { status: 401, statusText: 'Unauthorized' });
    await expect(semToken).rejects.toBeInstanceOf(HttpErrorResponse);

    const estranho = firstValueFrom(cliente.get('http://127.0.0.1:3000/v1/me/profile'));
    http.expectOne('http://127.0.0.1:3000/v1/me/profile').error(new ProgressEvent('erro'));
    await expect(estranho).rejects.toBeTruthy();
  });
});
