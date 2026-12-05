# Requirements — Catálogo digital de El Banquetazo Comercial 2026

Prioridad: **P0** imprescindible · **P1** importante · **P2** deseable.

Reglas transversales:
- **RT-1** Una sola ruta de contenido: `/`. Estados de página del visor por fragmento (`/#p=7`), nunca rutas nuevas.
- **RT-2** Todo dato visible sale del archivo de catálogo validado con Zod; si falta, estado vacío útil, nunca datos inventados.
- **RT-3** Nada de backend, base de datos, autenticación, CMS ni formularios.

## 1. Funcionales

### Portada (PO)
| ID | Requisito | P |
|---|---|---|
| PO-1 | Logo del Banquetazo, nombre de la edición y fechas del evento desde el archivo de datos | P0 |
| PO-2 | Portada de la revista visible y botón "Hojear catálogo" que lleva al visor | P0 |
| PO-3 | Estado del evento calculado en build (próximo / en curso / terminado) como texto | P1 |
| PO-4 | Si aún no hay páginas, estado vacío: "El catálogo se publicará pronto" | P0 |

### Visor (VI)
| ID | Requisito | P |
|---|---|---|
| VI-1 | Hojeo con efecto de libro (`page-flip`): doble página en ≥ 768 px, una página en celular | P0 |
| VI-2 | Flechas anterior/siguiente, deslizar con el dedo, teclado (←/→, AvPág/RePág, Inicio/Fin) | P0 |
| VI-3 | Indicador "Página n de N" anunciado con `aria-live` | P0 |
| VI-4 | **Zoom:** lupa a pantalla completa con la página en alta resolución y niveles 1×–3× con desplazamiento; pellizcar en móvil | P0 |
| VI-5 | **Miniaturas:** panel con todas las páginas (imágenes ligeras) que salta a la página elegida; marca la actual | P0 |
| VI-6 | Pantalla completa donde el navegador lo permita (oculto en iPhone) | P1 |
| VI-7 | Enlace profundo a una página (`/#p=7`) y botón "Compartir esta página" (Web Share API con respaldo de copiar enlace) | P1 |
| VI-8 | **Descargar PDF original** cuando el archivo exista en los datos; si no, el botón no aparece | P0 |
| VI-9 | Sin JavaScript: páginas una debajo de otra, zonas funcionando | P0 |
| VI-10 | Precarga solo de las páginas cercanas; el resto con `loading="lazy"` | P0 |

### Contenido y zonas (CO)
| ID | Requisito | P |
|---|---|---|
| CO-1 | Las páginas provienen de PDFs y/o imágenes de cada comercio, en el orden definido en los datos | P0 |
| CO-2 | Cada página pertenece a un comercio (o al evento) y se puede mostrar su nombre en el indicador | P1 |
| CO-3 | Zonas tocables (x, y, ancho, alto en %) con producto y, opcionalmente, precio confirmado | P0 |
| CO-4 | Zona sin enlace propio → WhatsApp del comercio de esa página con mensaje "Hola, vi <producto> en el catálogo del Banquetazo Comercial 2026" | P0 |
| CO-5 | Banners de un comercio (p. ej. Mega Fin de JG) solo como páginas de ese comercio | P0 |
| CO-6 | Lista "En este catálogo" agrupada por comercio: producto, precio (si confirmado), página y enlace | P0 |
| CO-7 | Material fuera de vigencia no entra al build (la vigencia se valida por fuente) | P0 |
| CO-8 | Leyenda "Precios y existencias sujetos a cambio; confirma con el comercio" | P0 |

## 2. No funcionales

| ID | Requisito | Umbral |
|---|---|---|
| NF-1 | Rendimiento móvil | LCP ≤ 2.5 s, CLS ≤ 0.05, INP ≤ 200 ms (Moto G / 4G lento) |
| NF-2 | Peso | JS del visor ≤ 35 KB gzip; página 800 px ≤ 150 KB WebP; miniatura ≤ 15 KB; HTML inicial ≤ 1.2 MB total transferido antes de interactuar |
| NF-3 | Accesibilidad | WCAG 2.2 AA; objetivos táctiles ≥ 44 px; foco visible; `alt` por página; diálogo de zoom y panel de miniaturas operables con teclado y con foco atrapado/devuelto |
| NF-4 | Compatibilidad | Chrome Android y WebView de WhatsApp/Facebook (P0), Safari iOS 16+ (P1), escritorio (P1) |
| NF-5 | SEO y compartir | `title`, `description`, Open Graph con imagen de portada 1200×630, datos estructurados `Event` si hay fechas confirmadas |
| NF-6 | Seguridad | Sin secretos; CSP/HSTS en `vercel.json`; enlaces de WhatsApp con `encodeURIComponent` y número validado; nada de `innerHTML` con datos |
| NF-7 | Privacidad | Sin cookies; analítica, si se aprueba, sin cookies (Vercel Web Analytics) |
| NF-8 | Mantenimiento | Agregar un comercio = copiar su PDF/imágenes y agregar una entrada al JSON; el build valida y genera todo |

## 3. Legales y de contenido

- **Precios:** solo los que el comercio confirma vigentes. El tabloide de JG disponible tiene vigencia 13–17 nov 2026: no entra sin confirmación (`ASSETS_INVENTORY.md`).
- **Marcas:** cada comercio responde por las marcas y logos de sus páginas.
- **Rifa:** si el organizador incluye páginas de premios/sorteo, deben mostrar el número de permiso de SEGOB que el organizador proporcione; el sitio no gestiona boletos.

## 4. Criterios de aceptación del lanzamiento

1. Todos los P0 cumplidos con material real confirmado.
2. `astro check`, Vitest y `astro build` sin errores en local y en CI.
3. Lighthouse móvil ≥ 90 rendimiento y ≥ 95 accesibilidad en `/`.
4. Probado en Android real abriendo el enlace desde WhatsApp: hojear, zoom, miniaturas, zona → WhatsApp, descarga de PDF.
5. Cada comercio revisó sus páginas y su número de WhatsApp.
