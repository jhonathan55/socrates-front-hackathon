import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';

export type DemoScenario = 'normal' | 'alert';

export interface DemoScenarioData {
  temperature: number;
  humidity: number;
  explanation: string;
}

@Injectable({ providedIn: 'root' })
export class DemoScenarioService {
  private readonly http = inject(HttpClient);

  getScenario(scenario: DemoScenario): Observable<DemoScenarioData> {
    if (!environment.supabasePublishableKey) {
      return throwError(() => new Error('Supabase publishable key not configured'));
    }

    const url = `${environment.supabaseUrl}/rest/v1/demo_scenarios`;
    return this.http.get<unknown>(url, {
      headers: new HttpHeaders({ apikey: environment.supabasePublishableKey }),
      params: { scenario: `eq.${scenario}`, select: 'temperature,humidity,explanation', limit: 1 },
    }).pipe(map((response) => this.parseScenario(response)));
  }

  private parseScenario(response: unknown): DemoScenarioData {
    if (!Array.isArray(response) || response.length !== 1) {
      throw new Error('Supabase scenario missing');
    }
    const row: unknown = response[0];
    if (typeof row !== 'object' || row === null) throw new Error('Invalid Supabase scenario');
    const data = row as Record<string, unknown>;
    if (
      typeof data['temperature'] !== 'number' || !Number.isFinite(data['temperature']) ||
      typeof data['humidity'] !== 'number' || !Number.isFinite(data['humidity']) ||
      typeof data['explanation'] !== 'string' || !data['explanation'].trim()
    ) throw new Error('Invalid Supabase scenario');
    return {
      temperature: data['temperature'],
      humidity: data['humidity'],
      explanation: data['explanation'],
    };
  }
}
