# Informe de validación — Fase 2: motor de revista digital

Fecha: 2026-12-04 · Equipo: Windows 11, Node 24.20.0. Verificado desde una instalación limpia (`rm -rf node_modules dist .astro public/catalogo public/pdf` → `npm ci`).

Todo el material de prueba vive en `qa/escenarios/` (no versionado) y se genera con `npm run qa:escenarios`. Cada página de prueba dice "MATERIAL DE PRUEBA" y dibuja un marco rojo en las coordenadas exactas de cada zona, para comprobar a simple vista que la zona tocable cae encima. `content/catalogo.json` (producción) sigue con `secciones: []`: el build real publica la portada y el estado vacío.

## 1. Resultado

| Criterio | Estado | Evidencia |
|---|---|---|
| Build | ✅ | 2 páginas (`/`, `404`) con contenido real y con cada escenario |
| Astro Check | ✅ | 18 archivos, 0 errores, 0 advertencias, 0 sugerencias |
| Pruebas | ✅ | 27 pruebas, todas en verde (eran 22) |
| `npm audit` | ✅ | 0 vulnerabilidades |
| CSP estricta | ✅ | 0 violaciones en navegador servido con las cabeceras de `vercel.json` |
| Sin precios vencidos | ✅ | Sección vencida con precio: ausente del HTML y del manifiesto (prueba automática y revisión del `dist/`) |

## 2. Dependencias nuevas

| Paquete | Versión | Uso | Dónde corre |
|---|---|---|---|
| page-flip | 2.0.7 (MIT, sin dependencias) | Animación de hojeo | Navegador |
| sharp | 0.35.6 | Encaje en el lienzo, WebP, miniaturas, `og.jpg` | Build (ya venía con Astro; ahora explícita) |
| pdfjs-dist | 6.5.438 (dev) | Rasterizar PDF | Build |
| @napi-rs/canvas | 1.2.1 (dev) | Lienzo para pdf.js en Node | Build |

Ninguna es beta. Ningún PDF ni imagen original se modifica: el pipeline solo lee `content/fuentes/` y copia los PDF descargables a `public/pdf/` (verificado por SHA-256 en las pruebas).

## 3. Procesamiento

| Escenario | Material | Páginas | Zonas | 800 px | 1600 px (zoom) | Miniaturas | Tiempo |
|---|---|---|---|---|---|---|---|
| `pdf-unico` (flujo A) | 1 PDF 1296×864 pt, 12 págs., 3 secciones por rango + 1 vencida | 12 | 6 | 123 KB | 267 KB | 22 KB | 2.3 s |
| `multiples` (flujo B) | PDF carta vertical (3), PDF horizontal (2), PNG 1:3, JPG 2:1, PNG 1:1 + 1 sección sin confirmar | 8 | 9 | 71 KB | 166 KB | 12 KB | 1.8 s |
| `extenso` | 1 PDF de 120 páginas | 120 | 6 | 1.28 MB | 2.75 MB | 227 KB | 20.2 s |
| `jg-real` (solo local) | `tabloides.pdf` real de JG (Canva, 7.4 MB, 48 págs.) + 3 banners PNG | 51 | 0 | 1.42 MB | 3.19 MB | 304 KB | 11.7 s |

- **Por página real:** promedio 28 KB (800 px), 62 KB (1600 px), 6 KB (miniatura). La más pesada: 61 KB / 152 KB. `og.jpg`: 119 KB.
- **Segunda pasada:** las páginas se nombran por el hash de su origen; si nada cambió se reutilizan (`jg-real`: 11.7 s → 0.3 s). Las páginas que dejan de usarse se borran.
- **Omitidas con motivo:** "fuera de vigencia (2026-11-13 a 2026-11-17)" y "vigencia sin confirmar".

## 4. Formato (D8)

- Lienzo común 3:2 (1296×864). Cada página se encaja **sin recortar** y se centra sobre `revista.fondo`; las bandas salen del color de fondo.
- Verificado con píxeles: una imagen vertical 1:3 conserva su contenido completo en el centro y deja los costados en blanco; un PDF 3:2 llena el lienzo de borde a borde.
- Todas las salidas tienen tamaño exacto: 1600×1067, 800×533, 240×160 (coinciden con `width`/`height` del HTML, sin saltos de diseño).
- Las fotos de celular respetan la orientación EXIF.

## 5. Visor

| Función | Verificación (Playwright, Chromium) |
|---|---|
| Hojeo page-flip | Animación de 700 ms; doble página desde 500 px de contenedor, una página en celular |
| Anterior / siguiente | Botones laterales en escritorio, superpuestos al borde en celular; se desactivan en los extremos |
| Táctil | Deslizar izquierda/derecha: 1 → 2 → 3 → 2 |
| Teclado | ← → AvPág RePág Inicio Fin (solo con el foco en el visor o en la página, para no robar teclas a otros controles) |
| Miniaturas | Tira desplazable, `aria-current` en las visibles, salto a cualquier página |
| Indicador | "Páginas 4–5 de 8 · Comercio horizontal", anunciado con `aria-live` |
| Lupa | `<dialog>` con las hojas visibles en 1600 px, niveles 1–4, cierre con Esc, botón o fondo |
| Pantalla completa | Donde el navegador la soporta (oculta en iPhone) |
| Reducción de movimiento | Con `prefers-reduced-motion`, cambio de página instantáneo (< 60 ms) |
| Sin JavaScript | Por CSS (`@media (scripting: none)`) las páginas se apilan y las zonas siguen siendo enlaces. **No verificado en navegador** |
| Lista "En este catálogo" | Producto, comercio, precio (y precio anterior tachado), botón "Ver página n" |
| Descarga de PDF | Completo y por comercio, solo si el catálogo lo declara |

## 6. Zonas tocables

- Se definen en % de la página **original**; el pipeline las traslada al lienzo (que puede tener bandas) y escribe una regla por zona en `public/catalogo/catalogo.css`. No hay atributos `style`.
- **Posición:** en la captura de escritorio cada zona cae exactamente sobre su marco rojo, incluida la página carta vertical con bandas.
- **Durante el zoom:** medida en % de la hoja, la posición es idéntica en la lupa a ×1 y ×2 (13.76 % / 54.31 %) y coincide con el CSS generado (13.765 % / 54.314 %).
- **Al redimensionar:** igual a 320, 390, 600 y 1280 px.
- **Destinos:** WhatsApp con mensaje codificado (`wa.me/52…?text=…`), mensaje propio (`whatsapp:`) o `https://`. Todo validado con Zod antes de generar nada.
- **Accesibilidad:** cada zona lleva una etiqueta legible, por ejemplo "Artículo de prueba 1.1, $1,299.00 (antes $1,499.00), en Comercio de prueba A (abre WhatsApp)".

## 7. Rendimiento en celular (390×844, material real de JG, 51 páginas)

| Medida | Valor |
|---|---|
| Descargado al abrir | **342 KB** en total (sin compresión del servidor local) |
| Páginas descargadas | 4 de 51 a 800 px + 10 miniaturas; **0** imágenes de zoom, **0** PDF (el original pesa 7.4 MB) |
| JavaScript | 45 KB; **11 KB gzip** (presupuesto del plan: ≤ 35 KB gzip) |
| HTML | 49 KB; 4.1 KB gzip |
| Primer pintado | 88 ms (servidor local; no representa una red móvil) |
| Carga progresiva | Al pasar página se activan las 2 anteriores y las 4 siguientes; el resto queda `loading="lazy"`. La lupa pide 1600 px solo de las hojas visibles |

## 8. Compatibilidad móvil

- **Ancho:** sin desplazamiento horizontal a 320, 390, 600 y 1280 px. Se corrigieron dos desbordes encontrados en QA:
  - el texto para lectores de pantalla de las miniaturas;
  - el `min-width` que page-flip impone, que se bajó a 250 px.
- **Controles:** todos de al menos 44×44 px.
- **Sin probar todavía:**
  - Android real abriendo desde WhatsApp (requiere el despliegue);
  - Safari en iOS;
  - lector de pantalla.

  La prueba se hizo en Chromium con eventos táctiles sintéticos.

## 9. Seguridad CSP

- **Navegador con las cabeceras reales:** sin errores ni advertencias en consola. Fue un servidor local que replica las cabeceras de `vercel.json`, no un despliegue de Vercel.
- **HTML generado:**
  - un único `<script type="module" src>`, sin scripts en línea;
  - 0 atributos `style`, 0 etiquetas `<style>`;
  - CSS en 3 archivos, incluido `catalogo.css`.
- **page-flip:** su `<style>` inyectado se elimina en el build. Un plugin falla si una versión nueva cambia ese código. Sus demás estilos van por CSSOM, que la CSP permite.
- **`frame-ancestors 'none'`:** comprobado; el sitio no se deja incrustar en un iframe.
- **Caché:** `/catalogo/p/*` es inmutable porque los nombres llevan hash. `catalogo.css` y `og.jpg` llevan `?v=<hash>`.

## 10. Pendiente

1. Prueba en Android real desde WhatsApp, cabeceras en Vercel y `og:image` en la vista previa de WhatsApp. Todo depende de las cuentas de CANACO (D3).
2. Del plan original del visor: enlace a página (`#p=n`) y botón compartir.
3. Material real de los comercios y fechas del evento (Fase 5).
4. Refinamiento visual general (Fase 4, sin iniciar). Ejemplos:
   - en celular la portada ocupa media pantalla;
   - una página apaisada 3:2 se ve pequeña en un teléfono vertical y se lee con la lupa.
5. Un PDF de 120 páginas tarda ~20 s en procesarse. La reutilización de páginas ayuda en local, pero Vercel construye desde un clon limpio (`public/catalogo/` no se versiona), así que cada despliegue y la reconstrucción diaria procesan todo de nuevo. Es aceptable para catálogos de este tamaño; hay que medirlo en el primer despliegue.
