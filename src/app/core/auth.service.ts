import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { API_BASE_URL } from './api';
import { LoginRequest, LoginResponse, Role, User } from './models';

const TOKEN_KEY = 'incidentflow.token';
const USER_KEY = 'incidentflow.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenState = signal<string | null>(readStorage(TOKEN_KEY));
  private readonly userState = signal<User | null>(readStoredUser());

  readonly token = this.tokenState.asReadonly();
  readonly user = this.userState.asReadonly();
  readonly isAuthenticated = computed(
    () => this.tokenState() !== null && this.userState() !== null,
  );

  login(credentials: LoginRequest): Observable<User> {
    return this.http.post<LoginResponse>(`${API_BASE_URL}/auth/login`, credentials).pipe(
      tap((response) => this.persist(response.token, response.user)),
      map((response) => response.user),
    );
  }

  restoreSession(): Observable<void> {
    const token = this.tokenState();
    if (!token) {
      this.clear();
      return of(void 0);
    }
    return this.http.get<User>(`${API_BASE_URL}/auth/me`).pipe(
      tap((user) => this.persist(token, user)),
      map(() => void 0),
      catchError(() => {
        this.clear();
        return of(void 0);
      }),
    );
  }

  logout(): void {
    this.clear();
  }

  hasAnyRole(...roles: Role[]): boolean {
    const role = this.userState()?.role;
    return role !== undefined && roles.includes(role);
  }

  private persist(token: string, user: User): void {
    this.tokenState.set(token);
    this.userState.set(user);
    writeStorage(TOKEN_KEY, token);
    writeStorage(USER_KEY, JSON.stringify(user));
  }

  private clear(): void {
    this.tokenState.set(null);
    this.userState.set(null);
    removeStorage(TOKEN_KEY);
    removeStorage(USER_KEY);
  }
}

function readStoredUser(): User | null {
  const raw = readStorage(USER_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

function readStorage(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    sessionStorage.setItem(key, value);
  } catch {
    // El almacenamiento puede no estar disponible; la sesión sigue en memoria.
  }
}

function removeStorage(key: string): void {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // Ignorar si el almacenamiento no está disponible.
  }
}
