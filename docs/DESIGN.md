# DESIGN.md — JG Ferretería · Especial Banquetazo 2026

Versión JG-1 (2026-12-04). Identidad de **JG Ferretería**, basada en el sistema "Azul JG" del sitio de JG (`../JG/src/styles/tokens.css`, consultado sin modificarlo). Tokens en `../src/styles/tokens.css`. Contrastes calculados con la fórmula WCAG 2.x y medidos en el navegador.

## 1. Decisiones de identidad

1. **JG Ferretería es siempre la marca principal:** logo, colores, tipografía, mascota y lema.
2. **El Banquetazo es el contexto:** se nombra en el texto. Su logo solo aparece como sello secundario en el encabezado y solo con autorización (`evento.selloAutorizado`). Hoy está apagado.
3. **Banners Mega Fin:** se muestran íntegros, en su proporción original, sin recortes ni texto encima. Su degradado magenta y su tipografía viven solo dentro de la imagen y no pasan a la interfaz.
4. **Fechas:** las de Mega Fin ("Válidas del 4 al 7 de diciembre") se muestran junto a la campaña, nunca como fechas del evento.
5. **Recursos originales:** se usan los de `../../JGCatalogo/Recursos/` sin alterarlos. El logo blanco solo se recortó de su margen transparente, sin pérdida.

## 2. Paleta (Colors)

| Token | HEX | Uso |
|---|---|---|
| `--color-primary` | `#064BA9` | Azul JG: botones, enlaces, títulos de sección |
| `--color-primary-strong` | `#003A80` | Hover y activo del azul |
| `--color-primary-deep` | `#002E70` | Marino: encabezado, portada, visor, lupa, pie |
| `--color-primary-deeper` | `#00225A` | Capas sobre marino |
| `--color-primary-soft` | `#EAF1FA` | Bloques destacados |
| `--color-accent` | `#FFDA00` | Amarillo: CTA "Ver promociones", vigencia, pin de precio, filete de marca, palabra destacada del H1 |
| `--color-accent-hover` | `#F2C900` | Hover del amarillo |
| `--color-on-accent` | `#002E70` | Texto sobre amarillo |
| `--color-bg` | `#F4F7FB` | Fondo general |
| `--color-ink` | `#19283A` | Texto principal |
| `--color-ink-2` | `#526171` | Texto secundario |
| `--color-ink-on-dark-2` | `#C9D6EA` | Texto secundario sobre marino |
| `--color-border` | `#788493` | Bordes de controles, nunca texto |

Sin degradados en la interfaz.

### Contrastes verificados

| Combinación | Ratio | Veredicto |
|---|---:|---|
| Blanco / Azul JG | 8.12:1 | AAA |
| Blanco / Azul fuerte | 10.96:1 | AAA |
| Blanco / Marino | 12.92:1 | AAA |
| Marino / Amarillo | 9.40:1 | AAA: botones, vigencia, pin de precio |
| Azul JG / Azul tenue | 7.14:1 | AAA |
| Tinta / Fondo | 13.90:1 | AAA |
| Texto 2 / Fondo · Blanco | 5.91 · 6.35:1 | AA |
| Texto 2 oscuro / Marino | 8.80:1 | AAA |
| Borde / Blanco · Fondo | 3.80 · 3.54:1 | Cumple 3:1 para controles |
| **Amarillo / Blanco** | **1.36:1** | **Prohibido: nunca texto amarillo sobre claro** |

En el navegador se midieron 75 textos visibles a 390 y 1280 px, con 0 fallas; el mínimo fue 5.91:1.

**Foco:** anillo de 3 px azul con `outline-offset: 2px` sobre fondos claros, y blanco sobre marino (encabezado, portada, visor, lupa y pie). El estado nunca se comunica solo con color.

## 3. Tipografía (Typography)

| Rol | Familia | Pesos |
|---|---|---|
| Títulos, cifras, precios, botones | **Barlow Condensed** (`--font-display`) | 600, 700 |
| Texto | **Barlow** (`--font-sans`) | 400, 500, 600, 700 |
| Respaldo | `system-ui`, `Arial Narrow` | — |

- **Archivos:** autoalojadas en `public/fonts/` (subconjunto latino, `font-display: swap`, licencia SIL OFL 1.1), porque la CSP exige `font-src 'self'`. Se precargan Barlow 400 y Barlow Condensed 700.
- **Escala:**
  - H1: `clamp(2.25rem … 4rem)`, con un ancho máximo de 22ch;
  - H2: `clamp(1.75rem … 2.5rem)`;
  - texto: 16 a 18 px;
  - pequeño: 14 px.
- **Antetítulo:** en mayúsculas condensadas y amarillas sobre marino.

## 4. Sistema

- **Espaciado:** base de 4 px (4, 8, 12, 16, 24, 32, 48 y 64).
- **Radios:**
  - 8 px en botones;
  - 12 px en tarjetas y banners;
  - 16 px en contenedores.
- **Filete de marca:** borde amarillo de 4 px (`--brand-rule`) bajo la portada y sobre el pie.
- **Sombras:** dos niveles en marino, al 10 % y al 18 %.
- **Movimiento:** de 150 a 200 ms. Respeta `prefers-reduced-motion`; el carrusel salta sin animación cuando se pide movimiento reducido.
- **Íconos:** SVG propios de trazo 2 px (`../src/components/Icono.astro`).

## 5. Componentes (Components)

Todo vive en la única ruta `/`.

| Componente | Notas |
|---|---|
| Encabezado de marca | Barra marino con el logo blanco de JG (de 36 a 48 px de alto). Sello del Banquetazo a la derecha solo si `selloAutorizado` |
| Portada | Fondo marino con filete amarillo inferior. Contiene: antetítulo con el título de la revista; H1 con "Banquetazo Comercial 2026" en amarillo; entrada; ciudad (y fechas del evento solo si son oficiales); acciones "Ver promociones" (amarillo), "Hojear revista" (si hay páginas) y WhatsApp (contorno). La mascota va a la derecha: 132 px en celular y hasta 360 px en escritorio |
| Promociones | Una sección por campaña y vigencia. H2 "Promociones Mega Fin" y una píldora amarilla con la vigencia. Carrusel de banners verticales: columnas de `min(42vw, 200px)` con desplazamiento táctil e imán. Flechas en el encabezado desde 752 px, deshabilitadas en los extremos y ocultas si todo cabe. Cada banner lleva debajo el botón azul "Preguntar". Los banners horizontales van a lo ancho, hasta 960 px, con "Preguntar por WhatsApp" |
| Revista en espera | Caja blanca centrada con ícono de libro, H2 "Revista de productos", texto de actualización y botón "Escribir al 861 613 0062". Se muestra mientras no haya páginas vigentes |
| Accesos por categoría | Fila de botones de 44 px, con desplazamiento horizontal en celular. Cada uno lleva a la primera página de su grupo (`?p=n#revista`) |
| Visor | page-flip sobre marino. Contiene: indicador "Página n de N · Categoría"; herramientas Ampliar, Compartir, PDF y Pantalla completa; flechas blancas; miniaturas en tira. Celular: flechas e indicador debajo del libro y barra táctil de 56 px |
| Zona tocable | Pin azul "Pedir", o pin **amarillo con el precio en marino**, con ícono de WhatsApp |
| Lupa | `<dialog>` marino, de 100 a 400 % con el nivel visible y Cerrar en amarillo |
| "En esta revista" | Grupo "Destacados" primero (8 de mayor descuento), luego por categoría con su rango de páginas. SKU en texto secundario. Precio en marino condensado, solo si está confirmado |
| Pie | Marino con filete amarillo. Contiene logo, lema, ciudad, enlaces a WhatsApp, Facebook e Instagram, y la leyenda de precios y vigencia |
| Estados | Revista en espera; carga (hoja tenue con indicador); error de imagen con `role=alert` y Reintentar; 404 con H1 y regreso a la página principal |

## 6. Móvil y escritorio

- **Móvil (390 px):** en la primera pantalla se ven la portada y las tres acciones. Al bajar, el carrusel muestra unos dos banners y medio con su botón "Preguntar" visible. Nada depende del hover y los controles miden 44 px o más.
- **Escritorio (1280 px):** portada en dos columnas con la mascota, carrusel con flechas y banner horizontal acotado.

## 7. Reglas de uso de recursos

| Recurso | Dónde sí | Dónde no |
|---|---|---|
| Logo JG blanco | Encabezado, pie, imagen para compartir | Sobre fondos claros |
| Mascota (`MascotaBanq.png`) | Portada, imagen para compartir | Deformada o recortada |
| Banners Mega Fin (14 verticales y 1 horizontal) | Sección de promociones, solo dentro de su vigencia | Fondos o decoración; con texto encima; después del 7 de diciembre |
| Logo Banquetazo | Sello secundario, con autorización | Como marca principal; en la imagen para compartir |

## 8. Pendientes de diseño

1. Revisar las categorías del PDF nuevo cuando llegue (el extractor las propone por palabras clave).
2. Activar el sello del Banquetazo si se autoriza, y revisar el encabezado con él.
