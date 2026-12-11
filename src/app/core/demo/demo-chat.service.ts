import { Injectable } from '@angular/core';
import { LightState } from '../../features/light/domain/light.model';
import { DemoReading } from './demo-device.store';

export interface DemoChatReply {
  text: string;
  tool: string;
  lightAction?: LightState;
}

@Injectable({ providedIn: 'root' })
export class DemoChatService {
  reply(question: string, reading: DemoReading, light: LightState, hasAlert: boolean): DemoChatReply {
    const input = question.trim().toLocaleLowerCase('es').normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    if (/^(enciende|prende|activa)\b/.test(input) && /\b(led|luz)\b/.test(input)) {
      return { text: 'Activé el LED virtual. Puedes comprobar su estado en el panel.', tool: 'light.set_state', lightAction: 'ON' };
    }
    if (/^(apaga|desactiva)\b/.test(input) && /\b(led|luz)\b/.test(input)) {
      return { text: 'Apagué el LED virtual. Puedes comprobar su estado en el panel.', tool: 'light.set_state', lightAction: 'OFF' };
    }
    if (/\b(led|luz)\b/.test(input)) {
      return { text: `El LED virtual del dispositivo 001 está ${light === 'ON' ? 'encendido' : 'apagado'}.`, tool: 'light.get_state' };
    }
    if (/\b(alerta|riesgo|anomalia|explica|explicacion|recomendacion)\b/.test(input)) {
      return {
        text: hasAlert
          ? `Hay una alerta ficticia: ${reading.temperature} °C y ${reading.humidity} % de humedad. Revisa la ventilación y verifica el sensor antes de actuar.`
          : `No hay alerta en este escenario ficticio: ${reading.temperature} °C y ${reading.humidity} % de humedad. Puedes pulsar «Simular anomalía» para probarla.`,
        tool: 'environment.explain_alert',
      };
    }
    if (/\b(temperatura|humedad|sensor|sensores|ambiente|lectura|lecturas)\b/.test(input)) {
      return {
        text: `El dispositivo 001 marca ${reading.temperature} °C y ${reading.humidity} % de humedad. Son lecturas ficticias de la demostración.`,
        tool: 'environment.get_reading',
      };
    }
    return {
      text: 'En esta demo puedo consultar las lecturas, explicar la alerta y consultar o controlar el LED virtual. Prueba «¿Cuál es la temperatura?» o «Enciende el LED».',
      tool: 'tools.list',
    };
  }
}
