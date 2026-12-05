# banquetazo-2026

Catálogo/revista digital interactiva de **El Banquetazo Comercial 2026** (Sabinas, Coahuila). Trabaja en español.

## Alcance (no negociable)

- Sitio estático con **exactamente dos rutas: `/` y la página 404.** El CI falla si aparece otra.
- Una sola experiencia: portada del evento + visor de revista (page-flip, zoom, miniaturas, pantalla completa, descarga de PDF, zonas a WhatsApp, lista "En este catálogo").
- **Prohibido:** dashboard, panel administrativo, login, registro, base de datos, API de backend, CMS, directorio, páginas de comercio, rutas de promociones/comercios/premios, formularios, **Preact** u otro framework de interfaz.

## Stack (versiones exactas, ver docs/ARCHITECTURE.md §1)

Astro 7.4.14 (SSG) · TypeScript 6.0.3 estricto (no subir a 7: `@astrojs/check` 0.9.12 no lo admite) · Zod 4 desde `astro/zod` · Vitest 5.1.2 · page-flip 2.0.7 (Fase 3) · Node ≥ 22.23.4 (`.nvmrc` 24). JavaScript nativo para interacciones. Sin dependencias nuevas sin necesidad medible.

## Datos

- Fuente única: `content/catalogo.json`, validada por `src/lib/esquema.ts`. Un dato inválido detiene el build.
- Material de cada comercio en `content/fuentes/<seccion>/`; `scripts/catalogo.ts` (predev/prebuild) valida, verifica archivos y genera `public/catalogo/` (no versionado).
- **Datos reales o nada:** ningún precio, fecha, WhatsApp o comercio sin fuente confirmada. Precios solo con `vigencia.confirmada: true`.
- Los originales viven fuera del repo (`../JGCatalogo/Recursos/`): nunca se modifican; los derivados se generan con scripts y se documenta su origen.

## Identidad (docs/DESIGN.md)

- Paleta del logo del Banquetazo: azul índigo `#32399D`, rojo `#D40526`, blanco (tokens en `src/styles/tokens.css`). Tipografía Figtree autoalojada (OFL).
- Recursos de JG Ferretería (banners Mega Fin, mascota martillo, logos JG) **solo como páginas de la sección de JG** dentro de la revista; nunca en la interfaz, la portada ni para representar a CANACO o al conjunto de comercios.
- Nunca texto rojo sobre azul (1.74:1) ni amarillo sobre blanco.

## Seguridad

CSP estricta en `vercel.json` (`script-src 'self'`, `style-src 'self'`): sin scripts ni estilos en línea; Astro genera el CSS como archivo (`inlineStylesheets: 'never'`). Sin `innerHTML` con datos. WhatsApp con `encodeURIComponent` y número validado. Sin secretos en archivos (el Deploy Hook vive en los secretos de GitHub).

## Calidad antes de entregar

`npm run check` · `npm test` · `npm run build` en verde; revisar en 390 px y 1280 px (Playwright contra `http://localhost`, no `file://`); probar en Android real cuando haya preview.

## Proceso

Fases con aprobación explícita (`docs/IMPLEMENTATION_PLAN.md`). No iniciar una fase sin el visto bueno de la anterior. Skills del proyecto en `.claude/skills/` (`impeccable`, `ui-ux-pro-max`, `design-system`, `brand`): instaladas localmente desde `../JG/.claude/skills/` y fuera de git porque 3 de 4 no declaran licencia; para reinstalarlas, copiarlas resolviendo enlaces (`cp -rL`).
