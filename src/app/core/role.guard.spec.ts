import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { agent, requester } from '../testing/fixtures';
import { AuthService } from './auth.service';
import { roleGuard } from './role.guard';

describe('roleGuard', () => {
  let auth: AuthService;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('redirige a un requester que intenta ver usuarios', () => {
    auth.login({ email: requester.email, password: 'requester123' }).subscribe();
    http
      .expectOne('/api/auth/login')
      .flush({ token: 'jwt-token', tokenType: 'Bearer', user: requester });

    const result = TestBed.runInInjectionContext(() =>
      roleGuard('AGENT', 'ADMIN')({} as never, {} as never),
    );
    expect(result).toEqual(router.createUrlTree(['/incidents']));
  });

  it('permite el directorio a un agente', () => {
    auth.login({ email: agent.email, password: 'agent123' }).subscribe();
    http
      .expectOne('/api/auth/login')
      .flush({ token: 'jwt-token', tokenType: 'Bearer', user: agent });

    const result = TestBed.runInInjectionContext(() =>
      roleGuard('AGENT', 'ADMIN')({} as never, {} as never),
    );
    expect(result).toBe(true);
  });
});
