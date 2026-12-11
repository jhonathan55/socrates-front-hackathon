import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { DemoScenarioService } from './demo-scenario.service';

describe('DemoScenarioService', () => {
  it('reads a fictitious scenario from the Supabase Data API', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(DemoScenarioService);
    const http = TestBed.inject(HttpTestingController);
    let temperature = 0;

    service.getScenario('alert').subscribe((data) => temperature = data.temperature);
    const request = http.expectOne((req) => req.url === `${environment.supabaseUrl}/rest/v1/demo_scenarios`);
    expect(request.request.headers.get('apikey')).toBe(environment.supabasePublishableKey);
    expect(request.request.params.get('scenario')).toBe('eq.alert');
    request.flush([{ temperature: 38.6, humidity: 23, explanation: 'Alerta ficticia.' }]);
    expect(temperature).toBe(38.6);
    http.verify();
  });
});
