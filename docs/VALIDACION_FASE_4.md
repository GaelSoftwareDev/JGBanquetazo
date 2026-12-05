# Informe de validación — Fase 4: preparación de lanzamiento

Fecha: 2026-12-04 · Base: commit `f693c6b` (Fase 3 aprobada). Verificado desde una instalación limpia (`npm ci`), en Chromium (Playwright) con un servidor local que aplica las cabeceras de `vercel.json`.

**Candidato de producción:** el build de `content/` tal como está. Hoy no hay contenido de comercios confirmado (§2), así que el candidato publica la portada del evento y el estado "El catálogo se publicará pronto". El visor se revisó con el escenario de prueba `pdf-unico` (§4). **No se desplegó nada.**

## 1. Resultado

| Criterio | Estado | Evidencia |
|---|---|---|
| `npm run build` | ✅ | Solo `./404.html` y `./index.html`; `dist/` pesa 271 KB |
| `astro check` | ✅ | 21 archivos: 0 errores, 0 advertencias, 0 sugerencias |
| Pruebas | ✅ | 30 de 30 |
| `npm audit` | ✅ | 0 vulnerabilidades; sin dependencias nuevas |
| CSP | ✅ | Cabecera estricta servida; 0 errores en consola; HTML sin `style=`, sin `<style>` y sin scripts en línea |
| Material de prueba en producción | ✅ | `dist/` no contiene "MATERIAL DE PRUEBA", "prueba (QA)" ni "no publicar". Nuevo freno: con `VERCEL_ENV=production` el build se detiene si `BANQUETAZO_CONTENIDO` apunta a otra carpeta que `content/` (probado) |
| Responsive 390 / 1280 | ✅ | Sin desplazamiento horizontal; 0 controles menores de 44 px; 0 controles sin nombre; un `h1` |
| Detector de impeccable | ✅ | `detect` sobre `dist/index.html` y `dist/404.html`: 0 hallazgos |

## 2. Contenido: inspección de los recursos oficiales

Fuente revisada: `../JGCatalogo/Recursos/` (único material disponible) y `docs/ASSETS_INVENTORY.md`.

| Dato | Lo que hay | ¿Publicable? |
|---|---|---|
| Comercios participantes | Solo JG Ferretería tiene material. No hay material de ningún otro comercio | — |
| Productos y precios de JG | `tabloides.pdf`, con vigencia impresa **13 al 17 de noviembre de 2026** | **No.** Vencido; "no reutilizar precios vencidos" |
| Descuentos de JG | 14 banners Mega Fin distintos (los 28 son pares idénticos) + 1 horizontal: porcentajes de descuento, sin precios, **04 al 07 de diciembre** | **No por ahora.** Mega Fin es exclusivo de JG. Falta que JG confirme que esos banners van en la revista del Banquetazo, y su WhatsApp. Además vencen el 07 dic |
| WhatsApp de cada comercio | Ningún número confirmado | **No.** Sin número no hay zonas tocables |
| Zonas tocables | Ninguna definida sobre material real | — |
| Fechas del evento | No confirmadas. `FECHA.png` ("4 AL 7 DIC") es un sello de la campaña de JG, no del evento | **No.** La portada dice "Fechas por confirmar" |
| Organizador | No confirmado (CANACO Sabinas, por confirmar) | **No.** No aparece |

Por eso `content/catalogo.json` sigue con `secciones: []`. No se copió material de JG al repo: el escenario `qa/escenarios/jg-real` es local e ignorado por git.

**Para publicar un comercio hace falta, por cada uno:**

1. Su material: PDF o imágenes.
2. Las fechas de vigencia confirmadas por escrito.
3. Su WhatsApp confirmado.
4. Las zonas tocables con producto y precio, si quiere precio.

Con eso se agrega una sección a `content/catalogo.json` (formato en `README.md` y en el esquema Zod de `scripts/catalogo.ts`). El build valida todo y omite solo lo vencido o sin confirmar.

**Caso JG Mega Fin:** si JG lo confirma antes del 07 dic, entra como sección con vigencia `2026-12-04` a `2026-12-07`, usando solo un banner de cada par. La reconstrucción diaria la retira sola el 08 dic.

## 3. Imagen para compartir (Open Graph)

![Imagen para compartir](../public/og-banquetazo.jpg)

- **Archivo:** `public/og-banquetazo.jpg`, de 1200×630 y 54 KB. Se genera con `npm run og` (`scripts/og.ts`, con `@napi-rs/canvas` que ya estaba instalado) y se versiona.
- **Contenido:** logo oficial, "El Banquetazo Comercial", "2026" como sello rojo, "Catálogo digital de ofertas" y "Sabinas, Coahuila", en Figtree sobre azul profundo con un filete rojo. Sin imágenes de JG ni fechas.
- **Cambio de comportamiento:** antes la vista previa se sacaba de la página 1 de la revista, que podía ser de un solo comercio. Ahora es siempre la del evento; el pipeline ya no genera `og.jpg` (la prueba lo verifica).
- **Metadatos:** `og:image` (URL absoluta), `og:image:type`, `og:image:width`, `og:image:height`, `og:image:alt` y `twitter:card=summary_large_image`.
- **WhatsApp:** en la vista previa pequeña WhatsApp puede recortarla al centro. El título del evento queda visible igualmente; el logo puede recortarse.
- **Pendiente:** la URL absoluta depende del dominio final (§6).

## 4. Revisión funcional (escenario `pdf-unico`, 1280 px)

| Función | Resultado |
|---|---|
| Portada | H1 "El Banquetazo Comercial 2026"; "Hojear catálogo" lleva a `#revista` con el visor arriba |
| Navegación | Siguiente: "Páginas 2–3 de 12" y `?p=2`. Anterior: vuelve a "Página 1" y quita `?p`. La flecha derecha del teclado también avanza |
| Miniaturas | La miniatura 8 lleva a "Páginas 8–9", `?p=8` y 2 miniaturas marcadas |
| Zoom | Abre a 150 % en escritorio; Acercar lo sube a 200 %; Escape cierra |
| Enlaces directos | `/?p=5` abre "Páginas 4–5"; `/?p=999` abre la portada |
| Compartir | Sin Web Share copia `…/?p=2` y avisa "Enlace copiado: páginas 2–3 de 12". Los casos de Web Share y portapapeles bloqueado se probaron en la Fase 3 |
| Descarga PDF | `/pdf/revista.pdf` responde 200 `application/pdf` con firma `%PDF-`; los enlaces llevan `download` |
| WhatsApp | 12 enlaces con formato `https://wa.me/52XXXXXXXXXX?text=…` y `rel` con `noopener`, todos con nombre accesible. Mensaje: "Hola, vi "Artículo de prueba 1.1" en el catálogo de El Banquetazo Comercial 2026 y me interesa." Ninguna zona apunta fuera de WhatsApp |
| Precio vencido | El precio 999 de la sección vencida no aparece en la página |
| Error de carga | Con las imágenes bloqueadas aparece "No se pudo cargar la página 6." (`role=alert`); Reintentar la carga de nuevo |
| Carga | Proporción reservada e indicador; CLS 0 (Fase 3) |

Capturas en `docs/capturas/fase-4/`:

- `f4-produccion-390.jpg` y `f4-produccion-1280.jpg`: el candidato real;
- `f4-qa-390.jpg` y `f4-qa-1280.jpg`: el visor con material de prueba.

## 5. Impeccable (`/impeccable doctor`)

| Hallazgo | Acción |
|---|---|
| `design-md-dead-path` | ✅ Corregido: DESIGN.md apunta a `../../JGCatalogo/Recursos/` y a `../src/assets/evento/`, relativas al propio archivo |
| `design-md-coverage` | ✅ Corregido: los títulos de paleta, tipografía y componentes llevan también su nombre en inglés, el que reconoce el detector. Sin cambiar el contenido |
| `hook-not-installed` | ✅ `impeccable hooks on`: escribe `.impeccable/config.json` (versionado) y `.claude/settings.local.json` y `.impeccable/config.local.json` (locales, agregados a `.gitignore`). Se activa al abrir una nueva sesión de Claude Code en este repo |
| `design-md-sprawl` | ⏸ **Requiere tu decisión.** `impeccable design-compact` propone dejar DESIGN.md (10.3 KB) como un mapa de 174 bytes y mover el original a `.impeccable/design-full.md`, para ahorrar unos 2,500 tokens por lectura. No se aplicó porque mueve el documento de diseño aprobado. Recomendación: no compactar; para el equipo es más útil legible en `docs/` |

## 6. Preparación de producción

| Tema | Estado | Qué falta |
|---|---|---|
| GitHub | Repo git local, rama `main`, **sin remoto**. CI listo en `.github/workflows/ci.yml`; reconstrucción diaria en `actualizar-vigencias.yml` | Crear el repo en una cuenta u organización de **CANACO Sabinas** (D3) y hacer el primer push |
| Vercel | **Sin proyecto.** `vercel.json` ya define el framework, `npm run build`, `dist`, la CSP y la caché | Crear el proyecto en la cuenta de CANACO, enlazar el repo y crear un *Deploy Hook* |
| Variables y secretos | **Ningún secreto en el código.** Vercel no necesita variables para producción. `BANQUETAZO_CONTENIDO` solo sirve para QA local: no definirla en Vercel (el build lo impide en producción) | Secreto de GitHub `VERCEL_DEPLOY_HOOK` con la URL del Deploy Hook, para que el cron diario quite lo vencido |
| Dominio | `site` provisional: `https://banquetazo-2026.vercel.app`, usado en la URL canónica y en `og:image` | Definir el dominio definitivo y cambiar `site` en `astro.config.mjs` (1 línea) antes del lanzamiento |
| Imagen Open Graph | ✅ `public/og-banquetazo.jpg` | Validar ya desplegada con el depurador de Facebook (Sharing Debugger), que también refresca la caché |
| Contenido | Vacío a propósito (§2) | Material, vigencias y WhatsApp confirmados; fechas y organizador del evento |

### Pruebas pendientes en Android desde WhatsApp (con el sitio desplegado)

1. Mandar el enlace por WhatsApp y comprobar la vista previa (imagen, título y descripción).
2. Abrirlo en el navegador interno de WhatsApp: portada, Hojear, deslizar páginas, lupa y pellizcar.
3. Abrir `/?p=n` desde un mensaje: debe llegar a esa página.
4. Probar Compartir (menú del sistema o copia del enlace) y un botón "Pedir" (abre el chat con el texto).
5. Descargar un PDF desde el navegador interno.
6. Revisar las cabeceras reales con DevTools remoto o securityheaders.com: CSP y caché.

### Pruebas pendientes en Safari y con lectores de pantalla

1. **iOS Safari:** sin pantalla completa (el botón debe ocultarse), Web Share nativo, lupa con desplazamiento y gestos de page-flip.
2. **VoiceOver (iOS) y TalkBack (Android):**
   - orden de lectura;
   - que se anuncien la página y el comercio al pasar página;
   - nombre de cada zona "Pedir";
   - aviso de enlace copiado;
   - error de carga.
3. **NVDA o Narrador (Windows), solo con teclado:** flechas, foco visible, abrir y cerrar la lupa con Escape.

## 7. Cambios de esta fase

- `scripts/og.ts` y `public/og-banquetazo.jpg` son nuevos; se agrega el script `npm run og`.
- `src/layouts/Base.astro`: imagen para compartir fija con sus metadatos (se quitó la prop `imagen`).
- `scripts/catalogo.ts`: ya no genera `og.jpg`; freno contra escenarios de QA en producción.
- `tests/catalogo.test.ts`: verifica que no se genera `og.jpg`.
- `docs/DESIGN.md`: rutas y títulos (doctor); `.impeccable/config.json`; `.gitignore`.
