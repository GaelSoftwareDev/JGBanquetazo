# Informe de validación — Fase 1

Fecha: 2026-12-04 · Equipo: Windows 11, Node 24.20.0, npm, git. Todas las verificaciones se ejecutaron desde una instalación limpia (`rm -rf node_modules dist .astro public/catalogo` → `npm ci`).

## 1. Resultado

| Entregable exigido | Estado | Evidencia |
|---|---|---|
| Build correcto | ✅ | `npm run build`: 2 páginas, 154 KB en `dist/`, sin advertencias |
| Astro Check correcto | ✅ | `astro check`: 13 archivos, 0 errores, 0 advertencias, 0 sugerencias |
| Pruebas funcionando | ✅ | Vitest: 3 archivos, 22 pruebas, todas en verde |
| Repositorio independiente | ✅ local | `../banquetazo-2026/`, git `main`, commit inicial. Sin remoto: faltan las cuentas de CANACO Sabinas (D3) |
| Skills instaladas | ✅ local | 4 skills copiadas e idénticas al original (suma MD5 por carpeta); scripts ejecutados (ver §5) |
| Infraestructura preparada | ✅ | `vercel.json`, `ci.yml`, `actualizar-vigencias.yml` válidos; falta conectar GitHub/Vercel |
| Informe de validación | ✅ | Este documento |

## 2. Versiones y compatibilidad

| Paquete | Versión | Verificación |
|---|---|---|
| astro | 7.4.14 | `engines.node >= 22.23.4`; trae vite ^8.4, zod ^4.6, sharp ^0.35 (opcional) |
| typescript | 6.0.3 | `@astrojs/check` 0.9.12 exige `^5 \|\| ^6`; TypeScript 7.0.2 (latest) **no es compatible** |
| @astrojs/check | 0.9.12 | — |
| vitest | 5.1.2 | Peer `vite ^6 \|\| ^7 \|\| ^8` ✓; Node `^22.12 \|\| ^24` ✓ |
| @types/node | 24.x | Peer de vitest ✓ |
| Node mínimo del proyecto | ≥ 22.23.4 | `package.json#engines`; `.nvmrc` = 24 (CI) |

Sin versiones beta, rc ni experimentales. Sin Preact. `npm audit`: 0 vulnerabilidades (también sin dependencias de desarrollo).

## 3. Verificaciones funcionales

| Verificación | Resultado |
|---|---|
| Rutas generadas | Solo `index.html` y `404.html` (el CI lo verifica en cada push) |
| `content/catalogo.json` real | Válido; `secciones: []`; sin fechas → la portada dice "Fechas por confirmar" |
| Dato inválido detiene el build | Probado con `lienzo.ancho = -5` y una sección incompleta: `npm run build` sale con código 1 y lista cada error con su ruta; archivo restaurado |
| Pipeline (Node con tipos nativos) | `npm run catalogo` valida, verifica archivos, informa secciones omitidas y genera `public/catalogo/paginas.json` |
| Fecha de vigencia | Se calcula en la zona horaria de Sabinas (America/Monterrey), no en UTC del servidor (probado) |
| Logo y favicons | Derivados del original (MD5 `1fb0d78d…`, sin cambios); logo 750×718 sin margen; WebP servido 9 KB (1×) / 19 KB (2×) |
| Figtree | Variable 300–900, subconjunto latino (incluye á é í ó ú ñ ¿ ¡), 20 KB, licencia OFL incluida; el navegador la reporta `loaded` |

## 4. Revisión visual (Playwright contra `astro preview`)

| Viewport | Resultado |
|---|---|
| 390 × 844 (celular) | Portada, título, "Fechas por confirmar", estado vacío y pie legibles; sin desplazamiento horizontal |
| 1280 × 800 (escritorio) | Logo y título en línea, estado vacío centrado, pie fijo al fondo |
| `/no-existe` | Página 404 con estado HTTP 404 y botón "Ir al catálogo" |

En `/`: 0 scripts, 0 estilos en línea, 1 `<h1>`, 0 errores de consola. Peso: HTML 974 B gzip; CSS total ~1.7 KB gzip.

## 5. Skills

| Skill | Verificación |
|---|---|
| impeccable | SKILL.md válido; 5 scripts de Node pasan `node --check` |
| ui-ux-pro-max | Búsqueda funcional (`search.py "touch target mobile accessibility"` devuelve resultados). Su suite propia: 130 de 132 pruebas pasan; 2 módulos de prueba no se pueden importar, **igual en el original de JG** (falla preexistente) |
| design-system | `validate-tokens.cjs --dir src/`: sin violaciones de tokens |
| brand | SKILL.md válido. Menciona `scripts/inject-brand-context.cjs` y `validate-asset.cjs`, que **no existen en el original de JG** (falla preexistente); sus guías de referencia sí están |

Quedan **fuera de git** (`.gitignore`): 3 de 4 no declaran licencia, así que no se redistribuyen en un repositorio que será de CANACO Sabinas. Los originales de JG quedaron intactos (verificado por suma MD5).

## 6. Seguridad

- CSP estricta (`script-src 'self'; style-src 'self'`, sin `unsafe-inline`), HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` en `vercel.json`. **Las cabeceras solo se pueden verificar en un despliegue de Vercel** (pendiente).
- CSS siempre en archivos (`inlineStylesheets: 'never'`) para cumplir la CSP.
- Sin secretos en el repositorio (búsqueda de `api_key|secret|token|password`: 0 coincidencias). El Deploy Hook irá como secreto de GitHub.
- Rutas de archivos del catálogo validadas contra `..`, rutas absolutas y extensiones no permitidas.

## 7. Pendiente (no bloquea Fase 2, sí el lanzamiento)

1. Cuentas de GitHub y Vercel de CANACO Sabinas → subir el repo, correr el CI remoto, conectar Vercel, crear `VERCEL_DEPLOY_HOOK`, verificar cabeceras y probar en Android real.
2. Dominio definitivo (hoy `site` apunta a `banquetazo-2026.vercel.app`, provisional).
3. `og:image` provisional (favicon 192): Fase 2 genera `og.jpg` 1200×630.
4. Fechas oficiales del evento y material de los comercios.

## 8. Riesgos detectados para fases siguientes

- **CSP y zonas tocables (Fase 3):** la referencia de JG posiciona zonas con atributos `style`, que esta CSP bloquea. Se resolverá sin relajar la política (ver `ARCHITECTURE.md` §7).
- **page-flip** podría escribir estilos con `setAttribute('style')` (bloqueado) en lugar de CSSOM (permitido): verificar al instalarlo en Fase 3.
