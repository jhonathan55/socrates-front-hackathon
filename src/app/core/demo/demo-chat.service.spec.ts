import { TestBed } from '@angular/core/testing';
import { DemoChatService } from './demo-chat.service';

describe('DemoChatService', () => {
  it('answers with the latest sensor reading and explains the alert', () => {
    const service = TestBed.inject(DemoChatService);
    const reading = { temperature: 38.6, humidity: 23, sampledAt: '2026-12-10T00:00:00.000Z' };
    expect(service.reply('¿Cuál es la temperatura?', reading, 'OFF', true).text).toContain('38.6 °C');
    expect(service.reply('Explica la alerta', reading, 'OFF', true).tool).toBe('environment.explain_alert');
  });

  it('recognizes a virtual LED command and does not treat a question as a command', () => {
    const service = TestBed.inject(DemoChatService);
    const reading = { temperature: 24, humidity: 55, sampledAt: '2026-12-10T00:00:00.000Z' };
    expect(service.reply('Enciende el LED', reading, 'OFF', false).lightAction).toBe('ON');
    expect(service.reply('¿Está encendido el LED?', reading, 'OFF', false).lightAction).toBeUndefined();
  });
});
