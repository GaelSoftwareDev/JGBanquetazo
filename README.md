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
| `revista` | Título y lienzo 3:2 (1296×864) |
| `secciones` | Grupos de páginas de la revista, cada uno con su `categoria`, su `fuente` (PDF con rango `paginas: [desde, hasta]`, o imágenes), su `vigencia` y sus zonas tocables |
| `promociones` | Banners con `campana`, `titulo` (texto del banner), `archivo` y su `vigencia` propia |

**Reglas:**

- Una sección o promoción sin `vigencia.confirmada`, o fuera de sus fechas (hora de Sabinas), **no se publica** y sus archivos se borran de `public/`. El cron diario (`actualizar-vigencias.yml`) reconstruye el sitio para que Mega Fin desaparezca solo el 8 de diciembre.
- **No hay precios sin vigencia confirmada.** El esquema rechaza `precio` en zonas de secciones sin confirmar.
- Las zonas se miden en % de la página original. Sin `enlace` abren WhatsApp con: *Hola, vi "producto" (SKU n) en la revista Especial Banquetazo 2026 (pág. n) y me interesa.*
- Los originales van en `content/fuentes/` y nunca se modifican. Mega Fin usa un banner de cada par idéntico (`1, 3, …, 27`) y el horizontal `60`.

### Revista: el tabloide de JG

`content/catalogo.json` ya trae las 17 secciones del tabloide `Recursos/tabloides.pdf` (48 páginas, 141 productos), con su vigencia impresa del 13 al 17 de noviembre de 2026: **vencidas, no se publican**. El PDF (7.4 MB) no se versiona: para generarlas localmente, cópialo a `content/fuentes/jg/revista.pdf`. Fuera de su vigencia el build no lo exige.

Vista previa local con una fecha simulada (bloqueada en Vercel y en CI):

```bash
BANQUETAZO_HOY=2026-11-15 npm run build   # muestra el tabloide de noviembre; nunca publicar este build
```

### Cuando llegue el PDF actualizado de JG

1. Copiar el PDF a `content/fuentes/jg/revista.pdf`, reemplazando el anterior.
2. Extraer productos, SKU, precios, categorías y zonas con la vigencia que confirme JG:
   ```bash
   npm run extraer -- content/fuentes/jg/revista.pdf --vigencia AAAA-MM-DD:AAAA-MM-DD --informe docs/PRODUCTOS.md
   ```
   Sin `--escribir` solo informa. Revisar en el informe la columna "Revisar" contra las páginas (capas ocultas, combos, precios sin centavos). Lo que haya que arreglar va en un `correcciones.json` nuevo, ligado al SHA-256 del PDF (`--correcciones`); las del tabloide anterior no se aplican a otro PDF.
3. Repetir con `--escribir` para reemplazar `secciones` en `content/catalogo.json`. Si la vigencia aún no está confirmada, `--sin-confirmar` (las zonas quedan sin precio).
4. Versionar el PDF mientras esté vigente (el build de Vercel lo necesita): quitarlo de `.gitignore` o usar Git LFS.
5. Opcional: `revista.pdfCompleto` para ofrecer la descarga.
6. `npm run build`. El motor del visor no cambia.

El visor, las miniaturas, la lupa, los accesos por categoría, `?p=n` y compartir se activan solos cuando hay páginas vigentes.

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
