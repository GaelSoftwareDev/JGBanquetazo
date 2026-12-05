/**
 * Genera los escenarios de QA en qa/escenarios/<nombre>/ (catalogo.json + fuentes/). No es contenido real:
 * cada página dice "MATERIAL DE PRUEBA" y dibuja marcos rojos en las coordenadas exactas de sus zonas, para
 * verificar a simple vista que la zona tocable cae encima. Nunca se usa en el build de producción (content/).
 *
 *   node scripts/qa/escenarios.ts
 *   BANQUETAZO_CONTENIDO=qa/escenarios/<nombre> npm run build
 *
 * El escenario "jg-real" copia (sin modificar) material real de JG desde ../JGCatalogo/Recursos para medir
 * rendimiento con un PDF de Canva; es solo local y sus páginas pueden mostrar precios de otra vigencia.
 */
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { crearPdf, type Color, type Operacion, type PaginaPdf } from './pdf-prueba.ts';

export interface ZonaPrueba {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

const COLORES: Color[] = [
  [0.93, 0.94, 0.98],
  [0.98, 0.95, 0.9],
  [0.92, 0.97, 0.93],
  [0.97, 0.92, 0.95],
];
const VIGENCIA = { inicio: '2026-01-01', fin: '2026-12-31', confirmada: true };
const WHATSAPP_PRUEBA = (n: number) => `52000000000${n}`; // inexistente a propósito

/** Página de prueba en puntos: título, aviso y marcos de zona en % de la página. */
export function paginaPrueba(ancho: number, alto: number, titulo: string, zonas: ZonaPrueba[], color: Color): PaginaPdf {
  const t = Math.min(ancho, alto);
  const ops: Operacion[] = [
    { tipo: 'rect', x: 0, y: 0, ancho, alto, relleno: color },
    { tipo: 'rect', x: t * 0.02, y: t * 0.02, ancho: ancho - t * 0.04, alto: alto - t * 0.04, borde: [0.2, 0.22, 0.6], grosor: 3 },
    { tipo: 'texto', x: t * 0.06, y: t * 0.06, tam: t * 0.07, texto: titulo, color: [0.2, 0.22, 0.6] },
    { tipo: 'texto', x: t * 0.06, y: t * 0.16, tam: t * 0.035, texto: 'MATERIAL DE PRUEBA - NO ES CONTENIDO REAL', color: [0.69, 0.02, 0.12] },
  ];
  // Rejilla cada 10 % para leer coordenadas en las capturas
  for (let i = 1; i < 10; i++) {
    ops.push({ tipo: 'rect', x: (ancho * i) / 10, y: 0, ancho: 0.5, alto, relleno: [0.75, 0.76, 0.85] });
    ops.push({ tipo: 'rect', x: 0, y: (alto * i) / 10, ancho, alto: 0.5, relleno: [0.75, 0.76, 0.85] });
  }
  zonas.forEach((z, i) => {
    const r = { x: (z.x / 100) * ancho, y: (z.y / 100) * alto, ancho: (z.ancho / 100) * ancho, alto: (z.alto / 100) * alto };
    ops.push({ tipo: 'rect', ...r, relleno: [1, 1, 1], borde: [0.83, 0.02, 0.15], grosor: 4 });
    ops.push({ tipo: 'texto', x: r.x + t * 0.015, y: r.y + t * 0.015, tam: t * 0.04, texto: `Z${i + 1}`, color: [0.83, 0.02, 0.15] });
  });
  return { ancho, alto, ops };
}

/** La misma página de prueba como imagen (SVG rasterizado con sharp), en píxeles. */
export async function imagenPrueba(ancho: number, alto: number, titulo: string, zonas: ZonaPrueba[], formato: 'png' | 'jpeg') {
  const t = Math.min(ancho, alto);
  const lineas = Array.from({ length: 9 }, (_, i) => i + 1)
    .map((i) => `<rect x="${(ancho * i) / 10}" y="0" width="1" height="${alto}" fill="#bfc2d9"/><rect x="0" y="${(alto * i) / 10}" width="${ancho}" height="1" fill="#bfc2d9"/>`)
    .join('');
  const marcos = zonas
    .map((z, i) => {
      const x = (z.x / 100) * ancho, y = (z.y / 100) * alto;
      return `<rect x="${x}" y="${y}" width="${(z.ancho / 100) * ancho}" height="${(z.alto / 100) * alto}" fill="#fff" stroke="#d40526" stroke-width="${t * 0.008}"/>
        <text x="${x + t * 0.015}" y="${y + t * 0.06}" font-size="${t * 0.045}" font-family="Arial, sans-serif" font-weight="700" fill="#d40526">Z${i + 1}</text>`;
    })
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}">
    <rect width="100%" height="100%" fill="#f3f4fb"/>${lineas}
    <rect x="${t * 0.02}" y="${t * 0.02}" width="${ancho - t * 0.04}" height="${alto - t * 0.04}" fill="none" stroke="#32399d" stroke-width="${t * 0.006}"/>
    <text x="${t * 0.06}" y="${t * 0.13}" font-size="${t * 0.07}" font-family="Arial, sans-serif" font-weight="700" fill="#32399d">${titulo}</text>
    <text x="${t * 0.06}" y="${t * 0.2}" font-size="${t * 0.035}" font-family="Arial, sans-serif" font-weight="700" fill="#b0041f">MATERIAL DE PRUEBA - NO ES CONTENIDO REAL</text>
    ${marcos}</svg>`;
  const img = sharp(Buffer.from(svg));
  return formato === 'png' ? img.png().toBuffer() : img.jpeg({ quality: 85 }).toBuffer();
}

const zonasCatalogo = (pagina: number, zonas: ZonaPrueba[], extra: (i: number) => Record<string, unknown> = () => ({})) =>
  zonas.map((z, i) => ({ pagina, ...z, tipo: i % 2 ? 'promocion' : 'producto', titulo: `Artículo de prueba ${pagina}.${i + 1}`, ...extra(i) }));

const Z1: ZonaPrueba[] = [
  { x: 8, y: 30, ancho: 35, alto: 30 },
  { x: 55, y: 55, ancho: 35, alto: 35 },
];
const Z2: ZonaPrueba[] = [{ x: 20, y: 40, ancho: 60, alto: 25 }];

/** sitio, tienda y evento de un escenario: la tienda de prueba usa un WhatsApp inexistente. */
const datosBase = (nombre: string, descripcion = `Escenario de QA "${nombre}": material de prueba, no es contenido real.`) => ({
  sitio: { titulo: `QA: ${nombre}`, descripcion },
  tienda: { nombre: 'Tienda de prueba', ciudad: 'Sabinas, Coahuila', whatsapp: WHATSAPP_PRUEBA(1) },
  evento: { nombre: 'Banquetazo Comercial', edicion: '2026', selloAutorizado: false },
});
const revista = (extra: Record<string, unknown> = {}) => ({
  titulo: 'Catálogo de prueba (QA)',
  lienzo: { ancho: 1296, alto: 864 },
  fondo: '#FFFFFF',
  ...extra,
});

async function escribir(dir: string, catalogo: unknown, archivos: Record<string, Buffer>) {
  await rm(dir, { recursive: true, force: true });
  await mkdir(dir, { recursive: true });
  for (const [ruta, datos] of Object.entries(archivos)) {
    await mkdir(join(dir, 'fuentes', ruta, '..'), { recursive: true });
    await writeFile(join(dir, 'fuentes', ruta), datos);
  }
  await writeFile(join(dir, 'catalogo.json'), `${JSON.stringify(catalogo, null, 2)}\n`);
}

const H = { ancho: 1296, alto: 864 }; // tabloide 3:2
const pdfPaginas = (n: number, ancho: number, alto: number, prefijo: string, zonas = Z1) =>
  Array.from({ length: n }, (_, i) => paginaPrueba(ancho, alto, `${prefijo} - PAGINA ${i + 1}`, zonas, COLORES[i % COLORES.length]!));

/** Categorías del tabloide de JG: [id, nombre, desde, hasta]. Las no contiguas se repiten con otro id. */
export const CATEGORIAS_JG: [string, string, number, number][] = [
  ['destacados', 'Destacados', 1, 2],
  ['tinacos', 'Tinacos y cisternas', 3, 15],
  ['plomeria', 'Plomería', 16, 18],
  ['calentadores', 'Calentadores y boilers', 19, 28],
  ['bano-espejos', 'Baño', 29, 29],
  ['construccion-impermeabilizantes', 'Construcción', 30, 34],
  ['bano-gabinetes', 'Baño', 35, 36],
  ['hogar', 'Hogar', 37, 38],
  ['construccion-herramienta', 'Construcción', 39, 42],
  ['puertas-sanitarios', 'Puertas y sanitarios', 43, 46],
  ['tanques-gas', 'Tanques de gas', 47, 48],
];

export async function generarEscenarios(base = 'qa/escenarios', recursosJG = '../JGCatalogo/Recursos') {
  // A. Un solo PDF completo, dividido en secciones por rango
  await escribir(
    join(base, 'pdf-unico'),
    {
      ...datosBase('PDF único'),
      revista: revista({ pdfCompleto: 'revista.pdf' }),
      secciones: [
        { id: 'portada', categoria: 'Portada', fuente: { tipo: 'pdf', archivo: 'revista.pdf', paginas: [1, 1] }, vigencia: VIGENCIA, zonas: [] },
        { id: 'comercio-prueba-a', categoria: 'Categoría de prueba A', fuente: { tipo: 'pdf', archivo: 'revista.pdf', paginas: [2, 5] }, vigencia: VIGENCIA, zonas: [...zonasCatalogo(1, Z1, (i) => (i === 0 ? { precio: 1299, precioAntes: 1499 } : { descuento: 15 })), ...zonasCatalogo(3, Z1)] },
        { id: 'comercio-prueba-b', categoria: 'Categoría de prueba B', fuente: { tipo: 'pdf', archivo: 'revista.pdf', paginas: [6, 9] }, vigencia: VIGENCIA, zonas: zonasCatalogo(2, Z1) },
        { id: 'cierre', categoria: 'Cierre', fuente: { tipo: 'pdf', archivo: 'revista.pdf', paginas: [10, 12] }, vigencia: VIGENCIA, zonas: [] },
        // Vencida y con precio: el build debe omitirla (no publicar precios vencidos)
        { id: 'seccion-vencida', categoria: 'Sección vencida', fuente: { tipo: 'pdf', archivo: 'revista.pdf', paginas: [1, 2] }, vigencia: { inicio: '2026-11-13', fin: '2026-11-17', confirmada: true }, zonas: zonasCatalogo(1, Z2, () => ({ precio: 999 })) },
      ],
      // Banners de prueba: verticales 1:3 como Mega Fin, uno horizontal 3:1, uno vencido y uno sin confirmar
      promociones: [
        ...[1, 2, 3, 4, 5].map((n) => ({ id: `promo-${n}`, campana: 'Campaña de prueba', titulo: `Promoción de prueba ${n}`, archivo: `promo/vertical-${n}.png`, vigencia: VIGENCIA })),
        { id: 'promo-horizontal', campana: 'Campaña de prueba', titulo: 'Promoción horizontal de prueba', archivo: 'promo/horizontal.png', vigencia: VIGENCIA },
        { id: 'promo-vencida', campana: 'Campaña de prueba', titulo: 'Promoción vencida 999', archivo: 'promo/vertical-1.png', vigencia: { inicio: '2026-11-13', fin: '2026-11-17', confirmada: true } },
        { id: 'promo-sin-confirmar', campana: 'Campaña de prueba', titulo: 'Promoción sin confirmar 888', archivo: 'promo/vertical-1.png', vigencia: { ...VIGENCIA, confirmada: false } },
      ],
    },
    {
      'revista.pdf': crearPdf(pdfPaginas(12, H.ancho, H.alto, 'REVISTA')),
      ...Object.fromEntries(await Promise.all([1, 2, 3, 4, 5].map(async (n) => [`promo/vertical-${n}.png`, await imagenPrueba(378, 1134, `PROMO ${n}`, [], 'png')]))),
      'promo/horizontal.png': await imagenPrueba(1134, 378, 'PROMO HORIZONTAL', [], 'png'),
    },
  );

  // B. Varios PDF (vertical y horizontal) e imágenes sueltas por comercio
  await escribir(
    join(base, 'multiples'),
    {
      ...datosBase('Múltiples PDF e imágenes'),
      revista: revista(),
      secciones: [
        { id: 'comercio-vertical', categoria: 'Vertical (carta)', fuente: { tipo: 'pdf', archivo: 'vertical/carta.pdf' }, pdfDescargable: 'vertical/carta.pdf', vigencia: VIGENCIA, zonas: [...zonasCatalogo(1, Z1, (i) => (i === 0 ? { precio: 349.5 } : {})), ...zonasCatalogo(3, Z2)] },
        { id: 'comercio-horizontal', categoria: 'Horizontal', fuente: { tipo: 'pdf', archivo: 'horizontal/folleto.pdf' }, pdfDescargable: 'horizontal/folleto.pdf', vigencia: VIGENCIA, zonas: zonasCatalogo(2, Z1) },
        { id: 'comercio-imagenes', categoria: 'Imágenes', fuente: { tipo: 'imagenes', archivos: ['imagenes/banner-vertical.png', 'imagenes/horizontal.jpg', 'imagenes/cuadrada.png'] }, vigencia: VIGENCIA, zonas: [...zonasCatalogo(1, Z2), ...zonasCatalogo(2, Z1), ...zonasCatalogo(3, Z2, () => ({ enlace: 'whatsapp:Hola, quiero información del artículo de prueba' }))] },
        { id: 'comercio-sin-confirmar', categoria: 'Sin confirmar', fuente: { tipo: 'imagenes', archivos: ['imagenes/cuadrada.png'] }, vigencia: { inicio: '2026-01-01', fin: '2026-12-31', confirmada: false } },
      ],
    },
    {
      'vertical/carta.pdf': crearPdf(pdfPaginas(3, 612, 792, 'CARTA VERTICAL')),
      'horizontal/folleto.pdf': crearPdf(pdfPaginas(2, 792, 612, 'FOLLETO HORIZONTAL')),
      'imagenes/banner-vertical.png': await imagenPrueba(1134, 3402, 'BANNER 1:3', Z2, 'png'),
      'imagenes/horizontal.jpg': await imagenPrueba(2000, 1000, 'FOTO 2:1', Z1, 'jpeg'),
      'imagenes/cuadrada.png': await imagenPrueba(1080, 1080, 'CUADRADA', Z2, 'png'),
    },
  );

  // Catálogo extenso: 120 páginas
  await escribir(
    join(base, 'extenso'),
    {
      ...datosBase('Catálogo extenso'),
      revista: revista({ pdfCompleto: 'extenso.pdf' }),
      secciones: [{ id: 'comercio-extenso', categoria: 'Catálogo extenso', fuente: { tipo: 'pdf', archivo: 'extenso.pdf' }, vigencia: VIGENCIA, zonas: [1, 60, 120].flatMap((p) => zonasCatalogo(p, Z1)) }],
    },
    { 'extenso.pdf': crearPdf(pdfPaginas(120, H.ancho, H.alto, 'EXTENSO')) },
  );

  // Material real de JG (solo local, rendimiento con un PDF de Canva). Copias: los originales no se tocan.
  const tabloide = join(recursosJG, 'tabloides.pdf');
  if (existsSync(tabloide)) {
    const dir = join(base, 'jg-real');
    await escribir(
      dir,
      {
        ...datosBase('Material real de JG (solo local)', 'Escenario local de QA con material real de JG Ferretería; no se publica.'),
        revista: revista({ titulo: 'QA con material real de JG (no publicar)' }),
        // Categorías del tabloide en el orden original del PDF (docs/PROPUESTA_JG_ESPECIAL.md §5)
        secciones: CATEGORIAS_JG.map(([id, categoria, desde, hasta]) => ({ id, categoria, fuente: { tipo: 'pdf', archivo: 'jg/tabloides.pdf', paginas: [desde, hasta] }, vigencia: { ...VIGENCIA }, zonas: [] })),
        promociones: [
          { id: 'banner-1', campana: 'Mega Fin', titulo: 'Hasta 30% OFF en sanitarios y gabinetes seleccionados', archivo: 'jg/banner-1.png', vigencia: { ...VIGENCIA } },
          { id: 'banner-3', campana: 'Mega Fin', titulo: 'Hasta 30% OFF en ventiladores para techo seleccionados', archivo: 'jg/banner-3.png', vigencia: { ...VIGENCIA } },
          { id: 'horizontal-60', campana: 'Mega Fin', titulo: '15% en todo en la línea Rugo Premium', archivo: 'jg/horizontal-60.png', vigencia: { ...VIGENCIA } },
        ],
      },
      {},
    );
    await mkdir(join(dir, 'fuentes/jg'), { recursive: true });
    await copyFile(tabloide, join(dir, 'fuentes/jg/tabloides.pdf'));
    await copyFile(join(recursosJG, '28 BANNERS/1.png'), join(dir, 'fuentes/jg/banner-1.png'));
    await copyFile(join(recursosJG, '28 BANNERS/3.png'), join(dir, 'fuentes/jg/banner-3.png'));
    await copyFile(join(recursosJG, '2 horizontales/60.png'), join(dir, 'fuentes/jg/horizontal-60.png'));
  }
}

if (import.meta.main) {
  await generarEscenarios();
  console.log('qa: escenarios generados en qa/escenarios/');
}
