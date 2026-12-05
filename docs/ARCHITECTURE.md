# Architecture — JG Ferretería · Especial Banquetazo 2026

Estado: **arquitectura de las Fases 1–4 (decisiones D1–D8), adaptada a JG en la rama `jg-especial` (2026-12-04).** Sitio estático de una sola ruta (`/`) + 404 que reproduce el visor de catálogos de JG Ferretería (`../JG/src/pages/catalogos/[slug].astro`, `../JG/scripts/catalogos.mjs`).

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
| GitHub + Vercel | — | Estático. Cuentas a nombre de JG Ferretería, en un despliegue independiente; mientras tanto, proyecto solo local |

El pipeline (`scripts/catalogo.ts`) corre con Node directamente (eliminación de tipos nativa de Node 24), sin compilador intermedio; por eso las importaciones entre archivos `.ts` llevan extensión explícita.

## 2. Qué se reutiliza de JG y qué es nuevo

| Pieza | Origen | Cambio |
|---|---|---|
| Pipeline PDF → WebP 800/1600 + portada + `og.jpg` (pdfjs-dist, @napi-rs/canvas, sharp) | `scripts/catalogos.mjs` | Acepta varias fuentes (PDF y/o imágenes) en orden; genera miniaturas; `sharp` se declara como dependencia directa (en JG llega solo como transitiva de Astro) |
| Visor `page-flip`, flechas, teclado, indicador `aria-live` | `[slug].astro` | Sin cambios de comportamiento |
| Lupa (zoom) en `<dialog>` con niveles | `[slug].astro` | Se agrega pellizcar/arrastrar en móvil y retorno de foco |
| Pantalla completa, descarga de PDF | `[slug].astro` | Descarga por fuente (ver §3) |
| Zonas tocables con pin y WhatsApp prellenado | `[slug].astro`, `lib/catalogos.ts`, `lib/banners.ts` | El número sale de `tienda.whatsapp` |
| Lista "En esta revista" | `[slug].astro` | Agrupada por categoría, con precio confirmado opcional |
| **Miniaturas** | — | **Nuevo:** panel con imágenes de ~200 px, salta con `flip.flip(i)` |
| **Enlace directo `/?p=n` y compartir** | — | **Nuevo** (Fase 3) |
| Accesos por categoría | — | **Nuevo** (JG-1): agrupa secciones con la misma `categoria` |
| Portada y promociones con carrusel | — | **Nuevo** (JG-1): identidad JG; banners Mega Fin con vigencia propia (`src/scripts/carrusel.ts`) |

## 3. Modelo de datos (fuente única de verdad)

Un solo archivo: `content/catalogo.json`, validado por `src/lib/esquema.ts` (implementado en Fase 1), que usan la página y el pipeline. Resumen:

```ts
Catalogo = {
  sitio:   { titulo, descripcion },                    // <title>, description, Open Graph
  tienda:  { nombre, ciudad, lema?, whatsapp: /^52d{10}$/, redes: { nombre, url: 'https://…' }[] },
  evento:  { nombre, edicion, fechas?: { inicio, fin }, selloAutorizado },  // fechas solo si son oficiales
  revista: { titulo, lienzo: { ancho: 1296, alto: 864 }, fondo, pdfCompleto? },  // D8: 3:2
  secciones: Seccion[],                              // orden = orden de páginas del PDF
  promociones: Promocion[]
}
Seccion = {
  id, categoria,                                     // secciones con la misma categoría forman un acceso
  fuente: { tipo: 'pdf', archivo, paginas?: [desde, hasta] } | { tipo: 'imagenes', archivos: [...] },
  pdfDescargable?,
  vigencia: { inicio, fin, confirmada },
  zonas: { pagina, x, y, ancho, alto, tipo: 'producto'|'promocion', titulo, sku?, destacado?,
           precio?, precioAntes?, descuento?, enlace?: 'https://…'|'whatsapp:…' }[]
}
Promocion = { id, campana, titulo, archivo, vigencia: { inicio, fin, confirmada } }
```

Reglas que detienen el build: fechas invertidas; rutas de archivo fuera de `content/fuentes/` (`..`, absolutas, ``) o con extensión no permitida; WhatsApp que no sea 52 + 10 dígitos; redes que no sean https; ids repetidos entre secciones o entre promociones; zona fuera de la página o en una página que la sección no tiene; precio con vigencia sin confirmar; archivo referenciado inexistente de algo que se publica (lo verifica el pipeline; lo vencido no lo exige, así el PDF vencido puede quedar fuera de git). `BANQUETAZO_HOY` (vista previa con fecha simulada) detiene el build en Vercel y en CI. Secciones y promociones vencidas o sin confirmar se omiten, se informa el motivo y sus archivos se borran de `public/`.

**Promociones:** el pipeline genera WebP de 360/720 px (verticales) o 800/1600 px (horizontales) en `public/catalogo/promo/`, sin ampliar nunca el original, y escribe en el manifiesto el enlace a WhatsApp ya armado (`mensajePromocion`).

**Descarga del PDF:** `revista.pdfCompleto` da un botón global (flujo A); en el flujo B el botón descarga el `pdfDescargable` de la sección visible y la lista "En esta revista" ofrece el de cada categoría. No se genera un PDF combinado.

## 4. Estructura del proyecto

```
banquetazo-2026/
├─ content/
│  ├─ catalogo.json          # fuente única: sitio, tienda, evento, revista, secciones, promociones
│  └─ fuentes/               # PDF e imágenes originales (megafin/: 14 verticales + 1 horizontal)
├─ public/
│  ├─ catalogo/              # generado en build, no versionado: p001-800.webp, p001-1600.webp,
│  │                         #   miniaturas 240, promo/, catalogo.css, paginas.json
│  ├─ pdf/                   # PDFs descargables (copiados en build)
│  ├─ fonts/                 # Barlow y Barlow Condensed (latín) + licencias OFL
│  ├─ og-jg-banquetazo.jpg   # imagen para compartir (npm run og)
│  └─ favicon-32/192, apple-touch-icon (los de JG)
├─ src/
│  ├─ assets/jg/             # logo blanco y mascota de JG
│  ├─ assets/evento/         # logo Banquetazo (sello, solo con autorización)
│  ├─ components/            # Portada, BarraVisor, Miniaturas, Lupa, EnEsteCatalogo, Icono (.astro)
│  ├─ scripts/visor.ts       # page-flip, zoom, miniaturas, categorías, teclado, ?p=n, compartir
│  ├─ scripts/carrusel.ts    # flechas del carrusel de promociones
│  ├─ lib/                   # esquema.ts, whatsapp.ts, vigencia.ts, formato.ts
│  ├─ styles/                # tokens.css, global.css
│  └─ pages/
│     ├─ index.astro         # única ruta de contenido
│     └─ 404.astro           # mínima, enlaza a /
├─ scripts/catalogo.ts       # valida + fuentes → páginas (prebuild/predev)
├─ scripts/extraer-tabloide.ts # PDF de etiquetas "OFERTA" → secciones, zonas, SKU, precios e informe (npm run extraer)
├─ scripts/derivar-marca.ts  # uso puntual: logo recortado y favicons desde el original
├─ tests/                    # Vitest: esquema, vigencia, WhatsApp, pipeline
├─ docs/
├─ .claude/skills/           # impeccable, ui-ux-pro-max, design-system, brand: copias locales de JG, no versionadas (licencias sin declarar)
├─ vercel.json               # cabeceras de seguridad y caché
└─ .github/workflows/        # ci.yml, actualizar-vigencias.yml
```

Logo y mascota de JG son assets de la interfaz (`src/assets/jg/`). Los banners Mega Fin son contenido con vigencia: entran por `content/fuentes/megafin/` y el pipeline los publica solo dentro de sus fechas.

## 5. Rendering

- `index.astro` es HTML estático: portada, visor con todas las páginas como `<img>` (lazy), lista "En este catálogo".
- Scripts: `src/scripts/carrusel.ts` (0.4 KB gzip, siempre que haya promociones) y `src/scripts/visor.ts` (empaquetado por Astro desde `src/components/Visor.astro`), que activa page-flip, lupa, miniaturas, teclado, pantalla completa, enlace directo y compartir. Medido: 48 KB, 12 KB gzip (presupuesto ≤ 35 KB gzip).
- Enlace directo: `/?p=n` (query y no `#`, porque WhatsApp y otras apps conservan mejor la query). Se valida (`src/lib/enlace.ts`: entero entre 1 y el total) y se usa como `startPage` de page-flip. Al pasar página la URL se actualiza con `replaceState`, así Atrás sale del catálogo en vez de recorrerlo. La canónica sigue siendo `/`.
- Compartir: `navigator.share` si existe (cancelar no hace nada); si no, `navigator.clipboard.writeText` con aviso `role=status`; si el portapapeles falla, el aviso muestra el enlace.
- `index.astro` solo lee `public/catalogo/paginas.json`: el pipeline copia ahí el evento ya validado, así los escenarios de QA (`BANQUETAZO_CONTENIDO`) se construyen igual que el contenido real.
- Sin JS: páginas apiladas y enlaces funcionando.
- Vigencias se evalúan en build. Un redeploy diario (GitHub Actions `schedule` → Deploy Hook de Vercel guardado como secreto de GitHub) retira secciones vencidas. Si el evento dura pocos días, basta un redeploy manual.

## 6. Imágenes

- Originales de `Recursos/` nunca se modifican; se copian a `content/fuentes/` y el pipeline crea derivados.
- **page-flip exige que todas las hojas tengan la misma proporción.** El pipeline encaja cada página, sin recortar, en el lienzo común 3:2 horizontal (1296×864, referencia: tabloide de JG; D8) sobre `revista.fondo`.
- Página: WebP 800 px (≤ 150 KB) y 1600 px (solo zoom); miniatura 240 px (≤ 15 KB); `width`/`height` siempre declarados. Nombres por hash del origen (`<clave>-<ancho>.webp`): se reutilizan entre builds y se sirven con caché inmutable.
- PDF: pdf.js (`pdfjs-dist`) + `@napi-rs/canvas` rasterizan a 1600 px; sharp encaja en el lienzo, genera los tres tamaños. La imagen para compartir es fija de JG (`public/og-jg-banquetazo.jpg`, `npm run og`), sin fechas ni precios. Imágenes: sharp respeta la orientación EXIF.
- Zonas: se definen en % de la página **original**; el pipeline las traslada al lienzo y escribe `public/catalogo/catalogo.css` (una clase por zona).
- Banners Mega Fin: no son páginas de la revista; van como promociones en su proporción original. Solo se usan los 14 verticales únicos y el horizontal 60.

## 7. Despliegue y CI

- **GitHub:** repo a nombre de JG Ferretería, independiente del sitio principal de JG. La rama `jg-especial` sustituye a `main` solo cuando se apruebe.
- **CI (`ci.yml`):** `npm ci` → `npm run catalogo` → `astro check` → `vitest run` → `astro build` → verificación de que solo existen `/` y `404`.
- **Actualización programada (`actualizar-vigencias.yml`):** diaria a las 00:15 de Sabinas y manual; reconstruye para validar y, si el build pasa, llama al Deploy Hook de Vercel (secreto `VERCEL_DEPLOY_HOOK`). Sin el secreto avisa y no publica.
- **Vercel (`vercel.json`):** CSP `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; object-src 'none'; form-action 'none'; frame-ancestors 'none'`, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`; caché inmutable para `/_astro/*` y `/fonts/*`. Astro genera el CSS siempre como archivo (`inlineStylesheets: 'never'`) para cumplir `style-src 'self'`.
- **CSP y visor (resuelto en Fase 2):** las zonas se posicionan con `catalogo.css` generado (sin `style=`). page-flip 2.0.7 inyecta un `<style>` al cargarse: un plugin de Vite en `astro.config.mjs` elimina esa inyección (y rompe el build si cambia el código de la librería) y sus estilos se cargan desde `src/styles/page-flip.css`. El resto de estilos de page-flip y del visor se asignan por CSSOM, que la CSP permite. `assetsInlineLimit: 0` evita scripts en línea. Verificado en navegador con las cabeceras de `vercel.json`: 0 violaciones.
- En este equipo: Node 24 y git; **sin `gh` ni CLI de Vercel** (se usa la interfaz web).

## 8. Seguridad y privacidad

Sin formularios, cookies ni datos personales. WhatsApp con número validado por esquema y cada fragmento con `encodeURIComponent`. Ningún `innerHTML` con datos. Sin secretos en el repo (el Deploy Hook vive en los secretos de GitHub).

## 9. Exclusiones absolutas

Dashboard, panel administrativo, login, registro de usuarios, base de datos, API de backend, CMS, directorio comercial, fichas de comercio, páginas adicionales, material de otros comercios, pagos, formularios, búsqueda global, PWA.
