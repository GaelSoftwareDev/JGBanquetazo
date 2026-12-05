# Informe de validación — Fase 3: refinamiento visual y experiencia de usuario

Fecha: 2026-12-04 · Base: commit `2dabc2e` (Fase 2 aprobada). Verificado desde una instalación limpia (`rm -rf node_modules dist .astro public/catalogo public/pdf` → `npm ci`), en Chromium (Playwright) con un servidor local que aplica las cabeceras de `vercel.json`.

Las capturas usan material de prueba (`qa/escenarios/pdf-unico`, donde cada página dice "MATERIAL DE PRUEBA") o el contenido real de producción, que hoy no tiene secciones. Ninguna captura contiene material de JG.

## 1. Resultado

| Criterio | Estado | Evidencia |
|---|---|---|
| Build | ✅ | Solo `/` y `404` |
| Astro Check | ✅ | 20 archivos, 0 errores, 0 advertencias, 0 sugerencias |
| Pruebas | ✅ | 30 pruebas, todas en verde (eran 27; nuevas: `?p=n`, URL de página y nivel de la lupa) |
| `npm audit` | ✅ | 0 vulnerabilidades. Sin dependencias nuevas |
| CSP | ✅ | 0 violaciones en consola. HTML sin `style=`, sin `<style>` y sin scripts en línea |
| Alcance | ✅ | Sin rutas nuevas, sin backend, sin Preact. Los íconos son SVG propios (`src/components/Icono.astro`) |

## 2. Revisión con las skills

| Skill | Uso | Resultado |
|---|---|---|
| impeccable | Contexto del proyecto, guías `craft-floor` y `polish`, detector sobre los archivos cambiados | Detector: 0 hallazgos. Se aplicaron sus verificaciones: contraste, estados, superficies del navegador (selección y foco sobre azul), sin etiquetas sobre los títulos, sin degradados |
| ui-ux-pro-max | Búsqueda de pautas de navegación, avisos, errores de carga y objetivos táctiles | Aplicadas: el botón Atrás no recorre páginas (`replaceState`), aviso de 3–5 s, error con `role=alert`, 48 px en Android con 8 px de separación |
| design-system | `validate-tokens.cjs --dir src/` | Se agregó el token `--touch-comodo: 48px`. Queda 1 aviso: `perspective: 2000px` en `page-flip.css`, el CSS original de la librería (excepción intencional) |

## 3. Portada

| Antes | Después |
|---|---|
| Logo grande sobre el título, fechas, una franja gris suelta con el título de la revista | H1 con la edición como sello rojo, entrada, datos con ícono (fechas, Sabinas, páginas y comercios), CTA rojo "Hojear catálogo" y "Descargar PDF" |

- La página 1 de la revista se muestra a la derecha en escritorio **solo si es del organizador**: DESIGN.md prohíbe imágenes de un solo comercio en la portada general.
- **Celular:** el logo y el título van en una fila, y el resto debajo a todo el ancho. La primera página de la revista se ve sin desplazarse (390×844). Antes hacía falta desplazarse.
- **Sin revista (producción hoy):** la portada muestra solo logo, título y datos; el estado vacío explica que el catálogo se publicará pronto.
- **Elementos de JG:** ninguno en la portada general; no hay banners, mascota ni marca de JG.

Capturas: `antes-390.jpg`, `antes-1280.jpg`, `despues-390-portada.jpg`, `despues-1280-portada.jpg`, `produccion-390.jpg`, `produccion-1280.jpg`.

## 4. Visor

| Elemento | Refinamiento |
|---|---|
| Disposición | Una sola rejilla que se reacomoda. Escritorio: título, indicador y herramientas arriba, flechas a los lados. Celular: libro a todo el ancho; debajo, flechas e indicador al alcance del pulgar, herramientas y miniaturas |
| Indicador | "Página n de N" en negritas + comercio; se anuncia en lectores de pantalla con separador |
| Herramientas | Ampliar, Compartir, PDF (si existe) y Pantalla completa (si el navegador la tiene). Celular: barra táctil de 56 px con ícono y etiqueta |
| Miniaturas | Las visibles llevan borde blanco, fondo y número en negritas, no solo color. La tira sigue a la página sin mover la ventana |
| Zonas | Pin azul "Pedir" o pin rojo con el precio, ícono de WhatsApp, foco de 3 px |
| Lupa | Abre al nivel que llena el alto: en celular vertical la página horizontal queda a lo alto (250 %) y se recorre a lo ancho. Nivel visible (100–400 %); barra que cabe en 390 px |
| Carga | Hoja azul tenue con indicador giratorio y aparición suave; proporción reservada (CLS 0) |
| Error | "No se pudo cargar la página n." (`role=alert`) + Reintentar. Probado bloqueando una imagen: aparece el mensaje y Reintentar la carga de nuevo |
| En este catálogo | Agrupado por comercio con rango de páginas. Cada producto lleva precio (anterior tachado), "Pedir por WhatsApp" y "Pág. n" |

Capturas: `despues-390-visor.jpg`, `despues-1280-visor.jpg`, `despues-390-lupa.jpg`, `error-carga.jpg`, `sin-js-390.jpg`.

## 5. Enlaces directos y compartir

| Prueba | Resultado |
|---|---|
| Abrir `/?p=3` | Abre en la página 3 y desplaza la ventana al visor |
| Pasar página | La URL cambia a `?p=n` (portada sin parámetro); Atrás no recorre páginas |
| `?p=0`, `?p=99`, `?p=abc`, `?p=2.5` | Se ignoran y abre en la portada (pruebas unitarias) |
| Web Share disponible | Comparte título, texto ("Página 2 de 12 (Comercio…)") y `…/?p=2` |
| El usuario cancela el menú | No pasa nada (ni copia ni aviso) |
| Sin Web Share | Copia el enlace y avisa "Enlace copiado: página 2 de 12" (3.5 s, `role=status`) |
| Portapapeles bloqueado | El aviso muestra "Copia este enlace: …/?p=2" durante 10 s |

## 6. Experiencia móvil

- **Páginas horizontales (3:2) en teléfono vertical:** a 390 px la hoja mide 374×249. Para leer, la lupa abre a 250 % con la página a lo alto. La proporción 3:2 se conserva.
- **Celular girado (844×390):** el libro usa el alto de la pantalla; sin espacio sobrante ni desplazamiento horizontal.
- **Controles:** todos miden al menos 44×44 px; los principales del visor, 48 px. En las pruebas no hubo controles sin nombre accesible.
- **Anchos probados:** 320, 390, 600, 844 y 1280 px sin desplazamiento horizontal.
- **Sin JavaScript:** las 12 páginas aparecen apiladas, las zonas funcionan y los controles que necesitan JavaScript se ocultan.
- **Apertura desde WhatsApp:**
  - el enlace `?p=n` sobrevive al compartir porque es query y no `#`;
  - si el navegador interno no tiene pantalla completa ni Web Share, ese botón se oculta y compartir copia el enlace;
  - `og:image` sigue apuntando al `og.jpg` generado.

  **No se probó en un teléfono real** (requiere el despliegue).

## 7. Contraste y accesibilidad

- **Contraste medido en el navegador** sobre 41 textos visibles, mezclando las transparencias con su fondo: **0 fallas**. El mínimo es 6.96:1 (texto secundario); precios, sello "2026" y CTA, 7.28:1.
- **Pines sobre las páginas:** blanco sobre azul (9.51:1) y sobre rojo fuerte (7.28:1).
- **Foco:** anillo blanco de 3 px sobre las superficies azules (el azul sobre azul no se ve: 1.29:1).
- **Estructura:**
  - un `h1`; `h2` para la revista y para "En este catálogo"; `h3` por comercio;
  - aviso con `role=status`, indicador con `aria-live`, error con `role=alert`.

## 8. Rendimiento (celular 390×844, material real de JG, 51 páginas; solo local)

| Medida | Fase 2 | Fase 3 |
|---|---|---|
| JavaScript (gzip) | 11.2 KB | 12.0 KB |
| CSS total (gzip) | no medido | 4.9 KB |
| HTML (gzip) | 4.1 KB | 4.7 KB |
| Descargado al abrir | 342 KB | 364 KB (4 páginas + 11 miniaturas; 0 imágenes de zoom; 0 PDF) |
| Desplazamiento de diseño (CLS) | no medido | 0 |

## 9. Decisiones que difieren de DESIGN.md (Fase 0)

1. **Miniaturas en tira horizontal**, no en hoja inferior ni en panel lateral: no requieren un control extra, están siempre a la vista y funcionan igual en celular y escritorio. DESIGN.md quedó actualizado.
2. **Pin con precio en rojo fuerte** además del pin azul "Pedir": el precio sigue la regla "precios en rojo fuerte".

## 10. Pendiente

1. Prueba en Android real abriendo desde WhatsApp, cabeceras en Vercel y vista previa del enlace. Todo depende de las cuentas de CANACO (D3).
2. Safari en iOS y lector de pantalla real: no probados.
3. Contenido real de los comercios y fechas del evento (Fase 5).
