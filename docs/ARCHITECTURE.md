# Architecture — Catálogo digital de El Banquetazo Comercial 2026

Estado: **aprobada (decisiones D1–D8 del 2026-12-04); implementada la base en Fase 1.** Sitio estático de una sola ruta (`/`) + 404 que reproduce el visor de catálogos de JG Ferretería (`../JG/src/pages/catalogos/[slug].astro`, `../JG/scripts/catalogos.mjs`).

## 1. Stack aprobado y versiones fijadas

| Pieza | Versión exacta | Motivo / compatibilidad verificada |
|---|---|---|
| Node.js | ≥ 22.23.4 (`engines`); `.nvmrc` = 24 | Mínimo exigido por Astro 7.4.14; local y CI con Node 24 |
| **Astro** (SSG, `output: 'static'`) | 7.4.14 | Estable, sin beta/experimental; trae Vite 8 y Zod 4 |
| **TypeScript** estricto | 6.0.3 | `@astrojs/check` 0.9.12 solo admite TypeScript `^5 \|\| ^6`: **no se usa TypeScript 7** |
| `@astrojs/check` | 0.9.12 | `astro check` |
| **Zod** | 4.x vía `astro/zod` | Sin dependencia extra; importable también desde Node puro |
| Vitest | 5.1.2 | Compatible con Vite 8 |
| `sharp` | 0.35.x (opcional de Astro) | Optimización de imágenes; se declarará directa en Fase 2 al usarla en el pipeline |
| **page-flip** | 2.0.7 (se instala en Fase 3) | Probado en JG |
| **Preact** | — | **Eliminado (D6):** Astro + TypeScript + JavaScript nativo + page-flip |
| GitHub + Vercel | — | Estático, preview por PR. Cuentas preferentemente de CANACO Sabinas (D3); mientras tanto, proyecto solo local |

El pipeline (`scripts/catalogo.ts`) corre con Node directamente (eliminación de tipos nativa de Node 24), sin compilador intermedio; por eso las importaciones entre archivos `.ts` llevan extensión explícita.

## 2. Qué se reutiliza de JG y qué es nuevo

| Pieza | Origen | Cambio |
|---|---|---|
| Pipeline PDF → WebP 800/1600 + portada + `og.jpg` (pdfjs-dist, @napi-rs/canvas, sharp) | `scripts/catalogos.mjs` | Acepta varias fuentes (PDF y/o imágenes) en orden; genera miniaturas; `sharp` se declara como dependencia directa (en JG llega solo como transitiva de Astro) |
| Visor `page-flip`, flechas, teclado, indicador `aria-live` | `[slug].astro` | Sin cambios de comportamiento |
| Lupa (zoom) en `<dialog>` con niveles | `[slug].astro` | Se agrega pellizcar/arrastrar en móvil y retorno de foco |
| Pantalla completa, descarga de PDF | `[slug].astro` | Descarga por fuente (ver §3) |
| Zonas tocables con pin y WhatsApp prellenado | `[slug].astro`, `lib/catalogos.ts`, `lib/banners.ts` | El número sale del comercio dueño de la página |
| Lista "En este catálogo" | `[slug].astro` | Agrupada por comercio, con precio confirmado opcional |
| **Miniaturas** | — | **Nuevo:** panel con imágenes de ~200 px, salta con `flip.flip(i)` |
| **Enlace directo `/?p=n` y compartir** | — | **Nuevo** (Fase 3) |
| Portada del evento | — | **Nuevo**, con identidad del Banquetazo |

## 3. Modelo de datos (fuente única de verdad)

Un solo archivo: `content/catalogo.json`, validado por `src/lib/esquema.ts` (implementado en Fase 1), que usan la página y el pipeline. Resumen:

```ts
Catalogo = {
  evento:  { nombre, edicion, descripcion, fechas?: { inicio, fin }, organizador? },  // sin fechas: "Fechas por confirmar"
  revista: { titulo, lienzo: { ancho: 1296, alto: 864 }, fondo: '#FFFFFF', pdfCompleto? },  // D8: 3:2
  secciones: Seccion[]                               // orden = orden de páginas
}
Seccion = {
  id: 'minusculas-con-guiones',
  propietario: { tipo: 'comercio', nombre, whatsapp?: /^52\d{10}$/ } | { tipo: 'evento' },
  fuente: { tipo: 'pdf', archivo, paginas?: [desde, hasta] }   // flujo A: varias secciones del mismo PDF
        | { tipo: 'imagenes', archivos: [...] },               // flujo B: material por comercio
  pdfDescargable?,
  vigencia: { inicio, fin, confirmada },
  zonas: { pagina, x, y, ancho, alto, tipo: 'producto'|'promocion', titulo,
           precio?, precioAntes?, descuento?, enlace?: 'https://…'|'whatsapp:…' }[]
}
```

Reglas que detienen el build: fechas invertidas; rutas de archivo fuera de `content/fuentes/` (`..`, absolutas, `\`) o con extensión no permitida; WhatsApp que no sea 52 + 10 dígitos; ids repetidos; zona fuera de la página o en una página que la sección no tiene; precio con vigencia sin confirmar; zona sin enlace en un propietario sin WhatsApp; archivo referenciado inexistente (lo verifica el pipeline). Secciones vencidas o sin confirmar se omiten y se informa el motivo.

**Descarga del PDF:** `revista.pdfCompleto` da un botón global (flujo A); en el flujo B el botón descarga el `pdfDescargable` de la sección visible y la lista "En este catálogo" ofrece el de cada comercio. No se genera un PDF combinado.

## 4. Estructura del proyecto

```
banquetazo-2026/
├─ content/
│  ├─ catalogo.json          # fuente única: evento + secciones + zonas
│  └─ fuentes/<seccion>/     # PDF e imágenes originales de cada comercio
├─ public/
│  ├─ catalogo/              # generado en build, no versionado: p001-800.webp, p001-1600.webp,
│  │                         #   p001-200.webp (miniatura), catalogo.css, paginas.json
│  ├─ pdf/                   # PDFs descargables (copiados en build)
│  ├─ fonts/                 # Figtree variable (latín) + licencia OFL
│  └─ favicon-32/192, apple-touch-icon (derivados del logo Banquetazo)
├─ src/
│  ├─ assets/evento/         # logo Banquetazo y derivados (única identidad global)
│  ├─ components/            # Portada, BarraVisor, Miniaturas, Lupa, EnEsteCatalogo, Icono (.astro)
│  ├─ scripts/visor.ts       # page-flip, zoom, miniaturas, teclado, ?p=n, compartir
│  ├─ lib/                   # esquema.ts, whatsapp.ts, vigencia.ts, formato.ts
│  ├─ styles/                # tokens.css, global.css
│  └─ pages/
│     ├─ index.astro         # única ruta de contenido
│     └─ 404.astro           # mínima, enlaza a /
├─ scripts/catalogo.ts       # valida + fuentes → páginas (prebuild/predev)
├─ scripts/derivar-marca.ts  # uso puntual: logo recortado y favicons desde el original
├─ tests/                    # Vitest: esquema, vigencia, WhatsApp, pipeline
├─ docs/
├─ .claude/skills/           # impeccable, ui-ux-pro-max, design-system, brand: copias locales de JG, no versionadas (licencias sin declarar)
├─ vercel.json               # cabeceras de seguridad y caché
└─ .github/workflows/        # ci.yml, actualizar-vigencias.yml
```

Los recursos de un comercio (banners Mega Fin, mascota de JG) **no existen como assets de la interfaz**: entran solo como páginas de su sección a través de `content/fuentes/<seccion>/`.

## 5. Rendering

- `index.astro` es HTML estático: portada, visor con todas las páginas como `<img>` (lazy), lista "En este catálogo".
- Un único script (`src/scripts/visor.ts`, empaquetado por Astro desde `src/components/Visor.astro`) activa page-flip, lupa, miniaturas, teclado, pantalla completa, enlace directo y compartir. Medido: 48 KB, 12 KB gzip (presupuesto ≤ 35 KB gzip).
- Enlace directo: `/?p=n` (query y no `#`, porque WhatsApp y otras apps conservan mejor la query). Se valida (`src/lib/enlace.ts`: entero entre 1 y el total) y se usa como `startPage` de page-flip. Al pasar página la URL se actualiza con `replaceState`, así Atrás sale del catálogo en vez de recorrerlo. La canónica sigue siendo `/`.
- Compartir: `navigator.share` si existe (cancelar no hace nada); si no, `navigator.clipboard.writeText` con aviso `role=status`; si el portapapeles falla, el aviso muestra el enlace.
- `index.astro` solo lee `public/catalogo/paginas.json`: el pipeline copia ahí el evento ya validado, así los escenarios de QA (`BANQUETAZO_CONTENIDO`) se construyen igual que el contenido real.
- Sin JS: páginas apiladas y enlaces funcionando.
- Vigencias se evalúan en build. Un redeploy diario (GitHub Actions `schedule` → Deploy Hook de Vercel guardado como secreto de GitHub) retira secciones vencidas. Si el evento dura pocos días, basta un redeploy manual.

## 6. Imágenes

- Originales de `Recursos/` nunca se modifican; se copian a `content/fuentes/` y el pipeline crea derivados.
- **page-flip exige que todas las hojas tengan la misma proporción.** El pipeline encaja cada página, sin recortar, en el lienzo común 3:2 horizontal (1296×864, referencia: tabloide de JG; D8) sobre `revista.fondo`. La decisión se revisa al recibir materiales de otros comercios.
- Página: WebP 800 px (≤ 150 KB) y 1600 px (solo zoom); miniatura 240 px (≤ 15 KB); `width`/`height` siempre declarados. Nombres por hash del origen (`<clave>-<ancho>.webp`): se reutilizan entre builds y se sirven con caché inmutable.
- PDF: pdf.js (`pdfjs-dist`) + `@napi-rs/canvas` rasterizan a 1600 px; sharp encaja en el lienzo, genera los tres tamaños. La imagen para compartir es fija del evento (`public/og-banquetazo.jpg`, `npm run og`), nunca una página de comercio. Imágenes: sharp respeta la orientación EXIF.
- Zonas: se definen en % de la página **original**; el pipeline las traslada al lienzo y escribe `public/catalogo/catalogo.css` (una clase por zona).
- Banners verticales 1134×3402 de JG: entran como páginas de su sección solo si el cliente lo pide; se ajustan proporcionalmente dentro del lienzo 3:2 sin recortar (D8).
- Solo se usan los 14 banners únicos.

## 7. Despliegue y CI

- **GitHub:** repo `banquetazo-2026`, `main` protegida, PR por fase. Propietario: CANACO Sabinas, con acceso administrativo del desarrollador (D3).
- **CI (`ci.yml`):** `npm ci` → `npm run catalogo` → `astro check` → `vitest run` → `astro build` → verificación de que solo existen `/` y `404`.
- **Actualización programada (`actualizar-vigencias.yml`):** diaria a las 00:15 de Sabinas y manual; reconstruye para validar y, si el build pasa, llama al Deploy Hook de Vercel (secreto `VERCEL_DEPLOY_HOOK`). Sin el secreto avisa y no publica.
- **Vercel (`vercel.json`):** CSP `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; object-src 'none'; form-action 'none'; frame-ancestors 'none'`, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`; caché inmutable para `/_astro/*` y `/fonts/*`. Astro genera el CSS siempre como archivo (`inlineStylesheets: 'never'`) para cumplir `style-src 'self'`.
- **CSP y visor (resuelto en Fase 2):** las zonas se posicionan con `catalogo.css` generado (sin `style=`). page-flip 2.0.7 inyecta un `<style>` al cargarse: un plugin de Vite en `astro.config.mjs` elimina esa inyección (y rompe el build si cambia el código de la librería) y sus estilos se cargan desde `src/styles/page-flip.css`. El resto de estilos de page-flip y del visor se asignan por CSSOM, que la CSP permite. `assetsInlineLimit: 0` evita scripts en línea. Verificado en navegador con las cabeceras de `vercel.json`: 0 violaciones.
- En este equipo: Node 24 y git; **sin `gh` ni CLI de Vercel** (se usa la interfaz web).

## 8. Seguridad y privacidad

Sin formularios, cookies ni datos personales. WhatsApp con número validado por esquema y cada fragmento con `encodeURIComponent`. Ningún `innerHTML` con datos. Sin secretos en el repo (el Deploy Hook vive en los secretos de GitHub).

## 9. Exclusiones absolutas

Dashboard, panel administrativo, login, registro de usuarios, base de datos, API de backend, CMS, directorio comercial, fichas de comercio, rutas de promociones/comercios/premios, pagos, formularios, búsqueda global, PWA.
