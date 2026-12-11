import { Injectable, computed, signal } from '@angular/core';
import { LightResult, LightState } from '../../features/light/domain/light.model';
import { DemoScenarioData } from './demo-scenario.service';

export interface DemoReading {
  temperature: number;
  humidity: number;
  sampledAt: string;
}

interface DemoDeviceState {
  light: LightState;
  lightUpdatedAt: string;
  reading: DemoReading;
  explanation?: string;
}

const STORAGE_KEY = 'socrates-demo-device-v1';

function initialState(): DemoDeviceState {
  const now = new Date().toISOString();
  return {
    light: 'OFF',
    lightUpdatedAt: now,
    reading: { temperature: 24, humidity: 55, sampledAt: now },
  };
}

@Injectable({ providedIn: 'root' })
export class DemoDeviceStore {
  private readonly device = signal<DemoDeviceState>(this.restore());

  readonly reading = computed(() => this.device().reading);
  readonly hasAlert = computed(() => {
    const { temperature, humidity } = this.reading();
    return temperature > 30 || humidity < 30;
  });
  readonly explanation = computed(() =>
    this.device().explanation ?? (this.hasAlert()
      ? 'La lectura simulada supera 30 °C o tiene menos de 30 % de humedad. Revisa la ventilación y verifica el sensor antes de actuar.'
      : 'Las lecturas simuladas están dentro del rango de la demostración. Puedes generar una anomalía para probar la alerta.'),
  );

  useScenario(data: DemoScenarioData): void {
    this.save({
      ...this.device(),
      explanation: data.explanation,
      reading: { temperature: data.temperature, humidity: data.humidity, sampledAt: new Date().toISOString() },
    });
  }

  getLight(deviceId: string): LightResult {
    const { light, lightUpdatedAt } = this.device();
    return { deviceId, state: light, checkedAt: lightUpdatedAt, updatedAt: lightUpdatedAt };
  }

  setLight(deviceId: string, state: LightState): LightResult {
    const updatedAt = new Date().toISOString();
    this.save({ ...this.device(), light: state, lightUpdatedAt: updatedAt });
    return { deviceId, state, updatedAt };
  }

  simulateAnomaly(): void {
    this.save({
      ...this.device(),
      explanation: undefined,
      reading: { temperature: 38.6, humidity: 23, sampledAt: new Date().toISOString() },
    });
  }

  resetReadings(): void {
    this.save({
      ...this.device(),
      explanation: undefined,
      reading: { temperature: 24, humidity: 55, sampledAt: new Date().toISOString() },
    });
  }

  private save(state: DemoDeviceState): void {
    this.device.set(state);
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch {
      // The demo still works in memory when storage is unavailable.
    }
  }

  private restore(): DemoDeviceState {
    try {
      if (typeof window === 'undefined') return initialState();
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return initialState();
      const value: unknown = JSON.parse(stored);
      if (typeof value !== 'object' || value === null) return initialState();
      const state = value as Partial<DemoDeviceState>;
      if (
        (state.light !== 'ON' && state.light !== 'OFF') ||
        typeof state.lightUpdatedAt !== 'string' ||
        typeof state.reading?.temperature !== 'number' ||
        typeof state.reading.humidity !== 'number' ||
        typeof state.reading.sampledAt !== 'string'
      ) return initialState();
      return state as DemoDeviceState;
    } catch {
      return initialState();
    }
  }
}
