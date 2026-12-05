# Requirements — JG Ferretería · Especial Banquetazo 2026

Prioridad: **P0** imprescindible · **P1** importante · **P2** deseable.

Reglas transversales:

- **RT-1** Una sola ruta de contenido, `/`, más la 404. La página del visor va en la query (`/?p=7`), nunca en rutas nuevas.
- **RT-2** Todo dato visible sale de `content/catalogo.json`, validado con Zod. Si falta, se muestra un estado útil, nunca datos inventados.
- **RT-3** Nada de backend, base de datos, autenticación, CMS ni formularios.
- **RT-4** JG Ferretería es la marca principal. El logo del Banquetazo solo aparece como sello secundario y con autorización (`evento.selloAutorizado`).

## 1. Funcionales

### Marca y portada (PO)

| ID | Requisito | P |
|---|---|---|
| PO-1 | Encabezado con el logo de JG. Sello del Banquetazo solo si `selloAutorizado` | P0 |
| PO-2 | H1 "JG Ferretería participa en el Banquetazo Comercial 2026", ciudad y fechas del evento solo si están confirmadas | P0 |
| PO-3 | Acciones: "Ver promociones" (si hay vigentes), "Hojear revista" (si hay páginas) y WhatsApp de la tienda | P0 |
| PO-4 | Mascota de JG como imagen responsiva (WebP de 264, 400 y 720 px) | P1 |

### Promociones (PR)

| ID | Requisito | P |
|---|---|---|
| PR-1 | Cada promoción tiene campaña, título (texto del banner, usado como `alt`), archivo y vigencia propia | P0 |
| PR-2 | Solo se publican promociones con vigencia confirmada y dentro de sus fechas, en hora de Sabinas. Al vencer se borran sus archivos | P0 |
| PR-3 | Agrupadas por campaña y vigencia, con la vigencia visible ("Válidas del 4 al 7 de diciembre") | P0 |
| PR-4 | Banners verticales en su proporción original, en un carrusel con desplazamiento táctil y con imán. Flechas en escritorio, deshabilitadas en los extremos y ocultas si todo cabe | P0 |
| PR-5 | Banners horizontales a lo ancho, hasta 960 px | P1 |
| PR-6 | Cada banner tiene un botón a WhatsApp: *Hola, me interesa la promoción {campaña}: {título}.* | P0 |
| PR-7 | Sin JavaScript, el carrusel se desplaza con el dedo o la barra y los botones funcionan | P0 |

### Revista (VI)

| ID | Requisito | P |
|---|---|---|
| VI-1 | Sin páginas vigentes: aviso "Estamos actualizando la revista…" con acceso a WhatsApp | P0 |
| VI-2 | Visor con efecto de libro (`page-flip`): doble página desde 532 px, una página en celular. Flechas, deslizar y teclado | P0 |
| VI-3 | Indicador "Página n de N · Categoría" anunciado con `aria-live` | P0 |
| VI-4 | **Categorías:** accesos rápidos a grupos de páginas en el orden del PDF; las secciones con la misma `categoria` se agrupan | P0 |
| VI-5 | Lupa con niveles de 100 a 400 %, miniaturas, pantalla completa donde exista | P0 |
| VI-6 | Enlace directo `/?p=n` y Compartir (Web Share, con copia del enlace como respaldo) | P1 |
| VI-7 | Descarga del PDF completo si existe | P1 |
| VI-8 | Zonas tocables: sin enlace propio abren WhatsApp con *Hola, vi "{producto}" (SKU n) en la revista {título} (pág. n) y me interesa.* | P0 |
| VI-9 | Lista "En esta revista": primero "Destacados" (mayor descuento impreso), luego por categoría: producto, SKU, precio solo si está confirmado, página y enlace | P0 |
| VI-10 | Sin JavaScript: las páginas aparecen apiladas y las zonas funcionan | P0 |

### Pie (PI)

| ID | Requisito | P |
|---|---|---|
| PI-1 | Logo, lema, ciudad, WhatsApp, Facebook e Instagram oficiales (https) | P0 |
| PI-2 | Leyenda "Precios y existencias sujetos a cambio. Cada promoción es válida solo en las fechas indicadas." | P0 |

## 2. No funcionales

| ID | Requisito | Umbral |
|---|---|---|
| NF-1 | Rendimiento móvil | LCP ≤ 2.5 s, CLS ≤ 0.05, INP ≤ 200 ms |
| NF-2 | Peso | JS del visor ≤ 35 KB gzip. Página 800 px ≤ 150 KB WebP. Miniatura ≤ 15 KB. Banners con `srcset` (360/720 verticales, 800/1600 horizontales) sin ampliar el original |
| NF-3 | Accesibilidad | WCAG 2.2 AA. Objetivos táctiles ≥ 44 px. Foco visible. `alt` en cada imagen. Controles con nombre |
| NF-4 | Compatibilidad | Chrome Android y el navegador interno de WhatsApp y Facebook (P0). Safari iOS 16+ (P1). Escritorio (P1) |
| NF-5 | SEO y compartir | `title`, `description`, canónica y Open Graph 1200×630 de JG (`og-jg-banquetazo.jpg`), sin fechas ni precios |
| NF-6 | Seguridad | Sin secretos. CSP estricta (`script-src 'self'; style-src 'self'; font-src 'self'`). WhatsApp con número validado y `encodeURIComponent`. Sin `innerHTML` con datos |
| NF-7 | Privacidad | Sin cookies ni analítica |
| NF-8 | Producción | El build se detiene si en producción se apunta a un escenario de QA. "MATERIAL DE PRUEBA" nunca llega a `dist/` |

## 3. Contenido

- **Precios:** solo con vigencia confirmada por JG. Los del tabloide tienen vigencia comercial confirmada del 4 al 7 de diciembre de 2026 (`content/fuentes/jg/fichas.json`); la fecha impresa de noviembre no se usa.
- **Fotos de producto:** solo del modelo exacto (o línea + capacidad + color), de fuentes oficiales, con procedencia registrada. Sin coincidencia segura, la tarjeta muestra una ilustración genérica del tipo de producto (dibujo propio, "Imagen ilustrativa"), nunca la foto de otro modelo.
- **Fechas:** las de Mega Fin (4 al 7 de diciembre) son de la campaña de JG. No se presentan como fechas del Banquetazo.

## 4. Criterios de aceptación del lanzamiento

1. Todos los P0 cumplidos con material confirmado.
2. `astro check`, Vitest y `astro build` sin errores, en local y en CI.
3. Probado en un Android real abriendo el enlace desde WhatsApp.
4. JG revisó las promociones, la revista y su número de WhatsApp.
5. Cuenta, proyecto y dominio a nombre de JG.
