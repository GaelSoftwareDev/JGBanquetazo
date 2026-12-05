# Informe de validación — JG-1: identidad, portada y promociones Mega Fin

Fecha: 2026-12-04. Rama `jg-especial`, sobre el commit `d31c7fd` (propuesta aprobada). `main` y la etiqueta `banquetazo-canaco-fase4` no se tocaron.

**Verificación:**

- desde una instalación limpia (`npm ci`);
- en Chromium (Playwright), con un servidor local que aplica las cabeceras de `vercel.json`.

**No se desplegó nada.**

## 1. Resultado

| Criterio | Estado | Evidencia |
|---|---|---|
| `npm run build` | ✅ | Solo `./404.html` y `./index.html`. `dist/` pesa 2.3 MB, de los que 1.3 MB son los banners en dos tamaños; el celular solo descarga los visibles |
| `astro check` | ✅ | 22 archivos: 0 errores, 0 advertencias, 0 sugerencias |
| Pruebas | ✅ | 33 de 33. Nuevas: promociones (anchos, caducidad, enlace, limpieza), categorías, redes https, mensajes de WhatsApp |
| `npm audit` | ✅ | 0 vulnerabilidades, sin dependencias nuevas |
| CSP | ✅ | HTML sin `style=`, sin `<style>` y sin scripts en línea. Fuentes autoalojadas. 0 errores en consola |
| Material de prueba | ✅ | `dist/` no contiene "MATERIAL DE PRUEBA", "prueba (QA)" ni "no publicar" |
| Contraste | ✅ | 75 textos medidos en el navegador a 390 y 1280 px: 0 fallas, mínimo 5.91:1 |
| Accesibilidad básica | ✅ | Un `h1` y jerarquía H1 → H2 → H3. 0 controles menores de 44 px, 0 sin nombre, 0 imágenes sin `alt`. Sin desplazamiento horizontal |
| Detector impeccable | ⚠️ 1 aviso | `cramped-padding` en la portada: revisado en las capturas: el texto de la portada tiene margen interno y la mascota llega al borde inferior a propósito. Probable falso positivo; sin cambio |
| `validate-tokens` | ✅ | 1 aviso conocido: `perspective: 2000px` en el CSS original de page-flip |

## 2. Qué cambió

| Área | Cambio |
|---|---|
| Identidad | Tokens "Azul JG": azul `#064BA9`, marino `#002E70`, amarillo `#FFDA00`. Barlow y Barlow Condensed autoalojadas (OFL). Se retiran Figtree y los colores del Banquetazo |
| Marca | Logo blanco de JG (recortado de su margen transparente, sin pérdida), mascota de JG, favicons de JG. El logo del Banquetazo solo aparece si `evento.selloAutorizado` es `true` (hoy `false`) |
| Portada | "JG Ferretería participa en el Banquetazo Comercial 2026", Sabinas y las acciones Ver promociones, Hojear revista (si hay páginas) y WhatsApp 861 613 0062. Sin fechas del evento porque no están confirmadas |
| Promociones | 14 banners Mega Fin verticales (uno de cada par idéntico) y el horizontal 60, con vigencia confirmada del 4 al 7 de diciembre. Van en un carrusel, cada banner con su botón "Preguntar" a WhatsApp |
| Revista | Sin páginas publicadas: el tabloide del 13 al 17 de noviembre no se publica. Aviso "Estamos actualizando la revista…" con acceso a WhatsApp. El visor ya agrupa por `categoria` y muestra accesos rápidos |
| WhatsApp | 861 613 0062 en todos los enlaces (18), con mensajes codificados. Por ejemplo: *Hola, me interesa la promoción Mega Fin: Hasta 10% OFF en todo en línea Dexter.* |
| Datos | `content/catalogo.json` con `sitio`, `tienda`, `evento`, `revista`, `secciones` (con `categoria`) y `promociones`. El esquema rechaza WhatsApp inválido, redes sin https e ids repetidos |
| Compartir | Nueva `public/og-jg-banquetazo.jpg` (1200×630, 70 KB): marca JG, sin fechas, sin precios y sin logo del Banquetazo |
| Pie | Logo, lema, ciudad, WhatsApp, Facebook, Instagram y la leyenda de precios y vigencia |
| Documentos | `README`, `PRODUCT_BRIEF`, `REQUIREMENTS`, `DESIGN`, `ARCHITECTURE` e `IMPLEMENTATION_PLAN` reescritos para JG |

## 3. Pruebas funcionales

| Prueba | Resultado |
|---|---|
| Caducidad de Mega Fin | Simulando cada fecha: el 3 de diciembre, 0 promociones; el 4 y el 7, 15; el 8, 0, con los 30 archivos WebP borrados |
| Página el 8 de diciembre | Sin la sección de promociones ni el botón "Ver promociones". La portada dice "Escríbenos por WhatsApp para pedir o consultar precios." Captura `jg-390-8dic-sin-promociones.jpg` |
| Carrusel (1280 px) | Las flechas avanzan de tarjeta en tarjeta. "Anterior" está deshabilitada al inicio y "Siguiente" al final. Con movimiento reducido salta sin animación. Con pocas promociones las flechas se ocultan |
| Carrusel sin JavaScript | Los 15 banners y los 18 enlaces funcionan, y la lista se desplaza con el dedo |
| Peso en celular (390 px) | 339 KB al abrir. Solo se descargan los 7 banners cercanos, en 360 px |
| Visor (escenario de prueba `pdf-unico`) | Accesos por categoría: "Categoría de prueba B" lleva a "Páginas 6–7" y `?p=6`. Siguiente, lupa a 150 % (Cerrar en amarillo), Compartir copia `…/?p=4`, PDF 200 |
| Pin de precio | Amarillo con texto marino (9.40:1) |
| 404 | "Esta página no existe" con botón a la página principal |

**Corregido durante la verificación:**

- **Las flechas del carrusel no movían la lista en Chromium.** El navegador cancela `scrollBy` suave hacia un punto intermedio cuando hay imán obligatorio. Ahora el carrusel se desplaza a la posición exacta de una tarjeta.
- **La mascota pesaba de más.** En celulares de alta densidad bajaba la versión de 720 px (186 KB); se agregó la de 400 px.
- **El banner horizontal ocupaba demasiado en escritorio.** Ahora mide como máximo 960 px.

## 4. Capturas (`docs/capturas/jg-1/`)

| 390 px | 1280 px |
|---|---|
| `jg-390-portada.jpg` | `jg-1280-portada.jpg` |
| `jg-390-promociones.jpg` | `jg-1280-promociones.jpg` |
| `jg-390-revista-espera.jpg` | `jg-1280-revista-espera.jpg` |
| `jg-390-completa.jpg` | `jg-1280-completa.jpg` |
| `qa-390-visor.jpg` (visor con material de prueba) | `qa-1280-visor.jpg` |
| `jg-390-8dic-sin-promociones.jpg` | `jg-1280-404.jpg` |

Ninguna captura muestra precios del tabloide vencido.

## 5. Pendientes

| # | Pendiente | Quién |
|---|---|---|
| 1 | **PDF actualizado de la revista** con su vigencia. Al llegar se siguen los pasos de `README.md`, "Cuando llegue el PDF actualizado de JG". `CATEGORIAS_JG` de `scripts/qa/escenarios.ts` sirve de punto de partida | JG |
| 2 | Autorización para usar el logo del Banquetazo como sello (`selloAutorizado`) | JG / organizador |
| 3 | Fechas oficiales del Banquetazo 2026, si se quieren en la portada | Organizador |
| 4 | Cuentas de GitHub y Vercel a nombre de JG, dominio (`site` en `astro.config.mjs`) y secreto `VERCEL_DEPLOY_HOOK`. **Sin ese secreto, Mega Fin no se retira solo el 8 de diciembre:** habría que reconstruir a mano | JG |
| 5 | Pruebas en Android real desde WhatsApp, Safari iOS y lectores de pantalla (lista en `VALIDACION_FASE_4.md` §6) | Al desplegar |
| 6 | Mega Fin vence el 7 de diciembre. Si la revisión y el despliegue pasan de esa fecha, la página se publica sin promociones, que es el comportamiento esperado | — |
