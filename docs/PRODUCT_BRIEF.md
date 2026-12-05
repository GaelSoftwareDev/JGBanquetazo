# Product Brief — JG Ferretería · Especial Banquetazo 2026

Estado: **primera entrega JG implementada en la rama `jg-especial` (2026-12-04), en espera de revisión.** La versión anterior (catálogo general del evento, enfoque CANACO) se conserva en `main` y en la etiqueta `banquetazo-canaco-fase4`. Decisiones en `PROPUESTA_JG_ESPECIAL.md`.

## 1. Qué es

**Una página web de una sola ruta (`/`) de JG Ferretería** para su participación en el Banquetazo Comercial 2026 de Sabinas, Coahuila. Muestra las promociones vigentes de JG y la revista digital de productos, y lleva todo al WhatsApp de la tienda.

- **Marca principal:** siempre JG Ferretería.
- **Banquetazo:** contexto del evento. Su logo aparece solo como sello secundario y solo con autorización confirmada (`evento.selloAutorizado`).
- **Referencia:** el catálogo de JG en <https://jg-ferreteria.vercel.app/catalogos/navidad-2026/> (código en `../JG`, consultado sin modificarlo).

## 2. Experiencia

En una sola página, de arriba abajo:

1. **Encabezado de marca:** barra marino con el logo blanco de JG.
2. **Portada:** "JG Ferretería participa en el Banquetazo Comercial 2026", mascota de JG, Sabinas, y tres acciones: Ver promociones, Hojear revista (si hay páginas) y WhatsApp 861 613 0062.
3. **Promociones Mega Fin:** carrusel de banners verticales en su proporción original y banner horizontal, con su vigencia visible ("Válidas del 4 al 7 de diciembre") y botón "Preguntar" a WhatsApp con mensaje prellenado. Desaparecen solas al vencer.
4. **Revista de productos:**
   - **Hoy:** un aviso de que se está actualizando con los precios del Banquetazo, con acceso a WhatsApp.
   - **Con el PDF nuevo:** visor con efecto de libro, accesos por categoría (en el orden del PDF), miniaturas, lupa, enlace directo `?p=n`, compartir, descarga del PDF y zonas tocables a WhatsApp.
5. **Pie:** logo, lema "Hazlo fácil, nosotros te ayudamos", ciudad, WhatsApp, Facebook, Instagram y la leyenda de precios y vigencia.

## 3. Audiencia

Compradores de Sabinas y la región que llegan desde un enlace de WhatsApp o Facebook, casi siempre en un celular Android de gama media. Quieren ver las ofertas de JG y escribirle a la tienda.

## 4. Identidad

Sistema "Azul JG", con la paleta, la tipografía y las reglas en `DESIGN.md`:

- **Colores:** azul `#064BA9`, marino `#002E70`, amarillo `#FFDA00` y blanco.
- **Tipografía:** Barlow para texto y Barlow Condensed para títulos, cifras y precios.
- **Recursos de marca:** logo, mascota y banners Mega Fin, sin alterar los originales.

## 5. Fuera de alcance

Dashboard · panel administrativo · login · base de datos · backend · CMS · páginas adicionales · directorio o material de otros comercios · pagos · formularios.

## 6. Principios

- **Datos reales o nada:** ningún precio, promoción o fecha sin fuente y vigencia confirmadas. Lo vencido no se publica.
- **Móvil primero y ligero:** estático; JavaScript solo para el carrusel (0.4 KB gzip) y el visor.
- **Una sola fuente de datos:** `content/catalogo.json`, validado con Zod. Un dato inválido detiene el build.
- **Fases con aprobación:** no se publica nada sin la revisión del cliente.

## 7. Información que falta

| # | Dato | Para qué |
|---|---|---|
| 1 | PDF actualizado de la revista con su vigencia | Resuelto (JG-3): JG confirmó que los precios del tabloide valen del 4 al 7 de diciembre; la revista se genera sin esperar otro PDF |
| 2 | Autorización para usar el logo del Banquetazo | Sello secundario (`selloAutorizado`) |
| 3 | Fechas oficiales del Banquetazo 2026 | Portada. Las de Mega Fin (4–7 dic) son de la campaña de JG, no del evento |
| 4 | Cuentas de GitHub y Vercel de JG, y dominio | Despliegue independiente |
