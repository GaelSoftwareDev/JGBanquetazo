# Inventario de recursos — El Banquetazo Comercial 2026 (carpeta JGCatalogo)

Fecha de inspección: 2026-12-04. Alcance: todo `Recursos/` (48 archivos). No se modificó, movió ni eliminó ningún original.
> En este repositorio, las rutas `Recursos/...` se refieren a `../JGCatalogo/Recursos/` (originales fuera del repo, sin modificar).

Método: dimensiones y canal alfa con System.Drawing; duplicados comparando los **píxeles decodificados** (no solo el archivo); colores muestreados directamente de los PNG; texto del PDF extraído de sus streams con un script temporal (fuera del proyecto). Cada imagen se revisó visualmente.

## Propiedad y uso (decisión confirmada por el cliente, 2026-12-04)

| Propietario | Recursos | Dónde se usan |
|---|---|---|
| **El Banquetazo Comercial** (identidad del evento) | `LOGO BANQUETAZO.png` | Todo el sitio; base de la paleta (`DESIGN.md`) |
| **JG Ferretería** (comercio participante) | Logos JG y favicons, `MascotaBanq.png`, `tabloides.pdf`, 28 banners + 2 horizontales Mega Fin, `FECHA.png`, `FechaMegaFin.png`, audios | **Solo** como páginas de la sección de JG dentro del catálogo |
| Terceros | `whatsapp-png-logo-1.png` | Botón de contacto (se preferirá un ícono SVG propio) |

- **Mega Fin es una campaña particular de JG**, no del Banquetazo: su degradado, su amarillo y sus tipografías no entran al sistema global.
- La mascota martillo lleva el logo JG: es de JG, pese al nombre del archivo `MascotaBanq.png`.
- Ningún recurso de JG representa al evento, a CANACO ni al conjunto de comercios.
- Los favicons de `Recursos/` son de JG; el sitio del Banquetazo necesita favicons derivados de su propio logo.

## Resumen

| Categoría | Archivos | Únicos | Propietario | Notas |
|---|---|---|---|---|
| Logotipo Banquetazo | 1 | 1 | Evento | "Banquetazo Comercial Sabinas" |
| Logotipos JG | 6 + 3 favicons | 9 | JG | Engrane gris + "JG" azul; 4 variantes de composición |
| Mascota | 1 | 1 | JG | Martillo con logo JG y gorro navideño |
| Catálogo de productos | 1 PDF | 1 | JG | 48 páginas, 103 SKU únicos |
| Fotografías de producto | 0 archivos sueltos | — | JG | Solo existen dentro del PDF (141 imágenes incrustadas) |
| Tipografías | 0 archivos | — | — | Solo identificadas por uso en la campaña de JG (ver §6) |
| Campaña Mega Fin | 28 + 2 + 2 + 3 audios | 14 + 1 + 2 + 3 | JG | **Los banners están duplicados en pares** |
| Iconos de terceros | 1 | 1 | WhatsApp | Logo de WhatsApp |

No hay archivos Excel ni CSV en el proyecto.

## 1. Logotipos oficiales JG Ferretería

Colores muestreados: azul de letras `#0075BF` (logo horizontal) / `#0062C8` (`marca/logo-jg.png`), gris engrane `#4A4A49`, amarillo `#FFDE00`, franja azul `#004AAD`.

| Archivo | Formato | Dimensiones | Fondo | Variante | Uso recomendado |
|---|---|---|---|---|---|
| `Recursos/logo sin fondo horizontal.png` | PNG | 3201×950 | Transparente | Engrane + "JG Ferretería" en línea | **Logo principal** sobre fondo claro (header) |
| `Recursos/LOGO BLANCO JG.png` | PNG | 3716×1400 | Transparente | Igual al horizontal, todo en blanco | Sobre fondos oscuros/azul marino (footer, hero) |
| `Recursos/logo sin fondo.png` | PNG | 1080×1920 | Transparente alrededor | Vertical: bloque amarillo con engrane + "Ferretería" y franja azul con lema "Hazlo Fácil, **Nosotros te ayudamos**" | Formato historia/redes; mucho margen vacío arriba y abajo |
| `Recursos/logo.jpg` | JPG | 1563×1563 | Blanco sólido | Isotipo (engrane + JG) | Avatar/redes; no usar sobre colores (fondo blanco) |
| `Recursos/Logotipo JG con Engranaje Gris.png` | PNG (sin alfa) | 1254×1254 | Blanco sólido | Isotipo redibujado, azul más saturado | Alternativa; 1.1 MB, sin transparencia |
| `Recursos/marca/logo-jg.png` | PNG | 512×380 | Transparente | Isotipo recortado | Isotipo ligero (43 KB) para web |
| `Recursos/favicon-32.png` | PNG | 32×32 | Transparente | Isotipo | Favicon |
| `Recursos/favicon-192.png` | PNG | 192×192 | Transparente | Isotipo | Icono PWA/Android |
| `Recursos/apple-touch-icon.png` | PNG | 180×180 | Blanco sólido | Isotipo | Icono iOS |

Observaciones:
- El engrane gris oscuro solo es legible sobre fondo claro; para fondo oscuro usar `LOGO BLANCO JG.png`.
- No hay versión vectorial (SVG/AI/PDF) de ningún logo.
- Lema oficial encontrado: "Hazlo Fácil, Nosotros te ayudamos" (en `logo sin fondo.png`).

## 2. Logotipo del evento

| Archivo | Formato | Dimensiones | Contenido |
|---|---|---|---|
| `Recursos/LOGO BANQUETAZO.png` | PNG, transparente | 1080×1350 | "Banquetazo Comercial Sabinas": cuadro azul `#32399D` con borde rojo y carrito rojo `#D40526`. Hecho en Canva. Mucho margen transparente. |

## 3. Mascota de JG Ferretería (archivo `MascotaBanq.png`)

Exclusiva del contenido de JG (decisión confirmada). No es mascota del evento.

| Archivo | Formato | Dimensiones | Contenido |
|---|---|---|---|
| `Recursos/MascotaBanq.png` | PNG, transparente | 1640×1640 (1.46 MB) | Martillo amarillo con cabeza metálica y logo JG, chaleco azul, bufanda, **gorro navideño**, bolsa roja con "%" y pulgar arriba. Creada 2026-11-30 (XMP). |

Es la única variante; es estacional (Navidad). Pesa 1.46 MB: requiere versión optimizada para web.

## 4. Catálogo de productos — `Recursos/tabloides.pdf`

- PDF 1.4, **48 páginas**, 1296×864 pt (18×12 in, horizontal), 7.4 MB.
- Metadatos: título "sii mega fin", creado en Canva el 2026-12-03.
- Texto extraíble (fuentes con ToUnicode); 141 imágenes incrustadas (fotos de producto, JPEG y PNG).
- **157 menciones de SKU, 103 SKU únicos** (algunas páginas repiten el mismo producto).

Estructura de cada ficha de producto:

| Campo | Ejemplo real (pág. 1) |
|---|---|
| Vigencia | "VIGENCIA 13 AL 17 NOVIEMBRE 2026" (letra por letra, vertical) |
| SKU | `SKU: 238574` |
| Descripción | "MEZCLADORA MONOMANDO P-FREG RUGO 7-C" |
| Precio oferta | "OFERTA $933.08" |
| Precio anterior | "DE: $1,097" |

Contenido por páginas (según el texto extraído):

| Páginas | Categoría |
|---|---|
| 1–2 | Mezcladoras Rugo, desbrozadora, estufa, espejo LED (varios productos por página) |
| 3–15 | Tinacos (450 L a 10,000 L) |
| 16–17 | Coladeras y resumideros |
| 18 | Mezcladoras Rugo Premium (15 productos) |
| 19–28 | Boilers y calentadores (depósito, de paso, eléctricos); pág. 27 gabinete |
| 29 | Espejos |
| 30–34 | Impermeabilizantes 5 y 7 años |
| 35–36 | Gabinetes y lavabos (claves 2500xx, sin SKU) |
| 37–38 | Sillas y mesas plegables |
| 39 | Palas |
| 40–42 | Protector para tubo 1.83 m |
| 43–44 | Puertas |
| 45–46 | Sanitarios |
| 47–48 | Tanques de gas |

**Riesgo:** la vigencia impresa en el PDF es **13 al 17 de noviembre de 2026** (páginas 1, 2, 18, 26, 46), mientras que la campaña actual (banners, `FechaMegaFin.png`) es **04 al 07 de diciembre**. No hay que publicar precios de este PDF como vigentes sin confirmación.

## 5. Fotografías

No hay fotografías de producto como archivos independientes. Las únicas fotos están incrustadas en `tabloides.pdf`; extraerlas implicaría crear archivos derivados (no se hizo).

## 6. Tipografías

No hay archivos de fuente (`.ttf`, `.otf`, `.woff`) en el proyecto. Familias identificadas:

| Familia | Dónde |
|---|---|
| Poppins (Regular/Bold) | Banners Mega Fin ("Hasta", "OFF", categorías); incrustada en el PDF |
| Montserrat (Bold/Black) | `FECHA.png`, `FechaMegaFin.png`, sello "MEGA FIN"; incrustada en el PDF |
| Roboto / Roboto Condensed | Fichas del PDF (SKU, precios, descripciones) |
| Poppins (estilo) | Lema en `logo sin fondo.png` |

Estas familias son **referencias de la campaña Mega Fin de JG, no tipografías oficiales del Banquetazo**. El Banquetazo no tiene tipografía oficial confirmada; `DESIGN.md` §4 propone una funcional pendiente de aprobación.

Referencia externa (fuera de `Recursos/`, proyecto hermano `../JG/src/styles/tokens.css`): sistema web JG con Barlow Condensed (títulos/precios) + Barlow (texto) y paleta Azul JG `#064BA9`, marino `#002E70`, amarillo `#FFDA00`, fondo `#F4F7FB`, tinta `#19283A`.

## 7. Campaña "Mega Fin" de JG Ferretería (04–07 dic)

Campaña particular de JG (confirmado). Uso exclusivo en las páginas de la sección de JG dentro del catálogo. Aunque los banners incluyen el logo del Banquetazo, no forman parte de la identidad del evento.

### Banners verticales — `Recursos/28 BANNERS/`

PNG sin alfa, 1134×3402 (proporción 1:3), ~1.3–1.4 MB cada uno, exportados de Canva el 2026-12-03. Diseño común: degradado magenta→marino→azul, logo Banquetazo arriba, oferta en amarillo `#FFDE00`, sello "04 AL 07 DIC MEGA FIN" abajo.

**Solo hay 14 diseños distintos:** cada par (1–2, 3–4, …, 27–28) tiene píxeles idénticos y solo difiere en ~35 bytes de metadatos XMP.

| Par | Oferta (texto del banner) |
|---|---|
| 1 = 2 | Hasta 30% OFF Sanitarios y gabinetes seleccionados |
| 3 = 4 | Hasta 30% OFF Ventiladores para techo seleccionados |
| 5 = 6 | Hasta 30% OFF Tinacos y cisternas seleccionadas |
| 7 = 8 | Hasta 15% OFF Rugo Premium |
| 9 = 10 | 10% OFF Termos y hieleras (logo NYC) |
| 11 = 12 | Hasta 15% OFF Variedad de extensiones seleccionadas |
| 13 = 14 | Hasta 15% OFF Todas las coladeras y resumideros |
| 15 = 16 | Hasta 15% OFF Rugo Black |
| 17 = 18 | Hasta 10% OFF Botes de basura |
| 19 = 20 | Hasta 10% OFF Todas las puertas |
| 21 = 22 | 10% OFF Todo en línea Dexter (logo Dexter) |
| 23 = 24 | Hasta 10% OFF Mangueras p/boiler y gas seleccionados |
| 25 = 26 | Hasta 20% OFF Boilers y calentadores seleccionados |
| 27 = 28 | Hasta 20% OFF Bombas y sistemas integrales seleccionados |

Usar solo los impares (o solo los pares) para no duplicar.

### Banners horizontales — `Recursos/2 horizontales/`

| Archivo | Dimensiones | Contenido |
|---|---|---|
| `60.png` = `61.png` | 3402×1134 (3:1) | **Idénticos en píxeles.** "15% Todo en la línea RUGO PREMIUM" con logo Banquetazo y sello Mega Fin |

### Sellos de fecha

| Archivo | Dimensiones | Contenido |
|---|---|---|
| `Recursos/FECHA.png` | 1640×1640, transparente | "4 AL 7 DIC" (amarillo/blanco sobre degradado) |
| `Recursos/FechaMegaFin.png` | 1640×1640, transparente | "04 AL 07 DIC MEGA FIN" |

### Audio — `Recursos/Audio/`

| Archivo | Duración | Formato |
|---|---|---|
| `ElevenLabs_2026-12-03T18_56_53_Alex - Deep, Resonant and Confident_pvc_s50_sim81_v4.mp3` | 5 s | MP3 128 kbps |
| `ElevenLabs_2026-12-03T18_57_22_Alex - Young Mexican Commercial_pvc_s50_sim81_v4.mp3` | 6 s | MP3 128 kbps |
| `¡Este_Mega_fin_llévatelos_juntos_The_Advertiser_(Carlos).mp3.mpeg` | 4 s | MP3 128 kbps (extensión doble `.mp3.mpeg`) |

Voces generadas por IA (ElevenLabs). El tercer título sugiere el guion "¡Este Mega Fin llévatelos juntos!"; no se transcribió el audio.

## 8. Iconos de terceros

| Archivo | Dimensiones | Uso |
|---|---|---|
| `Recursos/whatsapp-png-logo-1.png` | 1000×1000, transparente | Botón de pedido por WhatsApp |

## Cobertura para el proyecto Banquetazo 2026

Los recursos vienen de **un solo comercio participante (JG Ferretería)** más el logo del evento.

| Elemento del catálogo | Recursos disponibles | Faltante |
|---|---|---|
| Identidad del evento | `LOGO BANQUETAZO.png` | Logo vectorial o sin margen; favicons propios; logo del organizador; tipografía oficial (si existe) |
| Páginas de la revista | `tabloides.pdf` (JG) | Revistas de otros comercios; vigencia confirmada |
| Banners y promociones | 14 banners + 1 horizontal (Mega Fin, solo sección JG) | Material de otros comercios |
| Datos de comercios para zonas | — | Nombre y WhatsApp confirmado de cada comercio participante |
| Páginas del organizador (opcional) | — | Premios/rifa solo si el organizador los entrega como páginas, con bases y permiso |
| Mascota del evento | — (la de `MascotaBanq.png` es de JG) | No hay; no se requiere |
| Audio | 3 spots Mega Fin (JG) | — (fuera del alcance web v1) |

## Duplicados y pendientes

- **Duplicados exactos (píxeles):** 14 pares en `28 BANNERS/` y `60.png`/`61.png`. Recursos realmente únicos: 33 de 48.
- **Variantes cercanas, no duplicados:** `logo.jpg`, `Logotipo JG con Engranaje Gris.png`, `marca/logo-jg.png` y los favicons muestran el mismo isotipo con distinto tono de azul y recorte.
- **Faltan:** fotos de producto sueltas, archivos de fuentes, logos vectoriales, hoja de cálculo de productos/precios, mascota sin motivo navideño.
- **Por confirmar con el cliente:** si los precios del PDF de JG (vigencia 13–17 nov) aplican a su Mega Fin 04–07 dic; cuál azul del isotipo JG es el oficial.
- **Peso:** banners de ~1.4 MB y mascota de 1.46 MB; para web conviene generar versiones derivadas optimizadas (sin tocar los originales).
