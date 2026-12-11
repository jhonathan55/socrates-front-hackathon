import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthRequest, AuthResponse, RegisterRequest } from './auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly demoSessionKey = 'socrates-demo-session-v1';

  private readonly accessTokenSignal = signal<string | null>(null);
  private readonly demoUserSignal = signal<{ email: string; name: string } | null>(null);
  readonly accessToken = this.accessTokenSignal.asReadonly();
  readonly demoUser = this.demoUserSignal.asReadonly();
  readonly isAuthenticated = computed(() =>
    Boolean(this.accessTokenSignal() || this.demoUserSignal()),
  );

  constructor() {
    if (environment.demoMode) this.restoreDemoSession();
    else this.restoreAccessToken();
  }

  login(request: AuthRequest): Observable<void> {
    if (environment.demoMode) {
      return of(void 0).pipe(tap(() => this.startDemoSession(request.email)));
    }
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/auth/login`, request)
      .pipe(tap((response) => this.persistTokens(response)), map(() => void 0));
  }

  register(request: RegisterRequest): Observable<void> {
    if (environment.demoMode) {
      return of(void 0).pipe(
        tap(() => this.startDemoSession(request.email, request.firstName)),
      );
    }
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/auth/register`, request)
      .pipe(tap((response) => this.persistTokens(response)), map(() => void 0));
  }

  logout(): void {
    this.accessTokenSignal.set(null);
    this.demoUserSignal.set(null);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('accessToken');
      window.localStorage.removeItem('refreshToken');
      window.localStorage.removeItem('expiresIn');
      window.sessionStorage.removeItem(this.demoSessionKey);
    }
  }

  getAccessToken(): string | null {
    if (environment.demoMode) return null;
    return this.accessTokenSignal();
  }

  private startDemoSession(email: string, name = 'Visitante'): void {
    const user = { email: email.trim(), name: name.trim() || 'Visitante' };
    this.demoUserSignal.set(user);
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(
          this.demoSessionKey,
          JSON.stringify({ ...user, expiresAt: Date.now() + 8 * 60 * 60 * 1000 }),
        );
      }
    } catch {
      // A browser without session storage can still run the current demo session.
    }
  }

  private restoreDemoSession(): void {
    try {
      if (typeof window === 'undefined') return;
      const value = window.sessionStorage.getItem(this.demoSessionKey);
      if (!value) return;
      const session: unknown = JSON.parse(value);
      if (typeof session !== 'object' || session === null) return;
      const user = session as { email?: unknown; name?: unknown; expiresAt?: unknown };
      if (
        typeof user.email === 'string' &&
        typeof user.name === 'string' &&
        typeof user.expiresAt === 'number' &&
        user.expiresAt > Date.now()
      ) this.demoUserSignal.set({ email: user.email, name: user.name });
    } catch {
      // Invalid browser data should not block access to the login page.
    }
  }

  private persistTokens(response: AuthResponse): void {
    this.accessTokenSignal.set(response.accessToken);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('accessToken', response.accessToken);
      window.localStorage.setItem('refreshToken', response.refreshToken);
      window.localStorage.setItem('expiresIn', String(response.expiresIn));
    }
  }

  private restoreAccessToken(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const token = window.localStorage.getItem('accessToken');
    if (token) {
      this.accessTokenSignal.set(token);
    }
  }
}
