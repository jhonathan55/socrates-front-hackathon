import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { SupabaseClientService } from '../supabase/supabase-client.service';

describe('AuthService demo mode', () => {
  it('opens a local demo session without storing a password', async () => {
    window.sessionStorage.clear();
    const auth = TestBed.inject(AuthService);
    auth.enterDemo().subscribe();

    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.demoUser()?.email).toBe('demo@socrates.test');
    expect(window.sessionStorage.getItem('socrates-demo-session-v1')).not.toContain('Demo123!');

    await auth.logout();
    expect(auth.isAuthenticated()).toBe(false);
  });
});

describe('AuthService Supabase Auth', () => {
  it('signs in and exposes the authenticated user', async () => {
    const user = { id: 'user-1', email: 'ana@example.com', user_metadata: { firstName: 'Ana' } };
    const client = {
      auth: {
        onAuthStateChange: () => {},
        signInWithPassword: async () => ({ data: { user, session: { access_token: 'token' } }, error: null }),
      },
      from: () => ({ upsert: async () => ({ error: null }) }),
    };
    TestBed.configureTestingModule({ providers: [
      { provide: SupabaseClientService, useValue: { client } },
    ] });
    const auth = TestBed.inject(AuthService);
    await new Promise<void>((resolve, reject) => auth.login({ email: 'ana@example.com', password: 'Sample123!' })
      .subscribe({ next: () => resolve(), error: reject }));
    expect(auth.isRealUser()).toBe(true);
    expect(auth.demoUser()?.name).toBe('Ana');
    expect(auth.getAccessToken()).toBe('token');
  });
});
