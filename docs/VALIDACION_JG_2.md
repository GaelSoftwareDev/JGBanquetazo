# Validación JG-2 — Integración del catálogo

Fecha: 2026-12-04. Rama: `jg-especial`, sobre `0b4f1df`.

## 1. Material usado

Se tomó todo de `../JGCatalogo/Recursos/` sin pedir nada nuevo y sin modificarlo.

| Material | Qué es | Uso |
|---|---|---|
| `tabloides.pdf` | 48 páginas de 1296×864 pt, 7.4 MB. Etiquetas "OFERTA" de tienda con SKU, descripción, precio de oferta y "DE:" (precio anterior). Vigencia impresa: **13 al 17 de noviembre de 2026** | Fuente de la revista |
| Fotos e imágenes incrustadas | Íconos y logos de marcas (Rotoplas, CATO, Rugo…) dentro de las etiquetas | Se ven en las páginas renderizadas; no se extraen aparte |
| Logos, mascota, banners Mega Fin | Ya integrados en JG-1 | Sin cambios |

El PDF se copió a `content/fuentes/jg/revista.pdf` y queda **fuera de git** (`.gitignore`) para no sumar 7.4 MB al historial. SHA-256: `44a84aeb…1b86`.

## 2. Catálogo procesado

`npm run extraer` (`scripts/extraer-tabloide.ts`) hace lo siguiente:

1. Lee el texto con posiciones (pdf.js), incluido el texto girado.
2. Detecta el recuadro de cada etiqueta en la página renderizada.
3. Separa SKU, descripción, oferta y precio anterior.
4. Une las etiquetas repetidas en una hoja.
5. Asigna la categoría por palabras clave.
6. Escribe las secciones en `content/catalogo.json`, con una zona tocable por producto en el recuadro de su etiqueta.

- **Detectado:** 48 páginas, **141 productos** (etiquetas distintas), **118 SKU únicos**, 17 secciones, 8 categorías.
- **Verificación:** se revisaron las 48 páginas contra mosaicos numerados de cada recuadro. Tras las correcciones, todos los SKU, precios y precios anteriores coinciden con lo impreso.
- **Correcciones a mano (20):** están en `content/fuentes/jg/correcciones.json`, ligadas al SHA-256 del PDF; con otro PDF el extractor se niega a aplicarlas.
  - Páginas 29 a 34: tienen capas ocultas, etiquetas tapadas por otras con SKU y precio distintos. Se usa la etiqueta visible.
  - Página 42: el PDF repite el SKU 182026 para el protector de 2".
  - Descripciones de boilers: se reordenaron.
- **Avisos que quedan (10):** se revisaron y son correctos tal como se imprimen.
  - Combos con dos SKU (páginas 27, 45 y 46).
  - "GRATIS galón" sin precio (página 32): es una zona de tipo promoción.
  - Precios sin centavos (páginas 37 y 38).
  - Una cifra suelta, "28", en la página 4.

### Categorías e índice de páginas

| Categoría | Páginas | Productos |
|---|---|---:|
| Plomería | 1, 4, 16–18 | 45 |
| Baño | 2, 27, 29, 35–36, 45–46 | 24 |
| Tinacos y cisternas | 3, 5–15 | 17 |
| Calentadores y boilers | 19–26, 28 | 27 |
| Construcción (impermeabilizantes, protectores) | 30–34, 39–42 | 15 |
| Hogar y jardín | 37–38 | 4 |
| Puertas | 43–44 | 4 |
| Tanques de gas | 47–48 | 5 |

- **En la página:** los accesos por categoría llevan a la primera página de cada grupo. El indicador muestra "Página n de 48 · Categoría".
- **Destacados:** los 8 productos de mayor descuento impreso, sin repetir producto. Encabezan "En esta revista".
- **Metadatos por zona:** título, SKU, precio, precio anterior, página y destacado.
- **WhatsApp:** el mensaje incluye el SKU, por ejemplo *Hola, vi "TINACO 1,100L…" (SKU 181075) en la revista Especial Banquetazo 2026 (pág. 9) y me interesa.*

### Precios que requieren actualización

**Todos: 141 productos.** La lista completa con página, SKU, descripción, oferta, precio anterior y avisos está en [`PRODUCTOS_TABLOIDE_NOV_2026.md`](PRODUCTOS_TABLOIDE_NOV_2026.md).

Estos precios se conservan solo para análisis y pruebas:

- Las secciones llevan vigencia confirmada del 13 al 17 de noviembre, así que **el build del 4 de diciembre las omite** con el motivo "fuera de vigencia".
- `dist/` no contiene ninguna página ni precio del tabloide.

## 3. Sustituir el PDF por uno actualizado

Los pasos están en el README, en "Cuando llegue el PDF actualizado de JG". En resumen:

1. Copiar el PDF a `content/fuentes/jg/revista.pdf`.
2. Ejecutar `npm run extraer -- … --vigencia <la de JG> --informe`.
3. Revisar los avisos y, si hace falta, escribir correcciones nuevas.
4. Repetir con `--escribir`.
5. Versionar el PDF mientras esté vigente.
6. Ejecutar el build.

El motor del visor no cambia. Sin vigencia confirmada (`--sin-confirmar`) no se escriben precios.

Otros cambios del pipeline:

- Solo exige los archivos de lo que se publica, para que el PDF vencido pueda faltar.
- `BANQUETAZO_HOY=AAAA-MM-DD` permite una vista previa local con otra fecha. Detiene el build en Vercel y en CI.

## 4. Imágenes

El original queda intacto. Pesos medidos con la fecha simulada del 15 de noviembre:

| Salida | Formato | Total (48 páginas) | Promedio |
|---|---|---:|---:|
| Página (800 px) | WebP | 1,373 KB | 29 KB (límite 150 KB) |
| Zoom (1600 px) | WebP | 3,080 KB | 64 KB |
| Miniatura (240 px) | WebP | 296 KB | 6 KB (límite 15 KB) |

- No se sirve ningún PNG pesado.
- `dist/_astro/logo-banquetazo.*.png` (370 KB) se emite porque `index.astro` importa el sello, aunque esté apagado. Ninguna página lo enlaza, así que nadie lo descarga. Se deja así hasta decidir la autorización del sello.

## 5. Vigencias y despliegue

| Fecha simulada | Promociones Mega Fin | Páginas de la revista |
|---|---:|---:|
| 2026-11-15 | 0 | 48 |
| 2026-12-03 | 0 | 0 |
| 2026-12-04 | 15 | 0 |
| 2026-12-07 | 15 | 0 |
| 2026-12-08 | 0 | 0 |

- **Automatización:** `actualizar-vigencias.yml` reconstruye a las 00:15 de Sabinas y dispara el Deploy Hook si existe el secreto. `ci.yml` valida catálogo, tipos, pruebas, build y que solo existan `/` y la 404.
- **Publicación:** no hay remoto ni cuentas; **no se publicó nada**.

## 6. Capturas

Las capturas están en `docs/capturas/jg-2/`. Son de una **vista previa local con fecha simulada del 15 de noviembre**: los precios que aparecen están vencidos y no se publican.

| Archivo | Qué muestra |
|---|---|
| `simulado-15nov-390-visor.jpg` | Celular: accesos por categoría y visor en la página 1 (Plomería) |
| `simulado-15nov-390-destacados.jpg` | Celular: "En esta revista" con Destacados, SKU y precios |
| `simulado-15nov-1280-calentadores.jpg` | Escritorio: el acceso "Calentadores y boilers" abre la doble página 18–19, con los pines de precio |
| `simulado-15nov-1280-lupa.jpg` | Lupa al 250 % con la imagen de zoom de 1600 px |

**Comprobado en el navegador:**

- 141 zonas, 149 elementos en la lista (141 más 8 destacados) y 8 accesos.
- Sin desbordamiento horizontal a 390 ni a 1280 px.
- Ningún control mide menos de 44 px.
- 0 errores de consola con la CSP de `vercel.json`.

## 7. Pruebas y build

| Paso | Resultado |
|---|---|
| `npm ci` / `npm audit` | 0 vulnerabilidades |
| `npm run check` | 0 errores, 0 avisos |
| `npm test` | 46/46 pruebas en 4 archivos |
| `npm run build` (4 dic) | 2 rutas (`/` y 404); 0 páginas de revista; 15 promociones; 0 apariciones de "MATERIAL DE PRUEBA" en `dist/` |

**Pruebas nuevas:**

- Lectura de etiquetas: precio anterior "DE:" o tachado, medidas como "20 KG", SKU partido en dos textos y etiqueta sin precio.
- Categorías y secciones.
- Destacados.
- Ausencia de precios sin vigencia confirmada.
- Correcciones: rechazo con otro PDF o con un producto inexistente.
- Extracción de un PDF generado.
- SKU en el esquema, en el manifiesto y en el mensaje de WhatsApp.
- Un PDF vencido que falta no detiene el build.
