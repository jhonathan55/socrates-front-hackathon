# Sócrates Hackathon · Frontend

Frontend Angular de Sócrates con Supabase Auth, tablas con escenarios ficticios y estado del LED virtual. El acceso rápido de demo funciona sin registro para una presentación inmediata.

## Recorrido de la demo

1. Abre `/login` y pulsa **Entrar con cuenta de prueba** para la demo local. Para probar Supabase Auth, crea una cuenta real en `/register`, confirma el correo si se solicita y luego inicia sesión.
2. En la sala de control verás 24 °C, 55 % de humedad y el LED apagado. La pantalla indica si los escenarios se cargaron desde Supabase.
3. Pulsa **Simular anomalía**: las lecturas pasan a 38,6 °C y 23 %, se muestra una alerta y una explicación predefinida.
4. Enciende o apaga el LED virtual y recarga la página. Con una cuenta de Supabase, el LED se guarda en `demo_device_state` por usuario; con la demo local se guarda solo en el navegador.
5. En el chat, pregunta por los sensores o la alerta, consulta las herramientas o escribe **Enciende el LED**. Las respuestas usan las lecturas actuales y muestran el nombre de una herramienta simulada.
6. Restablece las lecturas y cierra sesión.

La sesión de demo local se guarda en la pestaña durante un máximo de ocho horas. Supabase Auth administra por separado las sesiones reales; el formulario no guarda la contraseña. No uses una contraseña personal en la demo local.

## Desarrollo local

Requiere una versión de Node compatible con Angular 21.

```bash
npm ci
npm start
```

La configuración activa `demoMode` para los sensores y el LED virtual. Angular consulta `demo_scenarios` mediante la Data API y la clave **publishable** de Supabase. Supabase Auth gestiona registro, ingreso y salida; cuando el proyecto no responde, los escenarios pasan a valores locales. Nunca agregues la clave secreta o `service_role` al frontend.

## Datos y permisos

La migración `supabase/migrations/20261210000000_demo_scenarios.sql` crea tres tablas con RLS:

| Tabla | Uso | Acceso desde el navegador |
| --- | --- | --- |
| `demo_scenarios` | Lecturas y explicaciones ficticias | Solo lectura pública (`anon` y `authenticated`) |
| `demo_device_state` | LED virtual por usuario | Lectura y escritura del propietario autenticado |
| `demo_profiles` | Nombre y departamento del registro | Lectura y escritura del propietario autenticado |

La tabla `auth.users` la administra Supabase Auth. Los perfiles se crean al iniciar una sesión confirmada. No existen roles de administración concedidos desde el formulario.

## Despliegue en Vercel

1. Importar este repositorio desde GitHub en Vercel.
2. Seleccionar el framework **Angular** y la rama `main` para producción.
3. La configuración del repositorio ejecuta `npm run build` y publica `dist/socrates-front/browser`.
4. Abrir `/login`, `/register` y `/light` directamente o recargar esas rutas para comprobar la navegación.

El frontend se publica como sitio estático. Las rutas se sirven con `index.html` y se resuelven en el navegador; `/light` sigue protegido por el guard de Angular.

**Alcance:** Supabase participa en la autenticación, los perfiles, los escenarios y el LED virtual de usuarios reales. Los sensores físicos, un modelo de IA y un servidor MCP aún no intervienen. El chat responde con reglas predefinidas, sin enviar mensajes a una IA o a un servidor MCP; cada herramienta aparece identificada como simulada. Para conectar hardware posteriormente, desactiva `demoMode` y configura la URL HTTPS del backend.

## Próximas fases

- Sustituir las lecturas y explicaciones ficticias por sensores y una API de IA.
- Exponer herramientas de consulta mediante un servidor MCP con acceso controlado.
