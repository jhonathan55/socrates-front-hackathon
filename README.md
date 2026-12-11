# Sócrates Hackathon · Frontend

Frontend Angular de Sócrates. El MVP de hackatón funciona sin backend: el acceso, las lecturas ambientales, la alerta y el LED son simulados en el navegador.

## Recorrido de la demo

1. Abre `/login` y pulsa **Entrar con cuenta de prueba**. También sirve cualquier correo válido con una contraseña ficticia.
2. En la sala de control verás 24 °C, 55 % de humedad y el LED apagado.
3. Pulsa **Simular anomalía**: las lecturas pasan a 38,6 °C y 23 %, se muestra una alerta y una explicación predefinida.
4. Enciende o apaga el LED virtual, recarga la página y comprueba que se conserva el estado.
5. Restablece las lecturas, cierra sesión y prueba el formulario de registro; este inicia una sesión de demo.

La sesión se guarda únicamente en la pestaña durante un máximo de ocho horas. Los datos del dispositivo se guardan en el almacenamiento local del navegador. **No se guarda la contraseña.** El acceso de prueba no es autenticación real: no introduzcas credenciales personales.

## Desarrollo local

Requiere una versión de Node compatible con Angular 21.

```bash
npm ci
npm start
```

La configuración actual activa `demoMode` en desarrollo y producción. No se realizan solicitudes a la API para los flujos de la demo.

## Despliegue en Vercel

1. Importar este repositorio desde GitHub en Vercel.
2. Seleccionar el framework **Angular** y la rama `main` para producción.
3. La configuración del repositorio ejecuta `npm run build` y publica `dist/socrates-front/browser`.
4. Abrir `/login`, `/register` y `/light` directamente o recargar esas rutas para comprobar la navegación.

El frontend se publica como sitio estático. Las rutas se sirven con `index.html` y se resuelven en el navegador; `/light` sigue protegido por el guard de Angular.

**Alcance:** Supabase, sensores físicos, autenticación real, un modelo de IA y un servidor MCP no intervienen en esta versión. La explicación de la alerta es texto fijo y se identifica así en pantalla. Al integrar la API en una fase posterior, desactiva `demoMode` en los archivos de entorno, configura la URL HTTPS del backend y valida el flujo real. No incluyas secretos de Supabase o JWT en el frontend.

## Próximas fases

- Persistir lecturas ambientales y alertas en Supabase.
- Sustituir las lecturas y explicaciones simuladas por sensores y una API de IA.
- Exponer herramientas de consulta mediante un servidor MCP con acceso controlado.
