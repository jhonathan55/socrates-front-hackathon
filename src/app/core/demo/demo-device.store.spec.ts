import { TestBed } from '@angular/core/testing';
import { DemoDeviceStore } from './demo-device.store';

describe('DemoDeviceStore', () => {
  it('raises an alert from simulated readings and can reset the scenario', () => {
    window.localStorage.clear();
    const store = TestBed.inject(DemoDeviceStore);

    store.simulateAnomaly();
    expect(store.hasAlert()).toBe(true);
    expect(store.reading().temperature).toBeGreaterThan(30);

    store.resetReadings();
    expect(store.hasAlert()).toBe(false);
    expect(store.reading()).toMatchObject({ temperature: 24, humidity: 55 });
  });
});
