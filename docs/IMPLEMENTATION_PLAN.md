# Implementation Plan — JG Ferretería · Especial Banquetazo 2026

> **Cambio de enfoque (2026-12-04):** el producto pasó de catálogo general del evento (CANACO) a página de **JG Ferretería**. Ver `PROPUESTA_JG_ESPECIAL.md` y §2bis. Las Fases 0–4 se conservan abajo como historia; la versión CANACO queda en `main` y en la etiqueta `banquetazo-canaco-fase4`. D3 y D4 quedan reemplazadas: cuentas a nombre de JG, y tipografía Barlow y Barlow Condensed.

**Regla:** ninguna fase arranca sin aprobación explícita de la anterior. Cada fase termina con build verde, revisión en celular real y entrega al cliente. Alcance: una sola ruta `/` con portada + visor de revista (`PRODUCT_BRIEF.md`).

## 1. Herramientas disponibles (verificadas el 2026-12-04)

### En esta sesión
| Herramienta | Tipo | Uso |
|---|---|---|
| `Plan` | Agente | Detallar cada fase antes de ejecutarla |
| `Explore` | Agente | Ubicar en `../JG` las piezas del visor a portar |
| `general-purpose` | Agente | Tareas de varios pasos (port del pipeline) |
| `web-fetch` | Agente | Documentación oficial (migración de Astro, page-flip, Vercel) |
| `claude-code-guide` | Agente | Configuración de Claude Code en el repo nuevo |
| `run` | Skill | Levantar `astro dev` y verificar en la app real |
| `code-review`, `security-review`, `simplify` | Skills | Revisión de cada PR |
| `ponytail-review` / `ponytail-audit` | Skills | Evitar sobreingeniería y peso extra |
| `pdf` | Skill | Revisar PDFs de los comercios |
| Playwright (MCP) | Servidor MCP | QA del visor en 390 px y 1280 px contra `http://localhost` |
| `claude-in-chrome`, `built-in-browser` | Skills | Pruebas manuales |
| `find-skills` | Skill | Solo si surge una necesidad concreta |

### En `../JG/.claude/skills/` (copiar al repo nuevo si se aprueba, D5)
`impeccable` (pulido y crítica de interfaz), `ui-ux-pro-max` (UX y accesibilidad), `design-system` (tokens), `brand` (consistencia). Se descartan `ui-styling` (shadcn/Tailwind), `banner-design`, `slides` y `design` por estar fuera del alcance. No hay agentes personalizados. Sin `gh` ni CLI de Vercel en el equipo.

## 2. Fases

### Fase 0 — Investigación y planificación ✅ cerrada (2026-12-04)
Identidad confirmada, alcance de una sola ruta y decisiones D1–D8 aprobadas.

### Fase 1 — Base del proyecto ✅ aprobada (2026-12-04, `docs/VALIDACION_FASE_1.md`)
Repo, Astro, TS estricto, esquema Zod, CI, Vercel, página `/` mínima con portada del evento y estado vacío.

### Fase 2 — Motor de revista digital ✅ aprobada (2026-12-04, commit `2dabc2e`, `docs/VALIDACION_FASE_2.md`)
La autorización de Fase 2 unió el pipeline y el visor (antes Fases 2 y 3). Entregado: pipeline de ambos flujos, visor page-flip con miniaturas, lupa, teclado, táctil, reducción de movimiento, zonas por CSS generado y escenarios de QA. Pendiente de la antigua Fase 3: `#p=n`, compartir y prueba en Android real.

#### Plan original — Pipeline de páginas
- Portar `../JG/scripts/catalogos.mjs` → `scripts/catalogo.ts`: varias secciones (PDF e imágenes), normalización de proporción, WebP 800/1600, miniaturas 200 px, `og.jpg`, `paginas.json`, salto si nada cambió.
- Pruebas: esquema, vigencia, orden y numeración de páginas, zonas fuera de rango.
- **Gate:** con el material disponible (JG) se generan las páginas y el build falla ante datos inválidos.

#### Plan original — Visor
- Portar el visor de JG: page-flip, flechas, teclado, indicador, zoom, pantalla completa, descarga de PDF, zonas → WhatsApp, lista "En este catálogo", modo sin JS.
- Nuevo: miniaturas, `#p=n`, compartir, pellizcar en el zoom.
- **Gate:** probado en Android real desde WhatsApp; JS ≤ 35 KB gzip; teclado y lector de pantalla en zoom y miniaturas.
- Herramientas: Playwright, `impeccable`, `ui-ux-pro-max`, `code-review`.

### Fase 3 (autorizada 2026-12-04) — Refinamiento visual y experiencia ✅ aprobada (commit `f693c6b`, `docs/VALIDACION_FASE_3.md`)
Cubre la antigua Fase 4 más lo pendiente del visor: portada, barra y controles del visor, miniaturas, lupa, estados de carga/error, experiencia móvil, `/?p=n`, compartir con alternativa de copiar enlace. Capturas en `docs/capturas/fase-3/`.

### Fase 4 (autorizada 2026-12-04) — Preparación de lanzamiento ✅ candidato entregado, en revisión (`docs/VALIDACION_FASE_4.md`)
Impeccable doctor, inspección de contenido (sin contenido confirmado: candidato con estado vacío), imagen Open Graph propia, revisión funcional, freno contra QA en producción y checklist de GitHub/Vercel/dominio. Sin despliegue.

### Plan original — Diseño e identidad
- Tokens del Banquetazo (`DESIGN.md`), portada del evento, barra del visor, estados vacío/carga/error, favicons y Open Graph derivados del logo.
- **Gate:** revisión visual del cliente en celular y escritorio; contrastes verificados.

## 2bis. Etapas JG (rama `jg-especial`)

| Etapa | Contenido | Estado |
|---|---|---|
| JG-0 | Auditoría y propuesta (`PROPUESTA_JG_ESPECIAL.md`) | ✅ aprobada (commit `d31c7fd`) |
| JG-1 | Identidad JG, portada, promociones Mega Fin con vigencia y caducidad, categorías en el visor, revista en espera, OG, documentación y capturas | ✅ entregada, **en revisión** (`VALIDACION_JG_1.md`) |
| JG-2 | Extractor del tabloide (`npm run extraer`), 17 secciones y 141 zonas del PDF de noviembre (vencidas, no se publican), SKU y destacados en el visor. Ver `VALIDACION_JG_2.md` | ✅ `c03ad25` |
| JG-3 | Revista editorial generada: 119 productos del tabloide; se publican los 48 con foto oficial del fabricante en 14 páginas (4 por página), vigencia comercial confirmada 4–7 dic 2026. Ver `VALIDACION_JG_3.md` | ✅ en revisión; falta autorización de fotos |
| JG-3 | Cuentas de GitHub y Vercel de JG, dominio, Deploy Hook, prueba en Android real y lanzamiento | ⏸ espera aprobación y cuentas |

Las Fases 5–7 de abajo corresponden al plan CANACO y quedan sustituidas por JG-2 y JG-3.

### Fase 5 — Contenido real
- Integrar el material confirmado de cada comercio, zonas y números de WhatsApp; páginas del organizador si las entrega.
- **Gate:** cada comercio aprueba sus páginas, precios y WhatsApp.

### Fase 6 — QA y lanzamiento
- Playwright E2E del visor, WCAG 2.2 AA, Lighthouse, `security-review`, `ponytail-audit`, cabeceras en producción, dominio.
- **Gate:** criterios de `REQUIREMENTS.md` §4.

### Fase 7 — Operación del evento
- Altas o retiros de páginas vía PR durante la campaña; cierre del evento (catálogo marcado como terminado).

## 3. Fase 1 — en ejecución (autorizada el 2026-12-04)

### Decisiones aprobadas
| # | Decisión |
|---|---|
| D1 | Astro 7.4.14, SSG, TypeScript estricto, Zod; sin beta ni experimental; Node ≥ 22.23.4. TypeScript fijado en 6.0.3 por compatibilidad con `@astrojs/check` |
| D2 | Proyecto independiente en `../banquetazo-2026/`; JG y `Recursos/` no se modifican |
| D3 | GitHub y Vercel preferentemente de CANACO Sabinas con acceso administrativo del desarrollador; mientras no existan, proyecto solo local |
| D4 | Figtree autoalojada con su licencia OFL |
| D5 | `impeccable`, `ui-ux-pro-max`, `design-system`, `brand` instaladas en el repo |
| D6 | Sin Preact: Astro + TypeScript + JavaScript nativo + page-flip |
| D7 | Dos flujos de entrada: (A) un PDF completo; (B) varios PDF e imágenes por comercio |
| D8 | Lienzo 3:2 horizontal (1296×864, tabloide de JG); ajuste proporcional sin recortar; se revisa con materiales nuevos. **Actualizado 2026-12-05:** la revista editorial de JG usa lienzo vertical 2:3 (864×1296), 4 productos por página |

### Pasos (actualizados según D1–D8)
1. `../banquetazo-2026/`, `git init -b main`, `.gitignore`, `.gitattributes` (LF), `.nvmrc` (24).
2. Astro 7.4.14 con dependencias exactas; `tsconfig` extendiendo `astro/tsconfigs/strict`; sin integraciones.
3. Scripts `dev`, `build`, `preview`, `check`, `test`, `catalogo`; `predev`/`prebuild` ejecutan el pipeline.
4. `src/lib/esquema.ts` (flujos A y B, vigencias, zonas, recursos) y `content/catalogo.json` real (sin fechas hasta su confirmación, `secciones: []`); `scripts/catalogo.ts` valida, verifica archivos y genera el manifiesto (la conversión a páginas es Fase 2).
5. `index.astro` (portada + estado vacío) y `404.astro`; logo recortado y favicons derivados del logo oficial; Figtree autoalojada; tokens de `DESIGN.md`.
6. Vitest: esquema, vigencia, WhatsApp y pipeline.
7. `vercel.json` con cabeceras; `ci.yml`; `actualizar-vigencias.yml` (reconstrucción programada).
8. `docs/`, `CLAUDE.md`, `README.md` y skills en el repo.
9. Publicación en GitHub y conexión a Vercel: **pendiente de las cuentas de CANACO Sabinas (D3)**; el proyecto queda listo para conectarse.

### Definición de terminado
- `check`, `test` y `build` en verde en local (y en CI cuando exista el repo remoto).
- El sitio tiene exactamente las rutas `/` y `404`.
- Ningún recurso de JG en el repo (llega en Fase 2/5 como sección).
- Informe de validación entregado (`docs/VALIDACION_FASE_1.md`).
- Preview de Vercel y prueba en Android real: al conectar las cuentas.
