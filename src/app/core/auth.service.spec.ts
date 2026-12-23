import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { requester } from '../testing/fixtures';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('guarda el token y el usuario tras un login correcto', () => {
    auth.login({ email: requester.email, password: 'requester123' }).subscribe((user) => {
      expect(user.role).toBe('REQUESTER');
    });

    const req = http.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email: requester.email, password: 'requester123' });
    req.flush({ token: 'jwt-token', tokenType: 'Bearer', user: requester });

    expect(auth.token()).toBe('jwt-token');
    expect(auth.user()?.email).toBe(requester.email);
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('limpia la sesión al cerrarla', () => {
    auth.login({ email: requester.email, password: 'requester123' }).subscribe();
    http
      .expectOne('/api/auth/login')
      .flush({ token: 'jwt-token', tokenType: 'Bearer', user: requester });

    auth.logout();

    expect(auth.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem('incidentflow.token')).toBeNull();
  });
});
