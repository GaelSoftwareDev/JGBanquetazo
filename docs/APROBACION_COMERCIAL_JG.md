# Aprobación comercial — JG Ferretería, Especial Banquetazo 2026

Fecha: 2026-12-05. Revisa: JG Ferretería. Base: commit `7ceabb3` (revista editorial), sin cambios al catálogo. **No publicado.**

Este documento reúne lo que JG debe ver y firmar antes de publicar la revista. Los precios salen del tabloide original y la vigencia es del **4 al 7 de diciembre de 2026**.

## Entregables

| Entregable | Archivo |
|---|---|
| Documento de aprobación | este archivo |
| CSV de los 119 productos (abre en Excel) | `docs/aprobacion/productos.csv` |
| Los mismos productos en tabla | `docs/aprobacion/PRODUCTOS.md` |
| Hoja visual de las 48 fotografías, con banderas | `docs/aprobacion/fotos-1.jpg`, `fotos-2.jpg` |
| Recorte de cada etiqueta del tabloide junto al precio que se publica (141 etiquetas) | `docs/aprobacion/precios-1.jpg` … `precios-6.jpg` |
| Lista de observaciones, producto por producto | `docs/aprobacion/OBSERVACIONES.md` |
| Checklist de aprobación comercial | al final de este archivo |

El paquete se genera de nuevo con `node scripts/aprobacion-comercial.ts`, que necesita el PDF original en `content/fuentes/jg/revista.pdf`. El script solo lee: si encuentra una diferencia contra el tabloide, se detiene.

Columnas del CSV: SKU, nombre, marca, modelo, precio de oferta, precio anterior, vigencia, categoría, página de la revista, página del tabloide, fotografía, fuente, página de la fotografía, autorización y observaciones.

## 1. Precios contra el tabloide original

El tabloide revisado es `Recursos/tabloides.pdf`. Es idéntico a la copia de trabajo (SHA-256 `44a84aeb…1b86`) y no se modificó.

| Verificación | Resultado |
|---|---|
| Extraer de nuevo el PDF original y comparar con el inventario guardado | ✅ Mismo inventario: 119 productos, mismos precios |
| Errores de extracción: SKU, oferta y "DE:" de cada etiqueta buscados en el texto de su página, sin usar el extractor | ✅ Las 141 etiquetas aparecen tal cual |
| Revisión visual: recorte de cada etiqueta junto al precio publicado (`precios-*.jpg`) | ✅ Revisadas las 141, incluidas las 20 corregidas a mano: coinciden oferta, precio anterior y SKU |
| Precios alterados entre el tabloide y el sitio (`content/catalogo.json` y el sitio construido) | ✅ 119 zonas, una por producto, con el mismo precio de oferta y anterior |
| Duplicados accidentales | ✅ Ninguno. El SKU 182026 se repite a propósito: el PDF lo usa para el protector de 2" ($114.99) y el de 1¼" ($69.99); en la revista son dos productos |
| Precio anterior solo cuando está confirmado | ✅ 81 productos con precio anterior: todas sus etiquetas imprimen el mismo "DE:" y es mayor que la oferta. 38 sin precio anterior: su etiqueta no imprime "DE:" o, en el caso de 192557, dos etiquetas imprimen 1,949 y 1,950 |

**Revisión de centavos (2026-12-05):** una revisión externa sugirió otros centavos en 10 productos (181081, 181072, 181075, 192557, 181074, 117774, 489646, 250080, 179588, 328147). En `Recursos/tabloides.pdf` el texto de cada etiqueta y su imagen ampliada a 5x imprimen los centavos publicados (.09, .59, .09, .06, .11, .23, .94, .76, .39, .63). La evidencia está en `docs/capturas/revision-centavos/etiquetas-ampliadas.jpg`. No se cambió ningún precio. Si JG cobrará otro importe, debe indicarlo por escrito y se corrige en `correcciones.json`.

La búsqueda en el texto es una red de seguridad: un precio corto (por ejemplo, $24.99) puede coincidir con otro número de la misma página. Por eso la prueba que cuenta es la revisión visual de los recortes.

**Para que JG confirme (19 productos, detalle en `OBSERVACIONES.md`):**

- **20 etiquetas corregidas a mano** porque el PDF trae capas ocultas o texto en desorden:
  - impermeabilizantes: la capa oculta trae el SKU 791098, pero la etiqueta visible es Termomax o Impac;
  - boilers Primo y Calorex: los íconos se leyeron en desorden;
  - protectores P-tubo de 1½" y 1¼".

  Los recortes muestran que el dato corregido es el visible.
- **Sillas y mesas plegables (122199, 122195):** el tabloide imprime $375 y $785 sin centavos. Se publican como $375.00 y $785.00.
- **Juegos con dos SKU en la etiqueta** (Tulipán, Fiore, Mistral, Fiore marfil): confirmar con qué SKU se vende.
- **Galón gratis (6398):** no tiene precio, se publica como "Promoción".
- **Aquapak (198756):** el extractor dejó una cifra suelta ("28"). El recorte confirma $2,099.99 con precio anterior de $2,335.

## 2. Fotografías

**Hoja de contacto:** `fotos-1.jpg` y `fotos-2.jpg`. Cada foto lleva SKU, página de la revista, modelo, fuente y banderas. El marco rojo marca las fotos que requieren revisión.

| Grupo | Productos | Qué debe hacer JG |
|---|---:|---|
| Variante por comprobar | 14 | Confirmar que la foto corresponde a la línea que vende JG |
| Aparecen accesorios u otros productos | 5 | Confirmar qué incluye el precio |
| Necesitan autorización | 48 (todas) | Ver la sección 3 |
| Sin fotografía | 71 | No se publican: quedan fuera de la revista y sin botón de pedido. Vuelven a entrar si JG aporta la foto oficial del modelo exacto. Puertas y Tanques de gas no tienen ninguno con foto y no aparecen |

Variantes por comprobar:

- **Tinacos Rotoplas:** la foto es de la línea Plus+ (181045, 181073, 181074, 181075, 181085) o de la línea Vertical (181072, 181081). La etiqueta del tabloide no dice la línea.
- **Tinacos Resistec (192556, 192557):** coinciden marca y capacidad.
- **Calorex Fortis (401000):** la foto es de la línea Fortis Depósito; la capacidad no se distingue.
- **Gabinetes CATO (250087, 250089, 250101):** el acabado se identificó por el tono de la foto.
- **Impac 5000 (639899):** el envase no muestra el color terracota.

Accesorios:

- **Tinacos 181045, 181075, 181085:** la foto oficial muestra válvula, flotador, filtro y conexiones.
- **Gabinete Gema (250087):** la foto incluye el lavabo Niza, la mezcladora y decoración.
- **Gabinete Cristal (250101):** la foto lo muestra con lavabo y mezcladora.

**No se reemplazó ninguna imagen.** Si JG rechaza una foto, el producto sale de la revista. No se cambia por otra parecida.

## 3. Derechos de las imágenes

Que JG venda un producto no le da derechos sobre la fotografía del fabricante. **Las 48 fotos quedan pendientes de autorización.** Términos de uso consultados el 2026-12-05:

| Titular | Fotos | Términos publicados | Condición |
|---|---:|---|---|
| Rugo | 16 | No publica términos de uso (solo aviso de privacidad) | Sin permiso expreso: pedir autorización escrita |
| Rotoplas / Resistec | 9 | [rotoplas.com.mx/terminos-y-condiciones](https://rotoplas.com.mx/terminos-y-condiciones/) | **Prohíbe** reproducir o distribuir el contenido con fines comerciales; la marca exige autorización por escrito |
| Coflex | 8 | [coflex.com.mx/contents/view/40](https://www.coflex.com.mx/contents/view/40) | **Prohíbe** reproducir, distribuir o publicar el contenido, imágenes incluidas |
| CATO | 7 | No publica términos de uso (solo aviso de privacidad) | Sin permiso expreso: pedir autorización escrita |
| Grupo Truper (Truper, Pretul, Foset) | 6 | [truper.com/terminos-y-condiciones](https://www.truper.com/terminos-y-condiciones/) | Solo uso personal o profesional **no comercial**; publicar requiere autorización previa y por escrito |
| Calorex | 1 | No publica términos de uso (solo aviso de privacidad) | Sin permiso expreso: pedir autorización escrita |
| Impac | 1 | No publica términos de uso (solo aviso de privacidad) | Sin permiso expreso: pedir autorización escrita |

La procedencia de cada foto está en `content/fuentes/jg/fichas.json` y en la columna "Página de la fotografía" del CSV: URL de la imagen, página oficial, fabricante, modelo identificado y estado de la autorización.

Hay 23 fotos (Rotoplas, Coflex y Truper) que los términos del fabricante **prohíben expresamente** usar sin autorización. Mientras no haya permiso, JG puede publicar esos productos sin foto, que la revista ya admite. Este paquete no aplica ese cambio: es decisión de JG.

## 4. Automatización: retiro de la revista después del 7 de diciembre

**Cómo funciona:** las vigencias se evalúan al construir el sitio. Por eso hace falta reconstruirlo cada día.

| Pieza | Estado |
|---|---|
| `.github/workflows/ci.yml` | En cada push a `main` y en cada pull request: valida el catálogo, tipos, pruebas y build, y comprueba que solo existan `/` y 404 |
| `.github/workflows/actualizar-vigencias.yml` | Todos los días a las 06:15 UTC (00:15 en Sabinas, UTC-6 todo el año): `npm ci` y `npm run build`, y si el build pasa, llama al Deploy Hook de Vercel. También se puede lanzar a mano (`workflow_dispatch`) |
| `vercel.json` | Build `npm run build`, salida `dist`, CSP estricta. El HTML no tiene caché larga; las imágenes de página son inmutables y llevan hash en el nombre |
| Fecha en el build | La fecha real de Sabinas (`America/Monterrey`) |

**Verificado:**

- **La corrida del 8 de diciembre a las 06:15 UTC ya cae en el día 8 en Sabinas.** El build de ese día publica 0 páginas, 0 zonas y 0 promociones. Lo cubre una prueba automática (`tests/aprobacion-comercial.test.ts`), que lee el horario del workflow.
- **La corrida del 7 de diciembre todavía publica la revista.**
- **La fecha simulada no llega a producción.** `BANQUETAZO_HOY` detiene el build si existe `CI` o `VERCEL`. Lo probé con `CI=true BANQUETAZO_HOY=2026-12-08 npm run catalogo`, que falla con "solo para vista previa local". Sin la variable, el mismo comando en modo CI usa la fecha real (2026-12-05) y publica la revista.

Las simulaciones de fecha son locales y no programan nada. La publicación programada real necesita lo siguiente.

**Bloqueos (el retiro automático hoy no funcionaría):**

1. **No existe repositorio en GitHub ni proyecto en Vercel.** El repo es solo local y no tiene remoto.
2. **GitHub solo ejecuta los workflows programados en la rama principal del repositorio.** El trabajo está en `jg-especial`; debe estar en la rama de producción (`main`) antes del 7 de diciembre.
3. **Falta el secreto `VERCEL_DEPLOY_HOOK`.** Sin él, el workflow termina en verde con solo un aviso y **no retira nada**.
4. **Vercel debe usar Node 24** (`.nvmrc`) y desplegar en producción la misma rama a la que apunta el Deploy Hook.

**Riesgos que JG debe aceptar o cubrir:**

- **Entre las 00:00 y la corrida del 8 de diciembre la revista sigue visible.** GitHub puede retrasar o, en casos raros, omitir una corrida programada. Respaldo: lanzar el workflow a mano la mañana del 8 de diciembre, o quitar la revista del sitio desde Vercel.
- **Si el build del 8 de diciembre falla, no se despliega nada** y sigue en línea la versión con precios. GitHub avisa por correo de la falla y alguien debe atenderla.

## 5. Checklist de aprobación comercial

Precios y contenido:

- [ ] Los 119 precios de oferta del CSV son los que JG cobrará del 4 al 7 de diciembre de 2026
- [ ] Los 81 precios anteriores ("Antes") son correctos y se pueden mostrar
- [ ] Silla ($375.00) y mesa ($785.00) plegables: el precio es sin centavos
- [ ] Juegos con dos SKU (Tulipán, Fiore, Fiore marfil, Mistral): confirmado el SKU de venta
- [ ] Galón gratis en la compra de cubeta de 19 L (6398): la promoción sigue vigente
- [ ] 192557 se publica sin precio anterior (el tabloide imprime 1,949 y 1,950)
- [ ] Nombres, categorías y página de la revista revisados

Fotografías:

- [ ] Las 14 variantes por comprobar corresponden a lo que vende JG, o se marcan para quitar su foto
- [ ] Los 5 casos con accesorios: confirmado qué incluye el precio, o se quita la foto
- [ ] Los 71 productos sin foto se publican así, o JG aporta fotos propias

Derechos:

- [ ] Autorización escrita de Rotoplas, Coflex y Grupo Truper, o sus 23 fotos se retiran antes de publicar
- [ ] Autorización escrita de Rugo, CATO, Calorex e Impac, o sus 25 fotos se retiran antes de publicar

Publicación:

- [ ] Repositorio en GitHub con el trabajo en `main`, Deploy Hook de Vercel guardado como secreto y Node 24 en Vercel
- [ ] Responsable que confirme el 8 de diciembre que la revista ya no aparece, o que lance el workflow a mano
- [ ] Visto bueno final de JG para publicar

Firma JG: ____________________ Fecha: ____________
