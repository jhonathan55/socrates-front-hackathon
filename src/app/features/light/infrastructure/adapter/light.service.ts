import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { LightResult, LightState } from '../../domain/light.model';
import { of } from 'rxjs';
import { DemoDeviceStore } from '../../../../core/demo/demo-device.store';

@Injectable({
  providedIn: 'root',
})
export class LightService {
  private readonly url: string = `${environment.apiBaseUrl}/devices/`;
  private readonly http = inject(HttpClient);
  private readonly demoDevice = inject(DemoDeviceStore);

  constructor() {}

  getState(deviceId: string) {
    if (environment.demoMode) return of(this.demoDevice.getLight(deviceId));
    return this.http.get<LightResult>(
      `${this.url}${encodeURIComponent(deviceId)}/light`
    );
  }

  setState(deviceId: string, state: LightState) {
    if (environment.demoMode) return of(this.demoDevice.setLight(deviceId, state));
    return this.http.put<LightResult>(
      `${this.url}${encodeURIComponent(deviceId)}/light`,
      { state },
    );
  }
}
