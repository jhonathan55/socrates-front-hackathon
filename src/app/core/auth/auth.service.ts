import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, from, map, of, tap } from 'rxjs';
import { User } from '@supabase/supabase-js';
import { SupabaseClientService } from '../supabase/supabase-client.service';
import { AuthRequest, RegisterRequest } from './auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SupabaseClientService).client;
  private readonly demoSessionKey = 'socrates-demo-session-v1';
  private readonly accessTokenSignal = signal<string | null>(null);
  private readonly realUserSignal = signal<User | null>(null);
  private readonly localDemoUser = signal<{ email: string; name: string } | null>(null);

  readonly accessToken = this.accessTokenSignal.asReadonly();
  readonly isRealUser = computed(() => Boolean(this.realUserSignal() && !this.localDemoUser()));
  readonly realUserId = computed(() => this.localDemoUser() ? null : this.realUserSignal()?.id ?? null);
  readonly demoUser = computed(() => {
    const user = this.realUserSignal();
    if (this.localDemoUser()) return this.localDemoUser();
    if (user) return { email: user.email ?? '', name: String(user.user_metadata?.['firstName'] || 'Visitante') };
    return null;
  });
  readonly isAuthenticated = computed(() => Boolean(this.realUserSignal() || this.localDemoUser()));

  constructor() {
    this.restoreDemoSession();
    this.supabase.auth.onAuthStateChange((_event, session) => {
      this.accessTokenSignal.set(session?.access_token ?? null);
      this.realUserSignal.set(session?.user ?? null);
    });
  }

  async hasSession(): Promise<boolean> {
    if (this.localDemoUser()) return true;
    const { data } = await this.supabase.auth.getSession();
    this.realUserSignal.set(data.session?.user ?? null);
    this.accessTokenSignal.set(data.session?.access_token ?? null);
    return Boolean(data.session?.user);
  }

  login(request: AuthRequest): Observable<void> {
    return from(this.supabase.auth.signInWithPassword(request)).pipe(
      map(({ data, error }) => {
        if (error) throw error;
        this.clearLocalDemo();
        this.realUserSignal.set(data.user);
        this.accessTokenSignal.set(data.session.access_token);
        void this.saveProfile(data.user);
      }),
    );
  }

  /** Returns true if a session was created; otherwise the user must confirm email. */
  register(request: RegisterRequest): Observable<boolean> {
    return from(this.supabase.auth.signUp({
      email: request.email,
      password: request.password,
      options: { data: { firstName: request.firstName, lastName: request.lastName, department: request.department } },
    })).pipe(map(({ data, error }) => {
      if (error) throw error;
      if (!data.session || !data.user) return false;
      this.realUserSignal.set(data.user);
      this.accessTokenSignal.set(data.session.access_token);
      void this.saveProfile(data.user);
      return true;
    }));
  }

  enterDemo(): Observable<void> {
    return of(void 0).pipe(tap(() => {
      const user = { email: 'demo@socrates.test', name: 'Visitante' };
      this.localDemoUser.set(user);
      try {
        window.sessionStorage.setItem(this.demoSessionKey,
          JSON.stringify({ ...user, expiresAt: Date.now() + 8 * 60 * 60 * 1000 }));
      } catch { /* In-memory demo still works without storage. */ }
    }));
  }

  async logout(): Promise<void> {
    this.clearLocalDemo();
    if (this.realUserSignal()) await this.supabase.auth.signOut({ scope: 'local' });
    this.realUserSignal.set(null);
    this.accessTokenSignal.set(null);
    window.localStorage.removeItem('accessToken');
    window.localStorage.removeItem('refreshToken');
    window.localStorage.removeItem('expiresIn');
  }

  getAccessToken(): string | null {
    return this.localDemoUser() ? null : this.accessTokenSignal();
  }

  private async saveProfile(user: User): Promise<void> {
    await this.supabase.from('demo_profiles').upsert({
      user_id: user.id,
      first_name: String(user.user_metadata?.['firstName'] ?? ''),
      last_name: String(user.user_metadata?.['lastName'] ?? ''),
      department: String(user.user_metadata?.['department'] ?? 'tecnologia'),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });
  }

  private clearLocalDemo(): void {
    this.localDemoUser.set(null);
    try { window.sessionStorage.removeItem(this.demoSessionKey); } catch { /* No storage. */ }
  }

  private restoreDemoSession(): void {
    try {
      const raw = window.sessionStorage.getItem(this.demoSessionKey);
      if (!raw) return;
      const value: unknown = JSON.parse(raw);
      if (typeof value !== 'object' || value === null) return;
      const user = value as { email?: unknown; name?: unknown; expiresAt?: unknown };
      if (typeof user.email === 'string' && typeof user.name === 'string' &&
          typeof user.expiresAt === 'number' && user.expiresAt > Date.now()) {
        this.localDemoUser.set({ email: user.email, name: user.name });
      }
    } catch { /* Invalid browser data must not block the app. */ }
  }
}
