# DESIGN.md — El Banquetazo Comercial 2026

Versión de Fase 3 (2026-12-04): componentes y experiencia móvil actualizados con lo construido. Basada en el logotipo oficial y en las decisiones de identidad confirmadas por el cliente (§1). Los colores se muestrearon del original `../../JGCatalogo/Recursos/LOGO BANQUETAZO.png` (fuera de este repo; derivado en `../src/assets/evento/logo-banquetazo.png`); los tonos derivados están marcados como tales. Contrastes calculados con la fórmula WCAG 2.x.

## 1. Decisiones de identidad confirmadas

1. El Banquetazo Comercial tiene **identidad visual propia e independiente** de cualquier comercio.
2. La paleta principal se basa en el logotipo oficial: **azul índigo `#32399D`, rojo `#D40526` y blanco**.
3. El degradado magenta/azul eléctrico y el amarillo de **Mega Fin no forman parte** del sistema de diseño global.
4. Los banners Mega Fin se usan **solo** en las páginas y promociones de JG Ferretería dentro del catálogo.
5. La mascota martillo (lleva el logo JG) es **exclusiva del contenido de JG**.
6. Ningún elemento de identidad de JG (logo, engrane, mascota, paleta Azul JG, Barlow, lema) representa a CANACO ni al conjunto de comercios.
7. Poppins y Montserrat son referencias de la campaña Mega Fin, **no tipografías oficiales** del Banquetazo.

## 2. Lectura del logotipo oficial

`LOGO BANQUETAZO.png`: cuadro redondeado azul índigo con borde rojo, carrito blanco dentro de un cuadro rojo, "Banquetazo" en sans geométrica blanca, "Comercial" y "Sabinas" en caligrafía. Tono: tradición local, cercano, comercial sin estridencia.

**Dirección:** "plaza comercial de confianza". Azul como color de estructura y acción, rojo como acento de evento y promoción, blanco como espacio para leer. La energía viene del contenido real de cada comercio (sus fotos y ofertas), no de efectos decorativos.

## 3. Paleta (Colors)

| Token | HEX | Origen | Uso |
|---|---|---|---|
| `--color-primary` | `#32399D` | Logo | Botones primarios, enlaces, navegación activa, encabezados de sección |
| `--color-primary-strong` | `#252B7A` | Derivado (más oscuro) | Hover/activo del primario |
| `--color-primary-deep` | `#1A1F5E` | Derivado (más oscuro) | Portada, pie, lupa y pantalla completa (superficies oscuras) |
| `--color-primary-soft` | `#ECEDF8` | Derivado (tinte claro) | Bloques destacados, chips seleccionados |
| `--color-accent` | `#D40526` | Logo | Borde de marca, insignias, íconos de promoción; texto blanco encima solo en ≥ 18.66 px bold |
| `--color-accent-strong` | `#B0041F` | Derivado (más oscuro) | Porcentajes y precios destacados, botones de promoción con texto normal |
| `--color-white` | `#FFFFFF` | Logo | Superficies, texto sobre azul y rojo |
| `--color-bg` | `#F5F6FB` | Funcional | Fondo general |
| `--color-ink` | `#151838` | Funcional | Texto principal |
| `--color-ink-2` | `#4E5370` | Funcional | Texto secundario |
| `--color-border` | `#7A7F99` | Funcional | Bordes de controles (no texto) |
| `--color-success` | `#1F6B3A` | Funcional | "Vigente", confirmaciones |
| `--color-warning` | `#7A4D00` | Funcional | "Termina hoy", avisos |

Sin degradados en el sistema global. Las imágenes de cada comercio (por ejemplo, los banners Mega Fin de JG) conservan sus colores dentro de su propio contenedor.

### Contrastes verificados

| Combinación | Ratio | Veredicto |
|---|---:|---|
| Blanco / Azul índigo | 9.51:1 | AAA |
| Blanco / Azul fuerte | 12.31:1 | AAA |
| Blanco / Azul profundo | 14.98:1 | AAA |
| Blanco / Rojo `#D40526` | 5.46:1 | AA |
| Blanco / Rojo fuerte `#B0041F` | 7.28:1 | AAA |
| Rojo fuerte / Blanco · Fondo · Azul tenue | 7.28 · 6.75 · 6.26:1 | AA+ — precios y porcentajes |
| Azul índigo / Fondo · Blanco · Azul tenue | 8.81 · 9.51 · 8.17:1 | AAA — enlaces |
| Tinta / Fondo | 15.95:1 | AAA |
| Texto 2 / Fondo · Blanco | 6.96 · 7.51:1 | AA+ |
| Éxito / Blanco · Aviso / Blanco | 6.52 · 7.27:1 | AA+ |
| Borde / Blanco | 3.94:1 | Cumple 3:1 para controles; no usar como texto |
| **Rojo / Azul índigo** | **1.74:1** | **Prohibido: nunca texto rojo sobre azul ni al revés** |
| Azul / Azul fuerte | 1.29:1 | El foco necesita offset y anillo blanco en superficies oscuras |

Foco: anillo de 3 px `--color-primary` con `outline-offset: 2px` sobre claro; blanco sobre azul y azul profundo. El estado nunca se comunica solo con color.

## 4. Tipografía (Typography)

No existe tipografía oficial confirmada del Banquetazo ni archivos de fuente en `../../JGCatalogo/Recursos/`. Las caligrafías del logo no se recrean: el logo se usa siempre como imagen.

**Aprobada (D4, 2026-12-04):** una sola familia sans geométrica, abierta y gratuita, cercana al "Banquetazo" del logo y distinta de JG (Barlow) y de Mega Fin (Poppins/Montserrat):

| Rol | Familia propuesta | Pesos |
|---|---|---|
| Títulos, cifras, botones | **Figtree** (OFL, variable) | 700, 800 |
| Texto | **Figtree** | 400, 600 |
| Respaldo | `system-ui, sans-serif` | — |

Autoalojada (subconjunto latino, `font-display: swap`). Si el organizador entrega su manual de identidad con tipografía oficial, se sustituye solo el token `--font-sans`.

Escala (móvil → escritorio, `clamp`): cifra de oferta 48→72 px · H1 32→48 · H2 24→32 · H3 20→24 · texto 16→18 · pequeño 14. Interlineado 1.5 en texto, 1.1 en cifras.

## 5. Sistema de diseño

- **Espaciado:** base 4 px (4, 8, 12, 16, 24, 32, 48, 64).
- **Radios:** 16 px en tarjetas y 24 px en contenedores, como el cuadro redondeado del logo; botones con radio 12 px.
- **Filete de marca:** borde rojo de 3 px (eco del borde del logo) en tarjetas destacadas y en el encabezado de la portada.
- **Sombras:** dos niveles suaves en azul profundo al 10 % y 18 %.
- **Movimiento:** 150–250 ms; respeta `prefers-reduced-motion`.
- **Iconos:** trazo uniforme de 2 px, SVG inline; el carrito del logo inspira el ícono de "Promociones".

## 6. Componentes (Components)

| Componente | Notas |
|---|---|
Todo vive en la única ruta `/` (alcance de `PRODUCT_BRIEF.md`).

| Componente | Notas |
|---|---|
| Portada del evento | Fondo azul profundo con filete rojo inferior. Logo, H1 con la edición como sello (blanco sobre rojo fuerte), entrada, datos con ícono (fechas, Sabinas, páginas y comercios, organizador si existe), CTA rojo "Hojear catálogo" y "Descargar PDF" en contorno. La página 1 de la revista aparece a la derecha (≥ 1024 px) **solo si es del organizador**. Celular: logo y título en una fila, lo demás debajo a todo el ancho. Sin revista: sin entrada ni CTA |
| Barra del visor | Título del catálogo, indicador "Página n de N · Comercio" (`aria-live`), herramientas Ampliar, Compartir, PDF y Pantalla completa. Escritorio: arriba a la derecha, ícono + texto en fila. Celular: barra táctil bajo el indicador, ícono arriba y etiqueta abajo, 56 px de alto |
| Visor de revista | page-flip: doble página desde 532 px, una en celular. Flechas circulares blancas a los lados (≥ 752 px) o debajo del libro con el indicador entre ellas (celular, al alcance del pulgar). Enlace directo `/?p=n` (la URL sigue a la página con `replaceState`). Compartir: Web Share; si no existe, copia el enlace y lo confirma con un aviso de 3.5 s; si copiar falla, muestra el enlace 10 s |
| Zona tocable | Invisible hasta hover/foco; pin azul "Pedir" o pin rojo fuerte con el precio, ícono de WhatsApp; foco con anillo de 3 px |
| Lupa (zoom) | `<dialog>` a pantalla completa, fondo azul profundo. Abre al nivel que llena el alto disponible (celular vertical: ~250–300 %, la página a lo alto y se recorre a lo ancho). −/+ en pasos de 50 % (100–400 %) con el nivel visible, Cerrar en rojo fuerte. Las zonas siguen tocables dentro |
| Miniaturas | Tira horizontal desplazable bajo el libro (88 px en celular, 112 px en escritorio) con número de página; las visibles con borde blanco, fondo y número en negritas (no solo color). La tira sigue a la página actual sin mover la ventana |
| "En este catálogo" | Agrupada por comercio (H3 + rango de páginas). Cada producto: título, precio en rojo fuerte (precio anterior tachado), "Pedir por WhatsApp" y botón "Pág. n" que lleva al visor. Descarga del PDF del comercio y del catálogo completo |
| Atribución de comercio | Las páginas de cada comercio se identifican por su nombre en el indicador y en la lista ("Páginas de JG Ferretería") |
| Insignias | "Vigente", "Termina hoy"; siempre con texto |
| Estados | Vacío ("El catálogo se publicará pronto", con ícono), carga (hoja azul tenue con indicador giratorio y aparición de 250 ms; proporción reservada, CLS 0), error de imagen ("No se pudo cargar la página n." con `role=alert` + Reintentar) |
| Pie | Azul profundo: organizador (si se confirma), leyenda de precios, enlace al PDF |

## 7. Experiencia móvil y escritorio

- **Móvil (prioridad):** portada compacta y la primera página visible sin desplazarse (390×844); una página a la vez con deslizar; flechas e indicador bajo el libro al alcance del pulgar; miniaturas en tira; la lupa es la forma de leer páginas horizontales 3:2 en un teléfono vertical. Celular girado: el libro usa todo el alto. Controles principales de 48 px (`--touch-comodo`).
- **Escritorio:** visor a doble página dentro de la pantalla al pulsar "Hojear catálogo"; flechas laterales; miniaturas en tira; teclado.
- Objetivos táctiles ≥ 44 px con 8 px de separación; nada depende de hover.

## 8. Reglas de uso de recursos por comercio

| Recurso | Dónde sí | Dónde no |
|---|---|---|
| Banners Mega Fin (14 verticales + 1 horizontal) | Páginas de la sección de JG en la revista | Portada, barra del visor, fondos o piezas del evento |
| Mascota martillo (`MascotaBanq.png`) | Páginas de la sección de JG | Portada, interfaz, páginas del organizador |
| Logos JG | Páginas de la sección de JG | Representación del evento, CANACO o del conjunto |
| Logo Banquetazo | Todo el sitio | — |

## 9. Pendientes de diseño

1. ~~Aprobar Figtree~~ aprobada (D4); se sustituye solo si el organizador entrega una tipografía oficial.
2. Logotipo del organizador y logos de los comercios participantes.
3. Logo del Banquetazo en vector o alta resolución sin margen (el PNG tiene mucho espacio transparente; se recortará en un derivado sin alterar el original).
