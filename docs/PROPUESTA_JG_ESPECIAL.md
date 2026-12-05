# Propuesta de migración: JG Ferretería — Especial Banquetazo 2026

Fecha: 2026-12-04 · Estado: **propuesta, sin cambios visuales ni de contenido. Espera aprobación.**

## 0. Respaldo del trabajo anterior

- El catálogo general del Banquetazo (enfoque CANACO) queda intacto en `main`, en el commit `61c5643`, con la etiqueta `banquetazo-canaco-fase4`.
- La migración se hará en la rama `jg-especial`, donde solo está este documento. No se borra ni se reescribe nada de la historia.

## 1. Auditoría del estado actual

| Área | Estado | Se reutiliza |
|---|---|---|
| Stack | Astro 7.4.14 estático, TypeScript estricto, Zod, Vitest (30 pruebas) | ✅ Tal cual |
| Pipeline (`scripts/catalogo.ts`) | PDF o imágenes → lienzo 3:2 sin recorte, WebP 800/1600, miniaturas 240, zonas, vigencias, PDF descargable | ✅ El PDF de JG mide **1296×864 pt: es justo el lienzo 3:2** y entra sin franjas |
| Visor (`Visor.astro`, `visor.ts`) | page-flip, miniaturas, lupa, `?p=n`, compartir, teclado, pantalla completa, estados de carga y error, modo sin JavaScript | ✅ Solo cambian textos y colores |
| Zonas tocables | Producto o promoción con precio opcional; enlace a WhatsApp con mensaje | ✅ Cambia el texto del mensaje |
| Seguridad | CSP estricta sin estilos ni scripts en línea; freno contra QA en producción | ✅ Tal cual. Obliga a autoalojar las fuentes (§4) |
| Identidad | Tokens, portada, Open Graph y favicons del Banquetazo | 🔄 Se reemplaza por JG |
| Esquema de contenido | Secciones con `propietario` (comercio u organizador) | 🔄 Se simplifica: una sola tienda; la sección pasa a ser la **categoría** |
| Documentos | Escritos para un catálogo de varios comercios bajo CANACO | 🔄 Se reescriben (§3) |

**Lo que hoy contradice el nuevo enfoque:**

- la portada del evento con el estado "El catálogo se publicará pronto";
- el indicador "· Comercio";
- la lista "En este catálogo" agrupada por comercio;
- las cuentas de CANACO (D3);
- la regla "nada de JG en la portada";
- el texto de WhatsApp "en el catálogo de El Banquetazo Comercial 2026";
- la imagen para compartir del evento.

## 2. Componentes reutilizables

| Componente | Cambio |
|---|---|
| `scripts/catalogo.ts` | Esquema: un bloque `tienda` (nombre y WhatsApp) en lugar de `propietario` por sección, y `categoria` por sección. Mensaje de WhatsApp: "Hola JG, vi *producto* (pág. n) en la revista Especial Banquetazo 2026." El resto queda igual |
| `src/components/Visor.astro` | El indicador muestra la categoría ("Páginas 4–5 de 48 · Tinacos"). "En esta revista" se agrupa por categoría. Los pines pasan a azul JG y el precio a amarillo con texto marino |
| `src/scripts/visor.ts` | `dataset.comercio` pasa a `dataset.categoria`; el texto de compartir cambia |
| `src/components/Icono.astro` | Sin cambio; se agregan los íconos de tienda y teléfono |
| `src/lib/enlace.ts`, `src/lib/whatsapp.ts` | Sin cambio |
| `src/layouts/Base.astro` | Metadatos, `theme-color` `#064BA9`, favicons de JG |
| `scripts/og.ts` | Nueva composición (§5) |
| `scripts/qa/*`, pruebas | El escenario `jg-real` ya existe; se ajustan los datos de prueba al esquema nuevo |
| `vercel.json`, CI y cron diario de vigencias | Sin cambio |

## 3. Archivos que cambian

| Archivo | Cambio |
|---|---|
| `content/catalogo.json` | Tienda JG; secciones por categoría sobre `tabloides.pdf` (§6); vigencias y precios según §6 |
| `content/fuentes/` | Copia de `tabloides.pdf` y de los banners Mega Fin. Hasta ahora el material de JG no entraba al repo; ahora es el producto |
| `scripts/catalogo.ts`, `tests/*` | Esquema y mensaje (§2) |
| `src/styles/tokens.css`, `global.css` | Paleta y tipografía de JG (§4) |
| `src/pages/index.astro` | Portada nueva (§5) y franja de promociones Mega Fin |
| `src/pages/404.astro` | Textos |
| `src/components/Visor.astro`, `src/scripts/visor.ts` | §2 |
| `src/layouts/Base.astro`, `public/favicon-*`, `apple-touch-icon.png` | Los favicons de JG que ya existen en `Recursos/` |
| `src/assets/` | Logo JG horizontal y su versión blanca, mascota optimizada, logo del Banquetazo como distintivo |
| `public/fonts/` | Barlow y Barlow Condensed autoalojadas (OFL), en lugar de Figtree |
| `scripts/og.ts`, `public/og-jg-banquetazo.jpg` | Nueva imagen para compartir |
| `astro.config.mjs` | `site` con el dominio de JG |
| `package.json` | `name` |
| `docs/PRODUCT_BRIEF.md`, `DESIGN.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, `README.md` | Se reescriben para el nuevo producto. El historial queda en la etiqueta |
| `docs/ASSETS_INVENTORY.md`, `VALIDACION_FASE_*.md` | Sin cambio (historial) |

## 4. Identidad de JG

Fuente única: el sistema de diseño de JG ya construido (`../JG/src/styles/tokens.css` y `../JG/DESIGN.md`), **leído y copiado, nunca modificado**.

- **Color:**
  - Azul JG `#064BA9`, para acciones y enlaces (blanco encima 8.12:1); hover `#003A80`.
  - Marino `#002E70`, para el encabezado, las bandas y el pie (blanco encima 12.92:1).
  - Amarillo `#FFDA00`, solo sobre oscuro o con texto marino encima (9.40:1). **Nunca como texto sobre blanco.**
  - Blanco y fondo `#F4F7FB`; tinta `#19283A`; texto secundario `#526171`.
- **Tipografía:** recomiendo **Barlow Condensed (títulos y precios) + Barlow (texto)**, la del sistema visual de JG, en lugar de Figtree. El sitio de JG la carga de Google Fonts, pero aquí la CSP solo permite `'self'`: se autoalojan los `.woff2` con su licencia OFL. Son unos 4 archivos y alrededor de 80 KB; sin dependencias nuevas.
- **Logo:**
  - `logo sin fondo horizontal.png` (engrane gris oscuro) solo sobre fondos claros;
  - `LOGO BLANCO JG.png` sobre el marino;
  - se conservan resolución y formato de origen y se derivan versiones web.
- **Mascota:** `MascotaBanq.png` (martillo amarillo, con gorro navideño). Pesa 1.46 MB, así que se deriva un WebP ligero.
- **Banquetazo:** el logo, pequeño, como sello "Participamos en", nunca más grande que el de JG.
- **Mega Fin:** sus banners se muestran tal cual: degradado, amarillo y tipografías propias dentro de la imagen. Su degradado no se copia al diseño de la página.

## 5. Portada propuesta

```
┌──────────────────────────────────────────────────────────┐
│ [Logo JG blanco]                  [Sello: Banquetazo 2026]│  ← barra marino
├──────────────────────────────────────────────────────────┤
│  ESPECIAL BANQUETAZO 2026                    ╭─────────╮  │
│  JG Ferretería participa en el               │ mascota │  │  ← hero marino, filete amarillo
│  Banquetazo Comercial 2026                   │ martillo│  │
│  ▸ 04 al 07 de diciembre · Sabinas, Coah.*   ╰─────────╯  │
│  [■ Hojear revista]  [WhatsApp 861 613 0062]              │  ← CTA amarillo / contorno blanco
├──────────────────────────────────────────────────────────┤
│  Promociones Mega Fin  (04–07 dic)*                       │
│  ◂ [banner][banner][banner][banner] ▸  carrusel           │  ← banners verticales 1:3
├──────────────────────────────────────────────────────────┤
│  Revista: [Destacados][Tinacos][Boilers][Construcción]…   │  ← saltos a categoría (?p=n)
│  ┌───────────────── visor page-flip ─────────────────┐    │
│  └────────────────────────────────────────────────────┘   │
│  En esta revista: lista por categoría · Pedir por WhatsApp │
├──────────────────────────────────────────────────────────┤
│  Pie: JG Ferretería · WhatsApp · precios sujetos a cambio  │
└──────────────────────────────────────────────────────────┘
  * solo si se confirma (§6)
```

**El mensaje inmediato es "JG Ferretería participa en el Banquetazo Comercial 2026".**

**En celular:**

- barra con el logo y el sello;
- el título en dos líneas, con la mascota pequeña a la derecha;
- los CTA a todo el ancho: Hojear y WhatsApp;
- el carrusel de banners, que por ser verticales (1:3) se leen bien en el teléfono;
- los chips de categoría con desplazamiento horizontal;
- el visor.

**Por qué los banners van en un carrusel y no en la revista:**

- un banner 1:3 dentro de una página 3:2 quedaría a menos de un cuarto del ancho;
- en el carrusel cada banner se ve completo;
- cada banner lleva su botón "Preguntar por WhatsApp".

El banner horizontal 3:1 (Rugo Premium) puede cerrar la franja.

**Imagen para compartir:**

- fondo marino con el logo JG blanco y la mascota;
- texto "Especial Banquetazo 2026";
- sello del Banquetazo pequeño y filete amarillo;
- las fechas solo si se confirman.

**Categorías**, a partir del contenido real del PDF (se usan solo las que tienen productos):

| Categoría | Páginas del PDF |
|---|---|
| Destacados (mezcladoras, desbrozadora, estufa, espejo LED) | 1–2 |
| Tinacos y cisternas | 3–15 |
| Plomería (coladeras y resumideros; mezcladoras Rugo Premium) | 16–18 |
| Calentadores y boilers | 19–28 |
| Baño (espejos, gabinetes y lavabos) | 29, 35–36 |
| Construcción (impermeabilizantes, palas, protector para tubo) | 30–34, 39–42 |
| Hogar (sillas y mesas plegables) | 37–38 |
| Puertas y sanitarios | 43–46 |
| Tanques de gas | 47–48 |

- **Herramientas** y **Electricidad** no tienen páginas en el PDF. Las extensiones y la desbrozadora solo aparecen en un banner y en una página mixta, así que **no se crean** como categorías.
- Como "Baño" y "Construcción" no son páginas contiguas, hay dos opciones: reordenar las páginas por categoría o mantener el orden del PDF con un rango por sección. Recomiendo **reordenar**. El pipeline ya arma secciones por rangos en el orden en que se declaran, así que no hace falta código nuevo.

## 6. Contenido y pendientes de confirmación

| # | Pendiente | Por qué bloquea | Propuesta mientras tanto |
|---|---|---|---|
| 1 | **Precios del PDF.** Vigencia impresa 13–17 nov 2026, aunque el PDF se exportó el 3 dic con el título "sii mega fin" | Los precios están dentro de la imagen de cada página: no se pueden ocultar. Publicar una página es publicar sus precios | Que JG **exporte el PDF de nuevo con la vigencia correcta**. Aunque confirme que los precios siguen, un "13 al 17 de noviembre" impreso confunde. Sin eso, la revista no se publica |
| 2 | **Vigencia Mega Fin** 04–07 dic (banners y `FechaMegaFin.png`) | Define cuándo se ven los banners. **Hoy es 04 dic: la ventana cierra el 07** | Confirmación escrita. El cron diario los retira el 08 dic |
| 3 | **Fechas del Banquetazo.** ¿`FECHA.png` "4 AL 7 DIC" son las del evento? | Van en la portada | Hasta confirmar, "Sabinas, Coahuila" sin fechas |
| 4 | **WhatsApp 861 613 0062** | Destino de todas las zonas y CTA | Está confirmado en el sitio de JG (`../JG/src/lib/whatsapp.ts`). Confirmar que es el mismo para esta campaña |
| 5 | **Uso del logo del Banquetazo** como sello secundario | Es una marca del evento u organizador | Confirmar el permiso |
| 6 | **Cuentas y dominio.** Antes eran de CANACO (D3); ahora el sitio es de JG | Despliegue y `site` | GitHub y Vercel a nombre de JG; dominio, por ejemplo un subdominio del sitio de JG |
| 7 | **Fotografías de producto** | No hay fotos sueltas de JG. Las del sitio de JG son fotos de referencia de Wikimedia, no de sus productos | No usarlas aquí: las fotos reales ya están dentro de las páginas del PDF |
| 8 | **Mascota navideña** | Es la única versión | Usarla (temporada de diciembre) salvo que indiquen otra |
| 9 | **Audio** (3 spots) | — | Fuera de alcance: sin audio automático en web |
| 10 | **Tipografía:** Barlow (JG) o Figtree | Tokens | Recomiendo Barlow |

**Consecuencia práctica:**

- **Sin el #1:** el sitio puede publicarse con portada, banners Mega Fin (si se confirma el #2) y WhatsApp, pero **sin la revista de precios**. La revista y el visor quedan listos para encenderse en cuanto llegue el PDF corregido; sería un cambio de `content/` y un build.
- **Con el #1:** se publica todo.

## 7. Plan de migración (tras tu aprobación)

| Paso | Contenido | Verificación |
|---|---|---|
| M1. Esquema y contenido | `tienda` + `categoria`; `content/catalogo.json` con las categorías del §5; `tabloides.pdf` y los banners en `content/fuentes/`; mensaje de WhatsApp | Pruebas del pipeline actualizadas; el PDF vencido se omite solo |
| M2. Identidad | Tokens JG; Barlow autoalojada; logos, mascota y favicons derivados; Open Graph nueva | Contraste medido; CSP sin violaciones |
| M3. Portada y promociones | Barra, hero, carrusel Mega Fin con WhatsApp, chips de categoría | Capturas a 390 y 1280 px |
| M4. Visor | Indicador de categoría, "En esta revista" por categoría, pines JG | Recorrido completo: zoom, `?p=n`, compartir, PDF, WhatsApp, errores |
| M5. Documentos | PRODUCT_BRIEF, DESIGN, REQUIREMENTS, ARCHITECTURE, IMPLEMENTATION_PLAN y README del nuevo producto | Revisión cruzada con el código |
| M6. Validación | Build, `astro check`, pruebas, audit, CSP, responsive y `VALIDACION_JG_1.md` | Candidato listo para revisión, sin desplegar |

**Estimación:**

- M1–M4 en una entrega.
- Por la ventana de Mega Fin (04–07 dic), conviene priorizar M1–M3: portada, promociones y WhatsApp.
- La revista de precios puede entrar después, cuando llegue el PDF corregido.

## 8. Decisiones que necesito

1. Aprobar el enfoque y el plan (M1–M6).
2. Tipografía: Barlow (recomendada) o Figtree.
3. Orden de la revista: por categoría (recomendado) o el orden del PDF.
4. Pendientes del §6, sobre todo el #1 (PDF con vigencia correcta), el #2 (Mega Fin) y el #4 (WhatsApp).
5. Cuentas y dominio de JG.
