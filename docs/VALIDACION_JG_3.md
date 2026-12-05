# Validación JG-3: revista editorial con fotografías

Fecha: 2026-12-05. Rama `jg-especial`. **No publicado.**

## Qué cambió

- **Vigencia comercial confirmada: 4 al 7 de diciembre de 2026** (`content/fuentes/jg/fichas.json`). La fecha impresa en el PDF (13–17 nov) ya no se usa como vigencia.
- La revista ya no depende de un PDF nuevo con imágenes: se generan **23 páginas editoriales** (8 categorías, 6 productos por página) a partir de los precios del tabloide y de fotos oficiales de los fabricantes.
- Se conserva el visor PageFlip: hojeo, lupa, miniaturas, accesos por categoría, `?p=n`, compartir y WhatsApp por producto. Como el precio ya viene impreso en la página, el pin de cada zona dice "Pedir" (`precioImpreso`).

## Entregables

| Entregable | Dónde |
|---|---|
| Inventario de productos extraídos (119, con página del tabloide) | `content/fuentes/jg/productos.json`; tabla en `docs/REVISTA_EDITORIAL.md` § Inventario |
| Inventario de fotografías (48) | `content/fuentes/jg/fotos/`; `docs/REVISTA_EDITORIAL.md` § Fotografías |
| Registro de procedencia (URL de la imagen, página, fabricante, modelo, coincidencia, autorización) | `content/fuentes/jg/fichas.json`; `docs/REVISTA_EDITORIAL.md` § Fotografías |
| Lista sin fotografía (71, con motivo) | `docs/REVISTA_EDITORIAL.md` § Productos sin fotografía |
| Revista digital generada | `content/fuentes/jg/revista/*.webp` → `content/catalogo.json` |
| Miniaturas optimizadas | `public/catalogo/p/*-240.webp` (87 KB las 23); páginas 690 KB a 800 px, zoom 1739 KB a 1600 px |
| Capturas | `docs/capturas/jg-3/` (390 y 1280 px, fecha real) |

## Fotografías

Fuentes, en orden de preferencia: sitio de JG (sin fotos de producto utilizables), sitios oficiales del fabricante, fichas técnicas oficiales.

| Fuente | Fotos |
|---|---:|
| Rugo (sitio oficial) | 16 |
| Rotoplas / Resistec (tienda oficial) | 9 |
| Coflex (sitio oficial) | 8 |
| CATO (sitio oficial) | 7 |
| Truper, Pretul, Foset (fichas técnicas oficiales) | 6 |
| Calorex, Impac (sitio oficial) | 2 |

Criterio: solo el modelo exacto, o la misma línea con la misma capacidad y el mismo color. Un color distinto, una línea no publicada (Rugo Premium sin foto propia, por ejemplo) o una etiqueta sin marca dejan el producto **sin foto**: la tarjeta muestra la marca e "Imagen no disponible". Se revisaron las 48 fotos contra su producto en una hoja de contactos. Una de ellas, el Tulipán de CATO, se recortó otra vez porque en la toma oficial también aparece un lavabo.

**Autorización:** ninguna foto tiene autorización escrita. Que JG venda el producto no le da derechos sobre la fotografía del fabricante. Cada ficha lo registra como "Sin confirmar".

## Pruebas

| Verificación | Resultado |
|---|---|
| `npm ci` / `npm audit` | 0 vulnerabilidades |
| `npm run check` | 0 errores, 0 avisos |
| `npx vitest run` | 56/56 (nuevas: inventario del tabloide, fichas ↔ productos, paginación, retícula, zonas válidas para el esquema, sin precio sin vigencia, texto de vigencia, contenido real) |
| `npm run build` (fecha real 2026-12-05) | 23 páginas, 119 zonas; solo `/` y `404` |
| `BANQUETAZO_HOY=2026-12-03` / `-04` / `-07` / `-08` | 0 / 23 / 23 / 0 páginas. El 8 de diciembre no aparece nada |
| "MATERIAL DE PRUEBA" en `dist/` | No aparece |
| Navegador, con la CSP de `vercel.json` | 0 errores de consola; sin desbordamiento horizontal a 390 px; todos los controles ≥ 44 px; ninguna imagen rota; los accesos por categoría llevan a la página correcta (Baño → 14); el mensaje de WhatsApp incluye marca, producto, SKU y página; la lupa al 200 % carga la versión de 1600 px |

Las fechas simuladas solo se usan en pruebas locales: `BANQUETAZO_HOY` lanza un error si existe `VERCEL` o `CI`.

## Pendiente antes de publicar

1. Que JG revise la revista: precios, y que cada foto corresponda al producto que vende (en especial, colores y si los tinacos incluyen accesorios).
2. Autorización de uso de las fotos de los fabricantes, o sustituirlas por fotos propias de JG.
3. 71 productos sin foto: fotos propias de JG o el modelo exacto que confirme el proveedor.
