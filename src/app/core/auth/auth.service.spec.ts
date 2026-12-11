import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService demo mode', () => {
  it('completes registration and logout without sending or saving a password', () => {
    window.sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpTestingController);

    auth.register({
      email: 'demo@example.test', password: 'Sample123!', firstName: 'Ana',
      lastName: 'Demo', role: 'viewer', department: 'tecnologia',
    }).subscribe();

    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.demoUser()?.name).toBe('Ana');
    expect(window.sessionStorage.getItem('socrates-demo-session-v1')).not.toContain('Sample123!');
    expect(http.match(() => true)).toHaveLength(0);

    auth.logout();
    expect(auth.isAuthenticated()).toBe(false);
  });
});
