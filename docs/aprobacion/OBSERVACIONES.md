# Observaciones para JG

Generado por `scripts/aprobacion-comercial.ts`. Cada punto necesita una respuesta de JG antes de publicar.

## Verificación de precios contra el tabloide original

- ✅ Extraer de nuevo el PDF original da el mismo inventario: 119 productos, mismos precios.
- ✅ 141 de 141 etiquetas: SKU, precio de oferta y precio anterior aparecen tal cual en el texto de su página. Las 20 corregidas a mano se revisan en el recorte.
- ✅ Sin duplicados accidentales: 119 ids únicos. SKU repetido a propósito: 182026 (182026, 182026-2: el PDF usa el mismo SKU para dos medidas con precios distintos).
- ✅ 81 productos con precio anterior, todos impresos igual en cada etiqueta y mayores que la oferta; 38 sin precio anterior.
- ✅ content/catalogo.json: 48 zonas, una por producto con foto, con el mismo precio de oferta y anterior que el tabloide; los 71 sin foto no se publican.
- ✅ El sitio construido (dist/index.html) muestra el precio de oferta de cada producto publicado con precio.

## Precios y datos por confirmar (19)

- **198756** SISTEMA INTEGRAL AQUAPAK 1/2 HP MOD. PRES-AP50X-P10 — La etiqueta trae cifras sueltas (28): confirmar el precio contra el recorte.
- **192557** TINACO 800L EQUIPADO CON VALVULA DE LLENADO Y FLOTADOR #5 — Dos etiquetas imprimen precio anterior distinto (1949 y 1950): no se muestra precio anterior.
- **401045** BOILER DEPOSITO 38 L MOD.268706 ALTA PRESIÓN GAS LP 1 SERV. A LA VEZ — Dato corregido a mano (íconos leídos en desorden): confirmar contra el recorte del tabloide.
- **401163** BOILER DEPOSITO 80 L MOD 268710 ALTA PRESIÓN GAS LP 2 SERV. A LA VEZ — Dato corregido a mano (íconos leídos en desorden): confirmar contra el recorte del tabloide.
- **401000** BOILER DEPOSITO 38 L MOD. FORTIS G-10 ALTA PRESIÓN GAS LP 1 SERV. A LA VEZ — Dato corregido a mano (íconos leídos en desorden): confirmar contra el recorte del tabloide.
- **401161** BOILER DEPOSITO 60 L MOD 268708 ALTA PRESIÓN GAS LP 1 ½ SERV. A LA VEZ — Dato corregido a mano (íconos leídos en desorden): confirmar contra el recorte del tabloide.
- **401160** BOILER ELECTRICO 60 L MOD. FORTIS E-15 220V ALTA PRESIÓN 1 ½ SERV. A LA VEZ — Dato corregido a mano (íconos leídos en desorden): confirmar contra el recorte del tabloide.
- **250103** MISTRAL HUESO c/ Lavabo TAMAYO LAVABO SOBRE CUBIERTA TAMAYO NEGRO — La etiqueta trae otro SKU (250117), probablemente otra pieza del juego: confirmar cuál se vende.
- **791098** IMPERMEABILIZANTE 7 AÑOS IMPERTERMO 19 LTS FIBRATADO BLANCO — Dato corregido a mano (texto duplicado en dos capas): confirmar contra el recorte del tabloide.
- **171162** IMPERMEABILIZANTE TERMOMAX 5 AÑOS 19 L — Dato corregido a mano (capa oculta: la etiqueta visible es TERMOMAX): confirmar contra el recorte del tabloide.
- **006399** IMPERMEABILIZANTE 5 AÑOS IMPAC 19 LTS FIBRATADO BLANCO — Dato corregido a mano (capa oculta: la etiqueta visible es IMPAC): confirmar contra el recorte del tabloide.
- **6398** GRATIS GALÓN 3.75 L EN LA COMPRA DE CUBETA DE 19 L — Sin precio en el tabloide: la revista lo muestra como "Promoción".
- **122199** SILLA PLEGABLE BLANCA JM-X53 — El tabloide imprime el precio sin centavos: confirmar el precio.
- **122195** MESA PLEGABLE TIPO PORTAFOLIO BLANCA 1.80M — El tabloide imprime el precio sin centavos: confirmar el precio.
- **182025** 1 1/2" PROTECTOR P-TUBO 1.83 M — Dato corregido a mano (fracción 1½" en piezas): confirmar contra el recorte del tabloide.
- **182026** 1 1/4" PROTECTOR P-TUBO 1.83 M — Dato corregido a mano (fracción 1¼" en piezas; el PDF repite el SKU del protector de 2"): confirmar contra el recorte del tabloide.
- **250034** TULIPÁN línea básica Redondo Blanco TAZA REDONDA PLUS BLANCO TANQUE BLANCO 4.8LPD 3" c/manija frontal Altura Confortable — La etiqueta trae otro SKU (250028), probablemente otra pieza del juego: confirmar cuál se vende.
- **250052** FIORE línea elite Alargada Marfil TAZA ALARGADA MARFIL 3.8 LPD TANQUE MARFIL 3.8LPD 3" c/ botón superior — La etiqueta trae otro SKU (250067), probablemente otra pieza del juego: confirmar cuál se vende.
- **250049** FIORE línea elite Alargada Blanco TAZA ALARGADA BLANCO 3.8 LPD TANQUE BLANCO 3.8LPD 3" c/ botón superior — La etiqueta trae otro SKU (250066), probablemente otra pieza del juego: confirmar cuál se vende.

## Fotos cuya variante debe comprobarse (14)

- **181081** TINACO VERTICAL 1,000L EQUIPADO CON VALVULA DE LLENADO Y FLOTADOR #5 — Tinaco Vertical 2 accesorios 1,000 litros (500523): línea y capacidad; "2 accesorios" = válvula de llenado y flotador.
- **181072** TINACO VERTICAL 500L EQUIPADO CON VALVULA DE LLENADO Y FLOTADOR #5 — Tinaco Vertical 2 accesorios 500 litros (500503): línea y capacidad; "2 accesorios" = válvula de llenado y flotador.
- **181075** TINACO 1,100L EQUIPADO CON TODOS SUS HERRAJES DE INSTALACIÓN — Tinaco Plus+ equipado 1,100 litros (500472): marca, capacidad y equipamiento completo; la línea Plus+ la debe confirmar JG.
- **181073** TINACO 2,500L EQUIPADO CON TODOS SUS HERRAJES DE INSTALACIÓN — Tinaco Plus+ equipado 2,500 litros (500475): marca, capacidad y equipamiento completo; la línea Plus+ la debe confirmar JG.
- **181085** TINACO 2,000L EQUIPADO CON TODOS SUS HERRAJES DE INSTALACIÓN — Tinaco Plus+ equipado 2,000 litros (500474): marca, capacidad y equipamiento completo; la línea Plus+ la debe confirmar JG.
- **192556** TINACO 450L EQUIPADO CON VALVULA DE LLENADO Y FLOTADOR #5 — Tinaco Resistec 450 litros beige (500497): marca y capacidad.
- **181045** TINACO 450L EQUIPADO CON TODOS SUS HERRAJES DE INSTALACIÓN — Tinaco Plus+ equipado 450 litros (500470): marca, capacidad y equipamiento completo; la línea Plus+ la debe confirmar JG.
- **192557** TINACO 800L EQUIPADO CON VALVULA DE LLENADO Y FLOTADOR #5 — Tinaco Resistec 800 litros beige (500498): marca y capacidad.
- **181074** TINACO 800L EQUIPADO CON TODOS SUS HERRAJES DE INSTALACIÓN — Tinaco Plus+ equipado 800 litros (500471): marca, capacidad y equipamiento completo; la línea Plus+ la debe confirmar JG.
- **401000** BOILER DEPOSITO 38 L MOD. FORTIS G-10 ALTA PRESIÓN GAS LP 1 SERV. A LA VEZ — Fortis Depósito (línea): línea Fortis Depósito; la capacidad (38 L, G-10) no se distingue en la foto.
- **250089** AMBAR línea Minimalista Suspendido Compatible con lavabos Cuadrato,Miro, piazza, Dalia GABINETE AMBAR SUSPENDIDO ROBLE SANTANA 52X40X48CM — Ambar (roble santana): línea Ambar; acabado claro, que corresponde a roble santana (verificar con JG).
- **250087** GEMA línea Minimalista Suspendido Compatible con lavabos NIZA GABINETE ENCINO POLAR 60x40x48 — Gema (encino polar): línea Gema en acabado claro; la foto incluye el lavabo Niza, que se vende aparte.
- **250101** CRISTAL línea Minimalista De piso Compatible con lavabos Cuadrato GABINETE CRISTAL ROBLE TABACO P-LAVABO CUADRATO — Cristal (roble tabaco): línea Cristal en acabado oscuro con lavabo Cuadrato.
- **639899** IMPERMEABILIZANTE IMPAC 5000 ROJO TERRACOTA 19 LTS C/FIB — IMPAC 5000 Fibratado: producto exacto (envase); el color terracota no se ve en el envase.

## Fotos donde aparecen accesorios u otros productos (5)

- **181075** TINACO 1,100L EQUIPADO CON TODOS SUS HERRAJES DE INSTALACIÓN — La foto oficial muestra válvula, flotador, filtro y conexiones: confirmar que son los herrajes que incluye el producto.
- **181085** TINACO 2,000L EQUIPADO CON TODOS SUS HERRAJES DE INSTALACIÓN — La foto oficial muestra válvula, flotador, filtro y conexiones: confirmar que son los herrajes que incluye el producto.
- **181045** TINACO 450L EQUIPADO CON TODOS SUS HERRAJES DE INSTALACIÓN — La foto oficial muestra válvula, flotador, filtro y conexiones: confirmar que son los herrajes que incluye el producto.
- **250087** GEMA línea Minimalista Suspendido Compatible con lavabos NIZA GABINETE ENCINO POLAR 60x40x48 — La foto incluye el lavabo Niza, la mezcladora y decoración, que no forman parte del gabinete.
- **250101** CRISTAL línea Minimalista De piso Compatible con lavabos Cuadrato GABINETE CRISTAL ROBLE TABACO P-LAVABO CUADRATO — La foto muestra el gabinete con lavabo y mezcladora: confirmar si el precio incluye el lavabo Cuadrato.

## Fotos que necesitan autorización (48: todas)

Que JG venda el producto no le da derechos sobre las fotografías del fabricante. Ninguna tiene autorización escrita.

| Titular | Fotos | Términos publicados | Condición | Estado |
|---|---:|---|---|---|
| Rugo | 16 | https://www.rugo.com.mx/ | El sitio no publica términos de uso (solo aviso de privacidad). | Pendiente: pedir autorización escrita a Rugo |
| Rotoplas | 9 | https://rotoplas.com.mx/terminos-y-condiciones/ | Prohíbe copiar, reproducir o distribuir el contenido del sitio con fines comerciales; el uso de la marca requiere autorización previa por escrito. | Pendiente: requiere autorización escrita de Rotoplas |
| Coflex | 8 | https://www.coflex.com.mx/contents/view/40 | Todo el contenido, incluidas las imágenes, es propiedad de Coflex; prohíbe su reproducción, distribución y publicación. | Pendiente: requiere autorización escrita de Coflex |
| CATO | 7 | https://cato.com.mx/ | El sitio no publica términos de uso (solo aviso de privacidad). | Pendiente: pedir autorización escrita a CATO |
| Truper | 6 | https://www.truper.com/terminos-y-condiciones/ | Las imágenes son de Grupo Truper; solo permite uso personal, informativo o profesional no comercial. Reproducir o publicar requiere autorización previa y por escrito. | Pendiente: requiere autorización escrita de Grupo Truper (Truper, Pretul, Foset) |
| Calorex | 1 | https://www.calorex.com.mx/ | El sitio no publica términos de uso (solo aviso de privacidad). | Pendiente: pedir autorización escrita a Calorex |
| Impac | 1 | https://impac.com.mx/ | El sitio no publica términos de uso (solo aviso de privacidad). | Pendiente: pedir autorización escrita a Impac |

## Productos sin fotografía (71)

- **197383** MEZCLADORA MONOMANDO P-LAV 23-MNL RUGO — No se encontró foto oficial de este modelo exacto en el sitio del fabricante. El 23-MNL solo aparece en la lista de precios (PDF), sin foto publicada.
- **489674** MEZCLADORA MONOMANDO P-LAVABO CORTA REDONDA A. INOX GUNMETAL P104G RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **489667** MEZCLADORA MONOMANDO P-LAVABO DE A. INOX NEGRO 24MND RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **456817** ESPEJO RECTANGULAR TOUCH 3 TONOS 37.5X52.5 — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **456815** ESPEJO LUZ LED TOUCH 60X60 CM 3 TONOS ES75 GYK CIRCULO — No se encontró foto oficial de este modelo exacto en el sitio del fabricante.
- **456816** ESPEJO DECORATIVO TOUCH C-LED REDONDO 42X30CM — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **949791** MOSQUETON LLAVERO GFCRB50 — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **224823** TINACO 600L EQUIPADO CON HERRAJES DE INSTALACIÓN — IUSA tiene el tinaco de 600 L en beige y en negro; la etiqueta no dice el color y el sitio oficial no publica la ficha.
- **198756** SISTEMA INTEGRAL AQUAPAK 1/2 HP MOD. PRES-AP50X-P10 — No se encontró foto oficial de este modelo exacto en el sitio del fabricante.
- **489643** RESUMIDERO Y REJILLA 288MM ACERO INOX CROMO P500 C RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **181076** TINACO 1,100L EQUIPADO CON VALVULA DE LLENADO Y FLOTADOR #5 — Rotoplas no publica un tinaco Resistec de 1,100 L.
- **144478** COLADERA PARA PISO CON CUPULA PARA AZOTEA URREA 144 — No se encontró foto oficial de este modelo exacto en el sitio del fabricante. La línea de plomería de Urrea no está en urrea.com.
- **489644** RESUMIDERO CUADRADO 100X100MM ACERO INOX GUNME TA P506G RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **489645** RESUMIDERO CUADRADO 100X100MM ACERO INOX ROSE G O P506R RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **489646** RESUMIDERO CUADRADO 100X100MM ACERO INOX ZIRCO NIO P506Z RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **490580** RESUMIDERO CUADRADO 150X150 ACERO INOX P505C RUGO — No se encontró foto oficial de este modelo exacto en el sitio del fabricante.
- **400598** RESUMIDERO CUADRADO LATON 4" URREA 4005RC — No se encontró foto oficial de este modelo exacto en el sitio del fabricante. La línea de plomería de Urrea no está en urrea.com.
- **182062** RESUMIDERO FIERRO VACIADO 4 C/TAPA* — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **489675** MEZCLADORA MONOMANDO P-LAVABO CORTA REDONDA A.INOX ROSE GOLD P104R RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **800003** MEZCLADORA MONOMANDO P-LAVABO ACERO INOX CORTA RUGO P104Z — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **489678** MEZCLADORA MONOMANDO P-LAVABO CORTA REDONDA A. INOX GUNMETAL P104G RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **489676** MEZCLADORA MONOMANDO P-LAVABO ALTA REDONDA A.INOX CROMO P105C RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **489672** MEZCLADORA MONOMANDO P-LAVABO ALTA DE A.INOX NEGRO P101N RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **800004** MEZCLADORA MONOMANDO P-LAVABO ACERO INOX CORTA RUGO P105Z — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **800001** MEZCLADORA MONOMANDO P-LAVABO ACERO INOX P101B — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **489669** MEZCLADORA MONOMANDO P-FREG CPO LATON PICO A.INOX NEGRO P002N RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **489673** MEZCLADORA MONOMANDO P-LAVABO CORTA REDONDA A.INOX CROMO P104C RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **489668** MEZCLADORA MONOMANDO P-FREG CPO DE LATON PICO A.INOX CROMO P002C RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **489670** MEZCLADORA MONOMANDO P-FREG DE A. INOX NEGRO P003N RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **489671** MEZCLADORA MONOMANDO P-FREG A.INOX BRUSH P005B RUGO PREMIUM — La línea Rugo Premium no está publicada en el sitio de Rugo ni en su catálogo de productos nuevos.
- **401045** BOILER DEPOSITO 38 L MOD.268706 ALTA PRESIÓN GAS LP 1 SERV. A LA VEZ — No se encontró foto oficial de este modelo exacto en el sitio del fabricante.
- **401163** BOILER DEPOSITO 80 L MOD 268710 ALTA PRESIÓN GAS LP 2 SERV. A LA VEZ — No se encontró foto oficial de este modelo exacto en el sitio del fabricante.
- **401161** BOILER DEPOSITO 60 L MOD 268708 ALTA PRESIÓN GAS LP 1 ½ SERV. A LA VEZ — No se encontró foto oficial de este modelo exacto en el sitio del fabricante.
- **125132** BOILER DE PASO MOD. FLUX BAJA PRESIÓN GAS LP 1 SERV. A LA VEZ — No se encontró foto oficial de este modelo exacto en el sitio del fabricante. No se identificó al fabricante del modelo Flux.
- **401160** BOILER ELECTRICO 60 L MOD. FORTIS E-15 220V ALTA PRESIÓN 1 ½ SERV. A LA VEZ — Calorex no publica foto del Fortis E-15 de 60 L; la del depósito eléctrico de pared puede ser otro modelo.
- **723837** BOTE DE BASURA 15L DOBLE MECANISMO PEDAL ACERO INOX — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **723838** BOTE DE BASURA GRANDE 50L C-TAPA BALANCIN — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **723840** BOTE DE BASURA GRANDE CON TAPA Y RUEDA P-EXTERIOR 125LTS NEGRO — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **723836** BOTE DE BASURA 42L NEGRO BALANCIN FRONTAL — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **723839** BOTE PARA BASURA 14 L CHICO C-TAPA BALANCIN GRIS — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **555588** AFER CALENTADOR ELECTRICO CUARZO 800W AFER — No se encontró foto oficial de este modelo exacto en el sitio del fabricante.
- **296999** CALENTADOR MOVIL FENIX PLEGABLE FNXN TANQUE GAS 9KG — No se encontró foto oficial de este modelo exacto en el sitio del fabricante.
- **250088** AMBAR línea Minimalista Suspendido Compatible con lavabos Cuadrato,Miro, piazza, Dalia GABINETE AMBAR SUSPENDIDO ROBLE TABACO 52X40X48CM — CATO solo publica el Ambar en acabado claro; el roble tabaco es oscuro.
- **250103** MISTRAL HUESO c/ Lavabo TAMAYO LAVABO SOBRE CUBIERTA TAMAYO NEGRO — CATO no publica el Mistral; la foto del lavabo Tamayo es blanca y el producto es negro.
- **791098** IMPERMEABILIZANTE 7 AÑOS IMPERTERMO 19 LTS FIBRATADO BLANCO — No se encontró foto oficial de este modelo exacto en el sitio del fabricante.
- **171162** IMPERMEABILIZANTE TERMOMAX 5 AÑOS 19 L — No se encontró foto oficial de este modelo exacto en el sitio del fabricante.
- **006399** IMPERMEABILIZANTE 5 AÑOS IMPAC 19 LTS FIBRATADO BLANCO — Impac tiene varios impermeabilizantes de 5 años fibratados (Akriltek, Hogar, 5000); la etiqueta no dice cuál.
- **6398** GRATIS GALÓN 3.75 L EN LA COMPRA DE CUBETA DE 19 L — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **250085** WENGUE c/ Lavabo Marcela Gabinete Rubí Wengue Lavabo 4" Marcela Blanco Mezcladora Suchiate — CATO no publica el gabinete Rubí Wengue ni el lavabo Marcela.
- **250086** NORDICO c/ Lavabo Marcela Gabinete Rubí Nordico Lavabo 4" Marcela Blanco Mezcladora Suchiate — CATO no publica el gabinete Rubí Nórdico ni el lavabo Marcela.
- **250105** línea Minimalista CUADRATO Sobreponer Para Gabinete Cristal o Gabinete flotante Ámbar LAVABO CUADRATO SOBREPONER NEGRO P/MONOMANDO — CATO solo publica el Cuadrato en blanco.
- **250080** línea Minimalista CUADRATO Sobreponer Para Gabinete Cristal o Gabinete flotante Ámbar LAVABO CUADRATO SOBREPONER MARFIL P/MONOMANDO — CATO solo publica el Cuadrato en blanco.
- **122199** SILLA PLEGABLE BLANCA JM-X53 — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **122195** MESA PLEGABLE TIPO PORTAFOLIO BLANCA 1.80M — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **182027** 1" PROTECTOR P-TUBO 1.83 M — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **182037** 3/4" PROTECTOR P-TUBO 1.83 M — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **182040** 1/2" PROTECTOR P-TUBO 1.83 M — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **182026** 2" PROTECTOR P-TUBO 1.83 M — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **182025** 1 1/2" PROTECTOR P-TUBO 1.83 M — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **182026** 1 1/4" PROTECTOR P-TUBO 1.83 M — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **179588** PUERTA LAMINADA 85cm X 2.13m MIXTA PARA EXTERIOR BLANCA — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **179563** PUERTA LAMINADA 90cm X 2.13m 9 VENTANAS PARA EXTERIOR BLANCA — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **179581** PUERTA MEDIA LUNA 90cm X 2.13m VENTANA PARA EXTERIOR BLANCA LAMINADA — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **250118** línea Premium CARDIEL Alargado Blanco SANITARIO ONE PIECE blanco c/ boton superior 5 LPD trampa oculta — CATO no publica el Cardiel.
- **250104** AVA línea Premium Alargada negro SANITARIO ONE PIECE NEGRO c/ manija lateral 4.8 LPD 3" Altura CONFORT PLUS — CATO solo publica el Ava en blanco; el producto es negro.
- **250052** FIORE línea elite Alargada Marfil TAZA ALARGADA MARFIL 3.8 LPD TANQUE MARFIL 3.8LPD 3" c/ botón superior — CATO solo publica el Fiore en blanco; el producto es marfil.
- **140102** 20 KG TANQUE DE GAS — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **401030** 30 KG TANQUE DE GAS — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **401201** 45 KG TANQUE DE GAS — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **401020** TANQUE 120L ESTACIONARIO — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
- **401019** TANQUE 180L ESTACIONARIO — La etiqueta no indica marca ni modelo: no se puede buscar una foto sin riesgo de mostrar otro producto.
