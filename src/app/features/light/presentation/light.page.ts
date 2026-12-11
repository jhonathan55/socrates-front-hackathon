import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DatePipe } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { LightService } from '../infrastructure/adapter/light.service';
import { LightState } from '../domain/light.model';
import { DemoDeviceStore } from '../../../core/demo/demo-device.store';
import { DemoScenario, DemoScenarioService } from '../../../core/demo/demo-scenario.service';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../../environments/environment';
import { SupabaseClientService } from '../../../core/supabase/supabase-client.service';
import { DemoChatService } from '../../../core/demo/demo-chat.service';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-light-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    DatePipe,
    MatSnackBarModule,
    ReactiveFormsModule,
  ],
  templateUrl: './light.page.html',
  styleUrl: './light.page.scss',
})
export class LightPageComponent implements OnInit {
  private readonly lightService = inject(LightService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly demoDevice = inject(DemoDeviceStore);
  private readonly scenarioService = inject(DemoScenarioService);
  private readonly authService = inject(AuthService);
  private readonly supabase = inject(SupabaseClientService).client;
  private readonly demoChat = inject(DemoChatService);

  readonly deviceId = '001';
  readonly isDemo = environment.demoMode;
  readonly demoUser = this.authService.demoUser;
  readonly reading = this.demoDevice.reading;
  readonly hasAlert = this.demoDevice.hasAlert;
  readonly explanation = this.demoDevice.explanation;
  readonly scenarioSource = signal<'loading' | 'supabase' | 'local'>('loading');
  readonly deviceSource = signal<'local' | 'supabase'>('local');
  readonly state = signal<LightState | null>(null);
  readonly lastUpdate = signal<string | null>(null);
  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly chatControl = new FormControl('', { nonNullable: true });
  readonly messages = signal<{ role: 'assistant' | 'user'; text: string; tool?: string }[]>([
    { role: 'assistant', text: 'Hola. Pregúntame por los sensores, la alerta o el LED. Este chat simula herramientas MCP y no llama a un modelo de IA.' },
  ]);
  private scenarioRequestId = 0;
  private deviceVersion = 0;

  ngOnInit(): void {
    this.refresh();
    if (this.isDemo) this.loadScenario('normal');
  }

  simulateAnomaly(): void {
    this.loadScenario('alert');
    this.snackBar.open('Anomalía simulada: revisa la alerta.', 'Cerrar', { duration: 3000 });
  }

  resetReadings(): void {
    this.loadScenario('normal');
    this.snackBar.open('Lecturas de prueba restablecidas.', 'Cerrar', { duration: 2500 });
  }

  askDemo(question: string): void {
    const text = question.trim().slice(0, 250);
    if (!text) return;
    this.chatControl.setValue('');
    const reply = this.demoChat.reply(text, this.reading(), this.state() ?? 'OFF', this.hasAlert());
    this.messages.update((items) => [...items.slice(-38),
      { role: 'user', text }, { role: 'assistant', text: reply.text, tool: reply.tool }]);
    if (reply.lightAction) this.setLightState(reply.lightAction);
  }

  sendChat(event: Event): void {
    event.preventDefault();
    this.askDemo(this.chatControl.value);
  }

  private loadScenario(scenario: DemoScenario): void {
    const requestId = ++this.scenarioRequestId;
    this.scenarioService.getScenario(scenario).subscribe({
      next: (data) => {
        if (requestId !== this.scenarioRequestId) return;
        this.demoDevice.useScenario(data);
        this.scenarioSource.set('supabase');
      },
      error: () => {
        if (requestId !== this.scenarioRequestId) return;
        if (scenario === 'alert') this.demoDevice.simulateAnomaly();
        else this.demoDevice.resetReadings();
        this.scenarioSource.set('local');
      },
    });
  }

  refresh(): void {
    this.errorMessage.set(null);
    this.loading.set(true);

    this.lightService.getState(this.deviceId).subscribe({
      next: (response) => {
        this.state.set(response.state);
        this.lastUpdate.set(response.checkedAt ?? response.updatedAt ?? null);
        this.loading.set(false);
        if (this.authService.isRealUser()) void this.restoreCloudLight();
        this.snackBar.open('Estado actualizado.', 'Cerrar', { duration: 2200 });
      },
      error: () => {
        this.errorMessage.set('No se pudo consultar el estado de la luz.');
        this.loading.set(false);
      },
    });
  }

  setLightState(state: LightState): void {
    this.deviceVersion++;
    this.errorMessage.set(null);
    this.loading.set(true);

    this.lightService.setState(this.deviceId, state).subscribe({
      next: (response) => {
        this.state.set(response.state);
        this.lastUpdate.set(response.updatedAt ?? response.checkedAt ?? null);
        this.loading.set(false);
        if (this.authService.isRealUser()) void this.syncCloudLight(response.state);
        this.snackBar.open(`Luz ${response.state === 'ON' ? 'encendida' : 'apagada'}.`, 'Cerrar', {
          duration: 2500,
        });
      },
      error: () => {
        this.errorMessage.set('No se pudo actualizar el estado de la luz.');
        this.loading.set(false);
      },
    });
  }

  private async restoreCloudLight(): Promise<void> {
    const userId = this.authService.realUserId();
    if (!userId) return;
    const version = this.deviceVersion;
    const { data, error } = await this.supabase.from('demo_device_state')
      .select('light,updated_at').eq('user_id', userId).maybeSingle();
    if (error || this.authService.realUserId() !== userId || version !== this.deviceVersion) return;
    if (!data) {
      this.demoDevice.setLight(this.deviceId, 'OFF');
      this.state.set('OFF');
      void this.syncCloudLight('OFF');
      return;
    }
    if (data.light !== 'ON' && data.light !== 'OFF') return;
    this.demoDevice.setLight(this.deviceId, data.light);
    this.state.set(data.light);
    this.lastUpdate.set(data.updated_at);
    this.deviceSource.set('supabase');
  }

  private async syncCloudLight(state: LightState): Promise<void> {
    const userId = this.authService.realUserId();
    if (!userId) return;
    const { error } = await this.supabase.from('demo_device_state').upsert({
      user_id: userId, light: state, updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' });
    if (this.authService.realUserId() === userId) this.deviceSource.set(error ? 'local' : 'supabase');
  }
}
