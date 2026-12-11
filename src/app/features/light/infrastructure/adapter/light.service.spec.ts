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

  it('keeps a simulated light state without making an API request', () => {
    const result = { deviceId: '001', state: 'ON' as const };
    let received = null;

    service.setState('001', 'ON').subscribe((response) => (received = response));

    expect(received).toMatchObject(result);
    service.getState('001').subscribe((response) => expect(response.state).toBe('ON'));
    expect(http.match(() => true)).toHaveLength(0);
  });
});
