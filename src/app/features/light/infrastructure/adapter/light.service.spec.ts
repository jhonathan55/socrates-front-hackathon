import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LightService } from './light.service';

describe('LightService', () => {
  let service: LightService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), LightService],
    });
    service = TestBed.inject(LightService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('sends a device state change to the configured API', () => {
    const result = { deviceId: '001', state: 'ON' as const };
    let received = null;

    service.setState('001', 'ON').subscribe((response) => (received = response));

    const request = http.expectOne('http://localhost:3000/api/devices/001/light');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ state: 'ON' });
    request.flush(result);
    expect(received).toEqual(result);
  });
});
