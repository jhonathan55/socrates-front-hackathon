# Sócrates Hackathon · Frontend

Frontend Angular del proyecto Sócrates, preparado para una primera publicación en Vercel. La versión inicial conserva las pantallas de inicio de sesión, registro y control de luz del proyecto original.

## Desarrollo local

Requiere una versión de Node compatible con Angular 21.

```bash
npm ci
npm start
```

En desarrollo, las solicitudes de la aplicación usan `http://localhost:3000/api`.

## Despliegue en Vercel

1. Importar este repositorio desde GitHub en Vercel.
2. Seleccionar el framework **Angular**, la rama `main` para producción y `feat/angular-vercel-deploy` para la vista previa.
3. La configuración del repositorio ejecuta `npm run build` y publica `dist/socrates-front/browser`.
4. Abrir `/login`, `/register` y `/light` directamente o recargar esas rutas para comprobar la navegación.

El frontend se publica como sitio estático. Las rutas se sirven con `index.html` y se resuelven en el navegador; `/light` sigue protegido por el guard de Angular.

**API pendiente:** la compilación de producción utiliza `/api` como origen relativo. Hasta desplegar la API, iniciar sesión, registrar usuarios y controlar el LED devolverán un error de red. Cuando la API tenga una URL HTTPS, se puede configurar un proxy para `/api` en `vercel.json` o actualizar `src/environments/environment.ts` y desplegar de nuevo. No se debe incluir ningún secreto de Supabase o JWT en el frontend.

## Próximas fases

- Persistir lecturas ambientales y alertas en Supabase.
- Añadir el panel de sensores y las explicaciones asistidas por IA.
- Exponer herramientas de consulta mediante un servidor MCP con acceso controlado.
