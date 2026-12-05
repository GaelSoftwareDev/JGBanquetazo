# Product Brief — Catálogo digital de El Banquetazo Comercial 2026

Estado: **Fase 0 cerrada; Fase 1 autorizada el 2026-12-04** (`IMPLEMENTATION_PLAN.md` §3).

## 1. Qué es

**Un sitio web independiente de una sola ruta (`/`) que presenta el catálogo/revista digital interactiva del Banquetazo Comercial 2026** de Sabinas, Coahuila.

Referencia de producto: el catálogo Navidad de JG Ferretería, <https://jg-ferreteria.vercel.app/catalogos/navidad-2026/> (código en `../JG/src/pages/catalogos/[slug].astro` y `../JG/scripts/catalogos.mjs`). Se reproduce su concepto y experiencia, **no** una plataforma comercial.

## 2. Experiencia

En una sola página, de arriba abajo:

1. **Portada visual del evento:** logo del Banquetazo, nombre de la edición, fechas y la portada de la revista como invitación a hojear.
2. **Visor de revista:** hojeo con efecto de libro (doble página en escritorio, una página en celular), flechas, deslizar, teclado.
3. **Herramientas:** indicador de página, **zoom** (lupa con niveles), **miniaturas** para saltar a cualquier página, pantalla completa, **descarga del PDF original** cuando exista.
4. **Contenido de las páginas:** productos, precios, banners y promociones de los comercios participantes, tal como los entregan (páginas de PDF o imágenes).
5. **Zonas tocables** sobre productos y promociones: abren el **WhatsApp del comercio** con mensaje prellenado cuando corresponda.
6. **"En este catálogo":** lista accesible de los productos/promociones enlazados, agrupada por comercio, con su página.

## 3. Audiencias

| Audiencia | Necesidad | Dispositivo |
|---|---|---|
| Compradores de Sabinas y la región | Hojear ofertas y escribir al comercio | Celular Android de gama media, llegando desde un enlace de WhatsApp o Facebook |
| Comercios participantes | Que sus páginas, banners y precios se vean bien y lleven a su WhatsApp | — (entregan PDF/imágenes y datos) |
| Organizador (por confirmar: CANACO Sabinas) | Un enlace único, compartible y confiable para la campaña | — |

## 4. Identidad (confirmada, sin cambios)

- Identidad visual propia del Banquetazo basada en su logo: azul índigo `#32399D`, rojo `#D40526` y blanco (`DESIGN.md`).
- Mega Fin, la mascota martillo y la marca JG son contenido **exclusivo de las páginas de JG** dentro del catálogo; nunca representan al evento, a CANACO ni al conjunto de comercios.
- La interfaz (portada, barra del visor, lista) trata a todos los comercios por igual.

## 5. Fuera de alcance (exclusiones absolutas)

Dashboard · panel administrativo · login/autenticación · registro de usuarios · base de datos · API de backend · CMS · directorio comercial · fichas individuales de comercios · rutas independientes para promociones, comercios o premios · pagos · formularios.

Premios, mecánica de la rifa o datos del organizador **solo** aparecen si el organizador los entrega como páginas de la revista o como texto breve de la portada; no tienen ruta ni funcionalidad propia.

## 6. Indicadores de éxito (propuestos)

- Páginas hojeadas por visita y uso de zoom/miniaturas.
- Clics a WhatsApp por comercio (si se aprueba analítica sin cookies).
- LCP ≤ 2.5 s en celular de gama media con 4G; JS del visor ≤ 35 KB gzip.
- Cero precios publicados sin fuente confirmada y vigente.

## 7. Principios (heredados de JG Ferretería)

- **Datos reales o nada:** ninguna página, precio o WhatsApp sin fuente confirmada.
- **Móvil primero y ligero:** estático, JavaScript solo en el visor.
- **Contenido separado del código:** un archivo de datos validado define el orden de páginas y las zonas.
- **Fases con aprobación** y verificación en celular real.

## 8. Información que falta

| # | Dato | Para qué |
|---|---|---|
| 1 | Fechas oficiales del Banquetazo 2026 y nombre de la edición | Portada, vigencia |
| 2 | Organizador oficial y si su logo debe aparecer | Portada, pie |
| 3 | Material de cada comercio participante (PDF o imágenes), con vigencia | Páginas de la revista |
| 4 | Número de WhatsApp confirmado de cada comercio | Zonas tocables |
| 5 | Orden de los comercios en la revista (¿alfabético, por giro, por aportación?) | Secuencia de páginas |
| 6 | ¿Se entrega un PDF único armado o se arma la revista con el material de cada comercio? | Pipeline de build |
| 7 | ¿Los precios del tabloide de JG (vigencia 13–17 nov) aplican? Si no, JG debe entregar uno vigente | Páginas de JG |
| 8 | Tipografía oficial (si existe) o aprobación de Figtree | Interfaz |
| 9 | Dominio y cuentas de GitHub/Vercel | Despliegue |
| 10 | Si los premios/rifa deben aparecer como páginas de la revista (y con qué bases/permiso) | Contenido |
