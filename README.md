# JG Ferretería — Especial Banquetazo 2026

Página web de una sola ruta (`/`) de **JG Ferretería** para su participación en el Banquetazo Comercial 2026 (Sabinas, Coahuila). Muestra las promociones vigentes de JG (banners Mega Fin) y la revista digital de productos con zoom, accesos por categoría, enlaces directos y pedidos por WhatsApp.

- **Rama de trabajo:** `jg-especial`.
- **Versión anterior:** el catálogo general del Banquetazo (enfoque CANACO) queda en `main` y en la etiqueta `banquetazo-canaco-fase4`.

Requisitos: Node ≥ 22.23.4 (recomendado 24, ver `.nvmrc`).

```sh
npm ci
npm run dev        # desarrollo (valida el catálogo antes de iniciar)
npm run build      # genera dist/ (valida y procesa el catálogo antes)
npm run preview    # sirve dist/ (sin las cabeceras de vercel.json)
npm run check      # tipos (astro check)
npm test           # Vitest
npm run catalogo   # valida content/catalogo.json y genera páginas, miniaturas, promociones y manifiesto
npm run og         # regenera public/og-jg-banquetazo.jpg (imagen para compartir)
npm run qa:escenarios   # material de prueba en qa/escenarios/ (no versionado)
BANQUETAZO_CONTENIDO=qa/escenarios/pdf-unico npm run build   # construir con un escenario (nunca en producción)
```

## Contenido: una sola fuente, `content/catalogo.json`

El esquema está en `src/lib/esquema.ts`. Un dato inválido detiene el build con la lista de errores.

| Bloque | Qué es |
|---|---|
| `sitio` | Título y descripción para buscadores y vista previa |
| `tienda` | JG Ferretería: ciudad, lema, WhatsApp (`52` + 10 dígitos) y redes oficiales (https) |
| `evento` | Banquetazo Comercial 2026. `fechas` solo si son oficiales; `selloAutorizado: true` solo con permiso para usar su logo |
| `revista` | Título y lienzo de página (revista JG: vertical 2:3, 864×1296; lo escribe `npm run revista`) |
| `secciones` | Grupos de páginas de la revista, cada uno con su `categoria`, su `fuente` (PDF con rango `paginas: [desde, hasta]`, o imágenes), su `vigencia` y sus zonas tocables |
| `promociones` | Banners con `campana`, `titulo` (texto del banner), `archivo` y su `vigencia` propia |

**Reglas:**

- Una sección o promoción sin `vigencia.confirmada`, o fuera de sus fechas (hora de Sabinas), **no se publica** y sus archivos se borran de `public/`. El cron diario (`actualizar-vigencias.yml`) reconstruye el sitio para que Mega Fin desaparezca solo el 8 de diciembre.
- **No hay precios sin vigencia confirmada.** El esquema rechaza `precio` en zonas de secciones sin confirmar.
- Las zonas se miden en % de la página original. Sin `enlace` abren WhatsApp con: *Hola, vi "producto" (SKU n) en la revista Especial Banquetazo 2026 (pág. n) y me interesa.*
- Los originales van en `content/fuentes/` y nunca se modifican. Mega Fin usa un banner de cada par idéntico (`1, 3, …, 27`) y el horizontal `60`.

### Revista editorial (JG-3)

La revista son páginas editoriales generadas, una categoría por sección, con foto, marca/modelo, precio de oferta, precio anterior (solo si el tabloide lo confirma) y SKU. Precios: los del tabloide `Recursos/tabloides.pdf`, con la **vigencia comercial confirmada del 4 al 7 de diciembre de 2026** (el PDF imprime 13–17 nov; esa fecha no se usa). El 8 de diciembre el build ya no publica ninguna página.

| Archivo | Qué es |
|---|---|
| `content/fuentes/jg/productos.json` | Inventario extraído del tabloide (119 productos, con su página de origen) |
| `content/fuentes/jg/fichas.json` | Vigencia comercial + marca, modelo y foto (o motivo sin foto) por producto, con procedencia |
| `content/fuentes/jg/fotos/` | Fotos descargadas de los sitios oficiales (WebP ≤ 900 px) |
| `content/fuentes/jg/revista/` | Páginas generadas (1944×1296 WebP) que consume `npm run catalogo` |
| `docs/REVISTA_EDITORIAL.md` | Inventario, procedencia de fotos y lista sin foto (generado) |

```bash
# 1. Solo si cambia el tabloide (PDF local, no versionado, en content/fuentes/jg/revista.pdf)
npm run extraer -- content/fuentes/jg/revista.pdf --vigencia 2026-11-13:2026-11-17 --correcciones content/fuentes/jg/correcciones.json --productos content/fuentes/jg/productos.json
# 2. Fotos nuevas (--descargar) y páginas + secciones de content/catalogo.json + docs/REVISTA_EDITORIAL.md
npm run revista -- --descargar
# 3. Build normal
npm run build
```

`npm run revista` usa `--use-system-ca` porque el sitio de Coflex no envía su certificado intermedio; la verificación TLS nunca se desactiva. Un producto sin ficha, una ficha sin producto o una ficha con foto y motivo a la vez detienen el script. Sin vigencia confirmada en `fichas.json` las zonas quedan sin precio.

Vista previa con otra fecha (bloqueada en Vercel y en CI): `BANQUETAZO_HOY=2026-12-08 npm run build` debe dejar la revista vacía.

## Marca

| Recurso | Origen |
|---|---|
| `src/assets/jg/logo-jg-blanco.png` | `../JGCatalogo/Recursos/LOGO BLANCO JG.png`, solo sin el margen transparente (recorte sin pérdida, 3197×950) |
| `src/assets/jg/mascota-jg.png` | `../JGCatalogo/Recursos/MascotaBanq.png`, copia exacta. Astro genera WebP de 264, 400 y 720 px |
| `public/favicon-*.png`, `public/apple-touch-icon.png` | `../JGCatalogo/Recursos/`, idénticos a los del sitio de JG |
| `src/assets/evento/logo-banquetazo.png` | Sello secundario. Solo se muestra con `evento.selloAutorizado: true` |
| `public/fonts/barlow-*.woff2` | Barlow 400/500/600/700 y Barlow Condensed 600/700, subconjunto latino de Google Fonts, autoalojadas por la CSP. Licencia SIL OFL 1.1 en `public/fonts/Barlow-OFL.txt` y `BarlowCondensed-OFL.txt` |

Tokens y reglas de uso en `docs/DESIGN.md`. La paleta y la tipografía vienen del sistema "Azul JG" (`../JG`), que se consultó sin modificarlo.

## Despliegue

- **Plataforma:** Vercel, sitio estático con las cabeceras de `vercel.json` (CSP estricta).
- **GitHub Actions:** `ci.yml` valida en cada push o PR. `actualizar-vigencias.yml` reconstruye a diario y requiere el secreto `VERCEL_DEPLOY_HOOK`.
- **Cuentas:** el repo y el proyecto de Vercel deben quedar a nombre de **JG Ferretería**. Es un despliegue independiente y no reemplaza ninguna producción hasta que se apruebe.
- **Dominio:** definir el dominio final y cambiar `site` en `astro.config.mjs`. Hoy es provisional.

Documentación: `docs/`. El estado de esta etapa está en `docs/VALIDACION_JG_1.md`.
